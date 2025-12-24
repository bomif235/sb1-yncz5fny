import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const phases = [
  { id: 1, label: 'Analyzing requirements', detail: 'Understanding your vision' },
  { id: 2, label: 'Designing architecture', detail: 'Structuring components' },
  { id: 3, label: 'Generating code', detail: 'Writing React components' },
  { id: 4, label: 'Styling interface', detail: 'Applying Tailwind CSS' },
  { id: 5, label: 'Optimizing output', detail: 'Final polish' },
];

const insights = [
  "Claude Opus 4 is analyzing your requirements",
  "Generating production-ready React code",
  "Applying modern UI design patterns",
  "Building responsive layouts",
  "Implementing smooth interactions",
  "Optimizing for performance",
  "Crafting accessible components",
  "Adding thoughtful micro-details",
];

export function GeneratingState() {
  const [activePhase, setActivePhase] = useState(0);
  const [progress, setProgress] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [insight, setInsight] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setInsight(i => (i + 1) % insights.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setActivePhase(p => p < phases.length - 1 ? p + 1 : p);
    }, 12000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress(p => {
        if (p >= 95) return p;
        const rate = p < 20 ? 1.2 : p < 50 ? 0.8 : p < 80 ? 0.4 : 0.15;
        return Math.min(p + rate, 95);
      });
    }, 200);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return m > 0 ? `${m}:${sec.toString().padStart(2, '0')}` : `${sec}s`;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen flex items-center justify-center bg-[#09090b] relative overflow-hidden"
    >
      <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-zinc-800/20 via-transparent to-transparent" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-gradient-to-b from-blue-500/[0.03] to-transparent rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-lg px-6 relative z-10">
        <div className="text-center mb-12">
          <div className="relative w-20 h-20 mx-auto mb-8">
            <motion.div
              className="absolute inset-0 rounded-2xl border border-zinc-700/50"
              animate={{ rotate: 360 }}
              transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
            />
            <motion.div
              className="absolute inset-1 rounded-xl border border-zinc-600/30"
              animate={{ rotate: -360 }}
              transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
            />
            <div className="absolute inset-2 rounded-lg bg-gradient-to-br from-zinc-800 to-zinc-900 flex items-center justify-center">
              <div className="relative">
                <motion.div
                  className="w-8 h-8 rounded-md bg-gradient-to-br from-white to-zinc-400"
                  animate={{ scale: [1, 1.08, 1] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.div
                  className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-emerald-500"
                  animate={{ scale: [1, 1.2, 1], opacity: [1, 0.8, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              </div>
            </div>
          </div>

          <h1 className="text-2xl font-semibold text-white mb-2 tracking-tight">
            Creating your application
          </h1>
          <p className="text-zinc-500 text-sm font-medium tabular-nums">
            {formatTime(elapsed)} elapsed
          </p>
        </div>

        <div className="bg-zinc-900/60 backdrop-blur-sm rounded-xl border border-zinc-800/60 p-5 mb-6">
          <div className="space-y-1">
            {phases.map((phase, idx) => {
              const done = idx < activePhase;
              const active = idx === activePhase;

              return (
                <motion.div
                  key={phase.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors duration-300 ${
                    active ? 'bg-zinc-800/60' : ''
                  }`}
                >
                  <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                    {done ? (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center"
                      >
                        <svg className="w-3 h-3 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </motion.div>
                    ) : active ? (
                      <div className="w-5 h-5 rounded-full border-2 border-white/80 border-t-transparent animate-spin" />
                    ) : (
                      <div className="w-1.5 h-1.5 rounded-full bg-zinc-700" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className={`text-sm font-medium transition-colors duration-300 ${
                      done ? 'text-zinc-600' : active ? 'text-white' : 'text-zinc-600'
                    }`}>
                      {phase.label}
                    </span>
                    {active && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="text-xs text-zinc-500 mt-0.5"
                      >
                        {phase.detail}
                      </motion.p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div className="mb-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-medium text-zinc-400">{Math.round(progress)}%</span>
            <span className="text-xs text-zinc-600">~60-90s typical</span>
          </div>
          <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-zinc-400 to-white rounded-full"
              style={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        <div className="text-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={insight}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.3 }}
              className="text-sm text-zinc-500"
            >
              {insights[insight]}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="mt-10 pt-6 border-t border-zinc-800/50 text-center">
          <p className="text-xs text-zinc-600">
            Powered by Claude Opus 4
          </p>
        </div>
      </div>
    </motion.div>
  );
}
