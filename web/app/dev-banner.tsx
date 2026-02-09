'use client';

export function DevBanner() {
  if (typeof window === 'undefined' || window.vscode) {
    return null;
  }

  return (
    <div className="bg-yellow-900/20 border-b border-yellow-500 p-2 text-xs">
      <span className="text-yellow-400">⚠️ Development Mode:</span>
      <span className="text-yellow-300 ml-2">
        Running in browser. Git operations require VS Code extension context.
      </span>
    </div>
  );
}
