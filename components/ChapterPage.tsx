import { googleCalendarUrl } from "@/lib/calendar";
import type { Chapter, WeddingEvent } from "@/lib/site";
import { CalendarButton } from "./CalendarButton";
import { Ornament, Sheet, Strip } from "./Sheet";
import c from "./chapter.module.css";

function EventBlock({ event }: { event: WeddingEvent }) {
  return (
    <article className={c.event} aria-labelledby={`${event.id}-title`}>
      <header className={c.eventHead}>
        <div className={c.badge} aria-hidden="true">
          <span className={c.badgeDay}>{event.weekday.slice(0, 3)}</span>
          <span className={c.badgeNum}>{event.day}</span>
          <span className={c.badgeMonth}>{event.month}</span>
        </div>
        <div className={c.eventName}>
          <h3 id={`${event.id}-title`} className={c.eventTitle}>
            {event.title}
          </h3>
          <p className={c.eventDate}>{event.dateLabel}</p>
        </div>
      </header>

      <p className={c.time}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/ornaments/icon-clock.svg" alt="" width={40} height={40} className={c.timeIcon} />
        <span>
          <b>{event.timeLabel}</b>
          {event.timeNote ? <span className={c.timeNote}>{event.timeNote}</span> : null}
        </span>
      </p>

      {event.dress ? (
        <section className={c.style} aria-labelledby={`${event.id}-style`}>
          <p id={`${event.id}-style`} className={c.styleLabel}>
            Colour code
          </p>
          <p className={c.styleTitle}>{event.dress.title}</p>
          <p className={c.styleNote}>{event.dress.note}</p>
          <ul className={c.swatches} aria-label="Suggested colours" data-swatches>
            {event.dress.swatches.map((s) => (
              <li key={s.name}>
                <span data-swatch className={c.swatch} style={{ background: s.hex }} aria-hidden="true" />
                <span className={c.swatchName}>{s.name}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className={c.eventActions}>
        <CalendarButton googleUrl={googleCalendarUrl(event)} icsUrl={`/calendar/${event.id}`} label={event.title} />
      </div>
    </article>
  );
}

export function ChapterPage({ chapter }: { chapter: Chapter }) {
  return (
    <Sheet id={chapter.id} label={`${chapter.title}, ${chapter.place}`} className={c.page}>
      <Strip left={chapter.dates} folio={chapter.page} right={chapter.place} />

      <Ornament className={c.topOrnament} />
      <p className={c.kicker}>{chapter.kicker}</p>
      <h2 className={c.title}>{chapter.title}</h2>

      <section className={c.venue} aria-label="Venue">
        <span className={c.tile} aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/ornaments/icon-pin.svg" alt="" width={40} height={40} />
        </span>
        <div className={c.venueBody}>
          <p className={c.venueLabel}>Venue</p>
          <p className={c.venueName}>{chapter.venue.name}</p>
          <p className={c.venueAddress}>{chapter.venue.address}</p>
          <a className={c.directions} href={chapter.venue.mapsUrl} target="_blank" rel="noopener noreferrer">
            Get directions
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path d="M7 17L17 7M9 7h8v8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        </div>
      </section>

      <div className={c.events} data-count={chapter.events.length}>
        {chapter.events.map((event) => (
          <EventBlock key={event.id} event={event} />
        ))}
      </div>

      <Ornament flip className={c.bottomOrnament} />
    </Sheet>
  );
}
