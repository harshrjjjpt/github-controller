// Shared message types for communication between webview and extension
import { BranchInfo } from './gitTypes';

export type MessageType =
  | 'git:status'
  | 'git:add'
  | 'git:unstage'
  | 'git:commit'
  | 'git:push'
  | 'git:pull'
  | 'git:stash'
  | 'git:stashPop'
  | 'git:branch'
  | 'git:checkout'
  | 'git:createBranch'
  | 'git:deleteBranch'
  | 'git:merge'
  | 'git:conflicts'
  | 'git:resolveConflict'
  | 'ai:suggestCommit'
  | 'ai:explainDiff'
  | 'webview:ready'
  | 'extension:status'
  | 'extension:error'
  | 'extension:conflicts';

export interface BaseMessage {
  type: MessageType;
  id?: string; // For request/response correlation
}

export interface GitStatusRequest extends BaseMessage {
  type: 'git:status';
}

export interface GitAddRequest extends BaseMessage {
  type: 'git:add';
  files: string[];
}

export interface GitUnstageRequest extends BaseMessage {
  type: 'git:unstage';
  files: string[];
}

export interface GitCommitRequest extends BaseMessage {
  type: 'git:commit';
  message: string;
  files?: string[]; // Optional: commit specific files
}

export interface GitPushRequest extends BaseMessage {
  type: 'git:push';
  remote?: string;
  branch?: string;
  force?: boolean;
}

export interface GitPullRequest extends BaseMessage {
  type: 'git:pull';
  remote?: string;
  branch?: string;
}

export interface GitStashRequest extends BaseMessage {
  type: 'git:stash';
  message?: string;
}

export interface GitStashPopRequest extends BaseMessage {
  type: 'git:stashPop';
  stashIndex?: number;
}

export interface GitBranchRequest extends BaseMessage {
  type: 'git:branch';
}

export interface GitCheckoutRequest extends BaseMessage {
  type: 'git:checkout';
  branch: string;
}

export interface GitCreateBranchRequest extends BaseMessage {
  type: 'git:createBranch';
  name: string;
  from?: string;
}

export interface GitDeleteBranchRequest extends BaseMessage {
  type: 'git:deleteBranch';
  name: string;
  force?: boolean;
}

export interface GitMergeRequest extends BaseMessage {
  type: 'git:merge';
  branch: string;
  noFastForward?: boolean;
}

export interface GitConflictsRequest extends BaseMessage {
  type: 'git:conflicts';
}

export interface GitResolveConflictRequest extends BaseMessage {
  type: 'git:resolveConflict';
  file: string;
  resolution: 'current' | 'incoming' | 'both';
}

export interface AISuggestCommitRequest extends BaseMessage {
  type: 'ai:suggestCommit';
  diff?: string;
}

export interface AIExplainDiffRequest extends BaseMessage {
  type: 'ai:explainDiff';
  diff: string;
}

export interface WebviewReadyMessage extends BaseMessage {
  type: 'webview:ready';
}

export interface ExtensionStatusMessage extends BaseMessage {
  type: 'extension:status';
  status: GitStatus;
}

export interface ExtensionErrorMessage extends BaseMessage {
  type: 'extension:error';
  error: string;
  id?: string; // Correlates with request id
}

export interface ExtensionConflictsMessage extends BaseMessage {
  type: 'extension:conflicts';
  conflicts: ConflictFile[];
}

export interface ExtensionBranchesMessage extends BaseMessage {
  type: 'extension:branches';
  branches: BranchInfo[];
}

export type WebviewMessage =
  | GitStatusRequest
  | GitAddRequest
  | GitUnstageRequest
  | GitCommitRequest
  | GitPushRequest
  | GitPullRequest
  | GitStashRequest
  | GitStashPopRequest
  | GitBranchRequest
  | GitCheckoutRequest
  | GitCreateBranchRequest
  | GitDeleteBranchRequest
  | GitMergeRequest
  | GitConflictsRequest
  | GitResolveConflictRequest
  | AISuggestCommitRequest
  | AIExplainDiffRequest
  | WebviewReadyMessage;

export type ExtensionMessage =
  | ExtensionStatusMessage
  | ExtensionErrorMessage
  | ExtensionConflictsMessage
  | ExtensionBranchesMessage;
