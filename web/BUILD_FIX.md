# Build Bus Error Fix

## Issue
Next.js build is failing with `SIGBUS` (bus error). This is often caused by:
1. Sandbox/environment restrictions
2. SWC compiler issues
3. Memory corruption
4. Corrupted node_modules

## Solutions to Try

### 1. Clean Build (Recommended First Step)
```bash
cd web
rm -rf .next node_modules/.cache
npm run build
```

### 2. Build Outside Sandbox
If you're running in a sandboxed environment, try building outside of it:
```bash
# Exit sandbox and run:
cd /home/harsh/Developer/github-controller/web
npm run build
```

### 3. Use Standalone Build
Try using Next.js standalone output:
```bash
# Temporarily modify next.config.js to add:
experimental: {
  outputFileTracingIncludes: {
    '/**': ['./lib/shared/**/*'],
  },
}
```

### 4. Build Shared Package First
```bash
# Build shared package first
cd ../shared
npm install
npm run build

# Then build web
cd ../web
npm run build
```

### 5. Alternative: Use TypeScript Compiler Directly
If Next.js build continues to fail, you can compile TypeScript manually:
```bash
cd web
npx tsc --noEmit  # Check for errors
# Then try build again
```

### 6. Check Node.js Version
Bus errors can occur with certain Node.js versions:
```bash
node --version  # Should be 18.x or 20.x
```

### 7. Increase Memory Limit
```bash
NODE_OPTIONS="--max-old-space-size=8192" npm run build
```

## Current Workaround

The shared types have been copied to `web/lib/shared/` to avoid transpilation issues.
The tsconfig.json has been updated to use the local copy.

## If All Else Fails

You can manually copy the built files:
1. The dev server works fine (`npm run dev`)
2. Copy the `.next` folder contents manually
3. Or use a different build tool temporarily
