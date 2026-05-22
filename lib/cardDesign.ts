/**
 * Deterministic card design for Untold trading cards.
 *
 * All cards share the same multi-color stripe pattern (defined in CSS).
 * Each messageId gets a unique card number.
 */

export interface CardDesign {
  cardNumber: string;
}

export function getCardDesign(messageId: number): CardDesign {
  return {
    cardNumber: String(messageId + 1).padStart(3, "0"),
  };
}

// ── Status Label Text ────────────────────────────────────────────────

export function getStatusLabel(phase: string): string {
  switch (phase) {
    case "locked":
      return "LOCKED";
    case "unlocked-pending-key":
      return "AWAITING KEY";
    case "exclusive":
      return "HELPERS ONLY";
    case "public":
      return "OPEN";
    case "expired":
      return "EXPIRED";
    case "instant":
      return "INSTANT";
    default:
      return "";
  }
}

export function getProgressLabel(
  threshold: number,
  count: number,
): string {
  if (threshold === 0) return "OPEN";
  return `${count}/${threshold}`;
}
