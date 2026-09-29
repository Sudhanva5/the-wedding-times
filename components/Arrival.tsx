import type { ArrivalSign } from "@/lib/site";
import a from "./arrival.module.css";

/** The stretch of road between chapters: mist rolls in, a welcome sign appears, the new place is revealed. */
export function Arrival({ id, sign }: { id: string; sign: ArrivalSign }) {
  return (
    <section className={a.arrival} data-arrival={id} aria-label={`${sign.eyebrow} ${sign.place}`}>
      <div className={a.sign} data-sign>
        <p className={a.eyebrow}>{sign.eyebrow}</p>
        <p className={a.place}>{sign.place}</p>
        <p className={a.native}>
          {sign.native.map((n, i) => (
            <span key={i} lang={n.lang}>
              {n.text}
            </span>
          ))}
        </p>
        {sign.line ? (
          <>
            <span className={a.rule} aria-hidden="true" />
            <p className={a.line}>{sign.line}</p>
          </>
        ) : null}
      </div>
    </section>
  );
}
