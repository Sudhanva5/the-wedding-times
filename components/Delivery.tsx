"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import { gsap, prefersReducedMotion, SplitText, useGSAP } from "@/lib/gsap";
import d from "./delivery.module.css";

export type DeliveryHandle = {
  /** Breaks the seal, then unrolls the paper into `sheet`. Resolves when the roll is gone. */
  play: (sheet: HTMLElement) => Promise<void>;
};

type Props = {
  guestName: string;
  copyNo: string;
  hasMusic: boolean;
  musicCredit?: string;
  onOpen: () => void;
};

// Wax crumbs that burst out when the seal cracks. Fixed values keep server and client markup identical.
const CRUMBS: ReadonlyArray<readonly [number, string]> = [
  [7, "#8e1b1f"], [5, "#6d1014"], [9, "#7b1518"], [4, "#a52a2a"], [6, "#5c0d10"], [8, "#8e1b1f"],
  [5, "#7b1518"], [3, "#b8913f"], [6, "#6d1014"], [4, "#8e1b1f"], [7, "#5c0d10"], [3, "#c9a24a"],
];

/** The name keeps its earlier size, so it fills more of the smaller tag. */
function nameScale(name: string) {
  return name.length > 26 ? 0.115 : name.length > 16 ? 0.14 : 0.165;
}

const TAG_TILT = -7;

