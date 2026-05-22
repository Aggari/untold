"use client";

import { useState } from "react";
import { usePublicClient, useWalletClient } from "wagmi";
import { encodeFunctionData } from "viem";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { VAULT_ABI, VAULT_ADDRESS } from "@/lib/contract";
import { GAS_OVERRIDES, getFriendlyError } from "@/lib/constants";

export function RevealKeyForm({
  messageId,
  onSuccess,
}: {
  messageId: number;
  onSuccess?: () => void;
}) {
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const [key, setKey] = useState("");
  const [isSending, setIsSending] = useState(false);

  const isValidHex = /^0x[0-9a-fA-F]{64}$/.test(key);

  async function handleReveal() {
    if (!walletClient || !publicClient || !isValidHex) return;
    setIsSending(true);

    try {
      const data = encodeFunctionData({
        abi: VAULT_ABI,
        functionName: "revealKey",
        args: [BigInt(messageId), key as `0x${string}`],
      });

      const hash = await walletClient.sendTransaction({
        to: VAULT_ADDRESS,
        data,
        ...GAS_OVERRIDES,
      });

      toast.success("Sending...");
      await publicClient.waitForTransactionReceipt({ hash });
      toast.success("Key revealed! The message is now opening.");
      onSuccess?.();
    } catch (err) {
      toast.error(getFriendlyError(err));
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Paste the secret key to open this message for everyone.
      </p>
      <Input
        value={key}
        onChange={(e) => setKey(e.target.value)}
        placeholder="0x..."
        className="font-number text-sm"
      />
      {key.length > 0 && !isValidHex && (
        <p className="text-xs text-destructive">
          Key should be 66 characters starting with 0x
        </p>
      )}
      <Button
        onClick={handleReveal}
        disabled={!isValidHex || isSending}
        variant="outline"
        className="w-full"
      >
        {isSending ? "Sending..." : "Open it now"}
      </Button>
    </div>
  );
}
