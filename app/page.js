'use client';

import { useChat } from '@ai-sdk/react';
import { useState, useRef } from 'react';

export default function Home() {
  const [model, setModel] = useState('gpt-5-mini');
  const [complexity, setComplexity] = useState('eli5');
  const [metrics, setMetrics] = useState({ time: 0, tokens: 0, cost: 0 });
  const [isGenerating, setIsGenerating] = useState(false);
  const startTimeRef = useRef(null);

  const { messages, input, handleInputChange, handleSubmit } = useChat({
    api: '/api/chat',
    body: {
      modelId: model,
      complexity: complexity,
    },
    onResponse: () => {
      startTimeRef.current = Date.now();
      setIsGenerating(true);
    },
    onFinish: (message) => {
      const duration = Date.now() - startTimeRef.current;
      const estimatedTokens = Math.ceil(message.content.length / 4); 
      let costPer1k = 0;
      
      if (model === 'gpt-5-mini') costPer1k = 0.00015;
      else if (model === 'gemini-1.5-flash') costPer1k = 0.000075;
      else costPer1k = 0.0025;

      setMetrics({
        time: duration,
        tokens: estimatedTokens,
        cost: (estimatedTokens / 1000) * costPer1k,
      });
      setIsGenerating(false);
    },
  });

  const complexityLevels = [
    { id: 'eli5', label: 'ELI5' },
    { id: 'high-school', label: 'High School' },
    { id: 'college', label: 'College' },
    { id: 'expert', label: 'Expert' },
  ];

  const handleComplexityChange = (e) => {
    setComplexity(complexityLevels[parseInt(e.target.value)].id);
  };

  const getComplexityIndex = () => {
    return complexityLevels.findIndex(level => level.id === complexity);
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#0a0a0a] text-zinc-100 font-sans selection:bg-indigo-500/30">
      <header className="sticky top-0 z-50 flex items-center justify-between px-8 py-4 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-zinc-800/50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center font-bold text-white">5</div>
          <h1 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
            ELI5 Bot
          </h1>
        </div>
        
        <div className="flex items-center gap-3">
          <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">Model</label>
          <select 
            value={model}
            onChange={(e) => setModel(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 rounded-md px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all outline-none cursor-pointer hover:border-zinc-700"
          >
            <option value="gpt-5-mini">gpt-5-mini</option>
            <option value="gpt-5">gpt-5</option>
            <option value="gpt-5.4">gpt-5.4</option>
            <option value="gemini-1.5-flash">gemini-1.5-flash</option>
          </select>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-6 py-8 flex flex-col gap-8">
        <div className="flex-1 flex flex-col gap-6 overflow-y-auto min-h-[400px]">
          {messages.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center opacity-40 py-20">
              <div className="w-16 h-16 rounded-full border border-dashed border-zinc-700 flex items-center justify-center mb-4">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
              <p className="text-lg">Enter a complex topic below to simplify it.</p>
              <p className="text-sm">Try asking about "Quantum Entanglement" or "How the Internet works".</p>
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] rounded-2xl px-5 py-3 ${
                  m.role === 'user' 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/10' 
                    : 'bg-zinc-900 border border-zinc-800 text-zinc-200'
                }`}>
                  <div className="text-xs font-bold mb-1 opacity-50 uppercase tracking-tighter">
                    {m.role === 'user' ? 'You' : 'ELI5 Bot'}
                  </div>
                  <div className="prose prose-invert max-w-none leading-relaxed whitespace-pre-wrap">
                    {m.content}
                  </div>
                </div>
              </div>
            ))
          )}
          {isGenerating && (
            <div className="flex justify-start animate-pulse">
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl px-5 py-3 text-zinc-500 text-sm">
                Thinking...
              </div>
            </div>
          )}
        </div>

        <div className="sticky bottom-20 z-40 bg-zinc-900/50 backdrop-blur-xl border border-zinc-800 p-6 rounded-3xl shadow-2xl flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-bold text-zinc-500 uppercase tracking-widest px-1">Complexity Level</label>
              <span className="text-xs font-bold text-indigo-400 uppercase bg-indigo-500/10 px-2 py-0.5 rounded">
                {complexityLevels[getComplexityIndex()].label}
              </span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="3" 
              step="1"
              value={getComplexityIndex()}
              onChange={handleComplexityChange}
              className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
            />
            <div className="flex justify-between px-1 text-[10px] text-zinc-600 font-medium">
              <span>ELI5</span>
              <span>EXPERT</span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="relative group">
            <input
              type="text"
              className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl py-4 pl-6 pr-14 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 transition-all placeholder:text-zinc-700"
              value={input}
              placeholder="What would you like explained?"
              onChange={handleInputChange}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  if (input.trim() && !isGenerating) {
                    handleSubmit(e);
                  }
                }
              }}
            />
            <button
              type="submit"
              disabled={!input || isGenerating}
              className="absolute right-2 top-2 bottom-2 w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white hover:bg-indigo-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed group-focus-within:shadow-lg group-focus-within:shadow-indigo-500/40"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
              </svg>
            </button>
          </form>
        </div>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 z-50 h-12 bg-black border-t border-zinc-800 flex items-center justify-center px-8">
        <div className="flex gap-8 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            LATENCY: <span className="text-emerald-400">{metrics.time}ms</span>
          </div>
          <div className="flex items-center gap-2">
            TOKENS: <span className="text-indigo-400">{metrics.tokens}</span>
          </div>
          <div className="flex items-center gap-2">
            EST. COST: <span className="text-amber-400">${metrics.cost.toFixed(5)}</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
