"use client";

import Autoplay from "embla-carousel-autoplay";
import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/gsap";
import type { MediaItem } from "@/lib/site";
import { Ornament, Sheet, Strip } from "./Sheet";
import p from "./pictures.module.css";

function Slide({ item, active }: { item: MediaItem; active: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (active) v.play().catch(() => {});
    else v.pause();
  }, [active]);

  let frame: React.ReactNode;
  if (item.type === "image") {
    frame = (
      <div className={p.frame}>
        <Image src={item.src} alt={item.alt} fill sizes="(max-width: 660px) 82vw, 520px" className={p.media} />
      </div>
    );
  } else {
    frame = (
      <div className={p.frame}>
        <video ref={videoRef} className={p.media} src={item.src} poster={item.poster} muted loop playsInline preload="metadata" />
      </div>
    );
  }

  return (
    <figure className={p.slide} data-active={active || undefined}>
      {frame}
      {item.caption ? <figcaption className={p.caption}>{item.caption}</figcaption> : null}
    </figure>
  );
}

export function InPictures({ items }: { items: MediaItem[] }) {
  // Moves on every 4 seconds, loops back to the start, and only runs while the carousel is on screen.
  // Hovering pauses it on a computer. Phones fake a hover on every tap and never "leave", so they skip that.
  const autoplay = useRef<ReturnType<typeof Autoplay> | null>(null);
  if (!autoplay.current) {
    const touch = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
    autoplay.current = Autoplay({ delay: 4000, playOnInit: false, stopOnInteraction: false, stopOnMouseEnter: !touch });
  }
  const [viewportRef, embla] = useEmblaCarousel({ align: "center", loop: true, skipSnaps: false }, [autoplay.current]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const root = embla?.rootNode();
    if (!embla || !root || prefersReducedMotion()) return;
    const io = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? autoplay.current?.play() : autoplay.current?.stop()),
      { threshold: 0.35 },
    );
    io.observe(root);
    return () => {
      io.disconnect();
      autoplay.current?.stop();
    };
  }, [embla]);

  useEffect(() => {
    if (!embla) return;
    const onSelect = () => setIndex(embla.selectedScrollSnap());
    onSelect();
    embla.on("select", onSelect).on("reInit", onSelect);
    return () => {
      embla.off("select", onSelect).off("reInit", onSelect);
    };
  }, [embla]);

  // A tap on the arrows or dots restarts the 4 seconds, so the next slide never arrives too soon.
  const prev = useCallback(() => {
    embla?.scrollPrev();
    autoplay.current?.reset();
  }, [embla]);
  const next = useCallback(() => {
    embla?.scrollNext();
    autoplay.current?.reset();
  }, [embla]);
  const goTo = useCallback(
    (i: number) => {
      embla?.scrollTo(i);
      autoplay.current?.reset();
    },
    [embla],
  );

  return (
    <Sheet id="pictures" label="In pictures" className={p.page}>
      <Strip left="Thursday, 26 November, 2026" right="Kochi, Kerala" />
      <Ornament className={p.ornament} />
      <h2 className={p.title}>In Pictures</h2>

      <div
        className={p.viewport}
        ref={viewportRef}
        role="region"
        aria-roledescription="carousel"
        aria-label="Photos of Sneha and Sudhanva"
        tabIndex={0}
        onKeyDown={(ev) => {
          if (ev.key === "ArrowRight") next();
          if (ev.key === "ArrowLeft") prev();
        }}
      >
        <div className={p.container}>
          {items.map((item, i) => (
            <Slide key={i} item={item} active={i === index} />
          ))}
        </div>
      </div>

      <div className={p.controls}>
        <button type="button" className={p.arrow} onClick={prev} aria-label="Previous photo">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <div className={p.dots} role="tablist" aria-label="Choose photo">
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Photo ${i + 1} of ${items.length}`}
              data-active={i === index || undefined}
              onClick={() => goTo(i)}
            />
          ))}
        </div>
        <button type="button" className={p.arrow} onClick={next} aria-label="Next photo">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </Sheet>
  );
}
