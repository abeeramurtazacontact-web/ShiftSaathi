import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "ShiftSaathi — Know what your move in Pakistan should cost";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          height: "100%",
          width: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#151A22",
          color: "#FFFFFF",
          padding: "72px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "14px",
            backgroundColor: "#11C96D",
          }}
        />
        <div style={{ display: "flex", alignItems: "center", gap: "18px" }}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "16px",
              backgroundColor: "#11C96D",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#151A22",
              fontSize: "28px",
              fontWeight: 800,
            }}
          >
            S
          </div>
          <div style={{ fontSize: "38px", fontWeight: 800, letterSpacing: "-0.02em" }}>
            Shift<span style={{ color: "#17E880" }}>Saathi</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "900px" }}>
          <div style={{ fontSize: "64px", fontWeight: 800, lineHeight: 1.08, letterSpacing: "-0.03em" }}>
            Know what your move should cost before you haggle.
          </div>
          <div style={{ fontSize: "28px", color: "#B8C1CE", lineHeight: 1.35 }}>
            Instant PKR range · WhatsApp quote scanner · Anonymous real-quote benchmarks · English &amp; Urdu
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "22px", color: "#8B97A8" }}>
          <div>Pakistan House Shifting Estimator</div>
          <div style={{ color: "#17E880", fontWeight: 700 }}>shiftsaathi.com</div>
        </div>
      </div>
    ),
    { ...size }
  );
}
