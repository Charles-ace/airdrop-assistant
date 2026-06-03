import { useCallback, useRef, useState } from 'react';
import { Sidebar, type NavTab } from './components/Sidebar';
import { Chat } from './components/Chat';
import { Board } from './components/Board';
import { QuickPrompts } from './components/QuickPrompts';
import { useDeepSeek } from './hooks/useDeepSeek';
import { useLocalStorage } from './hooks/useLocalStorage';
import type { AirdropProject, Message } from './types';

function NotesView({ projects }: { projects: AirdropProject[] }) {
  if (projects.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-sm text-gray-600">
        No projects yet. Add some on the Board.
      </div>
    );
  }
  return (
    <div className="overflow-y-auto p-4 space-y-3">
      {projects.map(p => (
        <div key={p.id} className="bg-[#16161A] border border-[#1f1f22] rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="font-semibold text-sm text-gray-200">{p.projectName}</span>
            <span className="text-[10px] text-gray-500">({p.chain})</span>
            <span className="text-[10px] capitalize px-1.5 py-0.5 rounded bg-gray-800 text-gray-400">{p.column}</span>
          </div>
          {p.notes && <p className="text-xs text-gray-400 mb-2 whitespace-pre-wrap">{p.notes}</p>}
          {p.checklist.length > 0 && (
            <div className="space-y-1">
              {p.checklist.map(item => (
                <div key={item.id} className="flex items-center gap-2">
                  <span className={`text-xs ${item.done ? 'line-through text-gray-600' : 'text-gray-400'}`}>
                    {item.done ? '✓' : '○'} {item.text}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

export default function App() {
  const [activeNav, setActiveNav] = useState<NavTab>('chat');
  const [projects] = useLocalStorage<AirdropProject[]>('airdrop-projects', []);
  const [messages, setMessages] = useLocalStorage<Message[]>('airdrop-messages', []);
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const assistantIdRef = useRef<string | null>(null);

  const apiKey = import.meta.env.VITE_DEEPSEEK_API_KEY as string | undefined;
  const keyMissing = !apiKey || apiKey === 'YOUR_KEY_HERE' || apiKey === '';

  const deepseek = useDeepSeek(apiKey || '');

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || streaming) return;
    setError(null);

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: content.trim(),
      timestamp: Date.now(),
    };

    const assistantId = crypto.randomUUID();
    assistantIdRef.current = assistantId;
    const assistantMsg: Message = {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    };

    const updated = [...messages, userMsg, assistantMsg];
    setMessages(updated);
    setStreaming(true);

    const history = [...messages, userMsg].map(m => ({
      role: m.role,
      content: m.content,
    }));

    try {
      let accumulated = '';
      await deepseek.streamResponse(history, (token) => {
        accumulated += token;
        setMessages(prev =>
          prev.map(m => (m.id === assistantId ? { ...m, content: accumulated } : m)),
        );
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Something went wrong';
      setError(msg);
      setMessages(prev =>
        prev.map(m =>
          m.role === 'assistant' && m.content === '' && m.id === assistantIdRef.current
            ? { ...m, content: '⚠️ ' + msg }
            : m,
        ),
      );
    } finally {
      setStreaming(false);
      assistantIdRef.current = null;
    }
  }, [messages, streaming, deepseek, setMessages]);

  const handleRetry = useCallback(async () => {
    const lastAssistant = [...messages].reverse().find(m => m.role === 'assistant');
    if (!lastAssistant) return;
    const history = messages.slice(0, -1);
    setMessages(history);
    setError(null);

    const assistantId = crypto.randomUUID();
    assistantIdRef.current = assistantId;
    const updated = [...history, { ...lastAssistant, id: assistantId, content: '' }];
    setMessages(updated);
    setStreaming(true);

    try {
      let accumulated = '';
      await deepseek.streamResponse(
        history.map(m => ({ role: m.role, content: m.content })),
        (token) => {
          accumulated += token;
          setMessages(prev =>
            prev.map(m => (m.id === assistantId ? { ...m, content: accumulated } : m)),
          );
        },
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Something went wrong';
      setError(msg);
    } finally {
      setStreaming(false);
      assistantIdRef.current = null;
    }
  }, [messages, deepseek, setMessages]);

  const handleClear = useCallback(() => {
    setMessages([]);
    setError(null);
  }, [setMessages]);

  const handleBoardResearch = useCallback((name: string, chain: string) => {
    setActiveNav('chat');
    const prompt = `Give me the full airdrop strategy for ${name} on ${chain}`;
    sendMessage(prompt);
  }, [sendMessage]);

  const handlePrompt = useCallback((text: string) => {
    setActiveNav('chat');
    sendMessage(text);
  }, [sendMessage]);

  if (keyMissing) {
    return (
      <div className="h-screen bg-[#0D0D0F] flex items-center justify-center p-8">
        <div className="bg-[#16161A] border border-[#1f1f22] rounded-2xl p-8 max-w-md w-full text-center">
          <div className="text-4xl mb-4">&#9889;</div>
          <h1 className="text-lg font-semibold text-gray-200 mb-2">API Key Required</h1>
          <p className="text-sm text-gray-500 mb-4">
            Create a <code className="bg-[#0D0D0F] px-1.5 py-0.5 rounded text-[#3B82F6]">.env</code> file in the project root with:
          </p>
          <code className="block bg-[#0D0D0F] border border-[#1f1f22] rounded-lg px-4 py-3 text-sm text-[#3B82F6] font-mono mb-6">
            VITE_DEEPSEEK_API_KEY=your_key_here
          </code>
          <p className="text-xs text-gray-600">Get your key from the DeepSeek developer console.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#0D0D0F] flex overflow-hidden">
      <Sidebar active={activeNav} onNavigate={setActiveNav} />
      <main className="flex-1 flex flex-col min-w-0 relative">
        {activeNav === 'chat' && (
          <Chat
            messages={messages}
            streaming={streaming}
            error={error}
            onSend={sendMessage}
            onRetry={handleRetry}
            onClear={handleClear}
          />
        )}
        {activeNav === 'board' && (
          <Board onResearch={handleBoardResearch} />
        )}
        {activeNav === 'notes' && (
          <>
            <div className="h-14 flex items-center px-5 border-b border-[#1f1f22] shrink-0">
              <span className="text-sm font-semibold text-gray-200">Project Notes</span>
            </div>
            <NotesView projects={projects} />
          </>
        )}
        {activeNav === 'chat' && (
          <div className="absolute right-0 top-0 bottom-0 flex pointer-events-none">
            <div className="pointer-events-auto">
              <QuickPrompts onPrompt={handlePrompt} />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
