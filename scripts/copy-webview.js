#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const webOutDir = path.join(__dirname, '../web/out');
const extensionMediaDir = path.join(__dirname, '../extension/media/webview');

// Create target directory
if (!fs.existsSync(extensionMediaDir)) {
  fs.mkdirSync(extensionMediaDir, { recursive: true });
}

// Copy all files from web/out to extension/media/webview
function copyRecursive(src, dest) {
  const exists = fs.existsSync(src);
  const stats = exists && fs.statSync(src);
  const isDirectory = exists && stats.isDirectory();

  if (isDirectory) {
    if (!fs.existsSync(dest)) {
      fs.mkdirSync(dest, { recursive: true });
    }
    fs.readdirSync(src).forEach((childItemName) => {
      copyRecursive(
        path.join(src, childItemName),
        path.join(dest, childItemName)
      );
    });
  } else {
    fs.copyFileSync(src, dest);
  }
}

if (fs.existsSync(webOutDir)) {
  console.log(`Copying ${webOutDir} to ${extensionMediaDir}...`);
  copyRecursive(webOutDir, extensionMediaDir);
  console.log('Copy complete!');
} else {
  console.error(`Error: ${webOutDir} does not exist. Run 'npm run build:web' first.`);
  process.exit(1);
}

// Inject VS Code API into index.html
const indexPath = path.join(extensionMediaDir, 'index.html');
if (fs.existsSync(indexPath)) {
  let html = fs.readFileSync(indexPath, 'utf-8');
  
  // Inject VS Code API script before closing </body>
  const vscodeScript = `
    <script>
      (function() {
        const vscode = acquireVsCodeApi();
        window.vscode = vscode;
      })();
    </script>`;
  
  html = html.replace('</body>', vscodeScript + '\n</body>');
  fs.writeFileSync(indexPath, html, 'utf-8');
  console.log('VS Code API injected into index.html');
}
