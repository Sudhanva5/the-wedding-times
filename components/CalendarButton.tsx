"use client";

import { useEffect, useId, useRef, useState } from "react";
import e from "./chapter.module.css";

export function CalendarButton({ googleUrl, icsUrl, label }: { googleUrl: string; icsUrl: string; label: string }) {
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
    <div className={e.calWrap} ref={wrap}>
      <button
        type="button"
        className={`${e.button} ${e.primary}`}
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((o) => !o)}
      >
        Add to calendar
      </button>
      <div id={menuId} className={e.calMenu} data-open={open || undefined} role="menu" aria-label={`Add ${label} to calendar`}>
        <a role="menuitem" href={googleUrl} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
          Google Calendar
        </a>
        <a role="menuitem" href={icsUrl} onClick={() => setOpen(false)}>
          Apple or Outlook
        </a>
      </div>
    </div>
  );
}
