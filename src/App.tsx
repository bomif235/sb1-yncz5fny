import { useState, useEffect, useCallback, useRef } from 'react';
import { WagmiProvider } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RainbowKitProvider, darkTheme, useConnectModal } from '@rainbow-me/rainbowkit';
import { AnimatePresence } from 'framer-motion';
import '@rainbow-me/rainbowkit/styles.css';

import { config } from './config/web3';
import { CommandInput } from './components/CommandInput';
import { PaymentModal } from './components/PaymentModal';
import { GeneratingState } from './components/GeneratingState';
import { Workspace } from './components/Workspace';
import { usePayment } from './hooks/usePayment';
import { useGenerateApp } from './hooks/useGenerateApp';

const queryClient = new QueryClient();

type AppState = 'idle' | 'payment' | 'generating' | 'workspace' | 'error';

interface WorkspaceData {
  code: string;
  editsRemaining: number;
  isEditing: boolean;
  onEdit?: (editRequest: string, currentCode: string) => Promise<string | null>;
}

interface AppContentProps {
  appState: AppState;
  setAppState: (state: AppState) => void;
  setWorkspaceData: (data: WorkspaceData | null) => void;
}

function AppContent({ appState, setAppState, setWorkspaceData }: AppContentProps) {
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const pendingPromptRef = useRef('');
  const waitingForConnectRef = useRef(false);

  const { openConnectModal } = useConnectModal();

  const {
    generateApp,
    retryGeneration,
    editApp,
    reset: resetGeneration,
    generatedCode,
    editsRemaining,
    isEditing,
    error: generationError,
    canRetry,
    retriesRemaining,
    lastTxHash,
  } = useGenerateApp();

  const handlePaymentConfirmed = useCallback(async (confirmedTxHash: string, walletAddr?: string) => {
    console.log('[App] Payment confirmed, starting generation');
    setShowPaymentModal(false);
    setAppState('generating');
    await generateApp(pendingPromptRef.current, confirmedTxHash, walletAddr);
  }, [generateApp]);

  const {
    initiatePayment,
    resetPayment,
    paymentStatus,
    setPaymentStatus,
    errorMessage,
    txHash,
    isConnected,
    address,
    isReady,
  } = usePayment(handlePaymentConfirmed);

  useEffect(() => {
    if (generatedCode) {
      setWorkspaceData({
        code: generatedCode,
        editsRemaining,
        isEditing,
        onEdit: editApp,
      });
      setAppState('workspace');
    }
  }, [generatedCode, editsRemaining, isEditing, editApp, setWorkspaceData]);

  useEffect(() => {
    if (generationError) {
      console.log('[App] Generation error:', generationError);
      setAppState('error');
    }
  }, [generationError]);

  useEffect(() => {
    if (waitingForConnectRef.current && isConnected && address) {
      console.log('[App] User connected wallet, showing payment modal');
      waitingForConnectRef.current = false;
      setPaymentStatus('ready');
      setShowPaymentModal(true);
    }
  }, [isConnected, address, setPaymentStatus]);

  const handleExecute = useCallback((inputPrompt: string) => {
    if (!inputPrompt.trim()) return;

    pendingPromptRef.current = inputPrompt;

    console.log('[App] Execute clicked, isConnected:', isConnected, 'address:', address);

    if (!isConnected || !address) {
      console.log('[App] Not connected, opening connect modal');
      waitingForConnectRef.current = true;
      openConnectModal?.();
      return;
    }

    console.log('[App] Connected, showing payment modal');
    setPaymentStatus('ready');
    setShowPaymentModal(true);
  }, [isConnected, address, openConnectModal, setPaymentStatus]);

  const handlePay = useCallback(async () => {
    console.log('[App] Pay button clicked');
    console.log('[App] isConnected:', isConnected, 'address:', address, 'isReady:', isReady);

    if (!address || !isConnected) {
      console.log('[App] Wallet not actually connected, opening connect modal');
      openConnectModal?.();
      return;
    }

    await initiatePayment();
  }, [isConnected, address, isReady, initiatePayment, openConnectModal]);

  const handleClosePaymentModal = useCallback(() => {
    console.log('[App] Closing payment modal');
    setShowPaymentModal(false);
    if (appState === 'payment') {
      setAppState('idle');
    }
    resetPayment();
  }, [appState, resetPayment]);

  const handleRetryGeneration = useCallback(async () => {
    const retryTxHash = lastTxHash || txHash;
    if (retryTxHash) {
      setAppState('generating');
      await retryGeneration(address);
    }
  }, [lastTxHash, txHash, retryGeneration, address]);

  const handleReset = useCallback(() => {
    setAppState('idle');
    setWorkspaceData(null);
    resetPayment();
    resetGeneration();
  }, [resetPayment, resetGeneration, setWorkspaceData]);

  return (
    <div className="min-h-screen bg-[#050508]">
      <AnimatePresence mode="wait">
        {appState === 'idle' && (
          <div className="min-h-screen px-6">
            <CommandInput
              onExecute={handleExecute}
              isProcessing={false}
            />
          </div>
        )}

        {appState === 'generating' && <GeneratingState />}

        {appState === 'error' && (
          <div className="min-h-screen px-6 flex flex-col items-center justify-center bg-[#050508]">
            <div className="w-full max-w-md text-center">
              <div className="w-20 h-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-red-500/20 to-orange-500/10 border border-red-500/20 flex items-center justify-center">
                <svg className="w-10 h-10 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-zinc-100 mb-2">Generation Failed</h2>
              <p className="text-zinc-500 mb-4">Something went wrong while building your app.</p>

              <div className="bg-zinc-900/60 rounded-xl border border-zinc-800 p-4 mb-6 text-left">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 rounded-full bg-red-500 mt-2 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-red-400 font-medium mb-1">Error Details</p>
                    <p className="text-xs text-zinc-500">
                      {generationError || 'An unexpected error occurred'}
                    </p>
                  </div>
                </div>
              </div>

              {(lastTxHash || txHash) && (
                <a
                  href={`https://basescan.org/tx/${lastTxHash || txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs text-cyan-400 hover:text-cyan-300 mb-6 transition-colors"
                >
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                  View transaction: {(lastTxHash || txHash)?.slice(0, 10)}...{(lastTxHash || txHash)?.slice(-6)}
                </a>
              )}

              <div className="flex gap-3 justify-center">
                {(canRetry || retriesRemaining > 0 || lastTxHash || txHash) && (
                  <button
                    onClick={handleRetryGeneration}
                    className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white font-semibold rounded-xl hover:opacity-90 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-emerald-500/20"
                  >
                    Retry Generation
                    {retriesRemaining > 0 && (
                      <span className="ml-2 text-xs opacity-80">({retriesRemaining} left)</span>
                    )}
                  </button>
                )}
                <button
                  onClick={handleReset}
                  className="px-6 py-3 bg-zinc-800 text-zinc-300 font-medium rounded-xl border border-zinc-700 hover:border-zinc-600 hover:bg-zinc-700/50 transition-all"
                >
                  Start Over
                </button>
              </div>

              <div className="mt-6 p-3 bg-emerald-500/5 border border-emerald-500/20 rounded-xl">
                <p className="text-xs text-emerald-400/80">
                  Your payment was already processed. Retries are free.
                </p>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      <PaymentModal
        isOpen={showPaymentModal}
        onClose={handleClosePaymentModal}
        onPay={handlePay}
        status={paymentStatus}
        errorMessage={errorMessage}
        isWalletReady={isReady}
        isConnected={isConnected}
        hasAddress={!!address}
      />
    </div>
  );
}

export default function App() {
  const [appState, setAppState] = useState<AppState>('idle');
  const [workspaceData, setWorkspaceData] = useState<WorkspaceData | null>(null);

  const handleReset = useCallback(() => {
    setAppState('idle');
    setWorkspaceData(null);
  }, []);

  if (appState === 'workspace' && workspaceData) {
    return (
      <Workspace
        code={workspaceData.code}
        onReset={handleReset}
        editsRemaining={workspaceData.editsRemaining}
        isEditing={workspaceData.isEditing}
        onEdit={workspaceData.onEdit}
      />
    );
  }

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider
          theme={darkTheme({
            accentColor: '#22d3ee',
            accentColorForeground: 'black',
            borderRadius: 'medium',
            fontStack: 'system',
            overlayBlur: 'small',
          })}
          modalSize="compact"
        >
          <AppContent appState={appState} setAppState={setAppState} setWorkspaceData={setWorkspaceData} />
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
