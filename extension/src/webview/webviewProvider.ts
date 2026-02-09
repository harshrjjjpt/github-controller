import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import { GitController } from '../git/gitController';
import {
  WebviewMessage,
  ExtensionMessage,
  ExtensionStatusMessage,
  ExtensionErrorMessage,
  ExtensionConflictsMessage,
  ExtensionBranchesMessage,
} from '@github-controller/shared';

export class GitControllerWebviewProvider implements vscode.WebviewViewProvider {
  public static readonly viewType = 'gitController';

  private _view?: vscode.WebviewView;
  private gitController?: GitController;

  constructor(
    private readonly _extensionUri: vscode.Uri,
    private readonly _context: vscode.ExtensionContext
  ) {
    // Initialize git controller when workspace is available
    if (vscode.workspace.workspaceFolders && vscode.workspace.workspaceFolders.length > 0) {
      const workspaceRoot = vscode.workspace.workspaceFolders[0].uri.fsPath;
      this.gitController = new GitController(workspaceRoot);
    }
  }

  public resolveWebviewView(
    webviewView: vscode.WebviewView,
    context: vscode.WebviewViewResolveContext,
    _token: vscode.CancellationToken
  ) {
    this._view = webviewView;

    webviewView.webview.options = {
      enableScripts: true,
      localResourceRoots: [this._extensionUri],
    };

    webviewView.webview.html = this._getHtmlForWebview(webviewView.webview);

    // Handle messages from webview
    webviewView.webview.onDidReceiveMessage(async (message: WebviewMessage) => {
      await this.handleMessage(message);
    });

    // Send initial status when webview is ready
    webviewView.webview.onDidReceiveMessage(
      (message: WebviewMessage) => {
        if (message.type === 'webview:ready') {
          this.sendStatus();
        }
      },
      undefined,
      this._context.subscriptions
    );
  }

  public show() {
    if (this._view) {
      this._view.show?.(true);
    }
  }

  private async handleMessage(message: WebviewMessage): Promise<void> {
    if (!this.gitController) {
      this.sendError('No workspace folder found');
      return;
    }

    try {
      switch (message.type) {
        case 'git:status':
          await this.sendStatus();
          break;

        case 'git:add':
          await this.gitController.addFiles(message.files);
          await this.sendStatus();
          break;

        case 'git:unstage':
          await this.gitController.unstageFiles(message.files);
          await this.sendStatus();
          break;

        case 'git:commit':
          await this.gitController.commit(message.message, message.files);
          await this.sendStatus();
          vscode.window.showInformationMessage(`Committed: ${message.message}`);
          break;

        case 'git:push':
          await this.gitController.push(message.remote, message.branch, message.force);
          await this.sendStatus();
          vscode.window.showInformationMessage('Pushed successfully');
          break;

        case 'git:pull':
          await this.gitController.pull(message.remote, message.branch);
          await this.sendStatus();
          vscode.window.showInformationMessage('Pulled successfully');
          break;

        case 'git:stash':
          await this.gitController.stash(message.message);
          await this.sendStatus();
          vscode.window.showInformationMessage('Stashed successfully');
          break;

        case 'git:stashPop':
          await this.gitController.stashPop(message.stashIndex);
          await this.sendStatus();
          vscode.window.showInformationMessage('Stash popped successfully');
          break;

        case 'git:branch':
          await this.sendBranches();
          break;

        case 'git:checkout':
          await this.gitController.checkoutBranch(message.branch);
          await this.sendStatus();
          vscode.window.showInformationMessage(`Switched to branch: ${message.branch}`);
          break;

        case 'git:createBranch':
          await this.gitController.createBranch(message.name, message.from);
          await this.sendStatus();
          vscode.window.showInformationMessage(`Created branch: ${message.name}`);
          break;

        case 'git:deleteBranch':
          await this.gitController.deleteBranch(message.name, message.force);
          await this.sendStatus();
          vscode.window.showInformationMessage(`Deleted branch: ${message.name}`);
          break;

        case 'git:merge':
          await this.gitController.merge(message.branch, message.noFastForward);
          await this.sendStatus();
          vscode.window.showInformationMessage(`Merged ${message.branch}`);
          break;

        case 'git:conflicts':
          const conflicts = await this.gitController.detectConflicts();
          this.sendConflicts(conflicts);
          break;

        case 'git:resolveConflict':
          await this.gitController.resolveConflict(message.file, message.resolution);
          await this.sendStatus();
          vscode.window.showInformationMessage(`Resolved conflict in ${message.file}`);
          break;

        case 'ai:suggestCommit':
          // Placeholder for future AI integration
          this.sendError('AI features not yet implemented');
          break;

        case 'ai:explainDiff':
          // Placeholder for future AI integration
          this.sendError('AI features not yet implemented');
          break;

        default:
          this.sendError(`Unknown message type: ${(message as any).type}`);
      }
    } catch (error: any) {
      this.sendError(error.message || 'An error occurred', message.id);
    }
  }

