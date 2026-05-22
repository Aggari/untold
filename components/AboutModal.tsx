"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const textColor = "#1E3A2F";
const dimColor = "rgba(30, 58, 47, 0.8)";
const dividerColor = "rgba(30, 58, 47, 0.1)";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3
        className="text-[16px] font-bold mb-3"
        style={{ color: textColor }}
      >
        {title}
      </h3>
      {children}
    </div>
  );
}

function Divider() {
  return <hr className="my-5" style={{ borderColor: dividerColor }} />;
}

export function AboutModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-lg max-h-[85vh] overflow-y-auto"
        style={{ backgroundColor: "#FFF8F0", borderColor: dividerColor }}
      >
        <DialogHeader>
          <DialogTitle className="text-[20px] font-bold" style={{ color: textColor }}>
            About Untold
          </DialogTitle>
        </DialogHeader>

        <p className="text-[14px] leading-relaxed" style={{ color: dimColor }}>
          A place for anonymous secrets, locked behind a keyword teaser.
        </p>

        <Divider />

        <Section title="How it works">
          <ol className="space-y-4 text-[14px] leading-relaxed" style={{ color: dimColor }}>
            <li className="flex gap-3">
              <span className="font-number text-[13px] opacity-40 pt-0.5">1</span>
              <div>
                <span className="font-semibold" style={{ color: textColor }}>Someone locks a secret.</span>{" "}
                They write a message and a public keyword. Pay 0.001 RITUAL to lock it.
                The message is encrypted in your browser before posting — no server, no backend, truly private.
              </div>
            </li>
            <li className="flex gap-3">
              <span className="font-number text-[13px] opacity-40 pt-0.5">2</span>
              <div>
                <span className="font-semibold" style={{ color: textColor }}>Curious people help unlock it.</span>{" "}
                Anyone can contribute 0.0001 RITUAL to add themselves as a helper.
                They don&apos;t see the message yet — they&apos;re just adding their curiosity to the count.
              </div>
            </li>
            <li className="flex gap-3">
              <span className="font-number text-[13px] opacity-40 pt-0.5">3</span>
              <div>
                <span className="font-semibold" style={{ color: textColor }}>Threshold reached.</span>{" "}
                Once enough helpers join (5, 10, 20, or 50 depending on what the author chose),
                the message is ready to open. But there&apos;s one more step.
              </div>
            </li>
            <li className="flex gap-3">
              <span className="font-number text-[13px] opacity-40 pt-0.5">4</span>
              <div>
                <span className="font-semibold" style={{ color: textColor }}>The author reveals the key.</span>{" "}
                The author shares the decryption key by submitting it to the contract.
                Now the encryption can be undone.
              </div>
            </li>
            <li className="flex gap-3">
              <span className="font-number text-[13px] opacity-40 pt-0.5">5</span>
              <div>
                <span className="font-semibold" style={{ color: textColor }}>Contributors read first.</span>{" "}
                For 12 hours, only the people who helped unlock can read the secret.
                This is their reward.
              </div>
            </li>
            <li className="flex gap-3">
              <span className="font-number text-[13px] opacity-40 pt-0.5">6</span>
              <div>
                <span className="font-semibold" style={{ color: textColor }}>Then it&apos;s public forever.</span>{" "}
                After 12 hours, the message is open to everyone.
                It lives on the blockchain — permanent, immutable, <em>eternal</em>.
              </div>
            </li>
          </ol>
        </Section>

        <Divider />

        <Section title="The tradeoffs">
          <div
            className="rounded-lg p-4 text-[14px] leading-relaxed space-y-3"
            style={{
              color: dimColor,
              backgroundColor: "rgba(30, 58, 47, 0.03)",
              borderLeft: "3px solid rgba(25, 209, 132, 0.3)",
            }}
          >
            <p>Untold is built on tension:</p>
            <ul className="space-y-2 pl-1">
              <li className="flex gap-2">
                <span className="opacity-40">&#8226;</span>
                <span>
                  No author address is stored. The secret is truly anonymous — but
                  this also means we can&apos;t pay royalties to the author. All fees support
                  the operator.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="opacity-40">&#8226;</span>
                <span>
                  Messages expire in 7 days. If not enough helpers come, or if the author
                  never reveals the key, the secret stays sealed forever. <em>Lost to time.</em>
                </span>
              </li>
              <li className="flex gap-2">
                <span className="opacity-40">&#8226;</span>
                <span>
                  Keys are not recoverable. The author holds the only key. If they lose it,
                  the secret is locked forever. Even after the threshold is reached.
                </span>
              </li>
            </ul>
            <p>
              This is the design. Permanence has a cost. Curiosity has weight.
              Some secrets stay <em>buried</em>.
            </p>
          </div>
        </Section>

        <Divider />

        <div className="text-[13px] leading-relaxed" style={{ color: dimColor }}>
          <p className="opacity-60">
            Built on Ritual testnet. Client-side AES-256-GCM encryption.
            Only the keccak256 hash of the decryption key is stored on-chain.
            The author holds the key locally.
          </p>
          <p className="mt-3 opacity-40 text-[11px]">
            Created by Badang.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
