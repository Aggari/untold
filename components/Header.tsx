"use client";

import { useState } from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import Link from "next/link";
import { AboutModal } from "./AboutModal";
import { truncateAddress } from "@/lib/utils";

export function Header() {
  const [aboutOpen, setAboutOpen] = useState(false);

  return (
    <>
      <header className="grid grid-cols-3 items-center px-6 py-4">
        <div className="justify-self-start">
          <button
            onClick={() => setAboutOpen(true)}
            className="text-sm font-medium transition-opacity hover:opacity-70"
            style={{ color: "#1E3A2F" }}
          >
            About
          </button>
        </div>

        <div className="justify-self-center">
          <Link
            href="/"
            className="relative inline-block text-[18px] font-semibold tracking-wide"
            style={{ color: "#1E3A2F" }}
          >
            Untold
            <span className="absolute -bottom-1 left-0 right-0 h-[2px] bg-[#19D184] opacity-30 rounded-full" />
          </Link>
        </div>

        <div className="justify-self-end">
          <ConnectButton.Custom>
            {({
              account,
              chain,
              openAccountModal,
              openChainModal,
              openConnectModal,
              mounted,
            }) => {
              const connected = mounted && account && chain;

              return (
                <div
                  {...(!mounted && {
                    "aria-hidden": true,
                    style: {
                      opacity: 0,
                      pointerEvents: "none" as const,
                      userSelect: "none" as const,
                    },
                  })}
                >
                  {(() => {
                    if (!connected) {
                      return (
                        <button
                          onClick={openConnectModal}
                          className="px-5 py-2 rounded-full text-sm font-medium transition-all hover:border-[#1E3A2F]/40"
                          style={{
                            backgroundColor: "#FFF8F0",
                            border: "1px solid rgba(30, 58, 47, 0.2)",
                            color: "#1E3A2F",
                          }}
                        >
                          Connect
                        </button>
                      );
                    }

                    if (chain.unsupported) {
                      return (
                        <button
                          onClick={openChainModal}
                          className="px-5 py-2 rounded-full text-sm font-medium"
                          style={{
                            backgroundColor: "rgba(220, 69, 69, 0.1)",
                            border: "1px solid rgba(220, 69, 69, 0.2)",
                            color: "#DC4545",
                          }}
                        >
                          Wrong network
                        </button>
                      );
                    }

                    return (
                      <button
                        onClick={openAccountModal}
                        className="px-5 py-2 rounded-full text-sm font-medium font-number transition-all hover:border-[#1E3A2F]/40"
                        style={{
                          backgroundColor: "#FFF8F0",
                          border: "1px solid rgba(30, 58, 47, 0.2)",
                          color: "#1E3A2F",
                        }}
                      >
                        {truncateAddress(account.address)}
                      </button>
                    );
                  })()}
                </div>
              );
            }}
          </ConnectButton.Custom>
        </div>
      </header>

      <AboutModal open={aboutOpen} onOpenChange={setAboutOpen} />
    </>
  );
}
