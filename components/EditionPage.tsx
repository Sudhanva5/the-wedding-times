import { Fragment } from "react";
import { copyNumber, type Guest } from "@/lib/guests";
import { AUDIO, CHAPTERS, MEDIA } from "@/lib/site";
import { Arrival } from "./Arrival";
import { ChapterPage } from "./ChapterPage";
import { Edition } from "./Edition";
import { Finale } from "./Finale";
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
      credit={AUDIO.credit}
      front={<FrontPage guestName={personal ? guest.name : undefined} note={guest.note} />}
    >
      <InvitationPage />
      {CHAPTERS.map((chapter) => (
        <Fragment key={chapter.id}>
          <Arrival chapter={chapter} />
          <ChapterPage chapter={chapter} />
        </Fragment>
      ))}
      <StoryPage />
      <InPictures items={MEDIA} />
      <Finale />
    </Edition>
  );
}
