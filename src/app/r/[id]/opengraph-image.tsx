import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: "#0f172a",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 24, letterSpacing: 2, color: "#34d399" }}>
          METERLINE · LLM COST REPORT
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ fontSize: 64, fontWeight: 700 }}>
            Cut LLM spend without guessing.
          </div>
          <div style={{ fontSize: 28, color: "#cbd5e1" }}>
            Report #{id} · Downgrade, caching, batching, routing &amp; 20% commit
          </div>
        </div>
        <div style={{ fontSize: 22, color: "#94a3b8" }}>
          Public anonymized summary · No email or company exposed
        </div>
      </div>
    ),
    size,
  );
}
