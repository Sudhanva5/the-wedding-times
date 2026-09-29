import type { Chapter } from "@/lib/site";
import a from "./arrival.module.css";

/** The stretch of road between chapters: mist rolls in, a welcome sign appears, the new place is revealed. */
export function Arrival({ chapter }: { chapter: Chapter }) {
  const sign = chapter.arrival;
  return (
    <section className={a.arrival} data-arrival={chapter.id} aria-label={`${sign.eyebrow} ${sign.place}`}>
      <div className={a.sign} data-sign>
        <p className={a.eyebrow}>{sign.eyebrow}</p>
        <p className={a.place}>{sign.place}</p>
        <p className={a.native} lang={sign.lang}>
          {sign.native}
        </p>
        <span className={a.rule} aria-hidden="true" />
        <p className={a.line}>{sign.line}</p>
      </div>
    </section>
  );
}
