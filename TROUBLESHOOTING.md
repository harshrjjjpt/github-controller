# Troubleshooting Guide

## Dev Server Won't Start

### Issue: `EPERM: operation not permitted 0.0.0.0:3000`

**Solution 1: Use a different port**
The dev server is configured to use port 3001. If you still get errors, try:
```bash
cd web
PORT=3002 npm run dev
```

**Solution 2: Check if port is in use**
```bash
lsof -ti:3000  # Shows process using port 3000
# Kill it if needed:
kill -9 $(lsof -ti:3000)
```

**Solution 3: Build instead of dev server**
Since this is a VS Code extension, you don't need the dev server. Just build:
```bash
npm run build
```

Then test in VS Code by pressing `F5`.

## Import Errors: `@github-controller/shared`

### Issue: Cannot find module '@github-controller/shared'

**Solution:**
1. Build the shared package first:
```bash
cd shared
npm install
npm run build
```

2. Then install dependencies in web:
```bash
cd web
npm install
```

3. Verify the shared package is linked:
```bash
ls -la web/node_modules/@github-controller/shared
```

## TypeScript Errors

### Issue: Type errors in components

**Solution:**
1. Make sure shared package is built:
```bash
cd shared && npm run build
```

2. Rebuild web app:
```bash
cd web && npm run build
```

## VS Code Extension Not Loading

### Issue: Webview shows "Webview files not found"

**Solution:**
1. Build everything:
```bash
npm run build
```

2. Make sure `extension/media/webview/index.html` exists:
```bash
ls -la extension/media/webview/
```

3. Reload VS Code window (Cmd/Ctrl + Shift + P → "Reload Window")

## Next.js Build Errors

### Issue: Build fails with module resolution errors

**Solution:**
1. Clean node_modules and reinstall:
```bash
cd web
rm -rf node_modules .next
npm install
npm run build
```

2. Make sure shared package is built:
```bash
cd ../shared
npm run build
```

## Common Issues

### Port Already in Use
```bash
# Find process using port
lsof -ti:3000

# Kill it
kill -9 $(lsof -ti:3000)

# Or use different port
PORT=3001 npm run dev
```

### Missing Dependencies
```bash
# Install all dependencies
npm run install:all

# Or individually:
cd shared && npm install
cd ../web && npm install
cd ../extension && npm install
```

### Type Errors
Make sure shared package is built before building web or extension:
```bash
cd shared && npm run build
```
