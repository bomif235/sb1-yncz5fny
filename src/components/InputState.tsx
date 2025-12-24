import { motion } from 'framer-motion';
import { Wand2, Lightbulb } from 'lucide-react';

interface InputStateProps {
  prompt: string;
  onPromptChange: (value: string) => void;
  onGenerate: () => void;
  isLoading: boolean;
}

const suggestions = [
  'A beautiful todo app with categories and due dates',
  'A weather dashboard with animated icons',
  'A recipe finder with search and favorites',
  'A habit tracker with streaks and stats',
];

export function InputState({ prompt, onPromptChange, onGenerate, isLoading }: InputStateProps) {
  return (
    <div className="min-h-screen bg-[#08080c] pt-24 pb-16 px-6 flex flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-3xl relative z-10"
      >
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1, duration: 0.5 }}
            className="mb-8"
          >
            <img
              src="/screenshot_2025-12-24_at_18.02.58.png"
              alt="Ship It - Powered by AppDuck AI"
              className="h-32 md:h-40 mx-auto object-contain"
            />
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-3xl md:text-4xl font-bold text-white mb-4 tracking-tight"
          >
            What do you want to{' '}
            <span className="bg-gradient-to-r from-cyan-400 to-emerald-400 bg-clip-text text-transparent">
              build?
            </span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-lg text-zinc-500"
          >
            Describe your app idea and we'll generate it instantly
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="relative"
        >
          <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500/20 to-emerald-500/20 rounded-3xl blur-xl" />
          <div className="relative bg-zinc-900/80 backdrop-blur-xl rounded-2xl border border-white/[0.08] overflow-hidden shadow-2xl shadow-black/50">
            <textarea
              value={prompt}
              onChange={(e) => onPromptChange(e.target.value)}
              placeholder="Describe your app in detail..."
              className="w-full h-48 p-6 text-lg text-white placeholder-zinc-600 bg-transparent resize-none focus:outline-none"
              disabled={isLoading}
            />
            <div className="px-6 py-4 bg-zinc-800/50 border-t border-white/[0.06] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                  <span className="text-sm text-emerald-400 font-semibold">$2.50</span>
                  <span className="text-xs text-emerald-500/70">USDC</span>
                </div>
                <span className="text-sm text-zinc-600">per generation</span>
              </div>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onGenerate}
                disabled={!prompt.trim() || isLoading}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-emerald-500 text-white font-semibold rounded-xl shadow-lg shadow-cyan-500/20 disabled:opacity-40 disabled:cursor-not-allowed transition-all hover:shadow-xl hover:shadow-cyan-500/30"
              >
                <Wand2 className="w-5 h-5" />
                Generate App
              </motion.button>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-10"
        >
          <div className="flex items-center gap-2 text-sm text-zinc-600 mb-4">
            <Lightbulb className="w-4 h-4 text-amber-500/60" />
            <span>Need inspiration? Try one of these:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((suggestion, index) => (
              <motion.button
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + index * 0.1 }}
                whileHover={{ scale: 1.02, borderColor: 'rgba(34, 211, 238, 0.3)' }}
                whileTap={{ scale: 0.98 }}
                onClick={() => onPromptChange(suggestion)}
                className="px-4 py-2.5 bg-zinc-900/60 backdrop-blur-sm border border-white/[0.06] rounded-xl text-sm text-zinc-400 hover:text-cyan-400 hover:bg-zinc-800/60 transition-all"
              >
                {suggestion}
              </motion.button>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
