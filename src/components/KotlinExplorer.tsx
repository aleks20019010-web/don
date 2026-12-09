import React, { useMemo, useState } from 'react';
import { Check, Copy, FileCode2 } from 'lucide-react';
import { KOTLIN_PROJECT_FILES, KotlinSourceFile } from '../data/kotlinProject';

const GROUPS: KotlinSourceFile['group'][] = [
  'GitHub CI/CD',
  'Jetpack Compose UI',
  'Data & MediaStore',
  'Material You Theme',
  'Gradle & Manifest',
  'Docs',
];

export const KotlinExplorer: React.FC = () => {
  const [selectedPath, setSelectedPath] = useState<string>(
    'ClipVault-Android/app/src/main/java/com/clipvault/app/data/ClipboardLinkMonitor.kt'
  );
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const activeFile = useMemo(
    () => KOTLIN_PROJECT_FILES.find((f) => f.path === selectedPath) || KOTLIN_PROJECT_FILES[0],
    [selectedPath]
  );

  const lines = useMemo(() => activeFile.content.split('\n'), [activeFile.content]);

  const handleCopyFile = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedPath(activeFile.path);
      window.setTimeout(() => setCopiedPath(null), 2000);
    } catch {
      // Fallback ignored if clipboard write is blocked
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-[#151820] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      {/* File Tree Sidebar */}
      <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-white/10 bg-[#12141B] p-4 max-h-[600px] overflow-y-auto studio-scroll">
        <div className="space-y-5">
          {GROUPS.map((groupName) => {
            const files = KOTLIN_PROJECT_FILES.filter((f) => f.group === groupName);
            if (files.length === 0) return null;
            return (
              <div key={groupName} className="space-y-1.5">
                <p className="px-2.5 text-xs font-semibold text-[#9CA3B4]">{groupName}</p>
                <div className="space-y-1">
                  {files.map((file) => {
                    const isSelected = file.path === activeFile.path;
                    return (
                      <button
                        key={file.path}
                        type="button"
                        onClick={() => setSelectedPath(file.path)}
                        className={`w-full min-h-[40px] px-2.5 py-2 rounded-xl text-left flex items-center gap-2.5 text-xs transition-colors ${
                          isSelected
                            ? 'bg-[#4F378B]/60 text-[#EADDFF]'
                            : 'text-[#CAC4D0] hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <FileCode2 className="w-4 h-4 shrink-0 opacity-80" />
                        <span className="truncate font-medium">{file.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </aside>

      {/* Code Viewport */}
      <div className="lg:col-span-8 flex flex-col min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 border-b border-white/10 bg-[#171A23]">
          <div className="min-w-0">
            <p className="font-mono text-xs text-[#E6E1E5] truncate">{activeFile.path}</p>
            <p className="text-xs text-[#A3A8B8] mt-0.5">{activeFile.summary}</p>
          </div>
          <button
            type="button"
            onClick={handleCopyFile}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-white/12 bg-white/5 hover:bg-white/10 text-xs font-medium text-[#E6E1E5] flex items-center gap-2 shrink-0 whitespace-nowrap transition-colors"
          >
            {copiedPath === activeFile.path ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#A6D3B8]" />
                <span>Скопировано</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Копировать файл</span>
              </>
            )}
          </button>
        </div>

        <div className="h-[520px] overflow-auto studio-scroll bg-[#111319] p-4 font-mono text-[12.5px] leading-relaxed">
          <table className="w-full border-collapse">
            <tbody>
              {lines.map((line, idx) => (
                <tr key={idx} className="hover:bg-white/[0.03]">
                  <td className="pr-4 text-right select-none text-[#5F6575] tabular-nums w-10 align-top">
                    {idx + 1}
                  </td>
                  <td className="text-[#D9DCE6] whitespace-pre">{line || ' '}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
