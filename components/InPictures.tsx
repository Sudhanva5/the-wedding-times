"use client";

import useEmblaCarousel from "embla-carousel-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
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
  } else if (item.type === "video") {
    frame = (
      <div className={p.frame}>
        <video ref={videoRef} className={p.media} src={item.src} poster={item.poster} muted loop playsInline preload="metadata" />
      </div>
    );
  } else {
    frame = (
      <div className={`${p.frame} ${p.soon}`}>
        <span className={p.play} aria-hidden="true" />
        <span className={p.soonTitle}>{item.title}</span>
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
  const [viewportRef, embla] = useEmblaCarousel({ align: "center", containScroll: false, skipSnaps: false });
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!embla) return;
    const onSelect = () => setIndex(embla.selectedScrollSnap());
    onSelect();
    embla.on("select", onSelect).on("reInit", onSelect);
    return () => {
      embla.off("select", onSelect).off("reInit", onSelect);
    };
  }, [embla]);

  const prev = useCallback(() => embla?.scrollPrev(), [embla]);
  const next = useCallback(() => embla?.scrollNext(), [embla]);

  return (
    <Sheet id="pictures" label="In pictures" className={p.page}>
      <Strip left="Thursday, 26 November, 2026" folio="A7" right="Kochi, Kerala" />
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
        <button type="button" className={p.arrow} onClick={prev} disabled={index === 0} aria-label="Previous photo">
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
              onClick={() => embla?.scrollTo(i)}
            />
          ))}
        </div>
        <button type="button" className={p.arrow} onClick={next} disabled={index === items.length - 1} aria-label="Next photo">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </Sheet>
  );
}
