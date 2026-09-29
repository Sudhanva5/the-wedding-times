import { googleCalendarUrl } from "@/lib/calendar";
import type { WeddingEvent } from "@/lib/site";
import { CalendarButton } from "./CalendarButton";
import { Ornament, Sheet, Strip } from "./Sheet";
import e from "./event.module.css";

function Row({ icon, children }: { icon: "calendar" | "pin" | "clock"; children: React.ReactNode }) {
  return (
    <div className={e.row}>
      <span className={e.tile} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/ornaments/icon-${icon}.svg`} alt="" width={40} height={40} />
      </span>
      <div className={e.rowBody}>{children}</div>
    </div>
  );
}

export function EventPage({ event, showCompliments = false }: { event: WeddingEvent; showCompliments?: boolean }) {
  const titleId = `${event.id}-title`;
  return (
    <Sheet id={event.id} label={`${event.title} details`} className={e.page}>
      <Strip left={`${event.dayLabel}, ${event.dateLabel}`} folio={event.page} right={event.place} />

      <Ornament className={e.topOrnament} />
      <p className={e.order}>{event.order}</p>
      <h2 id={titleId} className={e.title}>
        {event.id === "wedding" ? "Wedding Details" : event.title}
      </h2>

      <div className={e.rows}>
        <Row icon="calendar">
          <p className={e.big}>{event.dayLabel}</p>
          <p className={e.big}>{event.dateLabel}</p>
        </Row>
        <Row icon="pin">
          <p className={e.big}>{event.venue.name}</p>
          <p className={e.body}>{event.venue.address}</p>
        </Row>
        <Row icon="clock">
          <p className={e.big}>{event.timeLabel}</p>
          {event.timeNote ? <p className={e.body}>{event.timeNote}</p> : null}
        </Row>
      </div>

      <section className={e.style} aria-labelledby={`${event.id}-style`}>
        <p id={`${event.id}-style`} className={e.styleLabel}>
          Style Desk
        </p>
        <p className={e.styleTitle}>{event.dress.title}</p>
        <p className={e.styleNote}>{event.dress.note}</p>
        <ul className={e.swatches} aria-label="Suggested colours" data-swatches>
          {event.dress.swatches.map((s) => (
            <li key={s.name}>
              <span data-swatch className={e.swatch} style={{ background: s.hex }} aria-hidden="true" />
              <span className={e.swatchName}>{s.name}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className={e.actions}>
        <CalendarButton googleUrl={googleCalendarUrl(event)} icsUrl={`/calendar/${event.id}`} label={event.title} />
        <a className={e.button} href={event.venue.mapsUrl} target="_blank" rel="noopener noreferrer">
          Get directions
        </a>
      </div>

      {showCompliments ? (
        <div className={e.compliments}>
          <p className={e.complimentsFrom}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/ornaments/line-left.svg" alt="" width={66} height={12} />
            <span>With Best Compliments From</span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/ornaments/line-right.svg" alt="" width={66} height={12} />
          </p>
          <p className={e.complimentsName}>Roshan R</p>
          <p className={e.blessings}>(Presents in blessings only)</p>
        </div>
      ) : null}

      <Ornament flip className={e.bottomOrnament} />
    </Sheet>
  );
}
