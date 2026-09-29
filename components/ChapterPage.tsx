import { googleCalendarUrl } from "@/lib/calendar";
import type { Chapter, Venue, WeddingEvent } from "@/lib/site";
import { CalendarButton, type CalendarOption } from "./CalendarButton";
import { Ornament, Sheet, Strip } from "./Sheet";
import c from "./chapter.module.css";

/** Calendar page on the left (full height), event, day and time on the right */
function DateCard({ event }: { event: WeddingEvent }) {
  return (
    <div className={c.dateCard}>
      <div className={c.badge} aria-hidden="true">
        <span className={c.badgeDay}>{event.weekday.slice(0, 3)}</span>
        <span className={c.badgeNum}>{event.day}</span>
        <span className={c.badgeMonth}>{event.month}</span>
      </div>
      <div className={c.dateInfo}>
        <p className={c.dateEvent}>{event.title}</p>
        <p className={c.dateDay}>
          {event.weekday}
          <span className="sr-only">, {event.dateLabel}</span>
        </p>
        <p className={c.dateTime}>{event.timeLabel}</p>
        {event.timeNote ? <p className={c.dateNote}>{event.timeNote}</p> : null}
      </div>
    </div>
  );
}

function calendarOptions(chapter: Chapter): CalendarOption[] {
  const several = chapter.events.length > 1;
  return [
    ...chapter.events.map((e) => ({
      label: several ? `${e.title} · Google Calendar` : "Google Calendar",
      href: googleCalendarUrl(e),
      external: true,
    })),
    { label: several ? "Both · Apple or Outlook" : "Apple or Outlook", href: `/calendar/${chapter.id}` },
  ];
}

function Location({ venue }: { venue: Venue }) {
  return (
    <section className={c.location} aria-label="Venue">
      {venue.embedUrl ? (
        <div className={c.map}>
          <iframe
            src={venue.embedUrl}
            title={`Map showing ${venue.name}`}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      ) : null}
      <div className={c.venueRow}>
        <span className={c.tile} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ornaments/icon-pin.svg" alt="" width={40} height={40} />
        </span>
        <div className={c.venueBody}>
          <p className={c.venueName}>{venue.name}</p>
          <p className={c.venueAddress}>{venue.address}</p>
          <a className={c.directions} href={venue.mapsUrl} target="_blank" rel="noopener noreferrer">
            Get directions
            <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
              <path d="M7 17L17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}

function ColourCode({ event }: { event: WeddingEvent }) {
  if (!event.dress) return null;
  return (
    <div className={c.colour}>
      <p className={c.colourLabel}>Colour code for {event.title}</p>
      <p className={c.colourTitle}>{event.dress.title}</p>
      <ul className={c.swatches} aria-label={`${event.dress.title} colours`} data-swatches>
        {event.dress.swatches.map((s) => (
          <li key={s.name}>
            <span data-swatch className={c.swatch} style={{ background: s.hex }} aria-hidden="true" />
            <span className={c.swatchName}>{s.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ChapterPage({ chapter }: { chapter: Chapter }) {
  const several = chapter.events.length > 1;
  const dressed = chapter.events.filter((e) => e.dress);
  return (
    <Sheet id={chapter.id} label={`${chapter.title}, ${chapter.place}`} className={c.page}>
      <Strip left={chapter.dates} folio={chapter.page} right={chapter.place} />
      <Ornament className={c.topOrnament} />
      <p className={c.kicker}>{chapter.kicker}</p>
      <h2 className={c.title}>{chapter.title}</h2>

      {several ? (
        <>
          <div className={c.dates}>
            {chapter.events.map((e) => (
              <DateCard key={e.id} event={e} />
            ))}
          </div>
          <CalendarButton options={calendarOptions(chapter)} />
        </>
      ) : (
        <div className={c.dateRow}>
          <DateCard event={chapter.events[0]} />
          <CalendarButton options={calendarOptions(chapter)} align="end" />
        </div>
      )}

      <hr className={c.divider} />
      <Location venue={chapter.venue} />

      {dressed.length ? (
        <>
          <hr className={c.divider} />
          {dressed.map((e) => (
            <ColourCode key={e.id} event={e} />
          ))}
        </>
      ) : null}

      <Ornament flip className={c.bottomOrnament} />
    </Sheet>
  );
}
