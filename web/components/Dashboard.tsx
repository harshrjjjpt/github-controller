'use client';

import { GitStatus } from '@github-controller/shared';

interface DashboardProps {
  status: GitStatus;
  onRefresh: () => void;
}

export function Dashboard({ status, onRefresh }: DashboardProps) {
  const totalChanges =
    status.modified.length +
    status.staged.length +
    status.untracked.length +
    status.deleted.length;

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Repository Status</h2>
        <button onClick={onRefresh}>Refresh</button>
      </div>

      {/* Branch Info */}
      <div className="border border-vscode-border rounded p-4">
        <div className="flex items-center gap-2 mb-2">
          <span className="font-medium">Branch:</span>
          <span className="text-vscode-button-bg">{status.currentBranch}</span>
        </div>
        {status.isClean ? (
          <div className="text-green-400">✓ Working tree clean</div>
        ) : (
          <div className="text-yellow-400">⚠ Working tree has changes</div>
        )}
        {(status.ahead > 0 || status.behind > 0) && (
          <div className="mt-2 text-sm">
            {status.ahead > 0 && <span className="text-blue-400">↑ {status.ahead} ahead</span>}
            {status.behind > 0 && <span className="text-orange-400">↓ {status.behind} behind</span>}
          </div>
        )}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="border border-vscode-border rounded p-4">
          <div className="text-2xl font-bold">{status.staged.length}</div>
          <div className="text-sm text-gray-400">Staged</div>
        </div>
        <div className="border border-vscode-border rounded p-4">
          <div className="text-2xl font-bold">{totalChanges - status.staged.length}</div>
          <div className="text-sm text-gray-400">Unstaged</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="border border-vscode-border rounded p-4">
        <h3 className="font-medium mb-2">Quick Actions</h3>
        <div className="flex flex-wrap gap-2">
          {totalChanges > 0 && (
            <button
              onClick={() => {
                onRefresh();
              }}
            >
              View Changes
            </button>
          )}
          {status.staged.length > 0 && (
            <button
              onClick={() => {
                // Navigate to commit panel - handled by parent
                onRefresh();
              }}
            >
              Commit ({status.staged.length} files)
            </button>
          )}
          {status.ahead > 0 && (
            <button
              onClick={() => {
                if (window.vscode) {
                  window.vscode.postMessage({ type: 'git:push' });
                }
              }}
            >
              Push ({status.ahead} commits)
            </button>
          )}
          {status.behind > 0 && (
            <button
              onClick={() => {
                if (window.vscode) {
                  window.vscode.postMessage({ type: 'git:pull' });
                }
              }}
            >
              Pull ({status.behind} commits)
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
