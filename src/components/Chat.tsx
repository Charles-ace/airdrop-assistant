import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Send, Trash2, RotateCcw } from 'lucide-react';
import type { Message } from '../types';

interface ChatProps {
  messages: Message[];
  streaming: boolean;
  error: string | null;
  onSend: (text: string) => void;
  onRetry: () => void;
  onClear: () => void;
}

export function Chat({ messages, streaming, error, onSend, onRetry, onClear }: ChatProps) {
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streaming]);

  useEffect(() => {
    if (!streaming) inputRef.current?.focus();
  }, [streaming]);

  const handleSend = () => {
    const text = input.trim();
    if (!text || streaming) return;
    setInput('');
    onSend(text);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="h-14 flex items-center justify-between px-5 border-b border-[#1f1f22] shrink-0">
        <span className="text-sm font-semibold text-gray-200">AI Research Chat</span>
        <div className="flex gap-2">
          <button
            onClick={onClear}
            disabled={messages.length === 0}
            className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-300 disabled:opacity-30 transition-colors"
          >
            <Trash2 size={14} /> Clear
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center text-gray-600">
            <div className="text-3xl mb-3 opacity-30">&#9889;</div>
            <p className="text-sm max-w-xs">Ask about any airdrop project, strategy, or ecosystem to get alpha.</p>
          </div>
        )}

        {messages.map(m => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[80%] md:max-w-[65%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-[#3B82F6] text-white rounded-br-md'
                  : 'bg-[#16161A] text-gray-200 rounded-bl-md border border-[#1f1f22]'
              }`}
            >
              {m.role === 'user' ? (
                <p className="whitespace-pre-wrap">{m.content}</p>
              ) : (
                <div className="prose prose-invert prose-sm max-w-none [&_code]:bg-[#0D0D0F] [&_code]:px-1 [&_code]:rounded [&_pre]:bg-[#0D0D0F] [&_pre]:border [&_pre]:border-[#1f1f22] [&_a]:text-[#3B82F6]">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content || (streaming ? '' : '...')}</ReactMarkdown>
                  {m.id === messages[messages.length - 1]?.id && streaming && (
                    <span className="inline-block w-2 h-4 bg-[#3B82F6] ml-0.5 animate-pulse" />
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {error && (
          <div className="flex flex-col items-center gap-2 py-3">
            <div className="bg-red-900/30 border border-red-800/40 rounded-lg px-4 py-2.5 text-xs text-red-400 text-center max-w-md">
              {error}
            </div>
            <button
              onClick={onRetry}
              className="flex items-center gap-1.5 text-xs text-[#3B82F6] hover:text-[#60a5fa] transition-colors"
            >
              <RotateCcw size={12} /> Retry
            </button>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="border-t border-[#1f1f22] p-3 md:p-4 shrink-0">
        <div className="flex gap-2 max-w-4xl mx-auto">
          <textarea
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            placeholder="Ask about any airdrop..."
            rows={1}
            className="flex-1 bg-[#16161A] border border-[#2a2a2e] rounded-xl px-4 py-2.5 text-sm text-gray-200 placeholder-gray-500 outline-none resize-none focus:border-[#3B82F6] transition-colors"
            style={{ minHeight: 42, maxHeight: 120 }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || streaming}
            className="bg-[#3B82F6] text-white rounded-xl px-4 flex items-center justify-center hover:bg-[#2563eb] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
