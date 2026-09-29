import s from "./scenes.module.css";

/** Fixed backdrops behind the paper: home table, Kochi temple, Karkala temple, plus the mist behind content. */
export function Scenes() {
  return (
    <div className={s.scenes} aria-hidden="true">
      <div className={`${s.layer} ${s.home}`} data-scene="home" />
      <div className={`${s.layer} ${s.kochi}`} data-scene="kochi" />
      <div className={`${s.layer} ${s.karkala}`} data-scene="karkala" />
      <div className={`${s.layer} ${s.story}`} data-scene="story" />
      <div className={s.glow} />
      <div className={s.dim} data-dim />
      <div className={`${s.mist} ${s.mistWarm}`} data-mist="kochi-back" />
      <div className={`${s.mist} ${s.mistCool}`} data-mist="karkala-back" />
      <div className={`${s.mist} ${s.mistRose}`} data-mist="story-back" />
    </div>
  );
}

/** Mist that drifts in front of the paper for a moment while crossing into a new place. */
export function MistFront() {
  return (
    <div className={s.front} aria-hidden="true">
      <div className={`${s.mist} ${s.smokeWarm}`} data-mist="kochi-front" />
      <div className={`${s.mist} ${s.smokeWarm}`} data-mist="story-front" />
      <div className={s.turn}>
        <div className={`${s.mist} ${s.mistCool}`} data-mist="karkala-front" />
      </div>
    </div>
  );
}
