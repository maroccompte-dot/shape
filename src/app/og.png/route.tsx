import { ImageResponse } from "next/og";
import { PACKS } from "@/lib/packs";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          color: "#ffffff",
          background: "linear-gradient(135deg, #0a090f 35%, #4c1d95 100%)",
        }}
      >
        <div style={{ display: "flex", fontSize: 44, fontWeight: 700 }}>
          Shape<span style={{ color: "#a78bfa" }}>.ma</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 104, fontWeight: 700 }}>
            IPTV Maroc
          </div>
          <div style={{ display: "flex", fontSize: 40, color: "#ddd6fe" }}>
            Abonnements annuels en dirhams
          </div>
        </div>
        <div style={{ display: "flex", gap: 24 }}>
          {PACKS.map((pack) => (
            <div
              key={pack.id}
              style={{
                display: "flex",
                padding: "18px 30px",
                fontSize: 34,
                borderRadius: 20,
                border: "2px solid #7b43ff",
                background: "rgba(123, 67, 255, 0.25)",
              }}
            >
              {`${pack.name} · ${pack.priceDhs} DH`}
            </div>
          ))}
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  );
}
