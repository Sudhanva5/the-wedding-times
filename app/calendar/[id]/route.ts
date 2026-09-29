import { icsFile } from "@/lib/calendar";
import { EVENTS } from "@/lib/site";
import { SITE_URL } from "@/lib/siteUrl";

export function generateStaticParams() {
  return EVENTS.map((e) => ({ id: e.id }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const event = EVENTS.find((e) => e.id === id);
  if (!event) return new Response("Not found", { status: 404 });
  return new Response(icsFile(event, SITE_URL), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="sneha-sudhanva-${event.id}.ics"`,
    },
  });
}
