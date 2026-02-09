'use client';

import { useState } from 'react';
import { ConflictFile, WebviewMessage } from '@github-controller/shared';

interface ConflictResolverProps {
  conflicts: ConflictFile[];
  onResolve: (message: WebviewMessage) => void;
}

export function ConflictResolver({ conflicts, onResolve }: ConflictResolverProps) {
  const [selectedFile, setSelectedFile] = useState<ConflictFile | null>(
    conflicts.length > 0 ? conflicts[0] : null
  );
  const [selectedSection, setSelectedSection] = useState<number>(0);

  if (conflicts.length === 0) {
    return (
      <div className="p-4">
        <div className="bg-green-900/20 border border-green-500 rounded p-4">
          <p className="text-green-400">No conflicts detected</p>
        </div>
      </div>
    );
  }

  const currentSection = selectedFile?.sections[selectedSection];

  const handleResolve = (resolution: 'current' | 'incoming' | 'both') => {
    if (selectedFile) {
      onResolve({
        type: 'git:resolveConflict',
        file: selectedFile.path,
        resolution,
      });
    }
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-orange-400">
          Merge Conflicts ({conflicts.length} file{conflicts.length !== 1 ? 's' : ''})
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* File List */}
        <div className="border border-vscode-border rounded">
          <div className="p-2 border-b border-vscode-border font-medium">Conflicted Files</div>
          {conflicts.map((file) => (
            <div
              key={file.path}
              onClick={() => {
                setSelectedFile(file);
                setSelectedSection(0);
              }}
              className={`p-2 border-b border-vscode-border last:border-b-0 cursor-pointer hover:bg-vscode-input-bg/50 ${
                selectedFile?.path === file.path ? 'bg-vscode-input-bg' : ''
              }`}
            >
              <div className="text-sm">{file.path}</div>
              <div className="text-xs text-gray-400">{file.sections.length} conflict(s)</div>
            </div>
          ))}
        </div>

        {/* Conflict Resolution */}
        {selectedFile && currentSection && (
          <div className="border border-vscode-border rounded p-4 space-y-4">
            <div>
              <div className="text-sm font-medium mb-2">{selectedFile.path}</div>
              <div className="text-xs text-gray-400 mb-4">
                Conflict {selectedSection + 1} of {selectedFile.sections.length}
              </div>
            </div>

            {/* Section Navigation */}
            {selectedFile.sections.length > 1 && (
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedSection(Math.max(0, selectedSection - 1))}
                  disabled={selectedSection === 0}
                >
                  Previous
                </button>
                <button
                  onClick={() =>
                    setSelectedSection(
                      Math.min(selectedFile.sections.length - 1, selectedSection + 1)
                    )
                  }
                  disabled={selectedSection === selectedFile.sections.length - 1}
                >
                  Next
                </button>
              </div>
            )}

            {/* Side-by-side Diff */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs font-medium mb-2 text-blue-400">Current (HEAD)</div>
                <div className="bg-vscode-input-bg rounded p-2 text-xs font-mono max-h-48 overflow-auto">
                  {currentSection.current.map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>
                <button
                  onClick={() => handleResolve('current')}
                  className="mt-2 w-full text-xs"
                >
                  Use Current
                </button>
              </div>

              <div>
                <div className="text-xs font-medium mb-2 text-orange-400">Incoming</div>
                <div className="bg-vscode-input-bg rounded p-2 text-xs font-mono max-h-48 overflow-auto">
                  {currentSection.incoming.map((line, i) => (
                    <div key={i}>{line}</div>
                  ))}
                </div>
                <button
                  onClick={() => handleResolve('incoming')}
                  className="mt-2 w-full text-xs"
                >
                  Use Incoming
                </button>
              </div>
            </div>

            {/* Both Option */}
            <button
              onClick={() => handleResolve('both')}
              className="w-full"
            >
              Keep Both
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
