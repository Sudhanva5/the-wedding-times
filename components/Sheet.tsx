import s from "./sheet.module.css";

export function Sheet({
  id,
  label,
  className,
  children,
}: {
  id: string;
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-label={label} data-sheet className={s.sheet}>
      <div className={`${s.inner} ${className ?? ""}`}>{children}</div>
    </section>
  );
}

export function Strip({ left, right, folio }: { left: string; right: string; folio?: string }) {
  return (
    <div className={s.strip}>
      <span>{left}</span>
      {folio ? <span className={s.folio}>{folio}</span> : null}
      <span>{right}</span>
    </div>
  );
}

export function Ornament({ flip = false, className }: { flip?: boolean; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/ornaments/ornament.svg"
      alt=""
      width={599}
      height={67}
      className={`${s.ornament} ${flip ? s.ornamentFlip : ""} ${className ?? ""}`}
    />
  );
}
