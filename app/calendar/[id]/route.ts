import { icsFile } from "@/lib/calendar";
import { CHAPTERS, EVENTS } from "@/lib/site";
import { SITE_URL } from "@/lib/siteUrl";

// /calendar/sangeet, /calendar/wedding, /calendar/reception, or a whole chapter: /calendar/kochi, /calendar/karkala
export function generateStaticParams() {
  return [...EVENTS.map((e) => ({ id: e.id })), ...CHAPTERS.map((c) => ({ id: c.id }))];
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const events = CHAPTERS.find((c) => c.id === id)?.events ?? EVENTS.filter((e) => e.id === id);
  if (!events.length) return new Response("Not found", { status: 404 });
  return new Response(icsFile(events, SITE_URL), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="sneha-sudhanva-${id}.ics"`,
    },
  });
}
