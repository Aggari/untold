"use client";

import { truncateAddress } from "@/lib/utils";

export function ContributorList({
  contributors,
}: {
  contributors: readonly string[];
}) {
  if (contributors.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No helpers yet.</p>
    );
  }

  return (
    <div className="space-y-1.5">
      <p className="text-xs text-muted-foreground uppercase tracking-wider">
        Helpers
      </p>
      <ol className="space-y-1">
        {contributors.map((addr, i) => (
          <li key={addr} className="flex items-center gap-2 text-sm">
            <span className="font-number text-xs text-muted-foreground w-5 text-right">
              #{i + 1}
            </span>
            <span className="font-number text-muted-foreground">
              {truncateAddress(addr)}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
