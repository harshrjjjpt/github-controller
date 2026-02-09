// Git-related type definitions

export interface GitStatus {
  currentBranch: string;
  isClean: boolean;
  ahead: number;
  behind: number;
  modified: FileStatus[];
  staged: FileStatus[];
  untracked: FileStatus[];
  deleted: FileStatus[];
  conflicts: ConflictFile[];
}

export interface FileStatus {
  path: string;
  status: 'modified' | 'added' | 'deleted' | 'renamed' | 'copied';
  originalPath?: string; // For renamed/copied files
}

export interface ConflictFile {
  path: string;
  sections: ConflictSection[];
}

export interface ConflictSection {
  start: number;
  end: number;
  current: string[];
  incoming: string[];
  separator: string;
}

export interface BranchInfo {
  name: string;
  current: boolean;
  remote?: string;
  ahead?: number;
  behind?: number;
}

export interface CommitInfo {
  hash: string;
  message: string;
  author: string;
  date: Date;
  files: string[];
}

export interface StashInfo {
  index: number;
  message: string;
  branch: string;
  date: Date;
}
