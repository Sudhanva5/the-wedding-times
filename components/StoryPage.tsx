import Image from "next/image";
import { STORY } from "@/lib/site";
import { Sheet, Strip } from "./Sheet";
import st from "./story.module.css";

function DropCap({ text }: { text: string }) {
  return (
    <p className={st.body}>
      <span className={st.drop}>{text[0]}</span>
      {text.slice(1)}
    </p>
  );
}

export function StoryPage() {
  return (
    <Sheet id="story" label="Our story" className={st.page}>
      <Strip left="Thursday, 26 November, 2026" folio="A6" right="Kochi, Kerala" />

      <div className={st.spread}>
        <figure className={`${st.photo} ${st.photoHills}`}>
          <Image src="/photos/hills.jpg" alt="Sudhanva and Sneha hugging in the misty hills" fill sizes="(max-width: 660px) 100vw, 300px" className={st.img} />
          <figcaption>{STORY.first.caption}</figcaption>
        </figure>
        <div className={st.column}>
          <h2 className={st.heading}>{STORY.first.title}</h2>
          <DropCap text={STORY.first.body} />
        </div>

        <div className={`${st.column} ${st.columnSecond}`}>
          <h2 className={st.heading}>
            Became a
            <br />
            Love{" "}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/ornaments/heart.svg" alt="" width={33} height={39} className={st.heart} /> we chose
          </h2>
          <p className={st.body}>{STORY.second.body}</p>
        </div>
        <figure className={`${st.photo} ${st.photoCafe}`}>
          <Image src="/photos/cafe.jpg" alt="Sudhanva holding Sneha in a warmly lit café" fill sizes="(max-width: 660px) 100vw, 300px" className={st.img} />
          <figcaption>{STORY.second.caption}</figcaption>
        </figure>
      </div>
    </Sheet>
  );
}
