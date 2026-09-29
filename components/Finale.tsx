"use client";

import { useEdition } from "./Edition";
import f from "./finale.module.css";

export function Finale() {
  const { replay, toTop } = useEdition();
  return (
    <footer className={f.foot} data-finale>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/delivery/seal.webp" alt="" width={560} height={560} className={f.seal} />
      <p className={f.line}>Your presence itself is a gift</p>
      <div className={f.ctas}>
        <button type="button" className={`${f.cta} ${f.primary}`} onClick={replay}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path
              d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Replay the invite
        </button>
        <button type="button" className={f.cta} onClick={toTop}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M12 19V5M6 11l6-6 6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Back to top
        </button>
      </div>
    </footer>
  );
}
