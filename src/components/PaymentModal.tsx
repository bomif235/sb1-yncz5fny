import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, CheckCircle, AlertCircle, X, Zap, Wallet, CreditCard } from 'lucide-react';

export type PaymentStatus = 'idle' | 'ready' | 'awaiting_signature' | 'confirming' | 'success' | 'error';

type PaymentMethod = 'x402' | 'usdc' | 'fiat';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPay: () => void;
  status: PaymentStatus;
  errorMessage?: string;
  isWalletReady: boolean;
  isConnected?: boolean;
  hasAddress?: boolean;
}

function X402Logo({ className }: { className?: string }) {
  return (
    <img
      src="/x402-button-large.png"
      alt="x402"
      className={className}
    />
  );
}

export function PaymentModal({ isOpen, onClose, onPay, status, errorMessage, isConnected = false, hasAddress = false }: PaymentModalProps) {
  const [activeMethod, setActiveMethod] = useState<PaymentMethod>('usdc');

  const actuallyConnected = isConnected && hasAddress;
  const isLoading = status === 'awaiting_signature' || status === 'confirming';
  const isProcessing = isLoading || status === 'success';

  const handlePayClick = () => {
    if (activeMethod === 'usdc' || activeMethod === 'x402') {
      onPay();
    }
  };

  const getStatusContent = () => {
    switch (status) {
      case 'awaiting_signature':
        return { title: 'Awaiting Signature', description: 'Please sign the transaction in your wallet' };
      case 'confirming':
        return { title: 'Confirming Transaction', description: 'Waiting for Base network confirmation...' };
      case 'success':
        return { title: 'Payment Confirmed', description: 'Initiating code generation...' };
      case 'error':
        return { title: 'Transaction Failed', description: errorMessage || 'Something went wrong. Please try again.' };
      default:
        return null;
    }
  };

  const statusContent = getStatusContent();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-md bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden"
          >
            {!isProcessing && (
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 text-zinc-600 hover:text-zinc-400 transition-colors z-10"
              >
                <X className="w-5 h-5" />
              </button>
            )}

            {isProcessing || status === 'error' ? (
              <div className="p-8 flex flex-col items-center text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                  className="mb-6"
                >
                  {isLoading && (
                    <div className="w-20 h-20 bg-gradient-to-br from-cyan-500/10 to-cyan-500/10 rounded-2xl border border-cyan-500/20 flex items-center justify-center">
                      <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
                    </div>
                  )}
                  {status === 'success' && (
                    <div className="w-20 h-20 bg-gradient-to-br from-emerald-500/10 to-emerald-500/10 rounded-2xl border border-emerald-500/20 flex items-center justify-center">
                      <CheckCircle className="w-10 h-10 text-emerald-400" />
                    </div>
                  )}
                  {status === 'error' && (
                    <div className="w-20 h-20 bg-gradient-to-br from-red-500/10 to-red-500/10 rounded-2xl border border-red-500/20 flex items-center justify-center">
                      <AlertCircle className="w-10 h-10 text-red-400" />
                    </div>
                  )}
                </motion.div>
                <h2 className="text-xl font-bold text-zinc-100 mb-2">{statusContent?.title}</h2>
                <p className="text-zinc-500 text-sm">{statusContent?.description}</p>

                {status === 'confirming' && (
                  <div className="mt-6 w-full">
                    <div className="h-1 bg-zinc-800 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full bg-gradient-to-r from-cyan-500 to-emerald-500"
                        initial={{ width: '0%' }}
                        animate={{ width: '100%' }}
                        transition={{ duration: 30, ease: 'linear' }}
                      />
                    </div>
                  </div>
                )}

                {status === 'error' && (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={onPay}
                    className="mt-6 w-full px-6 py-4 bg-gradient-to-r from-cyan-500 to-emerald-500 text-white font-semibold rounded-xl hover:opacity-90 transition-opacity"
                  >
                    Try Again
                  </motion.button>
                )}
              </div>
            ) : (
              <>
                <div className="p-6 pb-4">
                  <div className="flex items-center gap-3 mb-2">
                    <X402Logo className="w-8 h-8 object-contain" />
                    <div>
                      <h2 className="text-lg font-bold text-zinc-100">Checkout</h2>
                      <p className="text-xs text-zinc-500">Choose your payment method</p>
                    </div>
                  </div>
                </div>

                <div className="px-6 pb-4">
                  <div className="bg-zinc-800/50 rounded-xl p-4 border border-zinc-700/50">
                    <p className="text-xs text-zinc-500 mb-1">Generate App</p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-3xl font-bold gradient-text">2.50</span>
                      <span className="text-sm text-zinc-400 font-medium">USDC</span>
                    </div>
                    <p className="text-[10px] text-zinc-600 mt-1">on Base Network</p>
                  </div>
                </div>

                <div className="px-6 pb-4">
                  <div className="flex gap-2">
                    {[
                      { id: 'x402' as const, label: 'x402', icon: Zap },
                      { id: 'usdc' as const, label: 'USDC', icon: Wallet },
                      { id: 'fiat' as const, label: 'Card', icon: CreditCard },
                    ].map(({ id, label, icon: Icon }) => (
                      <button
                        key={id}
                        onClick={() => setActiveMethod(id)}
                        className={`flex-1 py-3 px-3 rounded-xl font-medium text-sm transition-all flex items-center justify-center gap-2 ${
                          activeMethod === id
                            ? 'bg-gradient-to-r from-cyan-500/20 to-emerald-500/20 text-white border border-cyan-500/30'
                            : 'bg-zinc-800/50 text-zinc-400 border border-zinc-700/50 hover:border-zinc-600'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="px-6 pb-6">
                  {activeMethod === 'x402' && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-4"
                    >
                      <p className="text-xs text-zinc-500">
                        Instant payment via x402 Agent Protocol. Your AI agents can pay automatically.
                      </p>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handlePayClick}
                        className="w-full px-6 py-4 bg-gradient-to-r from-cyan-500 to-emerald-500 text-white font-semibold rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                      >
                        <Zap className="w-5 h-5" />
                        {actuallyConnected ? 'Pay with x402' : 'Connect Wallet & Pay'}
                      </motion.button>
                    </motion.div>
                  )}

                  {activeMethod === 'usdc' && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-4"
                    >
                      <p className="text-xs text-zinc-500">
                        Pay with USDC on Base Network. {!actuallyConnected && 'Connect your wallet to proceed.'}
                      </p>
                      {actuallyConnected ? (
                        <div className="flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                          <div className="w-2 h-2 bg-emerald-400 rounded-full" />
                          <span className="text-xs text-emerald-400">Wallet connected</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 p-3 bg-zinc-800/50 border border-zinc-700/50 rounded-lg">
                          <div className="w-2 h-2 bg-zinc-500 rounded-full" />
                          <span className="text-xs text-zinc-400">No wallet connected</span>
                        </div>
                      )}
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handlePayClick}
                        className="w-full px-6 py-4 bg-gradient-to-r from-cyan-500 to-emerald-500 text-white font-semibold rounded-xl hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                      >
                        <Wallet className="w-5 h-5" />
                        {actuallyConnected ? 'Pay $2.50 USDC' : 'Connect Wallet'}
                      </motion.button>
                    </motion.div>
                  )}

                  {activeMethod === 'fiat' && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-4"
                    >
                      <div className="p-6 bg-zinc-800/30 rounded-xl border border-zinc-700/50 text-center">
                        <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-2xl flex items-center justify-center">
                          <CreditCard className="w-8 h-8 text-amber-400" />
                        </div>
                        <h3 className="text-lg font-semibold text-white mb-2">Coming Soon</h3>
                        <p className="text-xs text-zinc-400 mb-4">
                          Card payments via fiat-to-crypto on-ramp will be available soon. For now, please use USDC or x402.
                        </p>
                        <div className="flex items-center justify-center gap-4 text-xs text-zinc-500">
                          <span className="flex items-center gap-1">
                            <CheckCircle className="w-3 h-3 text-zinc-600" />
                            Visa
                          </span>
                          <span className="flex items-center gap-1">
                            <CheckCircle className="w-3 h-3 text-zinc-600" />
                            Mastercard
                          </span>
                          <span className="flex items-center gap-1">
                            <CheckCircle className="w-3 h-3 text-zinc-600" />
                            Apple Pay
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => setActiveMethod('usdc')}
                        className="w-full px-6 py-4 bg-zinc-800 text-zinc-300 font-semibold rounded-xl hover:bg-zinc-700 transition-colors flex items-center justify-center gap-2"
                      >
                        <Wallet className="w-5 h-5" />
                        Pay with USDC instead
                      </button>
                    </motion.div>
                  )}
                </div>

                <div className="px-6 pb-6">
                  <p className="text-[10px] text-zinc-600 text-center">
                    Secured by x402 Protocol
                  </p>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
