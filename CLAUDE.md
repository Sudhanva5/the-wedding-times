# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

"The Wedding Times" is Sneha and Sudhanva's wedding invitation site, live at https://sudhanva-sneha.com. It turns their printed newspaper invite into a personalised web edition. Each guest link (`/<code>`) opens on a rolled paper tied with twine, with a wax seal and a tag reading "Delivered to <name>". A tap drops the seal, unrolls the front page and fades in nadaswaram music. Scrolling then travels from the home table to Kochi (Sangeet and Wedding, 25 and 26 Nov 2026), Karkala (Reception, 29 Nov) and the couple's story.

Guest links are going out, so treat the domain, the routes and every existing guest code as frozen.

## Commands

There is no linter and no test suite. The checks are the typecheck and a production build.

```bash
export PATH=/opt/homebrew/bin:$PATH      # Node 24 (the agent shell's default node is v26)
export HOME=/Users/sudhanvaacharya       # railway and gh keep their logins in the real home

npm run dev                              # next dev on :3000
npx tsc --noEmit                         # typecheck
NEXT_PUBLIC_SITE_URL=https://sudhanva-sneha.com npx next build   # build the way production does
npm start                                # serve that build

# Ship. Railway is not connected to GitHub, so a push alone deploys nothing.
GH_TOKEN="$(gh auth token --user Sudhanva5)" git push origin main   # push as Sudhanva5 without switching the active gh account
railway up --service sneha-sudhanva --detach                        # read its full output and exit code
railway deployment list --service sneha-sudhanva --json             # confirm a NEW deployment reached SUCCESS
```

- `railway service status` can still report the previous deployment's SUCCESS, so check the deployment list. A 502 or "Deploys have been paused temporarily" is a Railway-side problem (status.railway.com); retry later.
- Keep each polling command under about 100 s; longer Bash calls get cut off.
- Railway builds with Railpack (`npm ci`, `npm run build`, `next start`), takes Node from `.nvmrc`, and uploads the folder respecting `.gitignore`. Service variables: `PORT=8080`, `NEXT_PUBLIC_SITE_URL=https://sudhanva-sneha.com`.

## Architecture

Next.js 16.3 App Router, React 19, TypeScript, CSS Modules (no Tailwind), GSAP 3.15 with `@gsap/react`, Embla Carousel, sharp. Next 16 has breaking changes from older versions (route `params` are Promises, for one), so read the relevant guide in `node_modules/next/dist/docs/` before reaching for an unfamiliar API.

### Content lives in `lib/`, not in components

- `lib/site.ts` holds the wedding content: events, venues with Maps directions links, dress codes, the two chapters (Kochi, Karkala), both formal invitation cards, the story, the welcome signs, the default gallery and the audio. Per-copy variants come from `chaptersFor({ sangeet, host, reception })`, `dateRangeFor`, `summaryFor`, `storyFor(host)` and `INVITATION[host]`.
- `lib/guests.ts` holds the guest list. `EDITIONS` are the four shared links (`/sneha`, `/sudhanva`, `/sneha-wedding`, `/sudhanva-wedding`) and `PEOPLE` are the personal ones. Four fields shape each copy:
  - `host: "bride"`: Sneha's parents invite, the Kochi page carries "With Best Wishes From Roshan R", and the story says "Sudhanva came to Kochi". `host: "groom"`: Sudhanva's parents invite, there is no Roshan line, and the story says "I went to Kochi".
  - `sangeet: false` drops the Sangeet from the whole paper: dateline, Kochi chapter, sign, calendar options and preview text.
  - `reception: false` drops the Karkala chapter, reception calendar options, dates and preview text. It is omitted (included) on all other editions. Only the generic `/sneha` and `/sneha-wedding` editions currently exclude the reception.
  - `personal: true` prints the name on the front page and in the title. Shared links address "Our dear guest".
  - `copyNo` is stored but no longer shown anywhere.
