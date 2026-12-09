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
    'app/src/main/java/com/clipvault/app/ui/theme/Theme.kt'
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
    <div className="rounded-2xl border border-[#00E5FF]/25 neon-glass overflow-hidden grid grid-cols-1 lg:grid-cols-12">
      {/* File Tree Sidebar */}
      <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-[#00E5FF]/15 bg-[#070C1B]/65 p-4 max-h-[600px] overflow-y-auto studio-scroll">
        <div className="space-y-5">
          {GROUPS.map((groupName) => {
            const files = KOTLIN_PROJECT_FILES.filter((f) => f.group === groupName);
            if (files.length === 0) return null;
            return (
              <div key={groupName} className="space-y-1.5">
                <p className="px-2.5 text-xs font-semibold text-[#7E92BA]">{groupName}</p>
                <div className="space-y-1">
                  {files.map((file) => {
                    const isSelected = file.path === activeFile.path;
                    return (
                      <button
                        key={file.path}
                        type="button"
                        onClick={() => setSelectedPath(file.path)}
                        className={`w-full min-h-[40px] px-2.5 py-2 rounded-xl text-left flex items-center gap-2.5 text-xs transition-colors border ${
                          isSelected
                            ? 'bg-[#00E5FF]/14 border-[#00E5FF]/45 text-[#A5F5FF]'
                            : 'border-transparent text-[#B4C3DF] hover:bg-white/[0.06] hover:text-white'
                        }`}
                      >
                        <FileCode2
                          className={`w-4 h-4 shrink-0 ${
                            isSelected ? 'text-[#00E5FF]' : 'text-[#7E92BA]'
                          }`}
                        />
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
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 border-b border-[#00E5FF]/15 bg-[#091024]/70">
          <div className="min-w-0">
            <p className="font-mono text-xs text-[#F3F7FF] truncate">{activeFile.path}</p>
            <p className="text-xs text-[#9BB0D4] mt-0.5">{activeFile.summary}</p>
          </div>
          <button
            type="button"
            onClick={handleCopyFile}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-[#00FF9D]/40 bg-[#00FF9D]/10 hover:bg-[#00FF9D]/18 text-xs font-semibold text-[#00FF9D] flex items-center gap-2 shrink-0 whitespace-nowrap transition-colors"
          >
            {copiedPath === activeFile.path ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#00FF9D]" />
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

        <div className="h-[520px] overflow-auto studio-scroll bg-[#050814]/85 p-4 font-mono text-[12.5px] leading-relaxed">
          <table className="w-full border-collapse">
            <tbody>
              {lines.map((line, idx) => (
                <tr key={idx} className="hover:bg-[#00E5FF]/[0.04]">
                  <td className="pr-4 text-right select-none text-[#4D6188] tabular-nums w-10 align-top">
                    {idx + 1}
                  </td>
                  <td className="text-[#DDE7FA] whitespace-pre">{line || ' '}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
