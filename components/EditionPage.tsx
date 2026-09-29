import { copyNumber, type Guest } from "@/lib/guests";
import { AUDIO, EVENTS, MEDIA } from "@/lib/site";
import { Colophon } from "./Colophon";
import { Edition } from "./Edition";
import { EventPage } from "./EventPage";
import { FrontPage } from "./FrontPage";
import { InPictures } from "./InPictures";
import { InvitationPage } from "./InvitationPage";
import { StoryPage } from "./StoryPage";

export function EditionPage({ guest, personal }: { guest: Guest; personal: boolean }) {
  return (
    <Edition
      guestName={guest.name}
      copyNo={copyNumber(guest.copyNo)}
      storageKey={`wt:opened:${guest.code || "public"}`}
      audioSrc={AUDIO.src}
      audioLoopEnd={AUDIO.loopEnd}
      front={<FrontPage guestName={personal ? guest.name : undefined} note={guest.note} />}
    >
      <InvitationPage />
      {EVENTS.map((event) => (
        <EventPage key={event.id} event={event} showCompliments={event.id === "wedding"} />
      ))}
      <StoryPage />
      <InPictures items={MEDIA} />
      <Colophon credit={AUDIO.credit} />
    </Edition>
  );
}
