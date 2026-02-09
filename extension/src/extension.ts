import * as vscode from 'vscode';
import { GitControllerWebviewProvider } from './webview/webviewProvider';

export function activate(context: vscode.ExtensionContext) {
  console.log('Git Controller extension is now active');

  // Register the webview provider
  const provider = new GitControllerWebviewProvider(context.extensionUri, context);

  // Register command to open Git Controller
  const disposable = vscode.commands.registerCommand('gitController.open', () => {
    provider.show();
  });

  // Register view container
  const viewDisposable = vscode.window.registerWebviewViewProvider(
    'gitController',
    provider,
    {
      webviewOptions: {
        retainContextWhenHidden: true,
      },
    }
  );

  context.subscriptions.push(disposable, viewDisposable);
}

export function deactivate() {}
