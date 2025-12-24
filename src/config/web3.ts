import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { base } from 'wagmi/chains';

export const config = getDefaultConfig({
  appName: 'Mini Maker',
  projectId: 'mini-maker-app',
  chains: [base],
  ssr: false,
});
