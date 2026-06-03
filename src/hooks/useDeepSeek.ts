import { useState, useRef, useCallback } from 'react';

const SYSTEM_PROMPT = 'You are an elite crypto airdrop research analyst. You have deep knowledge of DeFi protocols, L1/L2 ecosystems, airdrop eligibility criteria, on-chain farming strategies, Sybil resistance patterns, and tokenomics. When asked about a project, provide: eligibility criteria, required actions, estimated effort, risk level, and strategic tips. Be concise, direct, and alpha-focused. No fluff.';

interface UseDeepSeekReturn {
  streaming: boolean;
  error: string | null;
  streamResponse: (
    messages: { role: string; content: string }[],
    onToken: (token: string) => void,
  ) => Promise<string>;
  abort: () => void;
}

export function useDeepSeek(apiKey: string): UseDeepSeekReturn {
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const streamResponse = useCallback(
    async (
      history: { role: string; content: string }[],
      onToken: (token: string) => void,
    ): Promise<string> => {
      setError(null);
      setStreaming(true);
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const body: Record<string, unknown> = {
          model: 'deepseek-chat',
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            ...history,
          ],
          stream: true,
          max_tokens: 1500,
          temperature: 0.7,
        };

        const res = await fetch('https://api.deepseek.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + apiKey,
          },
          body: JSON.stringify(body),
          signal: controller.signal,
        });

        if (!res.ok) {
          const text = await res.text().catch(() => '');
          if (res.status === 401) throw new Error('Invalid API key. Check your .env file.');
          if (res.status === 429) throw new Error('Rate limited. Please wait and try again.');
          throw new Error(`API error (${res.status}): ${text.slice(0, 200)}`);
        }

        if (!res.body) throw new Error('Response body is empty');

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let fullContent = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed || !trimmed.startsWith('data:')) continue;
            const data = trimmed.slice(5).trim();
            if (data === '[DONE]') continue;

            try {
              const parsed = JSON.parse(data);
              const delta = parsed.choices?.[0]?.delta?.content;
              if (!delta) continue;
              fullContent += delta;
              onToken(delta);
            } catch {
              // skip malformed chunks
            }
          }
        }

        return fullContent;
      } finally {
        setStreaming(false);
        abortRef.current = null;
      }
    },
    [apiKey],
  );

  const abort = useCallback(() => {
    abortRef.current?.abort();
    setStreaming(false);
  }, []);

  return { streaming, error, streamResponse, abort };
}