export const Delivery = forwardRef<DeliveryHandle, Props>(function Delivery({ guestName, copyNo, hasMusic, musicCredit, onOpen }, ref) {
  const scope = useRef<HTMLDivElement>(null);
  const intro = useRef<gsap.core.Timeline | null>(null);
  const idle = useRef<gsap.core.Tween | null>(null);

  // Arrival: the tied roll is set down on the table, the seal settles, the tag is laid beside it.
  const { contextSafe } = useGSAP(
    () => {
      const q = gsap.utils.selector(scope);
      const ready = () => scope.current?.setAttribute("data-ready", "");
      gsap.set(q("[data-tag]"), { rotation: TAG_TILT, transformOrigin: "50% 0%" });
      if (prefersReducedMotion()) return ready();

      const split = SplitText.create(q("[data-kicker]"), { type: "words", aria: "none" });
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(q("[data-eyebrow]"), { autoAlpha: 0, y: 8, duration: 0.5 }, 0.15)
        .from(split.words, { autoAlpha: 0, yPercent: 80, duration: 0.6, stagger: 0.035 }, "<0.1")
        .from(q("[data-roll]"), { autoAlpha: 0, y: -40, scale: 0.97, duration: 0.95 }, "<")
        .from(q("[data-tag]"), { autoAlpha: 0, y: -18, rotation: TAG_TILT + 5, duration: 0.8 }, "-=0.45")
        .from(q("[data-seal]"), { autoAlpha: 0, scale: 1.4, duration: 0.5, ease: "back.out(2.4)" }, "-=0.55")
        .from(q("[data-cta]"), { autoAlpha: 0, y: 10, duration: 0.5 }, "-=0.2")
        .call(() => {
          idle.current = gsap.to(q("[data-pill]"), { opacity: 0.7, duration: 1.3, ease: "sine.inOut", yoyo: true, repeat: -1 });
        });
      intro.current = tl;
      // Everything now sits at its starting point, so the scene can show without a flash.
      ready();
    },
    { scope },
  );

  useImperativeHandle(ref, () => ({
    play: contextSafe((sheet: HTMLElement) =>
      new Promise<void>((resolve) => {
        intro.current?.progress(1).kill();
        idle.current?.kill();

        const q = gsap.utils.selector(scope);
        const roll = q("[data-roll]")[0] as HTMLElement | undefined;
        if (!roll) return resolve();

        const r = roll.getBoundingClientRect();
        const s = sheet.getBoundingClientRect();
        const centre = r.top + r.height / 2;
        const toTop = s.top - centre;
        // Unroll only as far as the guest can see; the rest of the page is below the fold anyway.
        const edge = Math.min(s.top + s.height, window.innerHeight + r.height * 0.6);
        const toEnd = edge - centre;
        const revealed = (edge - s.top) / s.height;
        const unrollFor = gsap.utils.clamp(1.05, 1.45, ((edge - s.top) / 800) * 1.3);

        const tl = gsap.timeline({ onComplete: resolve });

        // 1. Crack the seal: a tiny press, wax crumbs burst, the halves fall, the twine slips off with the tag.
        tl.to(q("[data-seal]"), { scale: 1.09, duration: 0.08, ease: "power1.out" })
          .to(q("[data-seal]"), { scale: 1, duration: 0.14, ease: "power1.in" })
          .set(q("[data-crumb]"), { autoAlpha: 1 }, "<")
          .to(
            q("[data-crumb]"),
            {
              duration: 1.1,
              physics2D: { velocity: "random(170, 380)", angle: "random(200, 340)", gravity: 1150 },
              rotation: "random(-200, 200)",
              autoAlpha: 0,
              ease: "none",
            },
            "<",
          )
          .to(
            q('[data-half="l"]'),
            {
              keyframes: [
                { xPercent: -3, yPercent: 2, rotation: -4, duration: 0.16, ease: "power1.out" },
                { xPercent: -42, yPercent: 78, rotation: -34, autoAlpha: 0, duration: 0.56, ease: "power2.in" },
              ],
            },
            "<",
          )
          .to(
            q('[data-half="r"]'),
            {
              keyframes: [
                { xPercent: 3, yPercent: 2, rotation: 5, duration: 0.16, ease: "power1.out" },
                { xPercent: 44, yPercent: 88, rotation: 38, autoAlpha: 0, duration: 0.6, ease: "power2.in" },
              ],
            },
            "<",
          )
          .to(q("[data-twine]"), { autoAlpha: 0, y: 4, duration: 0.32, ease: "power1.in" }, "<0.1")
          .to(
            q("[data-tag]"),
            { y: () => window.innerHeight * 0.55, rotation: TAG_TILT - 18, autoAlpha: 0, duration: 0.8, ease: "power2.in" },
            "<",
          )
          .to([q("[data-chrome]"), q("[data-cta]")], { autoAlpha: 0, duration: 0.25 }, "<0.05")
          .to(q("[data-print]"), { autoAlpha: 0, duration: 0.3 }, ">-0.05");

        // 2. Lift the roll to the top edge of the page while the tag is still falling.
        const liftAt = 0.5;
        const liftFor = 0.48;
        tl.to(roll, { y: toTop, duration: liftFor, ease: "power2.inOut" }, liftAt);

        // 3. Unroll. The page is uncovered exactly where the roll has travelled.
        const clipAt = (share: number) => `inset(0% 0% ${((1 - share) * 100).toFixed(3)}% 0%)`;
        // start unrolling the moment the lift ends (the falling crumbs keep going in the background)
        tl.addLabel("unroll", liftAt + liftFor)
          .set(q("[data-shade]"), { autoAlpha: 1 }, "unroll")
          .fromTo(
            sheet,
            { clipPath: clipAt(0) },
            { clipPath: clipAt(revealed), duration: unrollFor, ease: "power2.inOut", immediateRender: false },
            "unroll",
          )
          .to(roll, { y: toEnd, scale: 0.86, duration: unrollFor, ease: "power2.inOut" }, "unroll")
          .set(sheet, { clipPath: clipAt(1) });

        // 4. The empty roll bows out.
        tl.to(roll, { y: toEnd + 30, scale: 0.8, autoAlpha: 0, duration: 0.28, ease: "power1.in" }, "-=0.1");
      }),
    ),
  }));

  return (
    <div
      ref={scope}
      data-delivery
      className={d.stage}
      role="button"
      tabIndex={0}
      aria-label={`Open your copy of The Wedding Times, delivered to ${guestName}`}
      onClick={onOpen}
      onKeyDown={(ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          onOpen();
        }
      }}
    >
      <div className={d.group}>
        <div data-chrome className={d.heading}>
          <p data-eyebrow className={d.eyebrow}>
            Special delivery
          </p>
          <p data-kicker className={d.kicker}>
            Your copy of <em>The Wedding Times</em> has arrived
          </p>
        </div>

        <div data-roll className={d.roll}>
          <div data-shade className={d.shade} aria-hidden="true" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className={d.rollImg} src="/delivery/roll.webp" alt="" width={1500} height={243} fetchPriority="high" />
          <div data-print className={d.print} aria-hidden="true">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className={d.printMark} src="/brand/wordmark.svg" alt="" width={682} height={83} />
            <span className={d.printIssue}>
              <span>Vol. I, No. 1</span>
              <span>Wedding Special Edition</span>
            </span>
          </div>
          {/* the jute twine sits over the print, tied where the seal is */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img data-twine className={d.twine} src="/delivery/twine.webp" alt="" width={1500} height={243} fetchPriority="high" />

          <div data-tag className={d.tag}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/delivery/tag.webp" alt="" width={330} height={772} fetchPriority="high" />
            <div className={d.tagText}>
              <span className={d.tagLabel}>Delivered to</span>
              <span className={d.tagName} style={{ fontSize: `calc(var(--name-base) * ${nameScale(guestName)})` }}>
                {guestName}
              </span>
              <span className={d.tagRule} />
              <span className={d.tagLabel}>Copy No. {copyNo}</span>
            </div>
          </div>

          <div className={d.sealPos}>
            <div data-seal className={d.sealPop}>
              {CRUMBS.map(([size, color], i) => (
                <span key={i} data-crumb className={d.crumb} style={{ width: size, height: size * 0.8, background: color }} />
              ))}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img data-half="l" className={`${d.seal} ${d.sealLeft}`} src="/delivery/seal.webp" alt="" width={560} height={560} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img data-half="r" className={`${d.seal} ${d.sealRight}`} src="/delivery/seal.webp" alt="" width={560} height={560} />
            </div>
          </div>
        </div>

        <div data-cta className={d.cta}>
          <span data-pill className={d.pill}>
            Tap the seal to open
          </span>
          {hasMusic ? (
            <span className={d.music}>
              <span className={d.musicLine}>Soft nadaswaram will play</span>
              {musicCredit ? <span className={d.musicCredit}>{musicCredit}</span> : null}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
});
