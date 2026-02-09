import simpleGit, { SimpleGit, StatusResult } from 'simple-git';
import * as vscode from 'vscode';
import * as path from 'path';
import * as fs from 'fs';
import { GitStatus, FileStatus, ConflictFile, ConflictSection, BranchInfo } from '@github-controller/shared';

export class GitController {
  private git: SimpleGit;
  private workspaceRoot: string;

  constructor(workspaceRoot: string) {
    this.workspaceRoot = workspaceRoot;
    this.git = simpleGit(workspaceRoot);
  }

  async getStatus(): Promise<GitStatus> {
    try {
      const status: StatusResult = await this.git.status();
      const currentBranch = status.current || 'unknown';
      
      // Get branch tracking info
      const branchInfo = await this.git.branch(['-vv']);
      const currentBranchInfo = branchInfo.all.find(b => b.name === currentBranch);
      const ahead = status.ahead || 0;
      const behind = status.behind || 0;

      // Parse file statuses
      const modified: FileStatus[] = status.modified.map(f => ({ path: f, status: 'modified' }));
      const staged: FileStatus[] = status.staged.map(f => ({ path: f, status: 'added' }));
      const untracked: FileStatus[] = status.not_added.map(f => ({ path: f, status: 'added' }));
      const deleted: FileStatus[] = status.deleted.map(f => ({ path: f, status: 'deleted' }));

      // Check for conflicts
      const conflicts = await this.detectConflicts();

      return {
        currentBranch,
        isClean: status.isClean(),
        ahead,
        behind,
        modified,
        staged,
        untracked,
        deleted,
        conflicts,
      };
    } catch (error) {
      throw new Error(`Failed to get git status: ${error}`);
    }
  }

  async addFiles(files: string[]): Promise<void> {
    try {
      await this.git.add(files);
    } catch (error) {
      throw new Error(`Failed to stage files: ${error}`);
    }
  }

  async unstageFiles(files: string[]): Promise<void> {
    try {
      await this.git.reset(['HEAD', ...files]);
    } catch (error) {
      throw new Error(`Failed to unstage files: ${error}`);
    }
  }

  async commit(message: string, files?: string[]): Promise<void> {
    try {
      if (files && files.length > 0) {
        // Stage specific files first
        await this.addFiles(files);
      }
      await this.git.commit(message);
    } catch (error) {
      throw new Error(`Failed to commit: ${error}`);
    }
  }

  async push(remote?: string, branch?: string, force?: boolean): Promise<void> {
    try {
      const options: string[] = [];
      if (force) {
        options.push('--force');
      }
      await this.git.push(remote, branch, options);
    } catch (error) {
      throw new Error(`Failed to push: ${error}`);
    }
  }

  async pull(remote?: string, branch?: string): Promise<void> {
    try {
      await this.git.pull(remote, branch);
    } catch (error) {
      throw new Error(`Failed to pull: ${error}`);
    }
  }

  async stash(message?: string): Promise<void> {
    try {
      if (message) {
        await this.git.stash(['push', '-m', message]);
      } else {
        await this.git.stash();
      }
    } catch (error) {
      throw new Error(`Failed to stash: ${error}`);
    }
  }

  async stashPop(stashIndex?: number): Promise<void> {
    try {
      if (stashIndex !== undefined) {
        await this.git.stash(['pop', `stash@{${stashIndex}}`]);
      } else {
        await this.git.stash(['pop']);
      }
    } catch (error) {
      throw new Error(`Failed to pop stash: ${error}`);
    }
  }

  async getBranches(): Promise<BranchInfo[]> {
    try {
      const branches = await this.git.branch(['-vv']);
      const currentBranch = branches.current;
      
      return branches.all.map(branch => ({
        name: branch.name,
        current: branch.name === currentBranch,
        remote: branch.remote,
        ahead: branch.ahead || 0,
        behind: branch.behind || 0,
      }));
    } catch (error) {
      throw new Error(`Failed to get branches: ${error}`);
    }
  }

  async checkoutBranch(branch: string): Promise<void> {
    try {
      await this.git.checkout(branch);
    } catch (error) {
      throw new Error(`Failed to checkout branch: ${error}`);
    }
  }

