export const PAYMENT_RECEIVER = '0xf3F1C86b7aD9E49ACe4951d591243c30b5A1741f' as const;
export const USDC_CONTRACT_ADDRESS = '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913' as const;
export const BASE_CHAIN_ID = 8453;
export const USDC_AMOUNT = 2_500_000n;
export const USDC_DECIMALS = 6;

export const X402_CONFIG = {
  version: 1,
  network: 'base',
  scheme: 'exact',
  facilitatorUrl: 'https://x402.org/facilitator',
  payTo: PAYMENT_RECEIVER,
  asset: USDC_CONTRACT_ADDRESS,
  maxAmountRequired: '2500000',
  resource: '/functions/v1/generate-app',
  description: 'Generate a React app with AI ($2.50)',
  mimeType: 'application/json',
} as const;

export const USDC_ABI = [
  {
    name: 'transfer',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'to', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    outputs: [{ name: '', type: 'bool' }],
  },
  {
    name: 'balanceOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ name: '', type: 'uint256' }],
  },
  {
    name: 'approve',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { name: 'spender', type: 'address' },
      { name: 'amount', type: 'uint256' },
    ],
    outputs: [{ name: '', type: 'bool' }],
  },
  {
    name: 'allowance',
    type: 'function',
    stateMutability: 'view',
    inputs: [
      { name: 'owner', type: 'address' },
      { name: 'spender', type: 'address' },
    ],
    outputs: [{ name: '', type: 'uint256' }],
  },
] as const;
