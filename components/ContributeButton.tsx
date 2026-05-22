"use client";

import { useState } from "react";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import { encodeFunctionData, parseEther } from "viem";
import { toast } from "sonner";
import { VAULT_ABI, VAULT_ADDRESS } from "@/lib/contract";
import { GAS_OVERRIDES, getFriendlyError } from "@/lib/constants";

export function ContributeButton({
  messageId,
  onSuccess,
}: {
  messageId: number;
  onSuccess?: () => void;
}) {
  const { isConnected } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const [isSending, setIsSending] = useState(false);

  async function handleContribute() {
    if (!walletClient || !publicClient) return;
    setIsSending(true);

    try {
      const data = encodeFunctionData({
        abi: VAULT_ABI,
        functionName: "contribute",
        args: [BigInt(messageId)],
      });

      const hash = await walletClient.sendTransaction({
        to: VAULT_ADDRESS,
        data,
        value: parseEther("0.0001"),
        ...GAS_OVERRIDES,
      });

      toast.success("Sending...");
      await publicClient.waitForTransactionReceipt({ hash });
      toast.success("Unlocked!");
      onSuccess?.();
    } catch (err) {
      toast.error(getFriendlyError(err));
    } finally {
      setIsSending(false);
    }
  }

  return (
    <button
      onClick={handleContribute}
      disabled={isSending || !isConnected}
      className="inline-flex items-center justify-center h-11 px-6 rounded-full text-sm font-semibold transition-colors hover:bg-[#1E3A2F]/5 disabled:opacity-50 disabled:cursor-not-allowed"
      style={{
        backgroundColor: "#FFF8F0",
        border: "1px solid rgba(30, 58, 47, 0.2)",
        color: "#1E3A2F",
      }}
    >
      {isSending ? "Sending..." : "Peek inside"}
    </button>
  );
}
