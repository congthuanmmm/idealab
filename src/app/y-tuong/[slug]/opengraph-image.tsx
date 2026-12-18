import { ImageResponse } from "next/og";
import { getIdea, listIdeas } from "@/lib/content";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return listIdeas().map((i) => ({ slug: i.slug }));
}

export default async function OG({ params }: { params: Promise<{ slug: string }> }) {
  const idea = getIdea((await params).slug);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#042F32", color: "#F7FBF8", fontFamily: "sans-serif", border: "12px solid #083D41" }}>
        <div style={{ fontSize: 30, fontWeight: 700, color: "#9EC0BD" }}>Ngach.app</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 64, fontWeight: 700, letterSpacing: "-0.03em" }}>{idea?.title}</div>
        </div>
        <div style={{ display: "flex", gap: 48, fontSize: 30, color: "#D6FFCB", fontFamily: "monospace" }}>
          <div>{`${idea?.products.length ?? 0} sản phẩm thật`}</div>
        </div>
      </div>
    ),
    size,
  );
}
