'use client';

import { useState } from 'react';
import { GitStatus, WebviewMessage } from '@github-controller/shared';

interface CommitPanelProps {
  status: GitStatus;
  onCommit: (message: WebviewMessage) => void;
}

const CONVENTIONAL_COMMIT_TYPES = [
  'feat',
  'fix',
  'docs',
  'style',
  'refactor',
  'perf',
  'test',
  'build',
  'ci',
  'chore',
  'revert',
] as const;

export function CommitPanel({ status, onCommit }: CommitPanelProps) {
  const [message, setMessage] = useState('');
  const [commitType, setCommitType] = useState<string>('');
  const [scope, setScope] = useState('');
  const [description, setDescription] = useState('');

  const stagedCount = status.staged.length;

  const buildCommitMessage = () => {
    if (commitType && description) {
      const scopePart = scope ? `(${scope})` : '';
      return `${commitType}${scopePart}: ${description}`;
    }
    return message;
  };

  const handleCommit = () => {
    const commitMessage = buildCommitMessage();
    if (!commitMessage.trim()) {
      return;
    }

    onCommit({
      type: 'git:commit',
      message: commitMessage,
    });

    // Reset form
    setMessage('');
    setCommitType('');
    setScope('');
    setDescription('');
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Create Commit</h2>
        <div className="text-sm text-gray-400">
          {stagedCount} file{stagedCount !== 1 ? 's' : ''} staged
        </div>
      </div>

      {stagedCount === 0 && (
        <div className="bg-yellow-900/20 border border-yellow-500 rounded p-4">
          <p className="text-yellow-400">No files staged. Stage files in the Changes view first.</p>
        </div>
      )}

      {/* Conventional Commit Helper */}
      <div className="border border-vscode-border rounded p-4 space-y-3">
        <h3 className="font-medium">Conventional Commit</h3>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="block text-xs mb-1">Type</label>
            <select
              value={commitType}
              onChange={(e) => setCommitType(e.target.value)}
              className="w-full"
            >
              <option value="">Select type</option>
              {CONVENTIONAL_COMMIT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs mb-1">Scope (optional)</label>
            <input
              type="text"
              value={scope}
              onChange={(e) => setScope(e.target.value)}
              placeholder="e.g., auth"
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-xs mb-1">Description</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description"
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* Free-form Commit Message */}
      <div className="border border-vscode-border rounded p-4 space-y-2">
        <label className="block font-medium">Commit Message</label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={
            commitType && description
              ? buildCommitMessage()
              : 'Enter commit message...'
          }
          rows={4}
          className="w-full"
        />
        {commitType && description && (
          <div className="text-xs text-gray-400">
            Preview: {buildCommitMessage()}
          </div>
        )}
      </div>

      {/* File Summary */}
      {stagedCount > 0 && (
        <div className="border border-vscode-border rounded p-4">
          <h3 className="font-medium mb-2">Files to commit</h3>
          <div className="space-y-1">
            {status.staged.map((file) => (
              <div key={file.path} className="text-sm text-gray-400">
                • {file.path}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Commit Button */}
      <button
        onClick={handleCommit}
        disabled={stagedCount === 0 || (!message.trim() && !(commitType && description))}
        className="w-full"
      >
        Commit {stagedCount > 0 && `(${stagedCount} file${stagedCount !== 1 ? 's' : ''})`}
      </button>
    </div>
  );
}
