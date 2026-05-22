"use client";

import { useEffect, useState } from "react";
import { useAccount, usePublicClient } from "wagmi";
import Link from "next/link";
import { VAULT_ABI, VAULT_ADDRESS } from "@/lib/contract";
import { getMessagePhase, type MessagePhase } from "@/lib/utils";

interface ContributionInfo {
  id: number;
  keyword: string;
  phase: MessagePhase;
}

export function MyActivity() {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient();
  const [contributions, setContributions] = useState<ContributionInfo[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function load() {
      if (!publicClient || !address) return;
      setLoading(true);

      try {
        const ids = (await publicClient.readContract({
          address: VAULT_ADDRESS,
          abi: VAULT_ABI,
          functionName: "getUserContributions",
          args: [address],
        })) as bigint[];

        const infos = await Promise.all(
          ids.map(async (id) => {
            const [keyword, threshold, contributorCount, createdAt, unlockedAt, isRevealed, expired] =
              (await publicClient.readContract({
                address: VAULT_ADDRESS,
                abi: VAULT_ABI,
                functionName: "getMessageInfo",
                args: [id],
              })) as [string, number, number, bigint, bigint, boolean, boolean];

            return {
              id: Number(id),
              keyword,
              phase: getMessagePhase({
                threshold,
                contributorCount,
                createdAt,
                unlockedAt,
                isRevealed,
                expired,
              }),
            };
          }),
        );

        setContributions(infos.reverse());
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [publicClient, address]);

  if (!isConnected) {
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        Connect your wallet to see your activity.
      </p>
    );
  }

  if (loading) {
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        Loading...
      </p>
    );
  }

  if (contributions.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        You haven&apos;t helped unlock any messages yet.
      </p>
    );
  }

  const unlocked = contributions.filter(
    (c) => c.phase === "public" || c.phase === "exclusive",
  ).length;
  const expired = contributions.filter((c) => c.phase === "expired").length;
  const inProgress = contributions.filter(
    (c) => c.phase === "locked" || c.phase === "unlocked-pending-key",
  ).length;

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        You helped with{" "}
        <span className="text-foreground">{contributions.length}</span>{" "}
        messages.{" "}
        <span className="font-number">
          {unlocked} unlocked, {expired} expired, {inProgress} in progress.
        </span>
      </p>

      <div className="space-y-2">
        {contributions.map((c) => (
          <Link
            key={c.id}
            href={`/message/${c.id}`}
            className="flex items-center justify-between rounded-lg border p-4 transition-colors hover:shadow-sm"
            style={{
              backgroundColor: "#FFF8F0",
              borderColor: "rgba(30,58,47,0.1)",
            }}
          >
            <span className="text-sm truncate" style={{ color: "#1E3A2F" }}>
              {c.keyword}
            </span>
            <span
              className={`text-xs ${
                c.phase === "public" || c.phase === "exclusive"
                  ? "text-[#1E3A2F]"
                  : c.phase === "expired"
                    ? "text-[#1E3A2F]/30"
                    : "text-muted-foreground"
              }`}
            >
              {c.phase === "public" || c.phase === "exclusive"
                ? "Opened"
                : c.phase === "expired"
                  ? "Expired"
                  : "In progress"}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
