"use client";

import { useEffect, useState, useCallback } from "react";
import { useAccount, usePublicClient, useWalletClient } from "wagmi";
import { useConnectModal } from "@rainbow-me/rainbowkit";
import { encodeFunctionData, parseEther } from "viem";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import Link from "next/link";
import { VAULT_ABI, VAULT_ADDRESS } from "@/lib/contract";
import { GAS_OVERRIDES, getFriendlyError } from "@/lib/constants";
import { getMessagePhase, type MessagePhase } from "@/lib/utils";
import { MessageCard } from "./MessageCard";

interface MessageData {
  id: number;
  keyword: string;
  threshold: number;
  contributorCount: number;
  createdAt: number;
  unlockedAt: bigint;
  isRevealed: boolean;
  expired: boolean;
  phase: MessagePhase;
}

export function CardStack() {
  const publicClient = usePublicClient();
  const { address, isConnected } = useAccount();
  const { data: walletClient } = useWalletClient();
  const { openConnectModal } = useConnectModal();
  const [messages, setMessages] = useState<MessageData[]>([]);
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [contributing, setContributing] = useState(false);
  const [contributed, setContributed] = useState(false);
  const [userContribMap, setUserContribMap] = useState<Record<number, boolean>>({});

  // Load messages
  useEffect(() => {
    async function load() {
      if (!publicClient) return;
      setLoading(true);

      try {
        const count = (await publicClient.readContract({
          address: VAULT_ADDRESS,
          abi: VAULT_ABI,
          functionName: "getMessageCount",
        })) as bigint;

        const total = Number(count);
        if (total === 0) {
          setMessages([]);
          setLoading(false);
          return;
        }

        const results = await Promise.allSettled(
          Array.from({ length: total }, (_, i) =>
            publicClient.readContract({
              address: VAULT_ADDRESS,
              abi: VAULT_ABI,
              functionName: "getMessageInfo",
              args: [BigInt(i)],
            }),
          ),
        );

        const msgs: MessageData[] = [];
        for (let i = 0; i < results.length; i++) {
          const r = results[i];
          if (r.status !== "fulfilled") continue;
          const [keyword, threshold, contributorCount, createdAt, unlockedAt, isRevealed, expired] =
            r.value as [string, number, number, bigint, bigint, boolean, boolean];

          const phase = getMessagePhase({
            threshold,
            contributorCount,
            createdAt,
            unlockedAt,
            isRevealed,
            expired,
          });

          msgs.push({
            id: i,
            keyword,
            threshold,
            contributorCount,
            createdAt: Number(createdAt),
            unlockedAt,
            isRevealed,
            expired,
            phase,
          });
        }

        msgs.reverse();
        setMessages(msgs);
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [publicClient]);

  // Check if user has contributed to current message
  useEffect(() => {
    async function checkContrib() {
      if (!publicClient || !address || messages.length === 0) return;
      const current = messages[index];
      if (userContribMap[current.id] !== undefined) return;

      try {
        const isContrib = (await publicClient.readContract({
          address: VAULT_ADDRESS,
          abi: VAULT_ABI,
          functionName: "isContributor",
          args: [BigInt(current.id), address],
        })) as boolean;
        setUserContribMap((prev) => ({ ...prev, [current.id]: isContrib }));
      } catch {
        // silent
      }
    }

    checkContrib();
  }, [publicClient, address, messages, index, userContribMap]);

  const goNext = useCallback(() => {
    if (messages.length === 0) return;
    setDirection(1);
    setIndex((i) => (i + 1) % messages.length);
    setContributed(false);
  }, [messages.length]);

  const goPrev = useCallback(() => {
    if (messages.length === 0) return;
    setDirection(-1);
    setIndex((i) => (i - 1 + messages.length) % messages.length);
    setContributed(false);
  }, [messages.length]);

  // Keyboard navigation
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goNext, goPrev]);

  // Touch swipe
  const [touchStart, setTouchStart] = useState<number | null>(null);

  // Contribute handler
  async function handlePeekInside() {
    if (!isConnected) {
      openConnectModal?.();
      return;
    }

    const current = messages[index];
    if (!walletClient || !publicClient) return;
    setContributing(true);

    try {
      const data = encodeFunctionData({
        abi: VAULT_ABI,
        functionName: "contribute",
        args: [BigInt(current.id)],
      });

      const hash = await walletClient.sendTransaction({
        to: VAULT_ADDRESS,
        data,
        value: parseEther("0.0001"),
        ...GAS_OVERRIDES,
      });

      toast.success("Sending...");
      await publicClient.waitForTransactionReceipt({ hash });
      toast.success("Helped unlock!");
      setContributed(true);
      setUserContribMap((prev) => ({ ...prev, [current.id]: true }));

      // Update contributor count locally
      setMessages((prev) =>
        prev.map((m) =>
          m.id === current.id
            ? { ...m, contributorCount: m.contributorCount + 1 }
            : m,
        ),
      );
    } catch (err) {
      toast.error(getFriendlyError(err));
    } finally {
      setContributing(false);
    }
  }

  if (loading) {
    return (
      <div className="py-24 text-center text-muted-foreground text-sm">
        Loading...
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex flex-col items-center gap-6">
        <MessageCard
          messageId={0}
          keyword="Be the first to whisper"
          threshold={0}
          contributorCount={0}
          phase="instant"
          placeholder
        />
        <p className="text-center text-sm text-muted-foreground">
          No secrets yet. Post the first one.
        </p>
      </div>
    );
  }

  const current = messages[index];
  const isLocked = current.phase === "locked";
  const isUnlocked = current.phase === "public" || current.phase === "exclusive";
  const alreadyContributed = userContribMap[current.id] === true;

  // Determine CTA button state
  let ctaLabel = "Peek inside";
  let ctaDisabled = false;
  let ctaIsLink = false;

  if (contributing) {
    ctaLabel = "Sending...";
    ctaDisabled = true;
  } else if (contributed) {
    ctaLabel = "Helped!";
    ctaDisabled = true;
  } else if (alreadyContributed && isLocked) {
    ctaLabel = "Already peeking";
    ctaDisabled = true;
  } else if (isUnlocked) {
    ctaLabel = "Read it \u2192";
    ctaIsLink = true;
  } else if (current.phase === "expired") {
    ctaLabel = "Expired";
    ctaDisabled = true;
  } else if (
    current.phase === "unlocked-pending-key" ||
    current.phase === "instant"
  ) {
    ctaLabel = "Awaiting key";
    ctaDisabled = true;
  }

  const ctaButton = (
    <motion.button
      onClick={ctaIsLink ? undefined : handlePeekInside}
      disabled={ctaDisabled && !ctaIsLink}
      className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-full text-sm font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      style={{
        backgroundColor: contributed ? "#E8F5ED" : "#FFF8F0",
        border: `1.5px solid rgba(30, 58, 47, ${ctaDisabled ? "0.15" : "0.25"})`,
        color: "#1E3A2F",
      }}
      whileHover={ctaDisabled ? {} : { backgroundColor: "#F5EFE5" }}
      whileTap={ctaDisabled ? {} : { scale: 0.97 }}
    >
      {contributed && (
        <motion.svg
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 20 }}
          viewBox="0 0 16 16"
          className="w-4 h-4"
          fill="none"
          stroke="#19D184"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 8.5l3.5 3.5 6.5-7" />
        </motion.svg>
      )}
      {ctaLabel}
    </motion.button>
  );

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Navigation arrows — ABOVE card */}
      <div className="flex items-center gap-16">
        <button
          onClick={goPrev}
          className="text-[13px] font-medium text-[#1E3A2F]/40 hover:text-[#1E3A2F]/70 transition-colors"
        >
          &larr; Prev
        </button>
        <button
          onClick={goNext}
          className="text-[13px] font-medium text-[#1E3A2F]/40 hover:text-[#1E3A2F]/70 transition-colors"
        >
          Next &rarr;
        </button>
      </div>

      {/* Card stack */}
      <div
        className="relative w-[250px] h-[370px]"
        onTouchStart={(e) => setTouchStart(e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchStart === null) return;
          const diff = e.changedTouches[0].clientX - touchStart;
          if (Math.abs(diff) > 50) {
            if (diff > 0) goPrev();
            else goNext();
          }
          setTouchStart(null);
        }}
      >
        {/* Background cards for stack effect */}
        {messages.length > 1 && (
          <div
            className="absolute inset-0 rounded-[14px] shadow-md"
            style={{
              backgroundColor: "#FFF8F0",
              transform: "rotate(3deg) translateY(4px)",
              opacity: 0.6,
            }}
          />
        )}
        {messages.length > 2 && (
          <div
            className="absolute inset-0 rounded-[14px] shadow-sm"
            style={{
              backgroundColor: "#FFF8F0",
              transform: "rotate(-4deg) translateY(8px)",
              opacity: 0.35,
            }}
          />
        )}

        {/* Active card */}
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={current.id}
            custom={direction}
            variants={{
              enter: (d: number) => ({
                x: d > 0 ? 200 : -200,
                opacity: 0,
                rotate: d > 0 ? 8 : -8,
              }),
              center: {
                x: 0,
                opacity: 1,
                rotate: 0,
              },
              exit: (d: number) => ({
                x: d > 0 ? -200 : 200,
                opacity: 0,
                rotate: d > 0 ? -8 : 8,
              }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              type: "spring",
              stiffness: 200,
              damping: 25,
            }}
            className="absolute inset-0"
          >
            <MessageCard
              messageId={current.id}
              keyword={current.keyword}
              threshold={current.threshold}
              contributorCount={current.contributorCount}
              phase={current.phase}
            />
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Action button — BELOW card */}
      {ctaIsLink ? (
        <Link href={`/message/${current.id}`}>{ctaButton}</Link>
      ) : (
        ctaButton
      )}

      {/* Pagination pill */}
      <div
        className="inline-flex items-center px-3 py-1.5 rounded-full"
        style={{ backgroundColor: "rgba(30, 58, 47, 0.08)" }}
      >
        <span
          className="font-number text-xs"
          style={{ color: "rgba(30, 58, 47, 0.5)" }}
        >
          {index + 1} / {messages.length}
        </span>
      </div>
    </div>
  );
}
