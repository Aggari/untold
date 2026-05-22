"use client";

import { useEffect, useState } from "react";
import { useAccount, usePublicClient } from "wagmi";
import { motion } from "framer-motion";
import { VAULT_ABI, VAULT_ADDRESS } from "@/lib/contract";
import { decryptMessage, hexToBytes, hexToIv } from "@/lib/crypto";

export function RevealedMessage({ messageId }: { messageId: number }) {
  const publicClient = usePublicClient();
  const { address } = useAccount();
  const [plaintext, setPlaintext] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAndDecrypt() {
      if (!publicClient) return;
      setLoading(true);
      setError(null);

      try {
        // Fetch encrypted content
        const [encryptedContent, iv] = (await publicClient.readContract({
          address: VAULT_ADDRESS,
          abi: VAULT_ABI,
          functionName: "getEncryptedContent",
          args: [BigInt(messageId)],
        })) as [`0x${string}`, `0x${string}`];

        // Fetch decryption key (may fail if exclusive window active)
        const key = (await publicClient.readContract({
          address: VAULT_ADDRESS,
          abi: VAULT_ABI,
          functionName: "getDecryptionKey",
          args: [BigInt(messageId)],
          ...(address ? { account: address } : {}),
        })) as `0x${string}`;

        // Decrypt client-side
        const ciphertextBytes = hexToBytes(encryptedContent);
        const ivBytes = hexToIv(iv);
        const text = await decryptMessage(ciphertextBytes, ivBytes, key);
        setPlaintext(text);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (msg.includes("ExclusiveWindowActive")) {
          setError("Only helpers can read this right now. Check back soon!");
        } else if (msg.includes("KeyNotRevealed")) {
          setError("The key hasn't been shared yet.");
        } else {
          setError("Couldn't decrypt this message.");
        }
      } finally {
        setLoading(false);
      }
    }

    fetchAndDecrypt();
  }, [publicClient, messageId, address]);

  if (loading) {
    return (
      <div className="py-8 text-center text-muted-foreground text-sm">
        Decrypting...
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-8 text-center text-muted-foreground text-sm">
        {error}
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="py-6"
    >
      <p className="text-lg md:text-xl leading-relaxed whitespace-pre-wrap" style={{ color: "#1E3A2F" }}>
        {plaintext}
      </p>
    </motion.div>
  );
}
