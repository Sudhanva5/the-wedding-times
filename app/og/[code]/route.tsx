import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { copyNumber, DEFAULT_GUEST, getGuest, isGuestCode, listGuestCodes } from "@/lib/guests";

// Personalised link preview: the tied roll with the guest's own tag, as WhatsApp and iMessage show it.
export const dynamic = "force-static";

export async function generateStaticParams() {
  return [{ code: "public" }, ...(await listGuestCodes()).map((code) => ({ code }))];
}

const asset = (file: string) => readFile(join(process.cwd(), "assets/og", file));
const dataUrl = async (file: string, mime: string) => `data:${mime};base64,${(await asset(file)).toString("base64")}`;

// Geometry shared with the delivery screen: where the twine crosses, and the tag's proportions.
const KNOT = { x: 0.4905, y: 0.605 };
const TAG_RATIO = 772 / 330;
const TILT = -7;

export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!isGuestCode(code)) return new Response("Not found", { status: 404 });
  const guest = (code !== "public" && (await getGuest(code))) || DEFAULT_GUEST;

  const [table, roll, twine, seal, tag, wordmark, serif, serifItalic, sans500, sans700] = await Promise.all([
    dataUrl("table.jpg", "image/jpeg"),
    dataUrl("roll.png", "image/png"),
    dataUrl("twine.png", "image/png"),
    dataUrl("seal.png", "image/png"),
    dataUrl("tag.png", "image/png"),
    readFile(join(process.cwd(), "public/brand/wordmark.svg")).then((b) => `data:image/svg+xml;base64,${b.toString("base64")}`),
    asset("InstrumentSerif-Regular.ttf"),
    asset("InstrumentSerif-Italic.ttf"),
    asset("InstrumentSans-500.woff"),
    asset("InstrumentSans-700.woff"),
  ]);

  const rollW = 900;
  const rollH = Math.round((rollW * 243) / 1500);
  const rollLeft = (1200 - rollW) / 2;
  const rollTop = 200;
  const knot = { x: rollLeft + KNOT.x * rollW, y: rollTop + KNOT.y * rollH };
  const printLeft = rollLeft + 0.07 * rollW;
  const printRight = rollLeft + rollW * 0.94;

  // The tag hangs from the knot; rotate about its own centre so the twine's end still meets the knot.
  const tagW = 104;
  const tagH = Math.round(tagW * TAG_RATIO);
  const t = (TILT * Math.PI) / 180;
  const cx = knot.x - (tagH / 2) * Math.sin(t);
  const cy = knot.y + (tagH / 2) * Math.cos(t);
  const tagLeft = cx - tagW / 2;
  const tagTop = cy - tagH / 2;
  const sealW = 124;
  const nameSize = guest.name.length > 26 ? 17 : guest.name.length > 16 ? 21 : 25;

  const png = new ImageResponse(
    (
      <div style={{ width: 1200, height: 630, display: "flex", position: "relative", fontFamily: "Instrument Sans" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={table} width={1200} height={630} alt="" style={{ position: "absolute", left: 0, top: 0 }} />

        <div style={{ position: "absolute", left: 0, right: 0, top: 38, display: "flex", flexDirection: "column", alignItems: "center", color: "#fbf3e4" }}>
          <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: 6, color: "#dcbc79" }}>SPECIAL DELIVERY</div>
          <div style={{ display: "flex", marginTop: 10, fontFamily: "Instrument Serif", fontSize: 58, lineHeight: 1.05 }}>
            <span style={{ fontStyle: "italic" }}>Your copy of&nbsp;</span>
            <span>The Wedding Times</span>
            <span style={{ fontStyle: "italic" }}>&nbsp;has arrived</span>
          </div>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={roll} width={rollW} height={rollH} alt="" style={{ position: "absolute", left: rollLeft, top: rollTop }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={wordmark} width={196} height={24} alt="" style={{ position: "absolute", left: printLeft, top: rollTop + rollH / 2 - 12, opacity: 0.9 }} />
        <div
          style={{
            position: "absolute",
            left: printRight - 240,
            width: 240,
            top: rollTop + rollH / 2 - 18,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
            fontFamily: "Instrument Serif",
            fontSize: 15,
            letterSpacing: 1,
            lineHeight: 1.25,
            color: "#262320",
          }}
        >
          <span>VOL. I, NO. 1</span>
          <span>WEDDING SPECIAL EDITION</span>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={twine} width={rollW} height={rollH} alt="" style={{ position: "absolute", left: rollLeft, top: rollTop }} />

        <div style={{ position: "absolute", left: tagLeft, top: tagTop, width: tagW, height: tagH, display: "flex", transform: `rotate(${TILT}deg)` }}>
          {/* soft shadow under the card so it sits on the wood */}
          <div style={{ position: "absolute", left: 2, right: 2, top: tagH * 0.35, bottom: 2, borderRadius: 4, boxShadow: "0 6px 14px rgba(0,0,0,0.45)" }} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={tag} width={tagW} height={tagH} alt="" style={{ position: "absolute", left: 0, top: 0 }} />
          <div
            style={{
              position: "absolute",
              left: 9,
              right: 9,
              top: tagH * 0.465,
              bottom: tagH * 0.06,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              color: "#2b180c",
            }}
          >
            <div style={{ fontSize: 9, fontWeight: 700, letterSpacing: 1 }}>DELIVERED TO</div>
            <div style={{ marginTop: 5, fontFamily: "Instrument Serif", fontStyle: "italic", fontSize: nameSize, lineHeight: 1.02 }}>{guest.name}</div>
            <div style={{ marginTop: 7, width: 60, borderTop: "1px dashed rgba(43,24,12,0.45)" }} />
            <div style={{ marginTop: 5, fontSize: 9, fontWeight: 700, letterSpacing: 1 }}>{`COPY NO. ${copyNumber(guest.copyNo)}`}</div>
          </div>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={seal}
          width={sealW}
          height={sealW}
          alt=""
          style={{ position: "absolute", left: knot.x - sealW / 2, top: knot.y - sealW / 2, transform: "rotate(-8deg)" }}
        />
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Instrument Serif", data: serif, style: "normal", weight: 400 },
        { name: "Instrument Serif", data: serifItalic, style: "italic", weight: 400 },
        { name: "Instrument Sans", data: sans500, style: "normal", weight: 500 },
        { name: "Instrument Sans", data: sans700, style: "normal", weight: 700 },
      ],
    },
  );

  const jpeg = await sharp(Buffer.from(await png.arrayBuffer())).jpeg({ quality: 84, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600" },
  });
}
