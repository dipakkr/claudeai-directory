import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { DEFAULT_OG_IMAGE } from "@/lib/seo";
import { localLogo, type ShareData } from "./share-data";

const size = { width: 1200, height: 630 };
const asset = (name: string) => readFile(join(process.cwd(), "public", name));
const icons: Record<string, string[]> = {
  "MCP servers": ["figma", "linear", "supabase"],
  "Claude connectors": ["slack", "notion", "canva"],
  "Claude plugins": ["notion", "figma", "slack"],
};

async function picture(path?: string, alignRight = false) {
  if (!path || !/^\/(studio\/media|design-previews|logos\/mcp|explore|example-starters)\/[\w/-]+(?:\.[\w-]+)*\.(webp|jpg|jpeg|png|svg)$/i.test(path)) return;
  try {
    const image = sharp(await asset(path));
    const { data, info } = await image.resize(864, 864, alignRight
      ? { fit: "cover", position: "right" }
      : { fit: "inside", withoutEnlargement: true }).png().toBuffer({ resolveWithObject: true });
    return { url: "data:image/png;base64," + data.toString("base64"), ratio: info.width / info.height };
  } catch {
    return;
  }
}

// Keep even long post titles and unbroken repository names inside the safe area.
function coverTitle(value: string) {
  const text = value.replace(/\s+/g, " ").trim();
  const chars = Array.from(text);
  return chars.length > 74 ? chars.slice(0, 71).join("").replace(/\s+\S{0,12}$/, "") + "…" : text;
}

export async function shareCard(data: ShareData) {
  const title = coverTitle(data.title);
  const [font, mark, art, icon, group] = await Promise.all([
    asset("og/fonts/Geist-Bold.ttf"), asset("logo-mark-256.png"), picture(data.artwork, data.alignRight), picture(data.icon),
    Promise.all((data.label === "Integrations" || data.label === "Marketplace" ? icons[title] ?? [] : []).map(name => picture(localLogo(name)))),
  ]);
  const logo = "data:image/png;base64," + mark.toString("base64");
  const length = title.length;
  const fontSize = length < 12 ? 105 : length < 22 ? 82 : length < 33 ? 76 : length < 48 ? 64 : 54;
  const stack = group.filter(src => !!src);
  const width = art ? Math.round(Math.min(432, 432 * art.ratio)) : 0;
  const height = art ? Math.round(Math.min(432, 432 / art.ratio)) : 0;
  const card = new ImageResponse(
    <div style={{ ...size, display: "flex", background: "#15130f", color: "#faf7f2", fontFamily: "Geist", fontWeight: 700 }}>
      <div style={{ position: "absolute", display: "flex", width: 920, height: 920, top: -150, right: -200,
        background: "radial-gradient(circle, #603729 0%, #15130f 70%)" }} />
      <div style={{ display: "flex", flexDirection: "column", padding: "64px 0 64px 74px", width: 684 }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 37, letterSpacing: "-1.7px" }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse requires embedded image data. */}
          <img src={logo} alt="" width="54" height="54" style={{ marginRight: 16 }} />
          claudeai<span style={{ color: "#bdb7ae" }}>.directory</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, justifyContent: "center", paddingTop: 16 }}>
          <div style={{ color: "#f09068", fontSize: 32, letterSpacing: "-0.9px", marginBottom: 14 }}>{data.label}</div>
          <div style={{ fontSize, lineHeight: 1.04, letterSpacing: "-0.045em", wordBreak: "break-word", lineClamp: 5 }}>{title}</div>
        </div>
      </div>
      <div style={{ display: "flex", position: "absolute", left: 706, top: 90, width: 450, height: 450, justifyContent: "center", alignItems: "center" }}>
        {art ? (
          <div style={{ display: "flex", width, height, borderRadius: 26, overflow: "hidden", transform: "rotate(5deg)", boxShadow: "0 22px 40px rgba(0,0,0,0.38)" }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- Embedded artwork for ImageResponse. */}
            <img src={art.url} width={width} height={height} alt="" />
          </div>
        ) : stack.length ? stack.map((src, i) =>
          <div key={i} style={{ display: "flex", position: "absolute", top: [0, 125, 260][i], left: [28, 214, 32][i], transform: `rotate(${[-12, 10, -7][i]}deg)`, padding: 13, background: "#302925", borderRadius: 46 }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- Embedded catalog marks. */}
            <img src={src.url} width="164" height="164" style={{ backgroundColor: "#181612", borderRadius: 34, objectFit: "contain" }} alt="" />
          </div>
        ) : (
          <div style={{ display: "flex", transform: "rotate(9deg)", borderRadius: 76, overflow: "hidden" }}>
            {/* eslint-disable-next-line @next/next/no-img-element -- Embedded catalog mark. */}
            <img src={icon?.url || logo} width="292" height="292" alt="" style={{ objectFit: "contain" }} />
          </div>
        )}
      </div>
    </div>,
    { ...size, fonts: [{ name: "Geist", data: font, weight: 700 }] },
  );
  const jpeg = await sharp(await card.arrayBuffer()).jpeg({ quality: 90, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: {
    "Content-Type": "image/jpeg",
    "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
    "X-Robots-Tag": "noindex",
  } });
}

export async function fallbackCard() {
  return new Response(new Uint8Array(await asset(DEFAULT_OG_IMAGE.url)), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "no-store" },
  });
}
