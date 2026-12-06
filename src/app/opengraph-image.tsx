import { ImageResponse } from "next/og";
import { listIdeas } from "@/lib/content";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  const ideas = listIdeas();
  const productCount = ideas.reduce((sum, idea) => sum + idea.products.length, 0);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "linear-gradient(200deg,#33315e 0%,#1b1626 45%,#161322 70%,#231b41 100%)", color: "#fafafa", fontFamily: "monospace" }}>
        <div style={{ fontSize: 40, fontWeight: 700 }}>Ngach.app</div>
        <div style={{ fontSize: 68, fontWeight: 700, marginTop: 24 }}>Ý tưởng app &amp; SaaS có doanh thu thật</div>
        <div style={{ fontSize: 32, marginTop: 24 }}>{`${ideas.length} ngách · ${productCount} sản phẩm · traffic + revenue có nguồn`}</div>
      </div>
    ),
    size,
  );
}
