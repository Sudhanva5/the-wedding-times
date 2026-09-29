import Image from "next/image";
import type { Host } from "@/lib/guests";
import { storyFor } from "@/lib/site";
import { Ornament, Sheet, Strip } from "./Sheet";
import st from "./story.module.css";

export function StoryPage({ host }: { host: Host }) {
  const STORY = storyFor(host);
  const first = STORY.first.body;
  return (
    <Sheet id="story" label="Our story" className={st.page}>
      <Strip left="Thursday, 26 November, 2026" right="Kochi & Karkala" />
      <Ornament className={st.topOrnament} />
      <p className={st.kicker}>Our story</p>

      <article className={st.row}>
        <figure className={st.photo}>
          <Image
            src="/photos/hills.jpg"
            alt="Sudhanva and Sneha hugging in the misty hills"
            fill
            sizes="(max-width: 780px) 100vw, 360px"
            className={`${st.img} ${st.hills}`}
          />
          <figcaption>{STORY.first.caption}</figcaption>
        </figure>
        <div className={st.text}>
          <h2 className={st.heading}>{STORY.first.title}</h2>
          <p className={st.body}>
            <span className={st.drop}>{first[0]}</span>
            {first.slice(1)}
          </p>
        </div>
      </article>

      <article className={`${st.row} ${st.flip}`}>
        <figure className={st.photo}>
          <Image
            src="/photos/cafe.jpg"
            alt="Sudhanva holding Sneha in a warmly lit café"
            fill
            sizes="(max-width: 780px) 100vw, 360px"
            className={`${st.img} ${st.cafe}`}
          />
          <figcaption>{STORY.second.caption}</figcaption>
        </figure>
        <div className={st.text}>
          <h2 className={st.heading}>
            Became a Love we{" "}
            {/* the heart rides with "chose" so it can never start a line on its own */}
            <span className={st.keep}>
              chose
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/ornaments/heart.svg" alt="" width={33} height={39} className={st.heart} />
            </span>
          </h2>
          <p className={st.body}>{STORY.second.body}</p>
        </div>
      </article>

      <Ornament flip className={st.bottomOrnament} />
    </Sheet>
  );
}
