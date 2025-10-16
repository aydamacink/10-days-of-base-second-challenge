import { WagmiProvider, createConfig, http } from "wagmi";
import { baseSepolia } from "viem/chains";  // <— use viem/chains consistently
import { coinbaseWallet, metaMask } from "wagmi/connectors";

export const wagmiConfig = createConfig({
  chains: [baseSepolia],
  connectors: [
    metaMask({
      dappMetadata: { name: "Base Frontend Day 2" }, // ok to keep; harmless
    }),
    coinbaseWallet({ appName: "onchainkit" }),
  ],
  ssr: true,
  transports: {
    [baseSepolia.id]: http(process.env.NEXT_PUBLIC_BASE_SEPOLIA_RPC_URL), // optional but good
  },
});
