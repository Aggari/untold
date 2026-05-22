"use client";

import { useState, useCallback } from "react";
import { QRCodeSVG } from "qrcode.react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ShareButton } from "./ShareButton";

interface KeyDisplayProps {
  open: boolean;
  decryptionKey: string;
  messageId: number;
  keyword: string;
}

export function KeyDisplay({
  open,
  decryptionKey,
  messageId,
  keyword,
}: KeyDisplayProps) {
  const [saved, setSaved] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  const copyKey = useCallback(async () => {
    await navigator.clipboard.writeText(decryptionKey);
    toast.success("Key copied!");
  }, [decryptionKey]);

  const downloadKey = useCallback(() => {
    const content = [
      "Untold — Your Whisper Key",
      "=========================",
      "",
      `Message ID: ${messageId}`,
      `Keyword: ${keyword}`,
      `Key: ${decryptionKey}`,
      "",
      "Keep this file safe. If you lose this key,",
      "your message will be locked forever.",
    ].join("\n");

    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `untold-msg-${messageId}-key.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Key file downloaded!");
  }, [decryptionKey, messageId, keyword]);

  if (dismissed) return null;

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent
        className="sm:max-w-lg"
        style={{ backgroundColor: "#FFF8F0", borderColor: "rgba(30,58,47,0.1)" }}
        showCloseButton={false}
      >
        <DialogHeader>
          <DialogTitle style={{ color: "#1E3A2F" }}>
            Save your whisper key
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            This is the only way to open your message later. There is no
            recovery.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Key display */}
          <div
            className="rounded-lg p-4"
            style={{
              backgroundColor: "#FAFAF5",
              border: "1px solid rgba(30,58,47,0.1)",
            }}
          >
            <p className="font-number text-sm break-all leading-relaxed select-all" style={{ color: "#1E3A2F" }}>
              {decryptionKey}
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex gap-3">
            <Button onClick={copyKey} variant="outline" className="flex-1">
              Copy key
            </Button>
            <Button onClick={downloadKey} variant="outline" className="flex-1">
              Download .txt
            </Button>
          </div>

          {/* QR code */}
          <div className="flex justify-center">
            <div className="bg-white rounded-lg p-3">
              <QRCodeSVG value={decryptionKey} size={140} level="M" />
            </div>
          </div>

          {/* Warning */}
          <div
            className="rounded-lg p-3"
            style={{
              backgroundColor: "rgba(220, 69, 69, 0.08)",
              border: "1px solid rgba(220, 69, 69, 0.15)",
            }}
          >
            <p className="text-sm text-destructive">
              If you lose this key, your message will be locked forever. There
              is no recovery.
            </p>
          </div>

          {/* Checkbox */}
          <label className="flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={saved}
              onChange={(e) => setSaved(e.target.checked)}
              className="mt-0.5 rounded accent-[#1E3A2F]"
            />
            <span className="text-sm text-muted-foreground">
              I&apos;ve saved this key somewhere safe
            </span>
          </label>

          {/* Close + share */}
          <div className="flex items-center gap-3">
            <Button
              onClick={() => setDismissed(true)}
              disabled={!saved}
              className="flex-1"
            >
              Done
            </Button>
            <ShareButton
              context={{ type: "new", keyword, messageId }}
              className="text-sm"
            />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
