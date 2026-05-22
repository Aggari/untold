"use client";

import { useAccount, useSwitchChain } from "wagmi";
import { ritualChain } from "@/lib/chain";
import { Button } from "@/components/ui/button";

export function ChainGuard({ children }: { children: React.ReactNode }) {
  const { chain, isConnected } = useAccount();
  const { switchChain, isPending } = useSwitchChain();

  if (isConnected && chain?.id !== ritualChain.id) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
        <p className="text-muted-foreground">
          You&apos;re on{" "}
          <span className="text-foreground font-medium">
            {chain?.name ?? "the wrong network"}
          </span>
          . Switch to Ritual to continue.
        </p>
        <Button
          variant="outline"
          onClick={() => switchChain({ chainId: ritualChain.id })}
          disabled={isPending}
        >
          {isPending ? "Switching..." : "Switch to Ritual"}
        </Button>
      </div>
    );
  }

  return <>{children}</>;
}
