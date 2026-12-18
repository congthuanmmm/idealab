"use client";

import { useState } from "react";

export function CopyMvp({ markdown }: { markdown: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  return <div className="mt-3">
    <button type="button" onClick={async () => {
      try {
        await navigator.clipboard.writeText(markdown);
        setStatus("copied");
      } catch {
        setStatus("failed");
      }
    }} className="min-h-11 rounded-lg border border-border px-3 text-sm font-semibold hover:bg-hover focus-visible:outline-2 focus-visible:outline-accent">
      Sao chép yêu cầu MVP
    </button>
    <p className="mt-1 text-sm text-muted" role="status">{status === "copied" ? "Đã sao chép Markdown." : status === "failed" ? "Không thể sao chép tự động. Chọn nội dung bên dưới để sao chép." : ""}</p>
    {status === "failed" && <textarea aria-label="Yêu cầu MVP dạng Markdown" readOnly value={markdown} className="mt-2 w-full rounded-lg border border-border bg-card p-2" />}
  </div>;
}
