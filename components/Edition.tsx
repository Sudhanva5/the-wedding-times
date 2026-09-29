"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { Delivery, type DeliveryHandle } from "./Delivery";
import { MistFront, Scenes } from "./Scenes";
import ed from "./edition.module.css";

type Stage = "sealed" | "opening" | "open";

const MUSIC_VOLUME = 0.42;

type Credit = { title: string; author: string; url: string; license: string; licenseUrl: string };

type Props = {
  guestName: string;
  copyNo: string;
  storageKey: string;
  audioSrc: string;
  /** seconds; the track restarts here with a short crossfade */
  audioLoopEnd?: number;
  credit: Credit;
  front: React.ReactNode;
  children: React.ReactNode;
};

type EditionApi = { replay: () => void; toTop: () => void };

const EditionContext = createContext<EditionApi | null>(null);

export function useEdition() {
  const api = useContext(EditionContext);
  if (!api) throw new Error("useEdition must be used inside <Edition>");
  return api;
}

function useMusic(src: string, loopEnd?: number) {
  const el = useRef<HTMLAudioElement | null>(null);
  const graph = useRef<{ ctx: AudioContext; gain: GainNode } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [available, setAvailable] = useState(true);
  const wanted = useRef(false);

  useEffect(() => {
    const a = new Audio();
    a.src = src;
    a.loop = true;
    a.preload = "none";
    a.addEventListener("error", () => setAvailable(false));
    // Loop early (skipping a loud passage) with a short dip so the restart isn't abrupt.
    let looping = false;
    const onTime = () => {
      if (!loopEnd || looping || a.currentTime < loopEnd - 1.2) return;
      looping = true;
      const g = graph.current;
      if (g) {
        const t = g.ctx.currentTime;
        g.gain.gain.cancelScheduledValues(t);
        g.gain.gain.setValueAtTime(g.gain.gain.value, t);
        g.gain.gain.linearRampToValueAtTime(0, t + 1.1);
      }
      setTimeout(() => {
        a.currentTime = 0;
        if (g && wanted.current) {
          const t = g.ctx.currentTime;
          g.gain.gain.linearRampToValueAtTime(MUSIC_VOLUME, t + 2);
        }
        looping = false;
      }, 1150);
    };
    a.addEventListener("timeupdate", onTime);
    el.current = a;
    return () => {
      a.removeEventListener("timeupdate", onTime);
      a.pause();
      graph.current?.ctx.close().catch(() => {});
    };
  }, [src, loopEnd]);

  const fade = useCallback((to: number, seconds: number) => {
    const g = graph.current;
    if (g) {
      const t = g.ctx.currentTime;
      g.gain.gain.cancelScheduledValues(t);
      g.gain.gain.setValueAtTime(g.gain.gain.value, t);
      g.gain.gain.linearRampToValueAtTime(to, t + seconds);
    } else if (el.current) {
      el.current.volume = to;
    }
  }, []);

  /** Must be called inside a user gesture (tap / click). */
  const play = useCallback(() => {
    const a = el.current;
    if (!a) return;
    wanted.current = true;
    if (!graph.current) {
      // Web Audio gives a real fade on iOS, where element.volume is read-only.
      try {
        const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        const ctx = new AC();
        const gain = ctx.createGain();
        gain.gain.value = 0;
        ctx.createMediaElementSource(a).connect(gain).connect(ctx.destination);
        graph.current = { ctx, gain };
      } catch {
        graph.current = null;
      }
    }
    graph.current?.ctx.resume().catch(() => {});
    if (!graph.current) a.volume = 0;
    a.play()
      .then(() => {
        setPlaying(true);
        fade(MUSIC_VOLUME, 3);
      })
      .catch(() => setPlaying(false));
  }, [fade]);

  const pause = useCallback(() => {
    wanted.current = false;
    setPlaying(false);
    fade(0, 0.6);
    setTimeout(() => {
      if (!wanted.current) el.current?.pause();
    }, 650);
  }, [fade]);

  // Be polite: go quiet when the tab is hidden, come back when it returns.
  useEffect(() => {
    const onVis = () => {
      const a = el.current;
      if (!a || !wanted.current) return;
      if (document.hidden) a.pause();
      else a.play().catch(() => {});
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  return { play, pause, playing, available };
}

// Saxophone from Fluent Emoji High Contrast (MIT, Microsoft)
function SaxIcon() {
  return (
    <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true">
      <path
        fill="currentColor"
        d="m28.862 3.003l-.15-.08a7.4 7.4 0 0 0-4.75-.83l-1.4.225v-.005l-1.21.2a7.7 7.7 0 0 0-3.869 1.837a1.12 1.12 0 1 0-1.435 1.703a8 8 0 0 0-.488.92a1.123 1.123 0 0 0-1.378 1.09c0 .497.324.918.772 1.065a8 8 0 0 0-.062 1.025v.106a1.12 1.12 0 0 0 .016 2.229l.044 6.475l.01 1.05c0 .25-.16.48-.41.54c-.3.07-.59-.13-.64-.43l-.17-1.4l-.505-3.761l.255-.09c.64-.22.98-.92.75-1.56c-.22-.64-.92-.98-1.56-.75l-9.86 3.43c-.64.22-.98.92-.75 1.56c.22.64.92.98 1.56.75l.304-.105l3.436 7.266c.152.293.644 1.179.738 1.348l.012.022c.82 1.46 2.01 2.57 3.6 3.01a5.66 5.66 0 0 0 3.23-.05c2.2-.69 3.82-2.690 3.95-5.09c.01-.12.02-.24.02-.36l.02-14.52c0-1.85 1.35-3.43 3.18-3.73l1.05-.18V5.91l-.002-.006l1.382-.221l3.96-.65a1.09 1.09 0 0 0 .35-2.03"
      />
    </svg>
  );
}

export function Edition({ guestName, copyNo, storageKey, audioSrc, audioLoopEnd, credit, front, children }: Props) {
  const [stage, setStage] = useState<Stage>("sealed");
  const [showCredit, setShowCredit] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const frontRef = useRef<HTMLDivElement>(null);
  const delivery = useRef<DeliveryHandle>(null);
  const music = useMusic(audioSrc, audioLoopEnd);

  // Returning guests go straight to the paper. `?replay` brings the delivery back.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.has("replay")) {
      try {
        localStorage.removeItem(storageKey);
      } catch {}
      window.history.replaceState(null, "", window.location.pathname + window.location.hash);
      return;
    }
    try {
      if (localStorage.getItem(storageKey)) setStage("open");
    } catch {}
  }, [storageKey]);

  // Keep the page still until the paper is open.
  useEffect(() => {
    const html = document.documentElement;
    if (stage === "open") {
      html.style.overflow = "";
      return;
    }
    html.style.overflow = "hidden";
    window.scrollTo(0, 0);
    return () => {
      html.style.overflow = "";
    };
  }, [stage]);

  // The music credit shows beside the button for a few seconds whenever the music starts.
  useEffect(() => {
    if (stage !== "open" || !music.playing) return;
    setShowCredit(true);
    const t = setTimeout(() => setShowCredit(false), 5200);
    return () => clearTimeout(t);
  }, [stage, music.playing]);

  const open = useCallback(async () => {
    if (stage !== "sealed") return;
    music.play(); // inside the tap, so browsers allow sound
    navigator.vibrate?.(12);
    setStage("opening");
    const sheet = frontRef.current;
    if (sheet && !prefersReducedMotion()) await delivery.current?.play(sheet);
    try {
      localStorage.setItem(storageKey, "1");
    } catch {}
    setStage("open");
  }, [stage, music, storageKey]);

  const replay = useCallback(() => {
    music.pause();
    try {
      localStorage.removeItem(storageKey);
    } catch {}
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    setStage("sealed");
  }, [music, storageKey]);

  const toTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, []);

  // Once open: settle the front page, run the journey between places, reveal pages as they arrive.
  useGSAP(
    () => {
      if (stage !== "open") return;
      const q = gsap.utils.selector(root);
      gsap.set(frontRef.current, { clearProps: "clipPath" });
      const reduced = prefersReducedMotion();
      const dim = q("[data-dim]");

      // Home table -> Kochi temple -> (mist, entering Karnataka) -> Karkala temple
      q("[data-arrival]").forEach((section) => {
        const id = (section as HTMLElement).dataset.arrival;
        const scene = q(`[data-scene="${id}"]`);
        if (reduced) {
          ScrollTrigger.create({
            trigger: section,
            start: "center center",
            onEnter: () => gsap.set(scene, { autoAlpha: 1 }),
            onLeaveBack: () => gsap.set(scene, { autoAlpha: 0 }),
          });
          return;
        }
        const back = q(`[data-mist="${id}-back"]`);
        const fore = q(`[data-mist="${id}-front"]`);
        const sign = section.querySelector("[data-sign]");
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: 0.6 },
          })
          .fromTo(back, { autoAlpha: 0, scale: 1, xPercent: 6 }, { autoAlpha: 1, scale: 1.25, xPercent: 0, duration: 0.32, ease: "power1.inOut" }, 0.1)
          .fromTo(fore, { autoAlpha: 0, scale: 1, xPercent: 22 }, { autoAlpha: 0.85, scale: 1.12, xPercent: 0, duration: 0.22, ease: "power1.inOut" }, 0.12)
          .fromTo(sign, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.14, ease: "power2.out" }, 0.3)
          .fromTo(scene, { autoAlpha: 0, scale: 1.12 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "power1.out" }, 0.4)
          .fromTo(dim, { opacity: 1 }, { opacity: 0.25, duration: 0.12 }, 0.46)
          .to(sign, { autoAlpha: 0, y: -40, duration: 0.1, ease: "power2.in" }, 0.56)
          .to(back, { autoAlpha: 0, scale: 1.6, xPercent: -8, duration: 0.3, ease: "power1.inOut" }, 0.52)
          .to(fore, { autoAlpha: 0, scale: 1.35, xPercent: -26, duration: 0.14, ease: "power1.in" }, 0.36)
          .to(dim, { opacity: 1, duration: 0.18 }, 0.82);
      });

      if (reduced) {
        ScrollTrigger.refresh();
        return;
      }

      gsap.from(q("[data-rest]"), { autoAlpha: 0, y: 24, duration: 0.8, ease: "power3.out" });
      gsap.from(q("[data-sound]"), { autoAlpha: 0, scale: 0.6, duration: 0.6, delay: 0.4, ease: "back.out(2)" });
      gsap.from(q("[data-kicker-name]"), { backgroundSize: "0% 38%", duration: 0.9, delay: 0.2, ease: "power2.inOut" });

      const sheets = q("[data-rest] [data-sheet]");
      gsap.set(sheets, { y: 56, autoAlpha: 0 });
      ScrollTrigger.batch(sheets, {
        start: "top 92%",
        once: true,
        onEnter: (batch) => gsap.to(batch, { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.12, ease: "power3.out" }),
      });

      q("[data-swatches]").forEach((list) => {
        gsap.from(list.querySelectorAll("[data-swatch]"), {
          scale: 0,
          duration: 0.5,
          stagger: 0.07,
          ease: "back.out(2.2)",
          scrollTrigger: { trigger: list, start: "top 90%", once: true },
        });
      });

      gsap.from(q("[data-finale] > *"), {
        autoAlpha: 0,
        y: 24,
        duration: 0.8,
        stagger: 0.12,
        ease: "power3.out",
        scrollTrigger: { trigger: q("[data-finale]")[0], start: "top 85%", once: true },
      });
      ScrollTrigger.refresh();
    },
    { scope: root, dependencies: [stage], revertOnUpdate: true },
  );

  const reveal = (on: boolean) => () => setShowCredit(on);

  return (
    <EditionContext.Provider value={{ replay, toTop }}>
      <div ref={root} className={ed.root} data-edition data-stage={stage}>
        <Scenes />

        <main className={ed.main}>
          <div ref={frontRef} data-front className={ed.front}>
            {front}
          </div>
          <div data-rest className={ed.rest} aria-hidden={stage !== "open"}>
            {children}
          </div>
        </main>

        <MistFront />

        {stage !== "open" ? (
          <Delivery ref={delivery} guestName={guestName} copyNo={copyNo} hasMusic={music.available} onOpen={open} />
        ) : null}

        {stage === "open" && music.available ? (
          <div className={ed.music} data-sound>
            <p className={ed.credit} data-show={showCredit || undefined}>
              <span className={ed.creditTitle}>
                {music.playing ? "Now playing" : "Paused"} · {credit.title}
              </span>
              <span className={ed.creditBy}>
                Recording by{" "}
                <a href={credit.url} target="_blank" rel="noopener noreferrer">
                  {credit.author}
                </a>
                ,{" "}
                <a href={credit.licenseUrl} target="_blank" rel="noopener noreferrer">
                  {credit.license}
                </a>
              </span>
            </p>
            <button
              type="button"
              className={ed.sound}
              data-playing={music.playing || undefined}
              aria-pressed={music.playing}
              aria-label={music.playing ? "Pause the nadaswaram" : "Play the nadaswaram"}
              onClick={() => (music.playing ? music.pause() : music.play())}
              onMouseEnter={reveal(true)}
              onMouseLeave={reveal(false)}
              onFocus={reveal(true)}
              onBlur={reveal(false)}
            >
              <SaxIcon />
              <span className={ed.slash} aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>
    </EditionContext.Provider>
  );
}
