import { useState, useCallback } from 'react';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const API_TIMEOUT = 300000;

interface GenerateResult {
  code: string;
  plan?: string;
  sessionId?: string;
  editsRemaining?: number;
  txHash?: string;
  canRetry?: boolean;
  retriesRemaining?: number;
  fromCache?: boolean;
  retrySucceeded?: boolean;
}

interface EditResult {
  code: string;
  plan?: string;
  editsRemaining: number;
  modelUsed: string;
  sessionId: string;
}

export function useGenerateApp() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [generatedPlan, setGeneratedPlan] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [editsRemaining, setEditsRemaining] = useState<number>(3);
  const [error, setError] = useState<string | null>(null);
  const [lastTxHash, setLastTxHash] = useState<string | null>(null);
  const [lastPrompt, setLastPrompt] = useState<string | null>(null);
  const [canRetry, setCanRetry] = useState(false);
  const [retriesRemaining, setRetriesRemaining] = useState(0);

  const generateApp = useCallback(async (prompt: string, paymentTxHash: string, walletAddress?: string): Promise<string | null> => {
    console.log('[x402] generateApp called with:', { prompt: prompt.substring(0, 50) + '...', paymentTxHash });
    setIsGenerating(true);
    setError(null);
    setLastPrompt(prompt);
    setLastTxHash(paymentTxHash);

    try {
      console.log('[x402] Calling API:', `${SUPABASE_URL}/functions/v1/generate-app`);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT);

      const response = await fetch(`${SUPABASE_URL}/functions/v1/generate-app`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({ prompt, paymentTxHash, walletAddress }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      console.log('[x402] API response status:', response.status);

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        console.log('[x402] API error data:', data);

        if (data.txHash) {
          setLastTxHash(data.txHash);
        }
        if (typeof data.canRetry === 'boolean') {
          setCanRetry(data.canRetry);
        }
        if (typeof data.retriesRemaining === 'number') {
          setRetriesRemaining(data.retriesRemaining);
        }

        throw new Error(data.error || 'Failed to generate app');
      }

      const result = data as GenerateResult;
      console.log('[x402] API returned code length:', result.code?.length || 0);

      if (!result.code || result.code.trim() === '') {
        throw new Error('No code was generated. Please try again.');
      }

      setGeneratedCode(result.code);
      if (result.plan) {
        setGeneratedPlan(result.plan);
      }
      if (result.sessionId) {
        setSessionId(result.sessionId);
      }
      if (typeof result.editsRemaining === 'number') {
        setEditsRemaining(result.editsRemaining);
      }
      if (result.txHash) {
        setLastTxHash(result.txHash);
      }

      setCanRetry(false);
      setRetriesRemaining(0);

      return result.code;
    } catch (err) {
      console.error('[x402] Generation error:', err);
      const message = err instanceof Error ? err.message : 'An unexpected error occurred';

      if (err instanceof Error && err.name === 'AbortError') {
        setError('Generation timed out. Please try again.');
        setCanRetry(true);
        setRetriesRemaining(3);
      } else {
        setError(message);
      }
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, []);

  const retryGeneration = useCallback(async (walletAddress?: string): Promise<string | null> => {
    if (!lastTxHash || !lastPrompt) {
      setError('No previous generation to retry');
      return null;
    }

    console.log('[x402] retryGeneration called with txHash:', lastTxHash);
    setIsGenerating(true);
    setError(null);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT);

      const response = await fetch(`${SUPABASE_URL}/functions/v1/generate-app`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({
          prompt: lastPrompt,
          paymentTxHash: lastTxHash,
          walletAddress,
          isRetry: true
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      console.log('[x402] Retry API response status:', response.status);

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        console.log('[x402] Retry API error data:', data);

        if (typeof data.canRetry === 'boolean') {
          setCanRetry(data.canRetry);
        }
        if (typeof data.retriesRemaining === 'number') {
          setRetriesRemaining(data.retriesRemaining);
        }

        throw new Error(data.error || 'Failed to retry generation');
      }

      const result = data as GenerateResult;
      console.log('[x402] Retry API returned code length:', result.code?.length || 0);

      if (!result.code || result.code.trim() === '') {
        throw new Error('No code was generated. Please try again.');
      }

      setGeneratedCode(result.code);
      if (result.plan) {
        setGeneratedPlan(result.plan);
      }
      if (result.sessionId) {
        setSessionId(result.sessionId);
      }
      if (typeof result.editsRemaining === 'number') {
        setEditsRemaining(result.editsRemaining);
      }

      setCanRetry(false);
      setRetriesRemaining(0);

      if (result.fromCache) {
        console.log('[x402] Result retrieved from cache');
      }
      if (result.retrySucceeded) {
        console.log('[x402] Retry succeeded');
      }

      return result.code;
    } catch (err) {
      console.error('[x402] Retry error:', err);
      const message = err instanceof Error ? err.message : 'An unexpected error occurred';

      if (err instanceof Error && err.name === 'AbortError') {
        setError('Retry timed out. Please try again.');
      } else {
        setError(message);
      }
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, [lastTxHash, lastPrompt]);

  const editApp = useCallback(async (editRequest: string, currentCode: string): Promise<string | null> => {
    if (!sessionId) {
      setError('No active session');
      return null;
    }

    if (editsRemaining <= 0) {
      setError('No edits remaining. Please top up to continue.');
      return null;
    }

    console.log('[x402] editApp called with:', { editRequest: editRequest.substring(0, 50) + '...', sessionId });
    setIsEditing(true);
    setError(null);

    try {
      const response = await fetch(`${SUPABASE_URL}/functions/v1/generate-app`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({ sessionId, editRequest, currentCode }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        if (errorData.requiresTopUp) {
          setEditsRemaining(0);
          throw new Error('No edits remaining. Please top up to continue.');
        }
        throw new Error(errorData.error || 'Failed to edit app');
      }

      const data: EditResult = await response.json();

      if (!data.code || data.code.trim() === '') {
        throw new Error('No code was generated. Please try again.');
      }

      setGeneratedCode(data.code);
      if (data.plan) {
        setGeneratedPlan(data.plan);
      }
      setEditsRemaining(data.editsRemaining);
      console.log('[x402] Edit complete. Model used:', data.modelUsed, 'Edits remaining:', data.editsRemaining);
      return data.code;
    } catch (err) {
      console.error('[x402] Edit error:', err);
      const message = err instanceof Error ? err.message : 'An unexpected error occurred';
      setError(message);
      return null;
    } finally {
      setIsEditing(false);
    }
  }, [sessionId, editsRemaining]);

  const updateCodeLocally = useCallback((newCode: string) => {
    setGeneratedCode(newCode);
  }, []);

  const reset = useCallback(() => {
    setGeneratedCode(null);
    setGeneratedPlan(null);
    setSessionId(null);
    setEditsRemaining(3);
    setError(null);
    setIsGenerating(false);
    setIsEditing(false);
    setLastTxHash(null);
    setLastPrompt(null);
    setCanRetry(false);
    setRetriesRemaining(0);
  }, []);

  return {
    generateApp,
    retryGeneration,
    editApp,
    updateCodeLocally,
    reset,
    isGenerating,
    isEditing,
    generatedCode,
    generatedPlan,
    sessionId,
    editsRemaining,
    error,
    canRetry,
    retriesRemaining,
    lastTxHash,
  };
}
