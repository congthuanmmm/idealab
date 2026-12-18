import type { ReactNode } from "react";

const ICONS: Record<string, ReactNode> = {
  "ai-dem-calo-bang-anh": (
    <>
      <path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2" />
      <circle cx="12" cy="12" r="4" />
    </>
  ),
  "ai-lap-lich-du-lich": (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m15.5 8.5-2.2 5.3-5.3 2.2 2.2-5.3 5.3-2.2Z" />
    </>
  ),
  "ai-tao-anh-chan-dung": (
    <>
      <rect x="4" y="3" width="16" height="18" rx="2.5" />
      <circle cx="12" cy="10" r="2.75" />
      <path d="M7.5 17.5a4.8 4.8 0 0 1 9 0" />
    </>
  ),
  "ai-tao-video-ngan": (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m10 9.5 5 2.5-5 2.5v-5Z" />
    </>
  ),
  "ai-thiet-ke-noi-that": (
    <>
      <path d="M3 10.5 12 4l9 6.5" />
      <path d="M5.5 9.5V19h13V9.5" />
      <path d="M10 19v-5h4v5" />
    </>
  ),
  "ai-viet-cv-tim-viec": (
    <>
      <path d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
      <path d="M14 3v5h5M9 13h6M9 17h4" />
    </>
  ),
  "app-hoc-ngoai-ngu": (
    <>
      <path d="M4 6h10M9 4v2m3 0c-.8 3.2-2.9 6-6 7.5M7 9.5c1.2 1.8 3 3.2 5.2 4" />
      <path d="m13 19 3.5-8 3.5 8m-5.8-2.2h4.6" />
    </>
  ),
  "boilerplate-lam-saas-nhanh": (
    <>
      <path d="m12 3 9 4.5-9 4.5-9-4.5L12 3Z" />
      <path d="m3 12 9 4.5 9-4.5M3 16.5 12 21l9-4.5" />
    </>
  ),
  "chatbot-ai-cho-website": (
    <>
      <path d="M5 17.5V7a2.5 2.5 0 0 1 2.5-2.5h9A2.5 2.5 0 0 1 19 7v6.5a2.5 2.5 0 0 1-2.5 2.5H9l-4 3.5Z" />
      <path d="M9.5 10h.01M14.5 10h.01" strokeWidth="2.25" />
    </>
  ),
  "cong-cu-tang-truong-mang-xa-hoi": (
    <>
      <path d="M4 18h16" />
      <path d="m5 14 4.5-4.5 3.5 3.5L19 7" />
      <path d="M15 7h4v4" />
    </>
  ),
  "cong-cu-theo-doi-thuong-hieu-tren-ai": (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4.5 4.5" />
      <circle cx="11" cy="11" r="2.25" />
    </>
  ),
};

export function NicheIcon({
  slug,
  size = "md",
}: {
  slug: string;
  size?: "md" | "lg";
}) {
  const box = size === "lg" ? "size-11 rounded-[10px]" : "size-9 rounded-[9px]";
  const icon = size === "lg" ? "size-5" : "size-[18px]";

  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 place-items-center border border-border bg-surface-subtle text-accent ${box}`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={icon}
      >
        {ICONS[slug] ?? (
          <>
            <rect x="4" y="4" width="7" height="7" rx="1.5" />
            <rect x="13" y="4" width="7" height="7" rx="1.5" />
            <rect x="4" y="13" width="7" height="7" rx="1.5" />
            <rect x="13" y="13" width="7" height="7" rx="1.5" />
          </>
        )}
      </svg>
    </span>
  );
}
