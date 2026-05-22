"use client";

import Link from "next/link";
import { type MessagePhase } from "@/lib/utils";
import { getCardDesign, getStatusLabel, getProgressLabel } from "@/lib/cardDesign";

interface MessageCardProps {
  messageId: number;
  keyword: string;
  threshold: number;
  contributorCount: number;
  phase: MessagePhase;
  /** If true, renders as a non-clickable placeholder */
  placeholder?: boolean;
  /** If true, show full message without truncation (detail page) */
  fullSize?: boolean;
  /** Optional revealed message text for detail view */
  revealedText?: string;
}

export function MessageCard({
  messageId,
  keyword,
  threshold,
  contributorCount,
  phase,
  placeholder = false,
  fullSize = false,
  revealedText,
}: MessageCardProps) {
  const design = getCardDesign(messageId);
  const status = getStatusLabel(phase);
  const progress = getProgressLabel(threshold, contributorCount);
  const isLocked = phase === "locked" || phase === "unlocked-pending-key" || phase === "instant";

  const cardWidth = fullSize ? "w-[320px]" : "w-[250px]";
  const cardHeight = fullSize ? "h-[450px]" : "h-[370px]";
  const windowMinH = fullSize ? "min-h-[200px]" : "min-h-[120px]";
  const windowMaxH = fullSize ? "max-h-[340px]" : "max-h-[280px]";

  const inner = (
    <div
      className={`relative ${cardWidth} ${cardHeight} rounded-[14px] overflow-hidden shadow-lg mx-auto`}
      style={{
        backgroundColor: "#FFF8F0",
      }}
    >
      {/* Stripe background */}
      <div className="absolute inset-0 card-stripes" />

      {/* Card content */}
      <div className="relative flex flex-col h-full p-5">
        {/* Top row: status pill + card number */}
        <div className="flex items-center justify-between mb-4">
          <span
            className="inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide"
            style={{
              backgroundColor: "#FFFFFF",
              border: "1px solid rgba(0,0,0,0.06)",
              color: "#1E3A2F",
            }}
          >
            {status}
          </span>
          <span className="font-number text-[11px] text-[#1E3A2F]/40">
            #{design.cardNumber}
          </span>
        </div>

        {/* Message window */}
        <div
          className={`flex-1 flex flex-col rounded-lg ${windowMinH} ${windowMaxH} overflow-hidden`}
          style={{ backgroundColor: "#FAFAF5" }}
        >
          {/* Mac dots bar */}
          <div className="flex items-center gap-1.5 px-3 py-2 mac-dots">
            <span className="dot-red" />
            <span className="dot-yellow" />
            <span className="dot-green" />
          </div>

          {/* Keyword / message content */}
          <div className="flex-1 px-4 py-3 overflow-hidden">
            <p
              className={`text-[15px] leading-relaxed text-[#1E3A2F] ${
                fullSize && revealedText ? "" : isLocked ? "" : ""
              }`}
              style={{
                display: "-webkit-box",
                WebkitLineClamp: fullSize ? 999 : 8,
                WebkitBoxOrient: "vertical",
                overflow: fullSize ? "auto" : "hidden",
              }}
            >
              {revealedText || keyword}
            </p>
            {!fullSize && !revealedText && isLocked && (
              <p className="text-[12px] text-[#1E3A2F]/30 mt-2">...</p>
            )}
          </div>
        </div>

        {/* Bottom row: progress */}
        <div className="flex items-center justify-between mt-3">
          <span className="font-number text-[11px] text-[#1E3A2F]/50">
            {progress}
          </span>
          {threshold > 0 && phase === "locked" && (
            <div className="flex-1 mx-3 h-1 bg-[#1E3A2F]/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#1E3A2F]/30 rounded-full transition-all duration-500"
                style={{
                  width: `${Math.min((contributorCount / threshold) * 100, 100)}%`,
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );

  if (placeholder) {
    return inner;
  }

  return (
    <Link href={`/message/${messageId}`} className="block">
      {inner}
    </Link>
  );
}