- All guest reads go through async `getGuest` and `listGuestCodes`, so the planned move to Postgres only rewrites `lib/guests.ts`.
- A few strings sit outside `lib/site.ts`: the running-head dates in `InvitationPage`, `StoryPage` and `InPictures`, and the default metadata in `app/layout.tsx`. Grep before changing dates or copy.

### Routes

- `/` is the general edition (`DEFAULT_GUEST`: Sneha's parents inviting, with the Sangeet).
- `/[code]` prerenders every known code with `generateStaticParams`. An unknown code with a valid shape (3 to 32 letters, digits and inner hyphens) renders the general edition on demand; any other path gets the paper-styled `app/not-found.tsx`. Personal titles read "<Name>, you are personally invited".
- `/og/[code]` is the static 1200×630 link preview with the guest's name on the tag (`ImageResponse`, then sharp to JPEG). `/og/public` is the default preview for `/` and unknown codes.
- `/calendar/[id]` serves ICS files per event (`sangeet`, `wedding`, `reception`) or per chapter (`kochi`, `karkala`). `lib/calendar.ts` also builds the Google Calendar links, converting IST with a fixed +05:30.

Codes and previews are prerendered, so a new or renamed guest exists only after a build and deploy. Until then the link shows the general edition, so new links must not go out before the deploy is live.

`lib/siteUrl.ts` takes the origin from `NEXT_PUBLIC_SITE_URL`, then `RAILWAY_PUBLIC_DOMAIN`, then localhost, and it is baked into og:image URLs and ICS files at build time. With it set to the apex, `next.config.ts` sends `www.` and `sneha-sudhanva.up.railway.app` to `https://sudhanva-sneha.com` (307, path kept). Early links went out on the railway.app address, so that domain must stay attached to the service.

### The edition

`components/EditionPage.tsx` (server) assembles one copy: front page, invitation, then for each chapter an `Arrival` (mist and a welcome sign) followed by its `ChapterPage`, then the story arrival, `StoryPage`, `InPictures` and `Finale`.

`components/Edition.tsx` (client) runs the experience:

- The stage goes `sealed → opening → open`. Returning visitors skip the delivery through the localStorage key `wt:opened:<code or "public">`; `?replay` in the URL or the "Replay the invite" button clears it.
- Music starts inside the opening tap so browsers allow it. It fades through a Web Audio gain node (`element.volume` is read-only on iOS), loops early at `AUDIO.loopEnd`, and pauses while the tab is hidden.
- `Delivery.tsx` exposes an imperative `play(sheet)`: the seal comes off whole (Physics2D), the twine and tag fall, and the roll lifts and unrolls while a clip-path uncovers the front sheet.
- Once open, `useGSAP` (with `revertOnUpdate: true`) builds one scrubbed ScrollTrigger timeline per `[data-arrival]`. Each crossfades the fixed backdrops from `Scenes.tsx` following the rendered arrivals (home → kochi → karkala → story, skipping karkala when the reception is excluded), with mist behind and in front of the paper.

Animation targets are `data-*` attributes (`data-scene`, `data-mist`, `data-arrival`, `data-sign`, `data-sheet`, `data-roll`, `data-seal`, `data-tag` and so on), because CSS Module class names are hashed. The `<noscript>` styles in `app/layout.tsx` also select `data-front`, `data-rest`, `data-sheet`, `data-delivery` and `data-sign`, so keep those names.

Import GSAP only from `@/lib/gsap`. It registers ScrollTrigger, SplitText and Physics2DPlugin once, sets `ignoreMobileResize`, and exports `isTouch()` and `prefersReducedMotion()`. Sudhanva asked for GSAP and established libraries over hand-rolled animation code.

### Styling

- Tokens are in `app/globals.css`. Each `Sheet` is an inline-size container, and `--u` (`100cqi / 864`) equals one pixel of the 864 px-wide Figma print page. Sizes on a sheet are written as `calc(N * var(--u))` with `max(Npx, …)` floors for phones. `--paper-w` caps the paper at 760 px.
- Instrument Serif is for display (it has one weight, so `font-synthesis: none` stops fake bold) and Instrument Sans for reading, both through `next/font`. The Malayalam and Kannada signs use Noto Serif Malayalam and Anek Kannada, not preloaded. The masthead is an SVG wordmark (`public/brand/wordmark.svg`, since Old English Text MT can't be served on the web) and the "&" is an outlined Moon Dance glyph in `Amp.tsx`.
- Photos go through `next/image`. Props, ornaments and SVGs are plain `<img>` with an eslint-disable comment (ESLint itself isn't installed).
- Backdrops ship as portrait and landscape WebP, picked by aspect ratio. The temple, story and mist images load only after the paper opens (`:global([data-stage="open"])`).

### Assets that must stay in sync

- The link preview copies the delivery screen. `app/og/[code]/route.tsx` repeats the geometry from `components/delivery.module.css` and `Delivery.tsx`: the twine knot at 49.05% × 60.5% of the roll, the 330×772 tag, the −7° tilt, the name-size steps at 16 and 26 characters (both capped by `lib/tagName.ts`, which shrinks a name whose longest word can't fit the tag on one line), and the print positions on the roll (26.8% and 72.3%). Change both sides together.
- The props in `public/delivery/*.webp` (roll, twine, seal, tag) have PNG twins in `assets/og/`, and `assets/og/table.jpg` is cut from the table backdrop. Replace both when a prop changes.
- `public/photos/ours/` feeds the carousel. `lib/photos.ts` reads it at build time in filename order, with no captions, and falls back to the invite's three photos when it's empty.
- `Invitationn.pdf` (the 56 MB printed invite) is gitignored and exists only on this Mac. The design source is Figma file `re7DfkHuXuuJzlmGASDbwk`, page "Invite", with 864×1296 frames.

## Gotchas already paid for

- iOS Safari left a GSAP tween of a `clip-path` string stuck at its start value. Tween a number and write `clip-path` and `-webkit-clip-path` yourself, as the unroll in `Delivery.tsx` does, and clear them with `style.removeProperty`.
- Server-rendered markup animated with `gsap.from` flashes its final state first. The delivery stays hidden until `data-ready` is set after its timeline is built, and the returning-visitor check runs in a layout effect.
- On touch devices use `scrub: true`, not a number, so scenes follow the finger, and skip the ScrollTrigger batch fade-ins. Avoid `backdrop-filter` on fixed elements and `will-change` on full-screen fixed layers.
- Embla in loop mode positions slides with inline transforms. Dim inactive slides with opacity only, never a CSS `transform`. Enable `stopOnMouseEnter` only when `(pointer: coarse)` doesn't match, since taps never fire mouseleave.
- Touch and reduced motion are read once, when the paper opens. To test phone behaviour in DevTools, switch device mode first, then reload with `?replay=1`. When Sudhanva reports an "iPhone" bug, ask whether it's DevTools or a real phone; the Xcode iOS simulators (`xcrun simctl`) give real WebKit and reach the Mac's localhost.
- `next start` serves only the `public/` files present at build time, and a running server keeps its boot-time build. After a rebuild, verify on a fresh server and port; `next dev` sees new files immediately.

## Working agreements

- Commit after every round of changes, then push and deploy. Subjects are short and plain, like `Guest links: Tharle Bois from the Marriage Invitation sheet` or `Delivery: Tap to reveal the invite`.
- Never change or reuse a guest code. A spelling fix changes `name` only. WhatsApp keeps the old preview in chats already sent.
- Adding guests follows `/Users/sudhanvaacharya/.aside/u/0/skills/user/wedding-guest-links/SKILL.md`: read the "Marriage Invitation" sheet, use first names only, mint 5-character codes from `abcdefghjkmnpqrstuvwxyz23456789`, build, commit, push and deploy, check each live `<title>` and `/og/<code>`, then write the WhatsApp message into the sheet.
- Honorifics read "Shri", not "Sri". Proper names such as "Shree Kuladevatha Prasanna" and the temple names stay as written.
- Sudhanva checks props for physical realism (oil in the diya, twine actually holding the seal) and prefers photoreal generated assets to CSS or vector stand-ins.
