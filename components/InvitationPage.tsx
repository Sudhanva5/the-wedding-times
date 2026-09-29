import type { Host } from "@/lib/guests";
import { INVITATION } from "@/lib/site";
import { Amp } from "./Amp";
import { Ornament, Sheet, Strip } from "./Sheet";
import v from "./invitation.module.css";

type Person = (typeof INVITATION)["bride"]["first"];

function PersonBlock({ person }: { person: Person }) {
  return (
    <div className={v.person}>
      <p className={v.name}>
        <span className={v.honorific}>{person.honorific}</span> <span>{person.name}</span>
      </p>
      {person.lines.map((line) => (
        <p key={line.text} className={line.kind === "parents" ? v.parentsOf : v.lineage}>
          {line.text}
        </p>
      ))}
    </div>
  );
}

/** The formal card, sent by Sneha's parents ("bride") or by Sudhanva's parents ("groom"). */
export function InvitationPage({ host }: { host: Host }) {
  const card = INVITATION[host];
  return (
    <Sheet id="invitation" label="The invitation" className={v.page}>
      <Strip left="Thursday, 26 November, 2026" folio="A2" right="Kochi, Kerala" />

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/ornaments/ganesh.svg" alt="" width={85} height={110} className={v.ganesh} />
      <p className={v.blessing}>|| Shree Kuladevatha Prasanna ||</p>

      <div className={v.hosts}>
        <p className={v.parents}>
          <span>{card.hosts[0]}</span>
          <Amp className={v.amp} />
          <span>{card.hosts[1]}</span>
        </p>
        <p className={v.address}>{card.home}</p>
      </div>

      <p className={v.request}>
        Request the pleasure of your company, along with your family and friends, on the auspicious occasion of the
        wedding ceremony of their beloved {card.child}
      </p>

      <PersonBlock person={card.first} />

      <div className={v.with} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/ornaments/with-left.svg" alt="" width={108} height={17} />
        <span>with</span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/ornaments/with-left.svg" alt="" width={108} height={17} className={v.mirror} />
      </div>
      <p className="sr-only">with</p>

      <PersonBlock person={card.second} />

      <Ornament flip className={v.bottomOrnament} />
    </Sheet>
  );
}
