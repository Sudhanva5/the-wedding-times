// All wedding content lives here so it can be edited without touching components.
// Fields marked TODO are placeholders until Sneha & Sudhanva confirm them.

export type Swatch = { name: string; hex: string };
export type Venue = { name: string; address: string; mapsUrl: string };
export type DressCode = { title: string; note: string; swatches: Swatch[] };

export type WeddingEvent = {
  id: "sangeet" | "wedding" | "reception";
  title: string;
  /** ISO date in IST */
  date: string;
  weekday: string;
  day: string;
  month: string;
  dateLabel: string;
  /** 24h local IST start time, null while unconfirmed (calendar falls back to all-day) */
  start: string | null;
  durationHours: number;
  timeLabel: string;
  timeNote?: string;
  venue: Venue;
  /** Omit when there is no colour code */
  dress?: DressCode;
};

export type Chapter = {
  id: "kochi" | "karkala";
  page: string;
  place: string;
  dates: string;
  kicker: string;
  title: string;
  venue: Venue;
  events: WeddingEvent[];
  /** The sign that appears in the mist on the way into this chapter */
  arrival: { eyebrow: string; place: string; native: string; lang: "ml" | "kn"; line: string };
};

const TEMPLE: Venue = {
  name: "Sree Santhana Gopala Krishna Temple, Oottupura",
  address: "Muthukulangara, Eroor Road, Tripunithura, Ernakulam, Kerala",
  // TODO: swap for the exact Google Maps share link of the venue
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Sree+Santhana+Gopala+Krishna+Temple+Oottupura+Eroor+Road+Tripunithura",
};

const RECEPTION_VENUE: Venue = {
  // TODO: confirm reception venue and address
  name: "Berke House, Sanoor",
  address: "Sanoor, Karkala, Udupi district, Karnataka",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Sanoor+Karkala+Karnataka",
};

const SANGEET: WeddingEvent = {
  id: "sangeet",
  title: "Sangeet",
  date: "2026-11-25",
  weekday: "Wednesday",
  day: "25",
  month: "Nov",
  dateLabel: "25 November, 2026",
  start: null, // TODO: confirm start time
  durationHours: 4,
  timeLabel: "Evening",
  timeNote: "Time to be announced",
  venue: TEMPLE,
  dress: {
    title: "Beige & cream",
    note: "Dress in soft shades of beige, cream and ivory.",
    swatches: [
      { name: "Ivory", hex: "#FBF5E6" },
      { name: "Cream", hex: "#F0E3C8" },
      { name: "Beige", hex: "#DCC6A0" },
      { name: "Sand", hex: "#C6A778" },
    ],
  },
};

const WEDDING: WeddingEvent = {
  id: "wedding",
  title: "Wedding",
  date: "2026-11-26",
  weekday: "Thursday",
  day: "26",
  month: "Nov",
  dateLabel: "26 November, 2026",
  start: "09:31",
  durationHours: 3,
  timeLabel: "Muhurtham: 9:31 AM",
  timeNote: "(Dhanur Lagnam)",
  venue: TEMPLE,
};

const RECEPTION: WeddingEvent = {
  id: "reception",
  title: "Reception",
  date: "2026-11-29",
  weekday: "Sunday",
  day: "29",
  month: "Nov",
  dateLabel: "29 November, 2026",
  start: null, // TODO: confirm start time
  durationHours: 4,
  timeLabel: "Evening",
  timeNote: "Time to be announced",
  venue: RECEPTION_VENUE,
  dress: {
    title: "Colourful",
    note: "Come in your brightest colours.",
    swatches: [
      { name: "Rani pink", hex: "#D11D6A" },
      { name: "Marigold", hex: "#F2A104" },
      { name: "Parrot green", hex: "#3E9E3F" },
      { name: "Peacock blue", hex: "#0B6C9E" },
      { name: "Violet", hex: "#6A3FA0" },
    ],
  },
};

export const CHAPTERS: Chapter[] = [
  {
    id: "kochi",
    page: "A3",
    place: "Kochi, Kerala",
    dates: "25 & 26 November, 2026",
    kicker: "The Kochi edition",
    title: "Sangeet & Wedding",
    venue: TEMPLE,
    events: [SANGEET, WEDDING],
    arrival: {
      eyebrow: "Now arriving in",
      place: "Kochi",
      native: "കൊച്ചിയിലേക്ക് സ്വാഗതം",
      lang: "ml",
      line: "Sangeet & Wedding · 25 & 26 Nov",
    },
  },
  {
    id: "karkala",
    page: "A4",
    place: "Karkala, Karnataka",
    dates: "Sunday, 29 November, 2026",
    kicker: "The Karkala edition",
    title: "Reception",
    venue: RECEPTION_VENUE,
    events: [RECEPTION],
    arrival: {
      eyebrow: "Now entering",
      place: "Karnataka",
      native: "ಕರ್ನಾಟಕಕ್ಕೆ ಸುಸ್ವಾಗತ",
      lang: "kn",
      line: "Reception in Karkala · 29 Nov",
    },
  },
];

export const EVENTS: WeddingEvent[] = [SANGEET, WEDDING, RECEPTION];

export const STORY = {
  first: {
    title: "An Arranged Beginning",
    caption: "From Hills",
    body: "What began with a simple exchange of biodatas soon became something neither of us expected. Our first call was a little nervous, but the next night, a two-and-a-half-hour conversation changed everything. We talked about marriage, dreams and expectations, and found a comfort that felt surprisingly natural.",
  },
  second: {
    caption: "To Cafés",
    body: "Two weeks later, Sudhanva came to Kochi, and we finally met. From café to waterfalls, and quiet moments together, those two days made us feel comfortable, safe and connected. As the days passed, our conversations grew deeper and our bond stronger. Somewhere along the way, an arranged beginning became a love we chose, and a person we knew we wanted beside us for all the chapters ahead.",
  },
};

export type MediaItem =
  | { type: "image"; src: string; width: number; height: number; alt: string; caption: string }
  | { type: "video"; src: string; poster: string; caption: string }
  | { type: "soon"; title: string; caption: string };

// Add photos and short clips here. Videos: keep them under 10s, H.264 MP4, ~720p.
export const MEDIA: MediaItem[] = [
  {
    type: "image",
    src: "/photos/cover.jpg",
    width: 1400,
    height: 2100,
    alt: "Sneha and Sudhanva, foreheads touching, smiling",
    caption: "Sneha & Sudhanva",
  },
  {
    type: "image",
    src: "/photos/hills.jpg",
    width: 1200,
    height: 1800,
    alt: "Sudhanva and Sneha hugging in the misty hills among pink flowers",
    caption: "From hills",
  },
  {
    type: "image",
    src: "/photos/cafe.jpg",
    width: 1100,
    height: 1956,
    alt: "Sudhanva holding Sneha from behind in a warmly lit café",
    caption: "To cafés",
  },
  {
    type: "soon",
    title: "The save-the-date film",
    caption: "Premieres here soon",
  },
];

// "wedding-music.wav" by xserra, Freesound, CC BY 4.0: two nadaswarams and thavil at a Chennai wedding.
// Looped at 2:49 to skip a loud passage near the end. CC BY needs a credit, which the music button shows.
export const AUDIO = {
  src: "/audio/nadaswaram.mp3",
  loopEnd: 169,
  credit: {
    title: "Nadaswaram & thavil",
    author: "xserra",
    url: "https://freesound.org/people/xserra/sounds/320245/",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  },
};
