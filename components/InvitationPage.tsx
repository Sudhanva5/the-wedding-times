import { Amp } from "./Amp";
import { Ornament, Sheet, Strip } from "./Sheet";
import v from "./invitation.module.css";

export function InvitationPage() {
  return (
    <Sheet id="invitation" label="The invitation" className={v.page}>
      <Strip left="Thursday, 26 November, 2026" folio="A2" right="Kochi, Kerala" />

      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/ornaments/ganesh.svg" alt="" width={85} height={110} className={v.ganesh} />
      <p className={v.blessing}>|| Shree Kuladevatha Prasanna ||</p>

      <div className={v.hosts}>
        <p className={v.parents}>
          <span>Smt. M. Preetha</span>
          <Amp className={v.amp} />
          <span>Sri M. Rajesh</span>
        </p>
        <p className={v.address}>(MLA Road, Udayamperoor)</p>
      </div>

      <p className={v.request}>
        Request the pleasure of your company, along with your family and friends, on the auspicious occasion of the
        wedding ceremony of their beloved daughter
      </p>

      <div className={v.person}>
        <p className={v.name}>
          <span className={v.honorific}>Chi. Sou.</span> <span>Sneha</span>
        </p>
        <p className={v.lineage}>
          (Granddaughter of Smt. Bhoomi Ammal &amp; Late Sri Madhusudhanan Potti, and Smt. Leelavathi Ammal &amp; Late
          Sri Rajagopala Kukkilaya)
        </p>
      </div>

      <div className={v.with} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/ornaments/with-left.svg" alt="" width={108} height={17} />
        <span>with</span>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/ornaments/with-left.svg" alt="" width={108} height={17} className={v.mirror} />
      </div>
      <p className="sr-only">with</p>

      <div className={v.person}>
        <p className={v.name}>
          <span className={v.honorific}>Chi.</span> <span>Sudhanva Acharya</span>
        </p>
        <p className={v.parentsOf}>(Son of Smt. Ambuja &amp; Sri. Muralidhara Acharya, Berke House, Sanoor)</p>
        <p className={v.lineage}>(Grandson of Late Smt. Ratnavathi &amp; Late Shri. Madhava Acharya, Sanoor)</p>
      </div>

      <Ornament flip className={v.bottomOrnament} />
    </Sheet>
  );
}
