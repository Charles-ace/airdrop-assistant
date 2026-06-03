import { useState } from 'react';
import { ChevronRight, ChevronLeft, Zap } from 'lucide-react';

interface QuickPromptsProps {
  onPrompt: (text: string) => void;
}

const prompts = [
  { label: 'Top 5 airdrop opportunities right now', text: 'What are the top 5 airdrop opportunities right now?' },
  { label: 'Avoid Sybil detection', text: 'How do I avoid Sybil detection?' },
  { label: 'Chains with upcoming airdrops', text: 'What chains have upcoming airdrops?' },
  { label: 'Minimum wallet activity', text: "What's the minimum wallet activity needed for most airdrops?" },
];

export function QuickPrompts({ onPrompt }: QuickPromptsProps) {
  const [open, setOpen] = useState(false);
  const [custom, setCustom] = useState('');

  return (
    <>
      {open && (
        <div className="w-64 bg-[#0D0D0F] border-l border-[#1f1f22] flex flex-col shrink-0">
          <div className="h-14 flex items-center justify-between px-4 border-b border-[#1f1f22]">
            <span className="text-xs font-semibold tracking-wide text-gray-400 uppercase">Quick Alpha</span>
            <button onClick={() => setOpen(false)} className="text-gray-500 hover:text-gray-300">
              <ChevronRight size={16} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {prompts.map((p, i) => (
              <button
                key={i}
                onClick={() => onPrompt(p.text)}
                className="w-full text-left text-xs px-3 py-2.5 rounded-lg bg-[#16161A] text-gray-300 hover:bg-[#1f1f22] transition-colors leading-relaxed"
              >
                {p.label}
              </button>
            ))}
            <div className="pt-2 border-t border-[#1f1f22]">
              <div className="flex gap-2">
                <input
                  value={custom}
                  onChange={e => setCustom(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && custom.trim()) { onPrompt('Analyze this project: ' + custom.trim()); setCustom(''); } }}
                  placeholder="Analyze project..."
                  className="flex-1 bg-[#16161A] border border-[#2a2a2e] rounded-lg px-2.5 py-2 text-xs text-gray-200 placeholder-gray-500 outline-none focus:border-[#3B82F6]"
                />
                <button
                  onClick={() => { if (custom.trim()) { onPrompt('Analyze this project: ' + custom.trim()); setCustom(''); } }}
                  className="bg-[#3B82F6] text-white rounded-lg px-2.5 flex items-center justify-center hover:bg-[#2563eb] transition-colors"
                >
                  <Zap size={14} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="absolute right-0 top-1/2 -translate-y-1/2 bg-[#16161A] border border-[#1f1f22] border-r-0 rounded-l-lg p-2 text-gray-500 hover:text-[#3B82F6] z-10"
          title="Open Quick Alpha"
        >
          <ChevronLeft size={16} />
        </button>
      )}
    </>
  );
}
