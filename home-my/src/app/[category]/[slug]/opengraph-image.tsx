import { ImageResponse } from "next/og";
import { getCategory, getPost } from "@/lib/content";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Home My";

export default async function OG(
  props: { params: Promise<{ category: string; slug: string }> },
) {
  const { category, slug } = await props.params;
  const post = getPost(slug);
  const cat = getCategory(category);

  const title = post?.title ?? "Home My";
  const catTitle = cat?.title ?? "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "80px",
          background: "#f7f5ef",
          color: "#24221c",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 24 }}>
          <span style={{ letterSpacing: 4, color: "#938f80" }}>
            HOME MY · A—02
          </span>
          <span style={{ letterSpacing: 4, color: "#938f80" }}>
            {catTitle}
          </span>
        </div>
        <div
          style={{
            fontSize: title.length > 30 ? 64 : 80,
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: "-0.025em",
            maxWidth: "100%",
          }}
        >
          {title}
        </div>
        <div style={{ fontSize: 24, color: "#938f80" }}>homemy.kr</div>
      </div>
    ),
    { ...size },
  );
}
