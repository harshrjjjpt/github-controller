# Git Controller VS Code Extension

A highly polished Git UX for VS Code using a Next.js-built static React UI rendered inside a VS Code Webview. Perform local Git operations with minimal clicks and prepare for future AI agent support.

## Features

- **Dashboard**: High-level repository overview with current branch, clean/dirty state, and ahead/behind indicators
- **Changes View**: File-level Git changes with stage/unstage toggles, bulk actions, and inline diff preview
- **Commit Panel**: Commit creation UI with conventional commit helper and pre-commit validation
- **Branch Manager**: Branch operations UI for creating, checking out, and deleting branches
- **Merge Conflicts**: Conflict resolution interface with side-by-side diff and accept current/incoming/both options

## Architecture

### Layers

1. **UI Layer** (Next.js static export)
   - Client Components only
   - No SSR, API routes, middleware, cookies, or headers
   - All communication via `postMessage`

2. **Extension Layer** (VS Code Extension API)
   - Runs git commands using `simple-git`
   - Accesses filesystem
   - Communicates with UI via `postMessage`
   - Manages workspace state

3. **Git Layer** (`simple-git`)
   - Git status, add, unstage, commit
   - Push, pull, stash operations
   - Branch management
   - Merge and conflict detection

## Project Structure

```
.
├── web/              # Next.js UI for VS Code Webview
│   ├── app/         # Next.js app directory
│   ├── components/  # React components
│   ├── hooks/       # React hooks
│   └── ...
├── extension/       # VS Code extension backend
│   ├── src/
│   │   ├── git/    # Git operations
│   │   └── webview/ # Webview provider
│   └── ...
└── shared/          # Shared types and message schemas
    ├── messageTypes.ts
    └── gitTypes.ts
```

## Development

### Prerequisites

- Node.js 18+ 
- VS Code 1.74+
- Git

### Setup

1. Install dependencies:
```bash
npm run install:all
```

2. Build all packages:
```bash
npm run build
```

This will:
- Build shared types
- Build Next.js web app (static export)
- Copy web app to `extension/media/webview/`
- Compile extension TypeScript

### Development Workflow

#### UI Development

```bash
cd web
npm run dev
```

This starts the Next.js dev server at `http://localhost:3000`. However, to test in VS Code, you need to build and copy:

```bash
cd web
npm run build
npm run copy:to-extension
```

Then reload the VS Code window.

#### Extension Development

```bash
cd extension
npm run watch
```

This watches for TypeScript changes and recompiles.

#### Full Development (All Packages)

```bash
npm run watch
```

This watches all packages simultaneously.

### Testing in VS Code

1. Open the project in VS Code
2. Press `F5` to launch a new Extension Development Host window
3. In the new window, open a Git repository
4. Open the Git Controller view from the Explorer sidebar or run the command "Open Git Controller"

## Building for Production

```bash
npm run build
```

This creates:
- `shared/dist/` - Compiled shared types
- `web/out/` - Next.js static export
- `extension/out/` - Compiled extension
- `extension/media/webview/` - Copied web app files

## Message Protocol

Communication between the webview and extension uses `postMessage` with typed messages.

### Webview → Extension

- `git:status` - Request git status
- `git:add` - Stage files
- `git:unstage` - Unstage files
- `git:commit` - Create commit
- `git:push` - Push to remote
- `git:pull` - Pull from remote
- `git:stash` - Create stash
- `git:branch` - List branches
- `git:checkout` - Checkout branch
- `git:createBranch` - Create new branch
- `git:deleteBranch` - Delete branch
- `git:merge` - Merge branch
- `git:conflicts` - Get conflicts
- `git:resolveConflict` - Resolve conflict

### Extension → Webview

- `extension:status` - Git status update
- `extension:error` - Error message
- `extension:conflicts` - Conflict files

See `shared/messageTypes.ts` for complete type definitions.

## Git Command Rules

- **Safety**: No force push without confirmation, no destructive commands without preview
- **Execution**: All git commands run in extension host only using `simple-git`
- **Working Directory**: Uses current VS Code workspace root

## AI Agent Readiness

The architecture is designed to support future AI agents:

- AI never executes git commands directly
- AI role: Advisor and suggester
- Inputs: Git status summary, file diffs, commit history, conflict markers
- Outputs: Commit message suggestions, merge resolution suggestions, PR description drafts

AI features (`ai:suggestCommit`, `ai:explainDiff`) are stubbed and ready for implementation.

## Non-Goals

- Replacing VS Code built-in git
- Cloud-based git execution
- Running shell commands from UI
- Full GitHub Desktop clone

## Success Criteria

- ✅ User can perform git add/commit/push in under 3 clicks
- ✅ UI feels native and responsive inside VS Code
- ✅ No git command runs without explicit user intent
- ✅ Architecture supports future AI agents without refactor

## License

MIT

## Contributing

Contributions welcome! Please ensure:
- TypeScript strict mode compliance
- All git operations go through the extension host
- UI remains static (no server features)
- Message protocol types are updated in `shared/`
