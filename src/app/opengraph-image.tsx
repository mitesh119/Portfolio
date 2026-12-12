import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { SITE_AFFILIATION, SITE_NAME, SITE_ROLE } from "@/lib/site";

export const alt = `${SITE_NAME}, ${SITE_ROLE}, ${SITE_AFFILIATION}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const avatar = await readFile(join(process.cwd(), "public/images/profile/avatar.jpg"));
  const avatarSrc = `data:image/jpeg;base64,${avatar.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 90px",
          background: "linear-gradient(135deg, #0b1220 0%, #0e2a47 60%, #1d3a8a 100%)",
          color: "#ffffff",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 680 }}>
          <div style={{ fontSize: 24, letterSpacing: 6, color: "#93c5fd", textTransform: "uppercase" }}>
            Molecular dynamics · Computational chemistry
          </div>
          <div style={{ marginTop: 28, fontSize: 68, fontWeight: 700, lineHeight: 1.08 }}>
            {SITE_NAME}
          </div>
          <div style={{ marginTop: 28, fontSize: 30, color: "#dbeafe" }}>{SITE_ROLE}</div>
          <div style={{ marginTop: 8, fontSize: 30, color: "#dbeafe" }}>{SITE_AFFILIATION}</div>
          <div style={{ marginTop: 28, fontSize: 26, color: "#fca5a5" }}>
            Director &amp; CEO, NimbusMD
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={avatarSrc}
          alt=""
          width={340}
          height={340}
          style={{
            borderRadius: 340,
            objectFit: "cover",
            border: "6px solid rgba(255,255,255,0.25)",
          }}
        />
      </div>
    ),
    size
  );
}
