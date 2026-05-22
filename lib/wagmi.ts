import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { http } from "wagmi";
import { ritualChain } from "./chain";

const rpcTransport = http(
  typeof window !== "undefined"
    ? "/api/rpc"
    : (process.env.RITUAL_RPC_URL ?? "https://rpc.ritualfoundation.org"),
);

export const wagmiConfig = getDefaultConfig({
  appName: "Untold",
  projectId: process.env.NEXT_PUBLIC_WC_PROJECT_ID ?? "PLACEHOLDER",
  chains: [ritualChain],
  ssr: true,
  transports: {
    [ritualChain.id]: rpcTransport,
  },
});
