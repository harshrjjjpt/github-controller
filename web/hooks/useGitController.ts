'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  WebviewMessage,
  ExtensionMessage,
  ExtensionStatusMessage,
  ExtensionErrorMessage,
  ExtensionConflictsMessage,
  ExtensionBranchesMessage,
  GitStatus,
  ConflictFile,
  BranchInfo,
} from '@github-controller/shared';

declare global {
  interface Window {
    vscode?: {
      postMessage: (message: WebviewMessage) => void;
      getState: () => any;
      setState: (state: any) => void;
    };
  }
}

export function useGitController() {
  const [status, setStatus] = useState<GitStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [conflicts, setConflicts] = useState<ConflictFile[]>([]);
  const [branches, setBranches] = useState<BranchInfo[]>([]);

  const sendMessage = useCallback((message: WebviewMessage) => {
    if (window.vscode) {
      window.vscode.postMessage(message);
    } else {
      // Running in browser (dev mode) - just log for now
      console.log('[Dev Mode] Would send message:', message);
      // In dev mode, simulate some responses for testing
      if (message.type === 'git:status') {
        // Simulate a mock status response
        setTimeout(() => {
          setStatus({
            currentBranch: 'main',
            isClean: true,
            ahead: 0,
            behind: 0,
            modified: [],
            staged: [],
            untracked: [],
            deleted: [],
            conflicts: [],
          });
        }, 100);
      }
    }
  }, []);

  useEffect(() => {
    // Notify extension that webview is ready (only in VS Code)
    if (window.vscode) {
      window.vscode.postMessage({ type: 'webview:ready' });
    }

    // Listen for messages from extension
    const handleMessage = (event: MessageEvent) => {
      // In VS Code webview, messages come from the extension
      // In browser dev mode, we can simulate or ignore
      if (!window.vscode && event.origin !== window.location.origin) {
        return; // Ignore messages not from VS Code in dev mode
      }

      const message: ExtensionMessage = event.data;

      switch (message.type) {
        case 'extension:status':
          setStatus((message as ExtensionStatusMessage).status);
          setError(null);
          break;

        case 'extension:error':
          setError((message as ExtensionErrorMessage).error);
          break;

        case 'extension:conflicts':
          setConflicts((message as ExtensionConflictsMessage).conflicts);
          break;

        case 'extension:branches':
          setBranches((message as ExtensionBranchesMessage).branches);
          break;

        default:
          console.warn('Unknown message type:', message.type);
      }
    };

    window.addEventListener('message', handleMessage);

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  return {
    status,
    error,
    conflicts,
    branches,
    sendMessage,
  };
}
