import { http, createConfig } from 'wagmi';
import { base } from 'wagmi/chains';
import { coinbaseWallet, injected } from 'wagmi/connectors';

type BitgetWindow = Window & {
  bitkeep?: {
    ethereum?: unknown;
  };
};

export const wagmiConfig = createConfig({
  chains: [base],
  connectors: [
    // Explicitly target Bitget Wallet's documented EIP-1193 provider.
    // This avoids accidentally connecting a different injected wallet.
    injected({
      shimDisconnect: true,
      target() {
        if (typeof window === 'undefined') return undefined;
        const provider = (window as BitgetWindow).bitkeep?.ethereum;
        if (!provider) return undefined;
        return {
          id: 'bitgetWallet',
          name: 'Bitget Wallet',
          provider: provider as any,
        };
      },
    }),
    coinbaseWallet({ appName: 'CLAWLAUNCH' }),
  ],
  transports: { [base.id]: http() },
  ssr: true,
});
