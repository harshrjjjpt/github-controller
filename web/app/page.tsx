'use client';

import { useEffect, useState } from 'react';
import { Dashboard } from '@/components/Dashboard';
import { ChangesView } from '@/components/ChangesView';
import { CommitPanel } from '@/components/CommitPanel';
import { BranchManager } from '@/components/BranchManager';
import { ConflictResolver } from '@/components/ConflictResolver';
import { useGitController } from '@/hooks/useGitController';
import { DevBanner } from './dev-banner';
import { GitStatus, ConflictFile } from '@github-controller/shared';

export default function Home() {
  const { status, sendMessage, error } = useGitController();
  const [activeView, setActiveView] = useState<'dashboard' | 'changes' | 'commit' | 'branches' | 'conflicts'>('dashboard');
  const [conflicts, setConflicts] = useState<ConflictFile[]>([]);

  useEffect(() => {
    // Request initial status
    sendMessage({ type: 'git:status' });
  }, [sendMessage]);

  useEffect(() => {
    if (status?.conflicts && status.conflicts.length > 0) {
      setConflicts(status.conflicts);
      setActiveView('conflicts');
    }
  }, [status]);

  // Show dev mode indicator if not in VS Code
  const isDevMode = typeof window !== 'undefined' && !window.vscode;

  if (error) {
    return (
      <div className="p-4">
        <div className="bg-red-900/20 border border-red-500 rounded p-4">
          <p className="text-red-400">Error: {error}</p>
        </div>
      </div>
    );
  }

  if (isDevMode && !status) {
    return (
      <div className="p-4">
        <div className="bg-yellow-900/20 border border-yellow-500 rounded p-4 mb-4">
          <p className="text-yellow-400 font-semibold mb-2">Development Mode</p>
          <p className="text-yellow-300 text-sm">
            Running in browser. Git operations require VS Code extension.
            <br />
            UI is loading with mock data for preview...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen">
      <DevBanner />
      {/* Navigation */}
      <nav className="border-b border-vscode-border p-2 flex gap-2">
        <button
          onClick={() => setActiveView('dashboard')}
          className={activeView === 'dashboard' ? 'opacity-100' : 'opacity-60'}
        >
          Dashboard
        </button>
        <button
          onClick={() => setActiveView('changes')}
          className={activeView === 'changes' ? 'opacity-100' : 'opacity-60'}
        >
          Changes
        </button>
        <button
          onClick={() => setActiveView('commit')}
          className={activeView === 'commit' ? 'opacity-100' : 'opacity-60'}
        >
          Commit
        </button>
        <button
          onClick={() => setActiveView('branches')}
          className={activeView === 'branches' ? 'opacity-100' : 'opacity-60'}
        >
          Branches
        </button>
        {conflicts.length > 0 && (
          <button
            onClick={() => setActiveView('conflicts')}
            className={activeView === 'conflicts' ? 'opacity-100 bg-orange-600' : 'opacity-60 bg-orange-600/50'}
          >
            Conflicts ({conflicts.length})
          </button>
        )}
      </nav>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        {activeView === 'dashboard' && status && (
          <Dashboard status={status} onRefresh={() => sendMessage({ type: 'git:status' })} />
        )}
        {activeView === 'changes' && status && (
          <ChangesView status={status} onAction={sendMessage} />
        )}
        {activeView === 'commit' && status && (
          <CommitPanel status={status} onCommit={sendMessage} />
        )}
        {activeView === 'branches' && (
          <BranchManager />
        )}
        {activeView === 'conflicts' && conflicts.length > 0 && (
          <ConflictResolver conflicts={conflicts} onResolve={sendMessage} />
        )}
      </div>
    </div>
  );
}
