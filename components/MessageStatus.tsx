"use client";

import { Badge } from "@/components/ui/badge";
import { type MessagePhase } from "@/lib/utils";

const PHASE_CONFIG: Record<
  MessagePhase,
  { label: string; className: string }
> = {
  locked: {
    label: "Locked",
    className: "bg-[#1E3A2F]/10 text-[#1E3A2F] border-[#1E3A2F]/10",
  },
  "unlocked-pending-key": {
    label: "Awaiting key",
    className: "bg-[#A8DDC8]/40 text-[#1E3A2F] border-[#A8DDC8]/50",
  },
  exclusive: {
    label: "Helpers only",
    className: "bg-[#A8DDC8]/40 text-[#1E3A2F] border-[#A8DDC8]/50",
  },
  public: {
    label: "Open",
    className: "bg-[#1E3A2F] text-white border-[#1E3A2F]",
  },
  expired: {
    label: "Expired",
    className: "bg-[#1E3A2F]/5 text-[#1E3A2F]/40 border-[#1E3A2F]/10",
  },
  instant: {
    label: "Awaiting key",
    className: "bg-[#A8DDC8]/40 text-[#1E3A2F] border-[#A8DDC8]/50",
  },
};

export function MessageStatus({ phase }: { phase: MessagePhase }) {
  const config = PHASE_CONFIG[phase];
  return (
    <Badge variant="outline" className={config.className}>
      {config.label}
    </Badge>
  );
}
