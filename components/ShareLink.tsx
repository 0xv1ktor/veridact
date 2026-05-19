"use client";

import { useState } from "react";

export function ShareLink({ roomId }: { roomId: string }) {
  const [copied, setCopied] = useState(false);

  const shareUrl = typeof window !== "undefined"
    ? `${window.location.origin}/${encodeURIComponent(roomId)}`
    : "";

  async function copyToClipboard() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error("Failed to copy:", e);
    }
  }

  return (
    <div className="card">
      <h4 className="label">
        Share this room
      </h4>
      <div className="flex gap-2">
        <input
          type="text"
          readOnly
          value={shareUrl}
          className="field flex-1 font-mono text-sm"
        />
        <button
          onClick={copyToClipboard}
          className="btn-primary text-sm"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
    </div>
  );
}
