import Image from "next/image";
import { Amp } from "./Amp";
import { Sheet } from "./Sheet";
import f from "./front.module.css";

export function FrontPage({ guestName, dateRange, places }: { guestName?: string; dateRange: string; places: string }) {
  return (
    <Sheet id="front" label="Front page">
      <header className={f.masthead}>
        <p className={f.topline}>Celebration | Love | Promise | Happiness | Romance</p>
        <h1 className={f.wordmark}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/wordmark.svg" alt="The Wedding Times" width={682} height={83} />
        </h1>
        <div className={f.dateline}>
          <span>{places}</span>
          <span>{dateRange}</span>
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
          sizes="(max-width: 780px) 100vw, 760px"
          className={f.coverImg}
        />
        <figcaption className={f.names}>
          Sneha <Amp className={f.amp} /> Sudhanva
        </figcaption>
      </figure>
    </Sheet>
  );
}