  private async sendStatus(): Promise<void> {
    if (!this.gitController || !this._view) {
      return;
    }

    try {
      const status = await this.gitController.getStatus();
      const message: ExtensionStatusMessage = {
        type: 'extension:status',
        status,
      };
      this._view.webview.postMessage(message);
    } catch (error: any) {
      this.sendError(error.message || 'Failed to get git status');
    }
  }

  private sendError(error: string, id?: string): void {
    if (!this._view) {
      return;
    }

    const message: ExtensionErrorMessage = {
      type: 'extension:error',
      error,
      id,
    };
    this._view.webview.postMessage(message);
  }

  private sendConflicts(conflicts: any[]): void {
    if (!this._view) {
      return;
    }

    const message: ExtensionConflictsMessage = {
      type: 'extension:conflicts',
      conflicts,
    };
    this._view.webview.postMessage(message);
  }

  private async sendBranches(): Promise<void> {
    if (!this.gitController || !this._view) {
      return;
    }

    try {
      const branches = await this.gitController.getBranches();
      const message: ExtensionBranchesMessage = {
        type: 'extension:branches',
        branches,
      };
      this._view.webview.postMessage(message);
    } catch (error: any) {
      this.sendError(error.message || 'Failed to get branches');
    }
  }

  private _getHtmlForWebview(webview: vscode.Webview): string {
    // Get the path to the built Next.js app
    const webviewPath = vscode.Uri.joinPath(this._extensionUri, 'media', 'webview');
    const webviewUri = webview.asWebviewUri(webviewPath);
    const indexPath = path.join(this._extensionUri.fsPath, 'media', 'webview', 'index.html');
    
    // Use a nonce to only allow specific scripts to be run
    const nonce = getNonce();
    
    // Try to read the Next.js generated index.html
    let html = '';
    if (fs.existsSync(indexPath)) {
      html = fs.readFileSync(indexPath, 'utf-8');
      
      // Update all asset paths to use webview URIs
      html = html.replace(
        /(src|href)="(\/_next\/[^"]+)"/g,
        (match, attr, assetPath) => {
          const assetUri = webview.asWebviewUri(
            vscode.Uri.joinPath(webviewPath, assetPath)
          );
          return `${attr}="${assetUri}"`;
        }
      );
      
      // Inject VS Code API if not already present
      if (!html.includes('acquireVsCodeApi')) {
        const vscodeScript = `
    <script nonce="${nonce}">
      (function() {
        const vscode = acquireVsCodeApi();
        window.vscode = vscode;
      })();
    </script>`;
        html = html.replace('</body>', vscodeScript + '\n  </body>');
      }
      
      // Update CSP to allow webview resources
      html = html.replace(
        /<meta[^>]*Content-Security-Policy[^>]*>/i,
        `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}' ${webview.cspSource}; img-src ${webview.cspSource} https: data:; font-src ${webview.cspSource}; connect-src ${webview.cspSource};">`
      );
    } else {
      // Fallback HTML if index.html doesn't exist
      html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}' ${webview.cspSource};">
    <title>Git Controller</title>
  </head>
  <body>
    <div id="__next">
      <div style="padding: 20px;">
        <h1>Git Controller</h1>
        <p>Webview files not found. Please run 'npm run build' to build the web app.</p>
      </div>
    </div>
    <script nonce="${nonce}">
      const vscode = acquireVsCodeApi();
      window.vscode = vscode;
    </script>
  </body>
</html>`;
    }
    
    return html;
  }
}

function getNonce() {
  let text = '';
  const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  for (let i = 0; i < 32; i++) {
    text += possible.charAt(Math.floor(Math.random() * possible.length));
  }
  return text;
}
