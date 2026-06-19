import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Home My — 공간을 읽는 법";

export default function OG() {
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
        <div style={{ fontSize: 26, letterSpacing: 6, color: "#938f80" }}>
          HOME MY · A—01
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              fontSize: 88,
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
            }}
          >
            공간을 읽는 법.
          </div>
          <div
            style={{
              fontSize: 36,
              fontWeight: 500,
              lineHeight: 1.4,
              color: "#5e5b51",
              maxWidth: 900,
            }}
          >
            유행 대신 원리. 빛과 동선, 비례를 처음부터 다시 본다.
          </div>
        </div>
        <div style={{ fontSize: 24, color: "#938f80" }}>homemy.kr</div>
      </div>
    ),
    { ...size },
  );
}
