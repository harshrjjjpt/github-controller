# Message Protocol Reference

This document describes the message protocol used for communication between the Next.js webview UI and the VS Code extension host.

## Overview

All communication uses the `postMessage` API:
- **Webview → Extension**: Messages sent via `window.vscode.postMessage()`
- **Extension → Webview**: Messages sent via `webview.postMessage()`

All messages are typed using TypeScript interfaces defined in `shared/messageTypes.ts`.

## Message Format

All messages follow this structure:

```typescript
{
  type: MessageType;
  id?: string; // Optional: for request/response correlation
  // ... type-specific payload
}
```

## Webview → Extension Messages

### Git Operations

#### `git:status`
Request current git status.

**Request:**
```typescript
{
  type: 'git:status';
}
```

**Response:** `extension:status`

---

#### `git:add`
Stage files for commit.

**Request:**
```typescript
{
  type: 'git:add';
  files: string[]; // Array of file paths
}
```

**Response:** `extension:status` (after staging)

---

#### `git:unstage`
Unstage files.

**Request:**
```typescript
{
  type: 'git:unstage';
  files: string[]; // Array of file paths
}
```

**Response:** `extension:status` (after unstaging)

---

#### `git:commit`
Create a commit.

**Request:**
```typescript
{
  type: 'git:commit';
  message: string; // Commit message
  files?: string[]; // Optional: commit specific files
}
```

**Response:** `extension:status` (after commit)

---

#### `git:push`
Push commits to remote.

**Request:**
```typescript
{
  type: 'git:push';
  remote?: string; // Optional remote name
  branch?: string; // Optional branch name
  force?: boolean; // Force push (requires confirmation)
}
```

**Response:** `extension:status` (after push)

---

#### `git:pull`
Pull commits from remote.

**Request:**
```typescript
{
  type: 'git:pull';
  remote?: string; // Optional remote name
  branch?: string; // Optional branch name
}
```

**Response:** `extension:status` (after pull)

---

#### `git:stash`
Create a stash.

**Request:**
```typescript
{
  type: 'git:stash';
  message?: string; // Optional stash message
}
```

**Response:** `extension:status` (after stash)

---

#### `git:stashPop`
Apply a stash.

**Request:**
```typescript
{
  type: 'git:stashPop';
  stashIndex?: number; // Optional stash index
}
```

**Response:** `extension:status` (after pop)

---

#### `git:branch`
List all branches.

**Request:**
```typescript
{
  type: 'git:branch';
}
```

**Response:** `extension:branches`

---

#### `git:checkout`
Checkout a branch.

**Request:**
```typescript
{
  type: 'git:checkout';
  branch: string; // Branch name
}
```

**Response:** `extension:status` (after checkout)

---

#### `git:createBranch`
Create a new branch.

**Request:**
```typescript
{
  type: 'git:createBranch';
  name: string; // Branch name
  from?: string; // Optional: branch to create from
}
```

**Response:** `extension:status` (after creation)

---

#### `git:deleteBranch`
Delete a branch.

**Request:**
```typescript
{
  type: 'git:deleteBranch';
  name: string; // Branch name
  force?: boolean; // Force delete
}
```

**Response:** `extension:status` (after deletion)

---

#### `git:merge`
Merge a branch.

**Request:**
```typescript
{
  type: 'git:merge';
  branch: string; // Branch to merge
  noFastForward?: boolean; // Create merge commit
}
```

**Response:** `extension:status` (after merge) or `extension:conflicts` (if conflicts)

---

#### `git:conflicts`
Get conflict information.

**Request:**
```typescript
{
  type: 'git:conflicts';
}
```

**Response:** `extension:conflicts`

---

#### `git:resolveConflict`
Resolve a merge conflict.

**Request:**
```typescript
{
  type: 'git:resolveConflict';
  file: string; // File path
  resolution: 'current' | 'incoming' | 'both';
}
```

**Response:** `extension:status` (after resolution)

---

### AI Operations (Stubbed)

#### `ai:suggestCommit`
Request AI commit message suggestion.

**Request:**
```typescript
{
  type: 'ai:suggestCommit';
  diff?: string; // Optional diff
}
```

**Response:** `extension:error` (not yet implemented)

---

#### `ai:explainDiff`
Request AI diff explanation.

**Request:**
```typescript
{
  type: 'ai:explainDiff';
  diff: string; // Diff to explain
}
```

**Response:** `extension:error` (not yet implemented)

---

### Webview Lifecycle

#### `webview:ready`
Notify extension that webview is ready.

**Request:**
```typescript
{
  type: 'webview:ready';
}
```

**Response:** `extension:status` (initial status)

---

## Extension → Webview Messages

### `extension:status`
Git status update.

**Message:**
```typescript
{
  type: 'extension:status';
  status: GitStatus;
}
```

**GitStatus:**
```typescript
{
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
```

---

### `extension:branches`
Branch list update.

**Message:**
```typescript
{
  type: 'extension:branches';
  branches: BranchInfo[];
}
```

**BranchInfo:**
```typescript
{
  name: string;
  current: boolean;
  remote?: string;
  ahead?: number;
  behind?: number;
}
```

---

### `extension:conflicts`
Conflict files update.

**Message:**
```typescript
{
  type: 'extension:conflicts';
  conflicts: ConflictFile[];
}
```

**ConflictFile:**
```typescript
{
  path: string;
  sections: ConflictSection[];
}
```

---

### `extension:error`
Error notification.

**Message:**
```typescript
{
  type: 'extension:error';
  error: string;
  id?: string; // Correlates with request id
}
```

---

## Usage Examples

### Requesting Git Status

**In Webview (React):**
```typescript
import { useGitController } from '@/hooks/useGitController';

function MyComponent() {
  const { sendMessage } = useGitController();
  
  const refreshStatus = () => {
    sendMessage({ type: 'git:status' });
  };
  
  return <button onClick={refreshStatus}>Refresh</button>;
}
```

**In Extension:**
```typescript
case 'git:status':
  const status = await this.gitController.getStatus();
  this._view.webview.postMessage({
    type: 'extension:status',
    status,
  });
  break;
```

### Handling Status Updates

**In Webview (React):**
```typescript
import { useGitController } from '@/hooks/useGitController';

function MyComponent() {
  const { status } = useGitController();
  
  if (!status) {
    return <div>Loading...</div>;
  }
  
  return <div>Current branch: {status.currentBranch}</div>;
}
```

---

## Error Handling

All errors are sent as `extension:error` messages:

```typescript
try {
  await this.gitController.commit(message);
} catch (error: any) {
  this.sendError(error.message || 'An error occurred', requestId);
}
```

The webview should handle errors appropriately:

```typescript
case 'extension:error':
  setError((message as ExtensionErrorMessage).error);
  break;
```

---

## Type Safety

All message types are defined in `shared/messageTypes.ts` and exported from `shared/index.ts`. Both the webview and extension import from this shared package to ensure type safety.

```typescript
import {
  WebviewMessage,
  ExtensionMessage,
  GitStatusRequest,
  ExtensionStatusMessage,
} from '@github-controller/shared';
```
