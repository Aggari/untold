"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useAccount, usePublicClient } from "wagmi";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ChainGuard } from "@/components/ChainGuard";
import { MessageCard } from "@/components/MessageCard";
import { MessageStatus } from "@/components/MessageStatus";
import { UnlockProgress } from "@/components/UnlockProgress";
import { ContributeButton } from "@/components/ContributeButton";
import { RevealKeyForm } from "@/components/RevealKeyForm";
import { RevealedMessage } from "@/components/RevealedMessage";
import { ContributorList } from "@/components/ContributorList";
import { Separator } from "@/components/ui/separator";
import { buildShareUrl } from "@/lib/utils";
import { RITUAL_MENTIONS, SITE_URL } from "@/lib/constants";
import { VAULT_ABI, VAULT_ADDRESS } from "@/lib/contract";
import {
  getMessagePhase,
  formatTimeRemaining,
  formatTimestamp,
  toSeconds,
  type MessagePhase,
} from "@/lib/utils";

interface MessageInfo {
  keyword: string;
  threshold: number;
  contributorCount: number;
  createdAt: number;
  unlockedAt: bigint;
  isRevealed: boolean;
  expired: boolean;
  phase: MessagePhase;
}

export default function MessagePage() {
  const params = useParams();
  const messageId = Number(params.id);
  const { address } = useAccount();
  const publicClient = usePublicClient();

  const [info, setInfo] = useState<MessageInfo | null>(null);
  const [contributors, setContributors] = useState<readonly string[]>([]);
  const [isUserContributor, setIsUserContributor] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!publicClient) return;

    try {
      const [keyword, threshold, contributorCount, createdAt, unlockedAt, isRevealed, expired] =
        (await publicClient.readContract({
          address: VAULT_ADDRESS,
          abi: VAULT_ABI,
          functionName: "getMessageInfo",
          args: [BigInt(messageId)],
        })) as [string, number, number, bigint, bigint, boolean, boolean];

      const phase = getMessagePhase({
        threshold,
        contributorCount,
        createdAt,
        unlockedAt,
        isRevealed,
        expired,
      });

      setInfo({
        keyword,
        threshold,
        contributorCount,
        createdAt: Number(createdAt),
        unlockedAt,
        isRevealed,
        expired,
        phase,
      });

      const contribs = (await publicClient.readContract({
        address: VAULT_ADDRESS,
        abi: VAULT_ABI,
        functionName: "getContributors",
        args: [BigInt(messageId)],
      })) as readonly string[];
      setContributors(contribs);

      if (address) {
        const isContrib = (await publicClient.readContract({
          address: VAULT_ADDRESS,
          abi: VAULT_ABI,
          functionName: "isContributor",
          args: [BigInt(messageId), address],
        })) as boolean;
        setIsUserContributor(isContrib);
      }
    } catch {
      setError("Message not found.");
    } finally {
      setLoading(false);
    }
  }, [publicClient, messageId, address]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <>
        <Header />
        <main className="flex-1 max-w-2xl mx-auto w-full px-4 md:px-6 py-16 text-center text-muted-foreground text-sm">
          Loading...
        </main>
      </>
    );
  }

  if (error || !info) {
    return (
      <>
        <Header />
        <main className="flex-1 max-w-2xl mx-auto w-full px-4 md:px-6 py-16 text-center">
          <p className="text-muted-foreground">{error ?? "Not found."}</p>
          <Link
            href="/"
            className="text-sm hover:underline mt-4 inline-block"
            style={{ color: "#1E3A2F" }}
          >
            Back home
          </Link>
        </main>
      </>
    );
  }

  const createdAtSec = toSeconds(info.createdAt);
  const nowSec = Math.floor(Date.now() / 1000);
  const expiresIn = createdAtSec + 7 * 24 * 60 * 60 - nowSec;
  const showContribute =
    info.phase === "locked" && !isUserContributor;
  const showAlreadyContributed =
    info.phase === "locked" && isUserContributor;
  const showRevealKey =
    info.phase === "unlocked-pending-key" || info.phase === "instant";
  const showMessage =
    info.phase === "exclusive" || info.phase === "public";
  const unlockedAtSec = toSeconds(Number(info.unlockedAt));
  const exclusiveEnd = unlockedAtSec + 12 * 60 * 60 - nowSec;

  return (
    <>
      <Header />
      <ChainGuard>
        <main className="flex-1 max-w-2xl mx-auto w-full px-4 md:px-6 py-8">
          {/* Back link */}
          <Link
            href="/"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            &larr; Back
          </Link>

          {/* Large card */}
          <div className="mt-6 mb-8 flex justify-center">
            <MessageCard
              messageId={messageId}
              keyword={info.keyword}
              threshold={info.threshold}
              contributorCount={info.contributorCount}
              phase={info.phase}
              fullSize
              placeholder
            />
          </div>

          {/* Meta row */}
          <div className="flex items-center justify-between mb-6">
            <MessageStatus phase={info.phase} />
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span>{formatTimestamp(info.createdAt)}</span>
              {info.threshold > 0 && info.phase === "locked" && expiresIn > 0 && (
                <span>{formatTimeRemaining(expiresIn)}</span>
              )}
              {info.phase === "exclusive" && exclusiveEnd > 0 && (
                <span>
                  Public in {formatTimeRemaining(exclusiveEnd)}
                </span>
              )}
            </div>
          </div>

          {/* Progress bar */}
          {info.threshold > 0 && (
            <div className="mb-8">
              <UnlockProgress
                current={info.contributorCount}
                total={info.threshold}
              />
            </div>
          )}

          <Separator className="mb-8" />

          {/* Actions + Share — side by side pill buttons */}
          <div className="mb-8 flex flex-wrap gap-3">
            {showContribute && (
              <ContributeButton
                messageId={messageId}
                onSuccess={loadData}
              />
            )}

            {showRevealKey && (
              <div className="flex-1 min-w-[200px]">
                <RevealKeyForm messageId={messageId} onSuccess={loadData} />
              </div>
            )}

            {info.phase === "locked" && info.threshold > 0 && (
              <SharePillButton
                context={{
                  type: "locked",
                  keyword: info.keyword,
                  messageId,
                  current: info.contributorCount,
                  total: info.threshold,
                }}
              />
            )}
            {(info.phase === "public" || info.phase === "exclusive") && (
              <SharePillButton
                context={{
                  type: "revealed",
                  keyword: info.keyword,
                  messageId,
                }}
              />
            )}
          </div>

          {showAlreadyContributed && (
            <p className="mb-8 text-sm text-muted-foreground">
              You&apos;ve helped this one. Waiting for more helpers...
            </p>
          )}

          {showMessage && (
            <div className="mb-8">
              <RevealedMessage messageId={messageId} />
            </div>
          )}

          {info.phase === "expired" && (
            <p className="mb-8 text-sm text-muted-foreground">
              This message expired — not enough people helped in time.
            </p>
          )}

          <Separator className="mb-8" />

          {/* Contributors */}
          <ContributorList contributors={contributors} />
        </main>

        <Footer />
      </ChainGuard>
    </>
  );
}

// ── Inline pill-styled share button ──────────────────────────────────

type ShareContext =
  | { type: "locked"; keyword: string; messageId: number; current: number; total: number }
  | { type: "revealed"; keyword: string; messageId: number };

function SharePillButton({ context }: { context: ShareContext }) {
  const url = `${SITE_URL}/message/${context.messageId}`;
  const text =
    context.type === "locked"
      ? `Help unlock this secret: "${context.keyword}" on Untold\n\n${context.current}/${context.total} unlocked\n\n${url}\n\n${RITUAL_MENTIONS}`
      : `Just unlocked a secret on Untold: "${context.keyword}"\n\n${url}\n\n${RITUAL_MENTIONS}`;

  return (
    <a
      href={buildShareUrl(text)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center justify-center gap-2 h-11 px-6 rounded-full transition-colors hover:bg-[#1E3A2F]/5"
      style={{
        backgroundColor: "#FFF8F0",
        border: "1px solid rgba(30, 58, 47, 0.2)",
        color: "#1E3A2F",
      }}
    >
      <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
      <span className="text-sm font-semibold">Share</span>
    </a>
  );
}
