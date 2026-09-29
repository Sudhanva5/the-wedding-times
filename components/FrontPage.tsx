import Image from "next/image";
import { Amp } from "./Amp";
import { Sheet } from "./Sheet";
import f from "./front.module.css";

const INSIDE = [
  { href: "#invitation", label: "Invitation", page: "A2" },
  { href: "#sangeet", label: "Sangeet", page: "A3" },
  { href: "#wedding", label: "Wedding", page: "A4" },
  { href: "#reception", label: "Reception", page: "A5" },
  { href: "#story", label: "Our Story", page: "A6" },
  { href: "#pictures", label: "In Pictures", page: "A7" },
];

export function FrontPage({ guestName, note }: { guestName?: string; note?: string }) {
  return (
    <Sheet id="front" label="Front page">
      <header className={f.masthead}>
        <p className={f.topline}>CELEBRATION | LOVE | PROMISE | HAPPINESS | ROMANCE</p>
        <h1 className={f.wordmark}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/wordmark.svg" alt="The Wedding Times" width={682} height={83} />
        </h1>
        <div className={f.dateline}>
          <span>Kochi, Kerala</span>
          <span>Thursday, 26 November, 2026</span>
          <span className={f.forever}>Forever &amp; Always</span>
        </div>
      </header>

      {guestName ? (
        <p className={f.kicker}>
          A special edition for <strong data-kicker-name>{guestName}</strong>
        </p>
      ) : null}

      <h2 className={f.headline}>THE BIG DAY IS HERE!</h2>

      <figure className={f.cover}>
        <Image
          src="/photos/cover.jpg"
          alt="Sneha and Sudhanva, foreheads touching, smiling"
          fill
          priority
          sizes="(max-width: 660px) 100vw, 640px"
          className={f.coverImg}
        />
        <figcaption className={f.names}>
          Sneha <Amp className={f.amp} /> Sudhanva
        </figcaption>
      </figure>

      {note ? (
        <aside className={f.note}>
          <span className={f.noteLabel}>Editor&apos;s note</span>
          <p>{note}</p>
          <p className={f.noteSign}>Sneha &amp; Sudhanva</p>
        </aside>
      ) : null}

      <nav className={f.inside} aria-label="Inside this edition">
        <span className={f.insideLabel}>Inside</span>
        <ul>
          {INSIDE.map((i) => (
            <li key={i.href}>
              <a href={i.href}>
                {i.label} <b>{i.page}</b>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </Sheet>
  );
}
