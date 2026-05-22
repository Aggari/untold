import { type Address } from "viem";

export const VAULT_ADDRESS: Address =
  "0xea7aa7FbDb9d91D02e6a12c54640Ef044A219b99";

export const OPERATOR_ADDRESS: Address =
  "0x62AC139cE0FdE39A23B4eba21FA10aB12b55c8e4";

export const EXPLORER_URL = "https://explorer.ritualfoundation.org";

export const SITE_NAME = "Untold";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://untold.vercel.app";

/** Frontend-enforced keyword byte limit (contract allows 60, but we want short teasers) */
export const MAX_KEYWORD_BYTES = 15;

export const RITUAL_MENTIONS =
  "cc @ritualfnd @dunken9718 @joshsimenhoff @0xMadScientist @Jez_Cryptoz";

/** Gas overrides to avoid MetaMask -32006 errors on Ritual chain */
export const GAS_OVERRIDES = {
  gas: 2_000_000n,
  maxFeePerGas: 10_000_000_000n, // 10 gwei
  maxPriorityFeePerGas: 1_000_000_000n, // 1 gwei
} as const;

/** User-friendly error messages keyed by contract error name */
export const ERROR_MESSAGES: Record<string, string> = {
  InsufficientLockFee: "You need to send a bit more to post this.",
  InsufficientContributionFee: "You need to send a bit more to help unlock.",
  AlreadyContributed: "You've already helped this one — try another!",
  AlreadyPublic: "This message is already open to everyone.",
  MessageExpired: "This message has expired — no one helped in time.",
  MessageNotFound: "This message doesn't exist.",
  ThresholdAlreadyReached: "This message is already fully unlocked!",
  ThresholdNotReached: "Not enough helpers yet — keep sharing!",
  KeyAlreadyRevealed: "The key has already been shared.",
  InvalidKey: "That key doesn't match this message.",
  KeyNotRevealed: "The key hasn't been shared yet.",
  ExclusiveWindowActive:
    "Only helpers can see this right now. Check back in a few hours!",
  OperatorTransferFailed: "Something went wrong sending the fee. Try again.",
};

/** Parse a contract revert into a user-friendly message */
export function getFriendlyError(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);

  for (const [key, friendly] of Object.entries(ERROR_MESSAGES)) {
    if (message.includes(key)) return friendly;
  }

  if (message.includes("User rejected") || message.includes("User denied")) {
    return "You cancelled the transaction.";
  }

  return "Something went wrong. Please try again.";
}
