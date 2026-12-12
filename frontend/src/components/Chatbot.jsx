import { useEffect, useRef, useState } from 'react';
import { MessageSquare, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { fetchHealth, sendChatMessage } from '../services/api';

const SUGGESTED_QUESTIONS = [
  'What chocolate products do you offer?',
  'Which pastries are available?',
  'What are the delivery charges?',
  'How much do I need to order for free delivery?',
  'Tell me about CraveCart.',
  'How does checkout work?',
];

const INITIAL_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  text: 'Welcome to CraveCart AI. Ask me about our menu, INR prices, listed ingredients, delivery charges, or how demo checkout works. I answer strictly from the CraveCart knowledge base.',
  sources: [],
};

export default function Chatbot({ mode = 'floating', isOpen = false, onOpen, onClose }) {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [statusLabel, setStatusLabel] = useState('RAG Assistant');
  const [errorBanner, setErrorBanner] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    if (mode === 'floating' && !isOpen) return;
    let active = true;
    fetchHealth()
      .then((data) => {
        if (!active) return;
        if (data.generationConfigured) {
          setStatusLabel(`Grounded RAG • ${data.provider || 'LLM Active'}`);
        } else {
          setStatusLabel('Retrieval Ready • Generation Not Configured');
        }
        setErrorBanner('');
      })
      .catch(() => {
        if (!active) return;
        setStatusLabel('Backend Offline');
      });
    return () => {
      active = false;
    };
  }, [mode, isOpen]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSend = async (rawText) => {
    const query = rawText.trim();
    if (!query || isLoading) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: query, sources: [] };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);
    setErrorBanner('');

    try {
      const data = await sendChatMessage(query);
      const botMsg = {
        id: `b-${Date.now()}`,
        role: 'assistant',
        text: data.answer || 'No response received.',
        sources: Array.isArray(data.sources) ? data.sources : [],
        generationConfigured: data.generationConfigured,
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      setErrorBanner('Unable to reach the CraveCart AI backend. Please verify the FastAPI server is running.');
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: `I could not connect to the CraveCart RAG API (${err.message}).`,
          sources: [],
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearConversation = () => {
    setMessages([INITIAL_MESSAGE]);
    setErrorBanner('');
  };

  const chatBody = (
    <div
      className={`flex flex-col overflow-hidden border border-borderSoft bg-cream ${
        mode === 'embedded'
          ? 'h-[620px] w-full rounded-3xl shadow-md'
          : 'fixed bottom-20 right-4 z-50 h-[min(580px,78dvh)] w-[min(420px,calc(100vw-2rem))] rounded-3xl shadow-2xl sm:right-6'
      }`}
      role={mode === 'floating' ? 'dialog' : undefined}
      aria-label="CraveCart AI Assistant"
    >
      <div className="flex items-center justify-between gap-3 bg-choco-dark px-5 py-3.5 text-cream">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-caramel-light" />
            <h3 className="font-display text-lg font-bold">CraveCart AI</h3>
          </div>
          <p className="text-[11px] text-caramel-light">{statusLabel}</p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={clearConversation}
            title="Clear conversation"
            aria-label="Clear conversation"
            className="flex h-8 w-8 items-center justify-center rounded-full border border-cream/25 text-cream transition hover:bg-cream/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          {mode === 'floating' && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close CraveCart AI"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-cream/25 text-cream transition hover:bg-cream/10"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {errorBanner && (
        <div className="border-b border-[#e4b8b3] bg-[#fdf1ef] px-4 py-2 text-xs font-medium text-[#b9382c]">
          {errorBanner}
        </div>
      )}

      <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
              msg.role === 'user'
                ? 'ml-auto bg-choco text-cream'
                : 'mr-auto border border-borderSoft bg-white text-choco-dark'
            }`}
          >
            <p className="whitespace-pre-line">{msg.text}</p>

            {msg.role === 'assistant' && msg.sources?.length > 0 && (
              <div className="mt-2.5 border-t border-cream-alt pt-2">
                <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-wider text-muted">
                  Retrieved Sources
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {msg.sources.map((src) => (
                    <span
                      key={src.chunkId || src.sourceId}
                      className="rounded-full bg-cream-alt px-2.5 py-0.5 text-[11px] font-semibold text-choco-mid"
                    >
                      {src.title}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="mr-auto max-w-[75%] rounded-2xl border border-borderSoft bg-white px-4 py-3 text-xs font-medium text-muted">
            Retrieving CraveCart knowledge base...
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="flex flex-wrap gap-1.5 border-t border-borderSoft bg-cream px-4 py-2.5">
        {SUGGESTED_QUESTIONS.slice(0, mode === 'embedded' ? 6 : 4).map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => handleSend(q)}
            className="rounded-full border border-borderSoft bg-white px-2.5 py-1 text-[11px] font-semibold text-choco-mid transition hover:border-caramel hover:bg-cream-alt"
          >
            {q}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(input);
        }}
        className="flex items-center gap-2 border-t border-borderSoft bg-white px-4 py-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about menu, ingredients, delivery..."
          aria-label="Ask CraveCart AI"
          maxLength={400}
          className="flex-1 rounded-full border border-borderSoft bg-cream px-4 py-2 text-sm outline-none focus:border-choco"
        />
        <button
          type="submit"
          disabled={isLoading || !input.trim()}
          className="inline-flex items-center gap-1.5 rounded-full bg-choco px-4 py-2 text-xs font-semibold text-cream transition hover:bg-choco-dark disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" />
          Ask
        </button>
      </form>
    </div>
  );

  if (mode === 'embedded') return chatBody;

  return (
    <>
      <button
        type="button"
        onClick={() => (isOpen ? onClose() : onOpen())}
        aria-label="Toggle CraveCart AI Assistant"
        aria-expanded={isOpen}
        className="fixed bottom-5 right-4 z-40 inline-flex items-center gap-2 rounded-full border border-cream/20 bg-choco-dark px-5 py-3 text-sm font-semibold text-cream shadow-xl transition hover:-translate-y-0.5 hover:bg-choco sm:right-6"
      >
        <MessageSquare className="h-4 w-4 text-caramel-light" />
        <span>CraveCart AI</span>
      </button>

      {isOpen && chatBody}
    </>
  );
}
