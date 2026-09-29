import { googleCalendarUrl } from "@/lib/calendar";
import type { Chapter, Venue, WeddingEvent } from "@/lib/site";
import { CalendarButton, type CalendarOption } from "./CalendarButton";
import { Ornament, Sheet, Strip } from "./Sheet";
import c from "./chapter.module.css";

/** Calendar page on the left (the only box), event, day and time beside it */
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
    {
      label: several ? "Both · Apple or Outlook" : "Apple or Outlook",
      href: `/calendar/${several ? chapter.id : chapter.events[0].id}`,
    },
  ];
}

function Icon({ name }: { name: "pin" | "palette" }) {
  if (name === "pin") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src="/ornaments/icon-pin.svg" alt="" width={40} height={40} />;
  }
  // Palette from Lucide (ISC)
  return (
    <svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7">
        <path d="M12 22a1 1 0 0 1 0-20a10 9 0 0 1 10 9a5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z" />
        <circle cx="13.5" cy="6.5" r=".6" fill="currentColor" />
        <circle cx="17.5" cy="10.5" r=".6" fill="currentColor" />
        <circle cx="6.5" cy="12.5" r=".6" fill="currentColor" />
        <circle cx="8.5" cy="7.5" r=".6" fill="currentColor" />
      </g>
    </svg>
  );
}

function Location({ venue }: { venue: Venue }) {
  return (
    <section className={c.detail} aria-label="Venue">
      <span className={c.tile} aria-hidden="true">
        <Icon name="pin" />
      </span>
      <div className={c.detailBody}>
        <p className={c.detailTitle}>{venue.name}</p>
        <p className={c.detailText}>{venue.address}</p>
      </div>
      <a className={c.secondary} href={venue.mapsUrl} target="_blank" rel="noopener noreferrer">
        Get directions
        <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
          <path d="M7 17L17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </a>
    </section>
  );
}

function ColourCode({ event }: { event: WeddingEvent }) {
  if (!event.dress) return null;
  return (
    <section className={c.detail} aria-label={`Colour code for ${event.title}`}>
      <span className={c.tile} aria-hidden="true">
        <Icon name="palette" />
      </span>
      <div className={c.detailBody}>
        <p className={c.detailTitle}>{event.dress.title}</p>
        <p className={c.detailText}>Colour code for {event.title}</p>
        <ul className={c.swatches} aria-label={`${event.dress.title} colours`} data-swatches>
          {event.dress.swatches.map((s) => (
            <li key={s.name}>
              <span data-swatch className={c.swatch} style={{ background: s.hex }} aria-hidden="true" />
              <span className={c.swatchName}>{s.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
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
          <div className={c.ctaRow}>
            <CalendarButton options={calendarOptions(chapter)} align="end" />
          </div>
        </>
      ) : (
        <div className={c.dateRow}>
          <DateCard event={chapter.events[0]} />
          <CalendarButton options={calendarOptions(chapter)} align="end" />
        </div>
      )}

      <hr className={c.divider} />
      <Location venue={chapter.venue} />

      {dressed.map((e) => (
        <div key={e.id}>
          <hr className={c.divider} />
          <ColourCode event={e} />
        </div>
      ))}

      {chapter.blessings ? (
        <div className={c.blessings}>
          <p className={c.blessingsLabel}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/ornaments/line-left.svg" alt="" width={66} height={12} />
            <span>{chapter.blessings.label}</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/ornaments/line-right.svg" alt="" width={66} height={12} />
          </p>
          <p className={c.blessingsName}>{chapter.blessings.name}</p>
        </div>
      ) : null}

      <Ornament flip className={c.bottomOrnament} />
    </Sheet>
  );
}
