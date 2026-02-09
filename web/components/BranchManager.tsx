'use client';

import { useState, useEffect } from 'react';
import { WebviewMessage, BranchInfo } from '@github-controller/shared';
import { useGitController } from '@/hooks/useGitController';

export function BranchManager() {
  const { branches, sendMessage } = useGitController();
  const [newBranchName, setNewBranchName] = useState('');
  const [showCreateForm, setShowCreateForm] = useState(false);

  useEffect(() => {
    // Request branch list
    sendMessage({ type: 'git:branch' });
  }, [sendMessage]);

  const handleCreateBranch = () => {
    if (newBranchName.trim()) {
      sendMessage({
        type: 'git:createBranch',
        name: newBranchName.trim(),
      });
      setNewBranchName('');
      setShowCreateForm(false);
      // Refresh branch list
      setTimeout(() => sendMessage({ type: 'git:branch' }), 500);
    }
  };

  const handleCheckout = (branch: string) => {
    sendMessage({
      type: 'git:checkout',
      branch,
    });
    // Refresh branch list
    setTimeout(() => sendMessage({ type: 'git:branch' }), 500);
  };

  const handleDeleteBranch = (branch: string) => {
    if (confirm(`Delete branch "${branch}"?`)) {
      sendMessage({
        type: 'git:deleteBranch',
        name: branch,
      });
      // Refresh branch list
      setTimeout(() => sendMessage({ type: 'git:branch' }), 500);
    }
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Branches</h2>
        <button onClick={() => setShowCreateForm(!showCreateForm)}>
          {showCreateForm ? 'Cancel' : 'Create Branch'}
        </button>
      </div>

      {/* Create Branch Form */}
      {showCreateForm && (
        <div className="border border-vscode-border rounded p-4 space-y-2">
          <label className="block font-medium">Branch Name</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={newBranchName}
              onChange={(e) => setNewBranchName(e.target.value)}
              placeholder="feature/new-feature"
              className="flex-1"
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleCreateBranch();
                }
              }}
            />
            <button onClick={handleCreateBranch} disabled={!newBranchName.trim()}>
              Create
            </button>
          </div>
        </div>
      )}

      {/* Branch List */}
      <div className="border border-vscode-border rounded">
        {branches.length > 0 ? (
          branches.map((branch) => (
            <div
              key={branch.name}
              className="flex items-center justify-between p-3 border-b border-vscode-border last:border-b-0 hover:bg-vscode-input-bg/50"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  {branch.current && (
                    <span className="text-xs bg-vscode-button-bg px-2 py-1 rounded">Current</span>
                  )}
                  <span className="font-medium">{branch.name}</span>
                </div>
                {branch.remote && (
                  <div className="text-xs text-gray-400 mt-1">
                    {branch.remote}
                    {branch.ahead > 0 && <span className="text-blue-400 ml-2">↑ {branch.ahead}</span>}
                    {branch.behind > 0 && <span className="text-orange-400 ml-2">↓ {branch.behind}</span>}
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                {!branch.current && (
                  <>
                    <button
                      onClick={() => handleCheckout(branch.name)}
                      className="text-xs"
                    >
                      Checkout
                    </button>
                    <button
                      onClick={() => handleDeleteBranch(branch.name)}
                      className="text-xs bg-red-600 hover:bg-red-700"
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        ) : (
          <div className="p-4 text-center text-gray-400">
            No branches found. Refresh to load branches.
          </div>
        )}
      </div>

    </div>
  );
}
