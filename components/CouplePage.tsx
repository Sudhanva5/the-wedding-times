import Image from "next/image";
import { COUPLE } from "@/lib/site";
import { Amp } from "./Amp";
import { Ornament, Sheet, Strip } from "./Sheet";
import c from "./couple.module.css";

/** "Meet the couple", 2 States style: the bride from Kerala, the groom from Karnataka, side by side. */
export function CouplePage({ portraits }: { portraits: { bride: string; groom: string } }) {
  const people = [
    { ...COUPLE.bride, photo: portraits.bride },
    { ...COUPLE.groom, photo: portraits.groom },
  ];
  return (
    <Sheet id="couple" label="Meet the couple" className={c.page}>
      <Strip left="Thursday, 26 November, 2026" folio="A5" right="Kerala & Karnataka" />
      <Ornament className={c.topOrnament} />
      <p className={c.kicker}>Meet the couple</p>
      <h2 className={c.title}>Two States, One Story</h2>

      <div className={c.pair}>
        {people.map((p) => (
          <figure key={p.name} className={c.person}>
            <div className={c.photo}>
              <Image src={p.photo} alt={`${p.name}, ${p.role.toLowerCase()}`} fill sizes="(max-width: 780px) 50vw, 360px" className={c.img} />
            </div>
            <figcaption className={c.caption}>
              <span className={c.role}>{p.role}</span>
              <span className={c.name}>{p.name}</span>
              <span className={c.native} lang={p.lang}>
                {p.native}
              </span>
              <span className={c.home}>{p.home}</span>
            </figcaption>
          </figure>
        ))}
        <span className={c.join} aria-hidden="true">
          <Amp />
        </span>
      </div>

      <Ornament flip className={c.bottomOrnament} />
    </Sheet>
  );
}
