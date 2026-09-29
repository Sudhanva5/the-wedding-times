import { Fragment } from "react";
import { copyNumber, type Guest } from "@/lib/guests";
import { ourPhotos } from "@/lib/photos";
import { AUDIO, CHAPTERS, SAVE_THE_DATE, STORY_ARRIVAL } from "@/lib/site";
import { Arrival } from "./Arrival";
import { ChapterPage } from "./ChapterPage";
import { CouplePage } from "./CouplePage";
import { Edition } from "./Edition";
import { Finale } from "./Finale";
import { FrontPage } from "./FrontPage";
import { InPictures } from "./InPictures";
import { InvitationPage } from "./InvitationPage";
import { StoryPage } from "./StoryPage";

export function EditionPage({ guest, personal }: { guest: Guest; personal: boolean }) {
  const photos = ourPhotos();
  return (
    <Edition
      guestName={guest.name}
      copyNo={copyNumber(guest.copyNo)}
      storageKey={`wt:opened:${guest.code || "public"}`}
      audioSrc={AUDIO.src}
      audioLoopEnd={AUDIO.loopEnd}
      front={<FrontPage guestName={personal ? guest.name : undefined} />}
    >
      <InvitationPage />
      {CHAPTERS.map((chapter) => (
        <Fragment key={chapter.id}>
          <Arrival id={chapter.id} sign={chapter.arrival} />
          <ChapterPage chapter={chapter} />
        </Fragment>
      ))}
      <Arrival id="story" sign={STORY_ARRIVAL} />
      <CouplePage portraits={photos.portraits} />
      <StoryPage />
      <InPictures items={[...photos.gallery, SAVE_THE_DATE]} />
      <Finale />
    </Edition>
  );
}
