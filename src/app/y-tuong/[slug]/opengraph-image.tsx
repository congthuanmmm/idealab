import { ImageResponse } from "next/og";
import { getIdea, ideaStats, listIdeas } from "@/lib/content";
import { usd } from "@/lib/format";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return listIdeas().map((i) => ({ slug: i.slug }));
}

export default async function OG({ params }: { params: Promise<{ slug: string }> }) {
  const idea = getIdea((await params).slug);
  const s = idea ? ideaStats(idea) : null;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "linear-gradient(200deg,#33315e 0%,#1b1626 45%,#161322 70%,#231b41 100%)", color: "#fafafa", fontFamily: "monospace" }}>
        <div style={{ fontSize: 32, fontWeight: 700 }}>Ngach.app</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 84 }}>{idea?.title.charAt(0).toLocaleUpperCase("vi")}</div>
          <div style={{ fontSize: 64, fontWeight: 700 }}>{idea?.title}</div>
        </div>
        <div style={{ display: "flex", gap: 48, fontSize: 32 }}>
          <div>{`${idea?.products.length ?? 0} sản phẩm thật`}</div>
          {s?.topRevenue ? <div>{`Top 1: ${usd(s.topRevenue)}/tháng`}</div> : null}
        </div>
      </div>
    ),
    size,
  );
}
