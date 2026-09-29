import type { WeddingEvent } from "./site";

const IST_OFFSET_MIN = 330;

function pad(n: number) {
  return String(n).padStart(2, "0");
}

/** Converts an IST wall-clock time to a UTC basic-format stamp (YYYYMMDDTHHMMSSZ). */
function istToUtcStamp(date: string, time: string, addHours = 0) {
  const [y, m, d] = date.split("-").map(Number);
  const [hh, mm] = time.split(":").map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d, hh, mm) - IST_OFFSET_MIN * 60_000 + addHours * 3_600_000);
  return (
    `${utc.getUTCFullYear()}${pad(utc.getUTCMonth() + 1)}${pad(utc.getUTCDate())}` +
    `T${pad(utc.getUTCHours())}${pad(utc.getUTCMinutes())}00Z`
  );
}

function dayStamp(date: string, addDays = 0) {
  const [y, m, d] = date.split("-").map(Number);
  const t = new Date(Date.UTC(y, m - 1, d + addDays));
  return `${t.getUTCFullYear()}${pad(t.getUTCMonth() + 1)}${pad(t.getUTCDate())}`;
}

function eventTitle(e: WeddingEvent) {
  return `${e.title} · Sneha & Sudhanva`;
}

function eventDetails(e: WeddingEvent) {
  const lines = [e.timeLabel, e.timeNote, e.dress ? `Colour code: ${e.dress.title}` : null].filter(Boolean);
  return lines.join("\n");
}

export function googleCalendarUrl(e: WeddingEvent) {
  const dates = e.start
    ? `${istToUtcStamp(e.date, e.start)}/${istToUtcStamp(e.date, e.start, e.durationHours)}`
    : `${dayStamp(e.date)}/${dayStamp(e.date, 1)}`;
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: eventTitle(e),
    dates,
    details: eventDetails(e),
    location: `${e.venue.name}, ${e.venue.address}`,
    ctz: "Asia/Kolkata",
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function escapeIcs(s: string) {
  return s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

function vevent(e: WeddingEvent, siteUrl: string) {
  const when = e.start
    ? [`DTSTART:${istToUtcStamp(e.date, e.start)}`, `DTEND:${istToUtcStamp(e.date, e.start, e.durationHours)}`]
    : [`DTSTART;VALUE=DATE:${dayStamp(e.date)}`, `DTEND;VALUE=DATE:${dayStamp(e.date, 1)}`];
  return [
    "BEGIN:VEVENT",
    `UID:${e.id}-2026@the-wedding-times`,
    `DTSTAMP:${istToUtcStamp("2026-09-29", "12:00")}`,
    ...when,
    `SUMMARY:${escapeIcs(eventTitle(e))}`,
    `DESCRIPTION:${escapeIcs(eventDetails(e))}`,
    `LOCATION:${escapeIcs(`${e.venue.name}, ${e.venue.address}`)}`,
    `URL:${siteUrl}`,
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcs(eventTitle(e))} is tomorrow`,
    "END:VALARM",
    "END:VEVENT",
  ];
}

/** One .ics file holding every event given (Apple Calendar and Outlook import them together). */
export function icsFile(events: WeddingEvent[], siteUrl: string) {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//The Wedding Times//Sneha & Sudhanva//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    ...events.flatMap((e) => vevent(e, siteUrl)),
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
