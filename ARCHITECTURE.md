# Architecture Overview

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    VS Code Webview                      │
│  ┌───────────────────────────────────────────────────┐  │
│  │         Next.js Static React App                  │  │
│  │  (Dashboard, Changes, Commit, Branches, Conflicts)│  │
│  └───────────────────────────────────────────────────┘  │
│                    ↕ postMessage                        │
└─────────────────────────────────────────────────────────┘
                         ↕
┌─────────────────────────────────────────────────────────┐
│              VS Code Extension Host                     │
│  ┌───────────────────────────────────────────────────┐  │
│  │           WebviewProvider                          │  │
│  │  (Message routing, State management)              │  │
│  └───────────────────────────────────────────────────┘  │
│                    ↕                                    │
│  ┌───────────────────────────────────────────────────┐  │
│  │           GitController                            │  │
│  │  (Git operations via simple-git)                  │  │
│  └───────────────────────────────────────────────────┘  │
│                    ↕                                    │
└─────────────────────────────────────────────────────────┘
                         ↕
┌─────────────────────────────────────────────────────────┐
│              Local Filesystem & Git                      │
└─────────────────────────────────────────────────────────┘
```

## Component Details

### UI Layer (Next.js)

**Technology**: Next.js 14 with static export

**Constraints**:
- Client Components only (`'use client'`)
- No SSR, API routes, middleware
- No cookies or headers access
- All communication via `postMessage`

**Key Components**:
- `app/page.tsx` - Main entry point, view router
- `components/Dashboard.tsx` - Repository overview
- `components/ChangesView.tsx` - File change management
- `components/CommitPanel.tsx` - Commit creation
- `components/BranchManager.tsx` - Branch operations
- `components/ConflictResolver.tsx` - Conflict resolution
- `hooks/useGitController.ts` - VS Code API integration

**Communication**:
```typescript
// Send message to extension
window.vscode?.postMessage({ type: 'git:status' });

// Receive message from extension
window.addEventListener('message', (event) => {
  const message: ExtensionMessage = event.data;
  // Handle message
});
```

### Extension Layer

**Technology**: VS Code Extension API (Node.js)

**Key Files**:
- `src/extension.ts` - Extension entry point
- `src/webview/webviewProvider.ts` - Webview lifecycle and message handling
- `src/git/gitController.ts` - Git operations wrapper

**Responsibilities**:
1. Create and manage webview instance
2. Route messages between UI and Git layer
3. Execute git commands safely
4. Handle errors and provide user feedback
5. Maintain workspace state

**Message Handling Flow**:
```
Webview Message → WebviewProvider.handleMessage()
                → GitController operation
                → Send status/error back to webview
```

### Git Layer

**Technology**: `simple-git` library

**Capabilities**:
- Status, add, unstage, commit
- Push, pull, stash
- Branch operations (list, create, checkout, delete)
- Merge and conflict detection
- Diff generation

**Safety Features**:
- All operations scoped to workspace root
- Error handling and user notifications
- No force operations without confirmation

## Data Flow

### Git Status Request

```
1. User clicks "Refresh" in Dashboard
2. Dashboard calls useGitController.sendMessage({ type: 'git:status' })
3. Message sent via postMessage to extension
4. WebviewProvider receives message
5. GitController.getStatus() called
6. simple-git executes `git status`
7. Status parsed into GitStatus type
8. Extension sends ExtensionStatusMessage back
9. useGitController receives message
10. React state updated, UI re-renders
```

### Commit Flow

```
1. User stages files in ChangesView
2. User enters commit message in CommitPanel
3. User clicks "Commit"
4. CommitPanel sends GitCommitRequest
5. Extension receives message
6. GitController.commit() called
7. simple-git executes `git commit -m "message"`
8. Status refreshed and sent to UI
9. VS Code notification shown
10. UI updates to reflect new state
```

## Type Safety

All messages are typed using TypeScript:

```typescript
// Shared types in shared/messageTypes.ts
export type WebviewMessage = 
  | GitStatusRequest
  | GitAddRequest
  | GitCommitRequest
  // ... etc

export type ExtensionMessage =
  | ExtensionStatusMessage
  | ExtensionErrorMessage
  | ExtensionConflictsMessage;
```

Both web and extension import from `@github-controller/shared` package.

## Build Process

1. **Shared Types**: TypeScript compilation → `shared/dist/`
2. **Web App**: Next.js build → `web/out/` (static export)
3. **Copy Web**: Copy `web/out/*` → `extension/media/webview/`
4. **Extension**: TypeScript compilation → `extension/out/`

The webview loads HTML from `extension/media/webview/index.html` with injected VS Code API.

## Security Considerations

- **CSP**: Content Security Policy restricts script sources
- **Nonce**: Scripts use nonces for CSP compliance
- **No Eval**: No `eval()` or dynamic code execution
- **Sandboxed**: Webview runs in isolated context
- **No FS Access**: UI cannot access filesystem directly

## Future AI Integration

The architecture supports AI agents:

1. **Input Preparation**: Extension prepares git context (status, diffs, history)
2. **AI Processing**: External AI service processes context (not in extension)
3. **Suggestion Return**: AI returns suggestions (commit messages, resolutions)
4. **User Approval**: User reviews and approves suggestions
5. **Execution**: Extension executes approved git commands

AI never executes git commands directly - it only provides suggestions that require user approval.
