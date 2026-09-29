import { Fragment } from "react";
import { copyNumber, type Guest } from "@/lib/guests";
import { galleryPhotos } from "@/lib/photos";
import { AUDIO, chaptersFor, dateRangeFor, SAVE_THE_DATE, STORY_ARRIVAL } from "@/lib/site";
import { Arrival } from "./Arrival";
import { ChapterPage } from "./ChapterPage";
import { Edition } from "./Edition";
import { Finale } from "./Finale";
import { FrontPage } from "./FrontPage";
import { InPictures } from "./InPictures";
import { InvitationPage } from "./InvitationPage";
import { StoryPage } from "./StoryPage";

/** One copy of the paper. The guest decides who is inviting and whether the Sangeet is in it. */
export function EditionPage({ guest }: { guest: Guest }) {
  return (
    <Edition
      guestName={guest.name}
      copyNo={copyNumber(guest.copyNo)}
      storageKey={`wt:opened:${guest.code || "public"}`}
      audioSrc={AUDIO.src}
      audioLoopEnd={AUDIO.loopEnd}
      musicCredit={AUDIO.credit}
      front={<FrontPage guestName={guest.personal ? guest.name : undefined} dateRange={dateRangeFor(guest.sangeet)} />}
    >
      <InvitationPage host={guest.host} />
      {chaptersFor(guest.sangeet).map((chapter) => (
        <Fragment key={chapter.id}>
          <Arrival id={chapter.id} sign={chapter.arrival} />
          <ChapterPage chapter={chapter} />
        </Fragment>
      ))}
      <Arrival id="story" sign={STORY_ARRIVAL} />
      <StoryPage />
      <InPictures items={[...galleryPhotos(), SAVE_THE_DATE]} />
      <Finale />
    </Edition>
  );
}
