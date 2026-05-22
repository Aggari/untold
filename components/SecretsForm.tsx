"use client";

import { useState } from "react";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import { encodeFunctionData, parseEther } from "viem";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { VAULT_ABI, VAULT_ADDRESS } from "@/lib/contract";
import { GAS_OVERRIDES, getFriendlyError, MAX_KEYWORD_BYTES } from "@/lib/constants";
import { encryptMessage, bytesToHex } from "@/lib/crypto";
import { KeyDisplay } from "./KeyDisplay";
import { MessageCard } from "./MessageCard";

const THRESHOLDS = [
  {
    value: 5,
    title: "Easy to open",
    desc: "Anyone curious can help unlock.",
    detail: "5 helpers needed",
  },
  {
    value: 10,
    title: "Moderate challenge",
    desc: "Harder to unlock. More mystery.",
    detail: "10 helpers needed",
  },
  {
    value: 20,
    title: "Hard to crack",
    desc: "Real test of curiosity.",
    detail: "20 helpers needed",
  },
  {
    value: 50,
    title: "Legendary",
    desc: "Only the most magnetic keywords get here.",
    detail: "50 helpers needed",
  },
] as const;

type Step = "write" | "keyword" | "threshold" | "confirm";

export function SecretsForm({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { isConnected } = useAccount();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();

  const [step, setStep] = useState<Step>("write");
  const [message, setMessage] = useState("");
  const [keyword, setKeyword] = useState("");
  const [threshold, setThreshold] = useState<number>(5);
  const [isSending, setIsSending] = useState(false);

  const [resultKey, setResultKey] = useState("");
  const [resultId, setResultId] = useState(0);
  const [showKeyDisplay, setShowKeyDisplay] = useState(false);

  const messageBytes = new TextEncoder().encode(message).length;
  const keywordBytes = new TextEncoder().encode(keyword).length;
  const keywordAtLimit = keywordBytes >= MAX_KEYWORD_BYTES;

  function handleKeywordChange(value: string) {
    const bytes = new TextEncoder().encode(value).length;
    if (bytes <= MAX_KEYWORD_BYTES) {
      setKeyword(value);
    }
  }

  function reset() {
    setStep("write");
    setMessage("");
    setKeyword("");
    setThreshold(5);
    setIsSending(false);
  }

  async function handleSubmit() {
    if (!walletClient || !publicClient) return;
    setIsSending(true);

    try {
      const encrypted = await encryptMessage(message);
      const data = encodeFunctionData({
        abi: VAULT_ABI,
        functionName: "lockMessage",
        args: [
          keyword,
          bytesToHex(encrypted.ciphertext),
          bytesToHex(encrypted.iv) as `0x${string}`,
          encrypted.keyHash,
          threshold,
        ],
      });

      const hash = await walletClient.sendTransaction({
        to: VAULT_ADDRESS,
        data,
        value: parseEther("0.001"),
        ...GAS_OVERRIDES,
      });

      toast.success("Sending...");
      const receipt = await publicClient.waitForTransactionReceipt({ hash });

      const lockLog = receipt.logs.find(
        (log) => log.address.toLowerCase() === VAULT_ADDRESS.toLowerCase(),
      );

      let messageId = 0;
      if (lockLog && lockLog.topics[1]) {
        messageId = Number(BigInt(lockLog.topics[1]));
      }

      setResultKey(encrypted.key);
      setResultId(messageId);
      setShowKeyDisplay(true);
      onOpenChange(false);
      reset();
      toast.success("Locked!");
    } catch (err) {
      toast.error(getFriendlyError(err));
    } finally {
      setIsSending(false);
    }
  }

  const stepVariants = {
    enter: { opacity: 0, x: 20 },
    center: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -20 },
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className="sm:max-w-lg"
          style={{ backgroundColor: "#FFF8F0", borderColor: "rgba(30,58,47,0.1)" }}
        >
          <DialogHeader>
            <DialogTitle style={{ color: "#1E3A2F" }}>
              {step === "write" && "Write your secret"}
              {step === "keyword" && "Choose a keyword"}
              {step === "threshold" && "Who can open this?"}
              {step === "confirm" && "Review and post"}
            </DialogTitle>
          </DialogHeader>

          <AnimatePresence mode="wait">
            {/* Step 1: Write message */}
            {step === "write" && (
              <motion.div
                key="write"
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.15, ease: "easeOut" }}
                className="space-y-4 py-2"
              >
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="What's on your mind?"
                  maxLength={500}
                  rows={6}
                  className="w-full rounded-lg p-3 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-[#1E3A2F]/30"
                  style={{
                    backgroundColor: "#FAFAF5",
                    border: "1px solid rgba(30,58,47,0.1)",
                    color: "#1E3A2F",
                  }}
                />
                <div className="flex justify-between items-center">
                  <span
                    className={`font-number text-xs ${
                      messageBytes > 480
                        ? "text-destructive"
                        : "text-muted-foreground"
                    }`}
                  >
                    {message.length}/500
                  </span>
                  <Button
                    onClick={() => setStep("keyword")}
                    disabled={message.trim().length === 0}
                    size="sm"
                  >
                    Next
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Step 2: Choose keyword */}
            {step === "keyword" && (
              <motion.div
                key="keyword"
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.15, ease: "easeOut" }}
                className="space-y-4 py-2"
              >
                <p className="text-sm text-muted-foreground">
                  A short hook (1-3 words). 15 characters max.
                </p>
                <Input
                  value={keyword}
                  onChange={(e) => handleKeywordChange(e.target.value)}
                  placeholder="my regret"
                  className="text-lg"
                  style={{
                    backgroundColor: "#FAFAF5",
                    border: "1px solid rgba(30,58,47,0.1)",
                    color: "#1E3A2F",
                  }}
                />
                <div className="flex justify-between items-center">
                  <span
                    className={`font-number text-xs transition-colors duration-200 ${
                      keywordAtLimit
                        ? "text-[#E08070]"
                        : "text-muted-foreground"
                    }`}
                  >
                    {keywordBytes}/{MAX_KEYWORD_BYTES} bytes
                  </span>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setStep("write")}
                    >
                      Back
                    </Button>
                    <Button
                      onClick={() => setStep("threshold")}
                      disabled={keyword.trim().length === 0}
                      size="sm"
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 3: Choose threshold */}
            {step === "threshold" && (
              <motion.div
                key="threshold"
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.15, ease: "easeOut" }}
                className="space-y-3 py-2"
              >
                {THRESHOLDS.map((t) => (
                  <button
                    key={t.value}
                    onClick={() => setThreshold(t.value)}
                    className="w-full text-left rounded-lg border p-4 transition-colors"
                    style={{
                      borderColor:
                        threshold === t.value
                          ? "#1E3A2F"
                          : "rgba(30,58,47,0.1)",
                      backgroundColor:
                        threshold === t.value
                          ? "rgba(30,58,47,0.05)"
                          : "#FAFAF5",
                    }}
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium" style={{ color: "#1E3A2F" }}>
                        {t.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {t.desc}
                      </p>
                      <p className="font-number text-xs text-muted-foreground/60 mt-1">
                        {t.detail}
                      </p>
                    </div>
                  </button>
                ))}

                <div className="flex justify-between pt-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setStep("keyword")}
                  >
                    Back
                  </Button>
                  <Button onClick={() => setStep("confirm")} size="sm">
                    Next
                  </Button>
                </div>
              </motion.div>
            )}

            {/* Step 4: Confirm with live preview */}
            {step === "confirm" && (
              <motion.div
                key="confirm"
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.15, ease: "easeOut" }}
                className="space-y-4 py-2"
              >
                {/* Live preview mini-card */}
                <div className="flex justify-center">
                  <div style={{ transform: "scale(0.6)", transformOrigin: "top center" }}>
                    <MessageCard
                      messageId={0}
                      keyword={keyword || "Your secret"}
                      threshold={threshold}
                      contributorCount={0}
                      phase="locked"
                      placeholder
                    />
                  </div>
                </div>

                <div
                  className="rounded-lg p-4 space-y-3"
                  style={{
                    backgroundColor: "#FAFAF5",
                    border: "1px solid rgba(30,58,47,0.1)",
                  }}
                >
                  <div>
                    <p className="text-xs text-muted-foreground">Message</p>
                    <p className="text-sm line-clamp-3" style={{ color: "#1E3A2F" }}>
                      {message}
                    </p>
                  </div>
                  <div className="flex gap-6">
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Unlock condition
                      </p>
                      <p className="font-number text-sm" style={{ color: "#1E3A2F" }}>
                        {`${threshold} helpers`}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">
                        Posting cost
                      </p>
                      <p className="font-number text-sm" style={{ color: "#1E3A2F" }}>
                        0.001 RITUAL
                      </p>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-muted-foreground">
                  Your message will be encrypted in your browser before posting.
                  No one can read it until the unlock condition is met and you
                  share the key.
                </p>

                <div className="flex justify-between">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setStep("threshold")}
                  >
                    Back
                  </Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={isSending || !isConnected}
                    size="sm"
                  >
                    {isSending ? "Sending..." : "Post secret"}
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>

      <KeyDisplay
        open={showKeyDisplay}
        decryptionKey={resultKey}
        messageId={resultId}
        keyword={keyword || "Your secret"}
      />
    </>
  );
}
