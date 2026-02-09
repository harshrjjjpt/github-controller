# Quick Start Guide

## Initial Setup

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```

2. **Build the project:**
   ```bash
   npm run build
   ```

   This will:
   - Build shared TypeScript types
   - Build Next.js web app (static export)
   - Copy web app to extension media folder
   - Compile VS Code extension

## Running in Development

### Option 1: Full Build (Recommended for first run)

```bash
npm run build
```

Then press `F5` in VS Code to launch Extension Development Host.

### Option 2: Watch Mode

```bash
npm run watch
```

This watches all packages and rebuilds on changes. Then press `F5` in VS Code.

### Option 3: Individual Package Development

**Web UI:**
```bash
cd web
npm run dev  # Starts Next.js dev server at localhost:3000
```

**Extension:**
```bash
cd extension
npm run watch  # Watches TypeScript changes
```

**Note:** For web changes to appear in VS Code, you need to:
1. Build the web app: `cd web && npm run build`
2. Copy to extension: `cd web && npm run copy:to-extension`
3. Reload VS Code window

## Testing the Extension

1. Open the project in VS Code
2. Press `F5` to launch Extension Development Host
3. In the new window:
   - Open a folder with a Git repository
   - Open the Git Controller view from the Explorer sidebar
   - Or run command: "Open Git Controller"

## Project Structure

```
.
├── web/                 # Next.js UI
│   ├── app/            # Next.js app directory
│   ├── components/     # React components
│   └── hooks/          # React hooks
├── extension/          # VS Code extension
│   ├── src/
│   │   ├── git/       # Git operations
│   │   └── webview/   # Webview provider
│   └── media/          # Built web app (generated)
└── shared/             # Shared types
    ├── messageTypes.ts
    └── gitTypes.ts
```

## Common Issues

### "Webview files not found"

The web app hasn't been built or copied. Run:
```bash
npm run build
```

### Changes not appearing

1. Rebuild: `npm run build`
2. Reload VS Code window (Cmd/Ctrl + Shift + P → "Reload Window")

### Type errors

Make sure shared package is built:
```bash
cd shared && npm run build
```

## Next Steps

- Read [README.md](./README.md) for detailed documentation
- Read [ARCHITECTURE.md](./ARCHITECTURE.md) for architecture details
- Read [MESSAGE_PROTOCOL.md](./MESSAGE_PROTOCOL.md) for message protocol reference
