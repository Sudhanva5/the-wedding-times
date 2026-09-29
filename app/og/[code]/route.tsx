import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { copyNumber, DEFAULT_GUEST, getGuest, isGuestCode, listGuestCodes } from "@/lib/guests";

// Personalised link preview: the guest's own delivery tag, as WhatsApp and iMessage show it.
export const dynamic = "force-static";

export async function generateStaticParams() {
  return [{ code: "public" }, ...(await listGuestCodes()).map((code) => ({ code }))];
}

const asset = (file: string) => readFile(join(process.cwd(), "assets/og", file));
const dataUrl = async (file: string, mime: string) => `data:${mime};base64,${(await asset(file)).toString("base64")}`;

export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  if (!isGuestCode(code)) return new Response("Not found", { status: 404 });
  const guest = (code !== "public" && (await getGuest(code))) || DEFAULT_GUEST;

  const [table, roll, seal, tag, wordmark, serif, serifItalic, sans500, sans700] = await Promise.all([
    dataUrl("table.jpg", "image/jpeg"),
    dataUrl("roll.png", "image/png"),
    dataUrl("seal.png", "image/png"),
    dataUrl("tag.png", "image/png"),
    readFile(join(process.cwd(), "public/brand/wordmark.svg")).then((b) => `data:image/svg+xml;base64,${b.toString("base64")}`),
    asset("InstrumentSerif-Regular.ttf"),
    asset("InstrumentSerif-Italic.ttf"),
    asset("InstrumentSans-500.woff"),
    asset("InstrumentSans-700.woff"),
  ]);

  const nameSize = guest.name.length > 26 ? 21 : guest.name.length > 16 ? 25 : 30;
  const rollW = 900;
  const rollH = Math.round((rollW * 232) / 1500);
  const rollTop = 236;
  const rollMid = rollTop + rollH / 2;
  const tagW = 150;
  const tagH = Math.round((tagW * 900) / 358);
  const sealW = 150;

  const png = new ImageResponse(
    (
      <div style={{ width: 1200, height: 630, display: "flex", position: "relative", fontFamily: "Instrument Sans" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={table} width={1200} height={630} alt="" style={{ position: "absolute", left: 0, top: 0 }} />

        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 40,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            color: "#fbf3e4",
          }}
        >
          <div style={{ fontSize: 17, fontWeight: 700, letterSpacing: 6, color: "#dcbc79" }}>SPECIAL DELIVERY</div>
          <div style={{ display: "flex", marginTop: 10, fontFamily: "Instrument Serif", fontSize: 58, lineHeight: 1.05 }}>
            <span style={{ fontStyle: "italic" }}>Your copy of&nbsp;</span>
            <span>The Wedding Times</span>
            <span style={{ fontStyle: "italic" }}>&nbsp;has arrived</span>
          </div>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={roll} width={rollW} height={rollH} alt="" style={{ position: "absolute", left: (1200 - rollW) / 2, top: rollTop }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={wordmark}
          width={262}
          height={32}
          alt=""
          style={{ position: "absolute", left: (1200 - rollW) / 2 + 78, top: rollMid - 17, opacity: 0.9 }}
        />
        <div
          style={{
            position: "absolute",
            right: (1200 - rollW) / 2 + 80,
            top: rollMid - 12,
            fontSize: 19,
            fontWeight: 500,
            color: "#262320",
          }}
        >
          Vol. 1 · 25 to 29 Nov 2026
        </div>

        <div
          style={{
            position: "absolute",
            left: 600 - tagW / 2 + 3,
            top: rollMid - 18,
            width: tagW,
            height: tagH,
            display: "flex",
            transform: "rotate(3deg)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={tag} width={tagW} height={tagH} alt="" style={{ position: "absolute", left: 0, top: 0 }} />
          <div
            style={{
              position: "absolute",
              left: 14,
              right: 14,
              top: tagH * 0.43,
              bottom: tagH * 0.09,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              color: "#2b180c",
            }}
          >
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1.6 }}>DELIVERED TO</div>
            <div style={{ marginTop: 6, fontFamily: "Instrument Serif", fontStyle: "italic", fontSize: nameSize, lineHeight: 1.05 }}>
              {guest.name}
            </div>
            <div style={{ marginTop: 8, width: 80, borderTop: "1px dashed rgba(43,24,12,0.45)" }} />
            <div style={{ marginTop: 6, fontSize: 10, fontWeight: 700, letterSpacing: 1.6 }}>{`COPY NO. ${copyNumber(guest.copyNo)}`}</div>
          </div>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={seal}
          width={sealW}
          height={sealW}
          alt=""
          style={{ position: "absolute", left: 600 - sealW / 2, top: rollMid - sealW / 2, transform: "rotate(-8deg)" }}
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
