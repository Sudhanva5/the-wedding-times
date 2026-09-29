import c from "./colophon.module.css";

type Credit = { title: string; author: string; url: string; license: string; licenseUrl: string; note?: string };

export function Colophon({ credit }: { credit?: Credit }) {
  return (
    <footer className={c.foot}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/wordmark.svg" alt="The Wedding Times" width={682} height={83} className={c.mark} />
      <p className={c.line}>Vol. 1, No. 1 · Printed with love in Kochi and Karkala</p>
      <p className={c.links}>
        <a href="?replay=1">Replay the delivery</a>
        <span aria-hidden="true">·</span>
        <a href="#front">Back to the front page</a>
      </p>
      {credit ? (
        <p className={c.credit}>
          Music: <a href={credit.url}>{credit.title}</a> by {credit.author}, <a href={credit.licenseUrl}>{credit.license}</a>
          {credit.note ? `, ${credit.note}` : ""}
        </p>
      ) : null}
    </footer>
  );
}
