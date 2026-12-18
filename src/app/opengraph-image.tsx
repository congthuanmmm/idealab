import { ImageResponse } from "next/og";
import { listIdeas } from "@/lib/content";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  const ideas = listIdeas();
  const productCount = ideas.reduce((sum, idea) => sum + idea.products.length, 0);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#042F32", color: "#F7FBF8", fontFamily: "sans-serif", border: "12px solid #083D41" }}>
        <div style={{ fontSize: 36, fontWeight: 700, color: "#9EC0BD" }}>Ngach.app</div>
        <div style={{ fontSize: 64, fontWeight: 700, marginTop: 24, letterSpacing: "-0.03em" }}>Ý tưởng app &amp; SaaS có doanh thu thật</div>
        <div style={{ fontSize: 30, marginTop: 24, color: "#D6FFCB", fontFamily: "monospace" }}>{`${ideas.length} ngách · ${productCount} sản phẩm · traffic + revenue có nguồn`}</div>
      </div>
    ),
    size,
  );
}
