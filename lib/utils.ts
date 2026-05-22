import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Truncate an Ethereum address: 0x1234...5678 */
export function truncateAddress(address: string): string {
  if (address.length < 10) return address;
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

/** Format a remaining time in seconds to a human-readable string */
export function formatTimeRemaining(seconds: number): string {
  if (seconds <= 0) return "Expired";

  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h ${minutes}m left`;
  if (minutes > 0) return `${minutes}m left`;
  return "Less than a minute left";
}

/** Format a Unix timestamp to a readable date.
 *  Handles both seconds and milliseconds (some chains return ms). */
export function formatTimestamp(timestamp: number): string {
  // If timestamp looks like milliseconds (> year 2100 in seconds), don't multiply
  const ms = timestamp > 4_102_444_800 ? timestamp : timestamp * 1000;
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/** Normalize a timestamp to seconds (handles both seconds and milliseconds) */
export function toSeconds(timestamp: number): number {
  return timestamp > 4_102_444_800 ? Math.floor(timestamp / 1000) : timestamp;
}

/** Get the status of a message based on its on-chain data */
export type MessagePhase =
  | "locked"
  | "unlocked-pending-key"
  | "exclusive"
  | "public"
  | "expired"
  | "instant";

export function getMessagePhase(info: {
  threshold: number;
  contributorCount: number;
  createdAt: bigint | number;
  unlockedAt: bigint;
  isRevealed: boolean;
  expired: boolean;
}): MessagePhase {
  // Recalculate expiry client-side to handle chains with ms timestamps.
  // The contract's `expired` flag may be wrong if block.timestamp is in ms
  // while EXPIRY_DURATION is in seconds.
  const createdAtSec = toSeconds(Number(info.createdAt));
  const nowSec = Math.floor(Date.now() / 1000);
  const EXPIRY_SECONDS = 7 * 24 * 60 * 60;
  const isActuallyExpired =
    info.threshold > 0 &&
    info.contributorCount < info.threshold &&
    nowSec > createdAtSec + EXPIRY_SECONDS;

  if (isActuallyExpired) return "expired";
  if (info.threshold === 0 && info.isRevealed) return "public";
  if (info.threshold === 0 && !info.isRevealed) return "instant";

  if (info.contributorCount < info.threshold) return "locked";
  if (!info.isRevealed) return "unlocked-pending-key";

  const unlockedSec = toSeconds(Number(info.unlockedAt));
  const exclusiveEnd = unlockedSec + 12 * 60 * 60;
  if (nowSec < exclusiveEnd) return "exclusive";

  return "public";
}

/** Build a Twitter/X share URL */
export function buildShareUrl(text: string): string {
  return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
}
