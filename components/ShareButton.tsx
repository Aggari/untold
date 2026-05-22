"use client";

import { buildShareUrl } from "@/lib/utils";
import { RITUAL_MENTIONS, SITE_URL } from "@/lib/constants";

type ShareContext =
  | { type: "locked"; keyword: string; messageId: number; current: number; total: number }
  | { type: "revealed"; keyword: string; messageId: number }
  | { type: "new"; keyword: string; messageId: number };

function buildTweetText(ctx: ShareContext): string {
  const url = `${SITE_URL}/message/${ctx.messageId}`;

  switch (ctx.type) {
    case "locked":
      return `Help unlock this secret: "${ctx.keyword}" on Untold\n\n${ctx.current}/${ctx.total} unlocked\n\n${url}\n\n${RITUAL_MENTIONS}`;
    case "revealed":
      return `Just unlocked a secret on Untold: "${ctx.keyword}"\n\n${url}\n\n${RITUAL_MENTIONS}`;
    case "new":
      return `I just locked a secret on Untold. Keyword: "${ctx.keyword}". Want to peek inside?\n\n${url}\n\n${RITUAL_MENTIONS}`;
  }
}

export function ShareButton({
  context,
  className = "",
}: {
  context: ShareContext;
  className?: string;
}) {
  const url = buildShareUrl(buildTweetText(context));

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="w-3.5 h-3.5 fill-current"
        aria-hidden="true"
      >
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
      Share
    </a>
  );
}
