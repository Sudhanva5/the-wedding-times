"use client";

import { useEffect, useId, useRef, useState } from "react";
import c from "./chapter.module.css";

export type CalendarOption = { label: string; href: string; external?: boolean };

export function CalendarButton({
  options,
  align = "stretch",
}: {
  options: CalendarOption[];
  /** stretch: full-width button; end: sits on the right and opens leftwards */
  align?: "stretch" | "end";
}) {
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (ev: PointerEvent | KeyboardEvent) => {
      if (ev instanceof KeyboardEvent) {
        if (ev.key === "Escape") setOpen(false);
        return;
      }
      if (!wrap.current?.contains(ev.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div className={c.calWrap} data-align={align} ref={wrap}>
      <button
        type="button"
        className={c.secondary}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
      >
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <rect x="3.5" y="5" width="17" height="15.5" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M3.5 10h17M8 3v4M16 3v4M8.5 14.5h2M13.5 14.5h2M8.5 17.5h2" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        Add to calendar
      </button>
      <div id={menuId} className={c.calMenu} data-open={open || undefined} role="menu">
        {options.map((o) => (
          <a
            key={o.label}
            role="menuitem"
            href={o.href}
            target={o.external ? "_blank" : undefined}
            rel={o.external ? "noopener noreferrer" : undefined}
            onClick={() => setOpen(false)}
          >
            {o.label}
          </a>
        ))}
      </div>
    </div>
  );
}