  async createBranch(name: string, from?: string): Promise<void> {
    try {
      if (from) {
        await this.git.checkout(['-b', name, from]);
      } else {
        await this.git.checkout(['-b', name]);
      }
    } catch (error) {
      throw new Error(`Failed to create branch: ${error}`);
    }
  }

  async deleteBranch(name: string, force?: boolean): Promise<void> {
    try {
      if (force) {
        await this.git.branch(['-D', name]);
      } else {
        await this.git.branch(['-d', name]);
      }
    } catch (error) {
      throw new Error(`Failed to delete branch: ${error}`);
    }
  }

  async merge(branch: string, noFastForward?: boolean): Promise<void> {
    try {
      const options: string[] = [];
      if (noFastForward) {
        options.push('--no-ff');
      }
      await this.git.merge([branch, ...options]);
    } catch (error) {
      throw new Error(`Failed to merge: ${error}`);
    }
  }

  async detectConflicts(): Promise<ConflictFile[]> {
    try {
      const status = await this.git.status();
      const conflictFiles: ConflictFile[] = [];

      for (const file of status.conflicted) {
        const filePath = path.join(this.workspaceRoot, file);
        if (fs.existsSync(filePath)) {
          const content = fs.readFileSync(filePath, 'utf-8');
          const sections = this.parseConflictMarkers(content);
          if (sections.length > 0) {
            conflictFiles.push({
              path: file,
              sections,
            });
          }
        }
      }

      return conflictFiles;
    } catch (error) {
      return [];
    }
  }

  private parseConflictMarkers(content: string): ConflictSection[] {
    const sections: ConflictSection[] = [];
    const lines = content.split('\n');
    
    let currentSection: ConflictSection | null = null;
    let startLine = 0;
    let inCurrent = false;
    let inIncoming = false;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      
      if (line.startsWith('<<<<<<<')) {
        // Start of conflict
        if (currentSection) {
          sections.push(currentSection);
        }
        currentSection = {
          start: i,
          end: i,
          current: [],
          incoming: [],
          separator: line,
        };
        inCurrent = true;
        inIncoming = false;
        startLine = i;
      } else if (line.startsWith('=======')) {
        // Separator between current and incoming
        if (currentSection) {
          currentSection.separator = line;
          inCurrent = false;
          inIncoming = true;
        }
      } else if (line.startsWith('>>>>>>>')) {
        // End of conflict
        if (currentSection) {
          currentSection.end = i;
          sections.push(currentSection);
          currentSection = null;
        }
        inCurrent = false;
        inIncoming = false;
      } else if (currentSection) {
        if (inCurrent) {
          currentSection.current.push(line);
        } else if (inIncoming) {
          currentSection.incoming.push(line);
        }
      }
    }

    if (currentSection) {
      sections.push(currentSection);
    }

    return sections;
  }

  async resolveConflict(file: string, resolution: 'current' | 'incoming' | 'both'): Promise<void> {
    try {
      const filePath = path.join(this.workspaceRoot, file);
      const content = fs.readFileSync(filePath, 'utf-8');
      const lines = content.split('\n');
      const conflictSections = this.parseConflictMarkers(content);

      let resolvedContent = '';
      let lastIndex = 0;

      for (const section of conflictSections) {
        // Add content before conflict
        resolvedContent += lines.slice(lastIndex, section.start).join('\n') + '\n';
        
        // Add resolved content based on resolution
        if (resolution === 'current') {
          resolvedContent += section.current.join('\n') + '\n';
        } else if (resolution === 'incoming') {
          resolvedContent += section.incoming.join('\n') + '\n';
        } else if (resolution === 'both') {
          resolvedContent += section.current.join('\n') + '\n';
          resolvedContent += section.incoming.join('\n') + '\n';
        }

        lastIndex = section.end + 1;
      }

      // Add remaining content
      resolvedContent += lines.slice(lastIndex).join('\n');

      // Write resolved content
      fs.writeFileSync(filePath, resolvedContent, 'utf-8');

      // Stage the resolved file
      await this.git.add(file);
    } catch (error) {
      throw new Error(`Failed to resolve conflict: ${error}`);
    }
  }

  async getDiff(file?: string): Promise<string> {
    try {
      if (file) {
        return await this.git.diff([file]);
      } else {
        return await this.git.diff();
      }
    } catch (error) {
      throw new Error(`Failed to get diff: ${error}`);
    }
  }
}
