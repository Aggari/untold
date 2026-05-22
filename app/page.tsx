"use client";

import { useState } from "react";
import { useAccount } from "wagmi";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ChainGuard } from "@/components/ChainGuard";
import { CardStack } from "@/components/CardStack";
import { MyActivity } from "@/components/MyActivity";
import { SecretsForm } from "@/components/SecretsForm";
type HomeTab = "browse" | "activity";

export default function Home() {
  const { isConnected } = useAccount();
  const [formOpen, setFormOpen] = useState(false);
  const [tab, setTab] = useState<HomeTab>("browse");

  return (
    <>
      <Header />
      <ChainGuard>
        <main className="flex-1 max-w-2xl mx-auto w-full px-4 md:px-6 py-8">
          {/* Top bar */}
          <div className="flex items-center justify-between mb-10">
            <div className="flex gap-1">
              <button
                onClick={() => setTab("browse")}
                className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                  tab === "browse"
                    ? "bg-[#1E3A2F]/10 text-[#1E3A2F]"
                    : "text-[#1E3A2F]/50 hover:text-[#1E3A2F]/80"
                }`}
              >
                Browse
              </button>
              {isConnected && (
                <button
                  onClick={() => setTab("activity")}
                  className={`px-3 py-1.5 text-sm rounded-md transition-colors ${
                    tab === "activity"
                      ? "bg-[#1E3A2F]/10 text-[#1E3A2F]"
                      : "text-[#1E3A2F]/50 hover:text-[#1E3A2F]/80"
                  }`}
                >
                  My activity
                </button>
              )}
            </div>

            <button
              onClick={() => setFormOpen(true)}
              className="px-6 py-2.5 rounded-full text-sm font-semibold transition-opacity hover:opacity-90"
              style={{
                backgroundColor: "#1E3A2F",
                color: "#FFF8F0",
              }}
            >
              Post a secret
            </button>
          </div>

          {/* Content */}
          {tab === "browse" ? <CardStack /> : <MyActivity />}
        </main>

        <Footer />
      </ChainGuard>

      <SecretsForm open={formOpen} onOpenChange={setFormOpen} />
    </>
  );
}
