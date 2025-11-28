"use client";
import "@rainbow-me/rainbowkit/styles.css";

import * as React from "react";
import {
  RainbowKitProvider,
  getDefaultWallets,
  getDefaultConfig,
  darkTheme,
} from "@rainbow-me/rainbowkit";
import {
  metaMaskWallet,
  okxWallet,
  trustWallet,
} from "@rainbow-me/rainbowkit/wallets";
import {
  lisk,
  mainnet,
  arbitrum,
  optimism,
  avalanche,
  celo,
  scroll,
  base,
  polygon,
  tron,
} from "wagmi/chains";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { WagmiProvider } from "wagmi";
import GridBackground from "./grid-background";

const { wallets } = getDefaultWallets();

const config = getDefaultConfig({
  appName: "Tip🫰🏾 MaziOfWeb3 | Somtochukwu",
  projectId: "b7cfcf662095cd0ee1e06aa9eebd146a",
  wallets: [
    {
      groupName: "Other",
      wallets: [metaMaskWallet, okxWallet, trustWallet],
    },
    ...wallets,
    //
  ],
  chains: [
    lisk,
    mainnet,
    arbitrum,
    optimism,
    avalanche,
    celo,
    scroll,
    base,
    polygon,
    tron,
    ...(process.env.NEXT_PUBLIC_ENABLE_TESTNETS === "true" ? [mainnet] : []),
  ],
  ssr: true,
});

const queryClient = new QueryClient();

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider
          theme={darkTheme({
            accentColor: "#222222",
            accentColorForeground: "white",
            fontStack: "system",
            overlayBlur: "small",
            borderRadius: "large",
          })}
          modalSize="compact"
          initialChain={mainnet}
        >
          <GridBackground gridSize={45} glowRadius={5} />
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
