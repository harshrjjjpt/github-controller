'use client';

import { useState } from 'react';
import { GitStatus, WebviewMessage } from '@github-controller/shared';

interface ChangesViewProps {
  status: GitStatus;
  onAction: (message: WebviewMessage) => void;
}

export function ChangesView({ status, onAction }: ChangesViewProps) {
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());

  const allFiles = [
    ...status.modified,
    ...status.staged,
    ...status.untracked,
    ...status.deleted,
  ];

  const stagedPaths = new Set(status.staged.map(f => f.path));

  const toggleFile = (path: string) => {
    const newSelected = new Set(selectedFiles);
    if (newSelected.has(path)) {
      newSelected.delete(path);
    } else {
      newSelected.add(path);
    }
    setSelectedFiles(newSelected);
  };

  const stageSelected = () => {
    if (selectedFiles.size > 0) {
      onAction({
        type: 'git:add',
        files: Array.from(selectedFiles),
      });
      setSelectedFiles(new Set());
    }
  };

  const unstageSelected = () => {
    if (selectedFiles.size > 0) {
      onAction({
        type: 'git:unstage',
        files: Array.from(selectedFiles),
      });
      setSelectedFiles(new Set());
    }
  };

  const stageAll = () => {
    const unstagedFiles = allFiles.filter(f => !stagedPaths.has(f.path));
    if (unstagedFiles.length > 0) {
      onAction({
        type: 'git:add',
        files: unstagedFiles.map(f => f.path),
      });
    }
  };

  const unstageAll = () => {
    if (status.staged.length > 0) {
      onAction({
        type: 'git:unstage',
        files: status.staged.map(f => f.path),
      });
    }
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Changes</h2>
        <div className="flex gap-2">
          <button onClick={stageAll} disabled={allFiles.filter(f => !stagedPaths.has(f.path)).length === 0}>
            Stage All
          </button>
          <button onClick={unstageAll} disabled={status.staged.length === 0}>
            Unstage All
          </button>
        </div>
      </div>

      {/* Staged Files */}
      {status.staged.length > 0 && (
        <div>
          <h3 className="font-medium mb-2 text-green-400">Staged Changes</h3>
          <div className="border border-vscode-border rounded">
            {status.staged.map((file) => (
              <div
                key={file.path}
                className="flex items-center gap-2 p-2 border-b border-vscode-border last:border-b-0 hover:bg-vscode-input-bg/50"
              >
                <input
                  type="checkbox"
                  checked={selectedFiles.has(file.path)}
                  onChange={() => toggleFile(file.path)}
                />
                <span className="flex-1 text-sm">{file.path}</span>
                <span className="text-xs text-green-400">staged</span>
                <button
                  onClick={() => {
                    onAction({
                      type: 'git:unstage',
                      files: [file.path],
                    });
                  }}
                  className="text-xs"
                >
                  Unstage
                </button>
              </div>
            ))}
          </div>
          {selectedFiles.size > 0 && (
            <div className="mt-2">
              <button onClick={unstageSelected}>
                Unstage Selected ({selectedFiles.size})
              </button>
            </div>
          )}
        </div>
      )}

      {/* Unstaged Files */}
      {allFiles.filter(f => !stagedPaths.has(f.path)).length > 0 && (
        <div>
          <h3 className="font-medium mb-2 text-yellow-400">Unstaged Changes</h3>
          <div className="border border-vscode-border rounded">
            {allFiles
              .filter(f => !stagedPaths.has(f.path))
              .map((file) => (
                <div
                  key={file.path}
                  className="flex items-center gap-2 p-2 border-b border-vscode-border last:border-b-0 hover:bg-vscode-input-bg/50"
                >
                  <input
                    type="checkbox"
                    checked={selectedFiles.has(file.path)}
                    onChange={() => toggleFile(file.path)}
                  />
                  <span className="flex-1 text-sm">{file.path}</span>
                  <span className="text-xs text-yellow-400">{file.status}</span>
                  <button
                    onClick={() => {
                      onAction({
                        type: 'git:add',
                        files: [file.path],
                      });
                    }}
                    className="text-xs"
                  >
                    Stage
                  </button>
                </div>
              ))}
          </div>
          {selectedFiles.size > 0 && (
            <div className="mt-2">
              <button onClick={stageSelected}>
                Stage Selected ({selectedFiles.size})
              </button>
            </div>
          )}
        </div>
      )}

      {allFiles.length === 0 && (
        <div className="text-center py-8 text-gray-400">
          No changes detected
        </div>
      )}
    </div>
  );
}
