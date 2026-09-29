"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { Delivery, type DeliveryHandle } from "./Delivery";
import ed from "./edition.module.css";

type Stage = "sealed" | "opening" | "open";

const MUSIC_VOLUME = 0.42;

type Props = {
  guestName: string;
  copyNo: string;
  storageKey: string;
  audioSrc: string;
  /** seconds; the track restarts here with a short crossfade */
  audioLoopEnd?: number;
  front: React.ReactNode;
  children: React.ReactNode;
};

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

export function Edition({ guestName, copyNo, storageKey, audioSrc, audioLoopEnd, front, children }: Props) {
  const [stage, setStage] = useState<Stage>("sealed");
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

  // Once open: settle the front page, bring the rest in, reveal inner pages on scroll.
  useGSAP(
    () => {
      if (stage !== "open") return;
      const q = gsap.utils.selector(root);
      gsap.set(frontRef.current, { clearProps: "clipPath" });
      if (prefersReducedMotion()) return;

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
      ScrollTrigger.refresh();
    },
    { scope: root, dependencies: [stage] },
  );

  return (
    <div ref={root} className={ed.root} data-edition data-stage={stage}>
      <div className={ed.table} aria-hidden="true" />

      <main className={ed.main}>
        <div ref={frontRef} data-front className={ed.front}>
          {front}
        </div>
        <div data-rest className={ed.rest} aria-hidden={stage !== "open"}>
          {children}
        </div>
      </main>

      {stage !== "open" ? (
        <Delivery ref={delivery} guestName={guestName} copyNo={copyNo} hasMusic={music.available} onOpen={open} />
      ) : null}

      {stage === "open" && music.available ? (
        <button
          type="button"
          data-sound
          className={ed.sound}
          aria-pressed={music.playing}
          aria-label={music.playing ? "Pause music" : "Play music"}
          onClick={() => (music.playing ? music.pause() : music.play())}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4z" fill="currentColor" />
            {music.playing ? (
              <path
                d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            ) : (
              <path d="M15.5 9.5l5 5m0-5l-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            )}
          </svg>
        </button>
      ) : null}
    </div>
  );
}
