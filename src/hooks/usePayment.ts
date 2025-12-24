import { useState, useCallback, useRef, useEffect } from 'react';
import { useAccount, usePublicClient, useConfig } from 'wagmi';
import { getWalletClient, switchChain } from 'wagmi/actions';
import { base } from 'wagmi/chains';
import { PAYMENT_RECEIVER, USDC_CONTRACT_ADDRESS, USDC_AMOUNT, USDC_ABI, BASE_CHAIN_ID } from '../config/constants';
import type { PaymentStatus } from '../components/PaymentModal';

export function usePayment(
  onPaymentConfirmed?: (txHash: string, walletAddress?: string) => void
) {
  const { address, isConnected, chainId } = useAccount();
  const publicClient = usePublicClient();
  const config = useConfig();

  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string>();
  const [txHash, setTxHash] = useState<`0x${string}` | undefined>();

  const confirmedRef = useRef(false);

  const isReady = Boolean(isConnected && address && publicClient);

  useEffect(() => {
    const actuallyConnected = isConnected && !!address;
    const onCorrectChain = chainId === BASE_CHAIN_ID;
    console.log('[Payment] Wallet status changed:', {
      isConnected,
      hasAddress: !!address,
      chainId,
      onCorrectChain,
      hasPublicClient: !!publicClient,
      isReady,
      actuallyConnected
    });
  }, [isConnected, address, chainId, publicClient, isReady]);

  const waitForConfirmation = useCallback(async (hash: `0x${string}`) => {
    if (!publicClient || confirmedRef.current) return;

    console.log('[Payment] Waiting for confirmation:', hash);

    try {
      const receipt = await publicClient.waitForTransactionReceipt({
        hash,
        timeout: 180_000,
        confirmations: 1,
      });

      console.log('[Payment] Receipt:', receipt);

      if (receipt.status === 'success') {
        console.log('[Payment] SUCCESS');
        confirmedRef.current = true;
        setPaymentStatus('success');
        setErrorMessage(undefined);
        onPaymentConfirmed?.(hash, address);
        return true;
      } else {
        console.log('[Payment] REVERTED');
        setErrorMessage('Transaction reverted on-chain.');
        setPaymentStatus('error');
        return false;
      }
    } catch (err: any) {
      console.error('[Payment] Confirmation error:', err);

      if (confirmedRef.current) return true;

      for (let i = 0; i < 20; i++) {
        try {
          await new Promise(r => setTimeout(r, 3000));
          const receipt = await publicClient.getTransactionReceipt({ hash });
          if (receipt) {
            if (receipt.status === 'success') {
              console.log('[Payment] SUCCESS via polling');
              confirmedRef.current = true;
              setPaymentStatus('success');
              setErrorMessage(undefined);
              onPaymentConfirmed?.(hash, address);
              return true;
            } else {
              setErrorMessage('Transaction reverted.');
              setPaymentStatus('error');
              return false;
            }
          }
        } catch {
          console.log(`[Payment] Polling attempt ${i + 1}/20...`);
        }
      }

      setErrorMessage('Could not verify transaction. Check BaseScan.');
      setPaymentStatus('error');
      return false;
    }
  }, [publicClient, onPaymentConfirmed, address]);

  const initiatePayment = useCallback(async (): Promise<`0x${string}` | null> => {
    console.log('[Payment] initiatePayment called');
    console.log('[Payment] isConnected:', isConnected, 'address:', address, 'chainId:', chainId);

    if (!isConnected || !address) {
      console.error('[Payment] Wallet not connected');
      setErrorMessage('Wallet not connected');
      setPaymentStatus('error');
      return null;
    }

    if (!publicClient) {
      console.error('[Payment] Public client not available');
      setErrorMessage('Network client not ready');
      setPaymentStatus('error');
      return null;
    }

    setPaymentStatus('awaiting_signature');
    setErrorMessage(undefined);
    confirmedRef.current = false;

    try {
      // Step 1: Check if we need to switch chains
      if (chainId !== BASE_CHAIN_ID) {
        console.log(`[Payment] Wrong chain (${chainId}), switching to Base (${BASE_CHAIN_ID})`);

        try {
          await switchChain(config, { chainId: BASE_CHAIN_ID });
          console.log('[Payment] Chain switched successfully');

          // Wait a moment for the chain switch to propagate
          await new Promise(resolve => setTimeout(resolve, 1000));
        } catch (switchError: any) {
          console.error('[Payment] Chain switch failed:', switchError);
          if (switchError.code === 4001) {
            setErrorMessage('You must switch to Base network to pay');
          } else {
            setErrorMessage('Failed to switch to Base network. Please switch manually.');
          }
          setPaymentStatus('error');
          return null;
        }
      }

      // Step 2: Imperatively fetch the wallet client at the moment of payment
      console.log('[Payment] Fetching wallet client for chainId:', BASE_CHAIN_ID);

      const walletClient = await getWalletClient(config, { chainId: BASE_CHAIN_ID });

      if (!walletClient) {
        console.error('[Payment] Failed to get wallet client');
        setErrorMessage('Wallet client not available. Please disconnect and reconnect your wallet.');
        setPaymentStatus('error');
        return null;
      }

      console.log('[Payment] Wallet client ready, chain:', walletClient.chain.id);

      // Step 3: Execute the transaction
      console.log('[Payment] Calling writeContract...');

      const hash = await walletClient.writeContract({
        address: USDC_CONTRACT_ADDRESS,
        abi: USDC_ABI,
        functionName: 'transfer',
        args: [PAYMENT_RECEIVER, USDC_AMOUNT],
        account: address,
        chain: base,
      });

      console.log('[Payment] Transaction hash:', hash);
      setTxHash(hash);
      setPaymentStatus('confirming');

      await waitForConfirmation(hash);
      return hash;

    } catch (error: any) {
      console.error('[Payment] Payment error:', error);

      // User rejection
      if (error.message?.toLowerCase().includes('reject') ||
          error.message?.toLowerCase().includes('denied') ||
          error.name === 'UserRejectedRequestError' ||
          error.code === 4001) {
        setErrorMessage('Transaction was rejected');
        setPaymentStatus('error');
        return null;
      }

      // Insufficient balance
      if (error.message?.toLowerCase().includes('insufficient')) {
        setErrorMessage('Insufficient USDC balance. You need 2.50 USDC on Base.');
        setPaymentStatus('error');
        return null;
      }

      // Generic error
      const errorMsg = error.shortMessage || error.message || 'Transaction failed';
      setErrorMessage(errorMsg);
      setPaymentStatus('error');
      return null;
    }
  }, [isConnected, address, chainId, publicClient, config, waitForConfirmation]);

  const resetPayment = useCallback(() => {
    setPaymentStatus('idle');
    setErrorMessage(undefined);
    setTxHash(undefined);
    confirmedRef.current = false;
  }, []);

  return {
    initiatePayment,
    resetPayment,
    paymentStatus,
    setPaymentStatus,
    errorMessage,
    txHash,
    isConnected,
    address,
    isReady,
  };
}
