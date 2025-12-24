import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

interface CommandInputProps {
  onExecute: (prompt: string) => void;
  isProcessing: boolean;
}

export function CommandInput({ onExecute, isProcessing }: CommandInputProps) {
  const [prompt, setPrompt] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey && prompt.trim() && !isProcessing) {
      e.preventDefault();
      onExecute(prompt);
    }
  };

  const handleSubmit = () => {
    if (prompt.trim() && !isProcessing) {
      onExecute(prompt);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-xl px-6"
      >
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="flex flex-col items-center mb-8"
        >
          <img
            src="/screenshot_2025-12-24_at_18.02.58.png"
            alt="Ship It - Powered by AppDuck AI"
            className="h-28 md:h-36 object-contain"
          />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="glass-input rounded-xl overflow-hidden"
        >
          <textarea
            ref={textareaRef}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Describe what you want to build..."
            disabled={isProcessing}
            rows={4}
            className="w-full bg-transparent text-white/90 placeholder-neutral-600 resize-none text-[15px] leading-relaxed p-5 tracking-[-0.01em]"
          />

          <div className="flex items-center justify-between px-5 py-4 border-t border-white/[0.04]">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />
              <span className="text-[11px] font-medium tracking-wide text-neutral-500 uppercase">
                x402 Active
              </span>
            </div>

            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={handleSubmit}
              disabled={!prompt.trim() || isProcessing}
              className="action-btn flex items-center gap-2 px-5 py-2 rounded-lg text-[13px]"
            >
              <span>Generate</span>
              <ArrowRight className="w-3.5 h-3.5" strokeWidth={2} />
            </motion.button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="mt-5 flex items-center justify-center gap-6"
        >
          <span className="text-[11px] text-neutral-600 tracking-wide">
            No account required
          </span>
          <span className="text-[11px] text-neutral-700">|</span>
          <span className="text-[11px] text-neutral-600 tracking-wide">
            $2.50 per generation
          </span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="fixed bottom-6 left-0 right-0 flex flex-col items-center gap-3"
        >
          <div className="flex items-center gap-4 opacity-40 hover:opacity-60 transition-opacity">
            <img src="/x402-button-medium.png" alt="x402" className="h-5" />
            <img src="/image copy.png" alt="Viem" className="h-4" />
            <img src="/image copy copy.png" alt="Base" className="h-5" />
          </div>

          <span className="text-[9px] text-neutral-700 tracking-wide">
            With thanks to Erik Reppel, Nemil Dalal, Dan Kim
          </span>
        </motion.div>
      </motion.div>
    </div>
  );
}
