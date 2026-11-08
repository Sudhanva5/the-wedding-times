"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import { gsap, prefersReducedMotion, SplitText, useGSAP } from "@/lib/gsap";
import { longestWordEm, NAME_FIT } from "@/lib/tagName";
import d from "./delivery.module.css";

export type DeliveryHandle = {
  /** Breaks the seal, then unrolls the paper into `sheet`. Resolves when the roll is gone. */
  play: (sheet: HTMLElement) => Promise<void>;
};

type Props = {
  guestName: string;
  hasMusic: boolean;
  onOpen: () => void;
};


/**
 * The name keeps its earlier size, so it fills more of the smaller tag. A word too long for one line would
 * break mid-word, so it shrinks the name until that word fits instead (.tagText spans 82% of the tag).
 */
function nameSize(name: string) {
  const scale = name.length > 26 ? 0.115 : name.length > 16 ? 0.14 : 0.165;
  const fit = (0.82 * NAME_FIT) / longestWordEm(name);
  return `min(calc(var(--name-base) * ${scale}), calc(var(--tag-w) * ${fit.toFixed(4)}))`;
}

const TAG_TILT = -7;

export const Delivery = forwardRef<DeliveryHandle, Props>(function Delivery({ guestName, hasMusic, onOpen }, ref) {
  const scope = useRef<HTMLDivElement>(null);
  const intro = useRef<gsap.core.Timeline | null>(null);
  const idle = useRef<gsap.core.Animation[]>([]);

  // Arrival: the tied roll is set down on the table, the seal settles, the tag is laid beside it.
  const { contextSafe } = useGSAP(
    () => {
      const q = gsap.utils.selector(scope);
      const ready = () => scope.current?.setAttribute("data-ready", "");
      gsap.set(q("[data-tag]"), { rotation: TAG_TILT, transformOrigin: "50% 0%" });
      if (prefersReducedMotion()) return ready();

      const split = SplitText.create(q("[data-kicker]"), { type: "words", aria: "none" });
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(split.words, { autoAlpha: 0, yPercent: 80, duration: 0.6, stagger: 0.05 }, 0.2)
        .from(q("[data-roll]"), { autoAlpha: 0, y: -40, scale: 0.97, duration: 0.95 }, "<")
        .from(q("[data-tag]"), { autoAlpha: 0, y: -18, rotation: TAG_TILT + 5, duration: 0.8 }, "-=0.45")
        .from(q("[data-seal]"), { autoAlpha: 0, scale: 1.4, duration: 0.5, ease: "back.out(2.4)" }, "-=0.55")
        .from(q("[data-cta]"), { autoAlpha: 0, y: 10, duration: 0.5 }, "-=0.2")
        .call(() => {
          idle.current = [
            gsap.to(q("[data-pill]"), { opacity: 0.7, duration: 1.3, ease: "sine.inOut", yoyo: true, repeat: -1 }),
            // the tag sways gently on its twine, pivoting at the knot: about 3.5 degrees each way, slowly
            gsap
              .timeline({ defaults: { ease: "sine.inOut" } })
              .to(q("[data-tag]"), { rotation: TAG_TILT + 3.5, duration: 1.5, ease: "sine.out" })
              .to(q("[data-tag]"), { rotation: TAG_TILT - 3.5, duration: 3, repeat: -1, yoyo: true }),
          ];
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
        idle.current.forEach((a) => a.kill());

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

        // 1. The seal comes away whole: a small press, it lifts loose (its shadow grows), then drops off
        //    the roll. The twine slips off with it and takes the tag along.
        const seal = q("[data-seal]");
        tl.to(seal, { scale: 0.95, duration: 0.07, ease: "power1.out" })
          .to(seal, {
            scale: 1.06,
            filter: "drop-shadow(rgba(0, 0, 0, 0.32) 0px 16px 13px)",
            duration: 0.14,
            ease: "power2.out",
          })
          .addLabel("loose")
          .to(seal, { duration: 0.95, physics2D: { velocity: 150, angle: -75, gravity: 2800 }, rotation: 68, ease: "none" }, "loose")
          .to(seal, { autoAlpha: 0, duration: 0.22, ease: "power1.in" }, "loose+=0.55")
          .to(q("[data-twine]"), { y: 14, autoAlpha: 0, duration: 0.35, ease: "power1.in" }, "loose+=0.02")
          .to(
            q("[data-tag]"),
            { y: () => window.innerHeight * 0.55, rotation: TAG_TILT - 18, autoAlpha: 0, duration: 0.8, ease: "power2.in" },
            "loose+=0.06",
          )
          .to([q("[data-chrome]"), q("[data-cta]")], { autoAlpha: 0, duration: 0.25 }, "loose")
          .to(q("[data-print]"), { autoAlpha: 0, duration: 0.3 }, "loose+=0.2");

        // 2. Lift the roll to the top edge of the page while the tag is still falling.
        const liftAt = 0.55;
        const liftFor = 0.48;
        tl.to(roll, { y: toTop, duration: liftFor, ease: "power2.inOut" }, liftAt);

        // 3. Unroll. The page is uncovered exactly where the roll has travelled.
        // The mask is driven as a plain number and written by hand each frame. On iPhone Safari,
        // tweening the clip-path string with GSAP stayed stuck at its start value, which left the
        // page hidden behind the moving roll until the very end.
        const mask = { share: 0 };
        const paintMask = () => {
          const v = `inset(0% 0% ${((1 - mask.share) * 100).toFixed(3)}% 0%)`;
          sheet.style.setProperty("clip-path", v);
          sheet.style.setProperty("-webkit-clip-path", v);
        };
        tl.addLabel("unroll", liftAt + liftFor)
          .set(q("[data-shade]"), { autoAlpha: 1 }, "unroll")
          .fromTo(
            mask,
            { share: 0 },
            { share: revealed, duration: unrollFor, ease: "power2.inOut", immediateRender: false, onStart: paintMask, onUpdate: paintMask },
            "unroll",
          )
          .to(roll, { y: toEnd, scale: 0.86, duration: unrollFor, ease: "power2.inOut" }, "unroll")
          .call(() => {
            mask.share = 1;
            paintMask();
          });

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
      aria-label={`You are personally invited. Open your invitation, delivered to ${guestName}`}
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
          <p data-kicker className={d.kicker}>
            You are personally invited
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
              <span className={d.tagName} style={{ fontSize: nameSize(guestName) }}>
                {guestName}
              </span>
            </div>
          </div>

          <div className={d.sealPos}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img data-seal className={d.seal} src="/delivery/seal.webp" alt="" width={560} height={560} fetchPriority="high" />
          </div>
        </div>

        <div data-cta className={d.cta}>
          <span data-pill className={d.pill}>
            Tap to reveal the invite
          </span>
          {hasMusic ? (
            <span className={d.music}>
              <span className={d.musicLine}>Soft nadaswaram will play</span>
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
});
