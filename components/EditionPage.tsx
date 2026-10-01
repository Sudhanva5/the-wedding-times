import { Fragment } from "react";
import type { Guest } from "@/lib/guests";
import { galleryPhotos } from "@/lib/photos";
import { AUDIO, chaptersFor, dateRangeFor, STORY_ARRIVAL } from "@/lib/site";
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
  const places = guest.reception === false ? "Kochi, Kerala" : "Kochi & Karkala";
  return (
    <Edition
      guestName={guest.name}
      storageKey={`wt:opened:${guest.code || "public"}`}
      audioSrc={AUDIO.src}
      audioLoopEnd={AUDIO.loopEnd}
      front={<FrontPage guestName={guest.personal ? guest.name : undefined} dateRange={dateRangeFor(guest.sangeet, guest.reception)} places={places} />}
    >
      <InvitationPage host={guest.host} />
      {chaptersFor(guest).map((chapter) => (
        <Fragment key={chapter.id}>
          <Arrival id={chapter.id} sign={chapter.arrival} />
          <ChapterPage chapter={chapter} />
        </Fragment>
      ))}
      <Arrival id="story" sign={STORY_ARRIVAL} />
      <StoryPage host={guest.host} places={places} />
      <InPictures items={galleryPhotos()} places={places} />
      <Finale />
    </Edition>
  );
}
