// All wedding content lives here so it can be edited without touching components.
// Fields marked TODO are placeholders until Sneha & Sudhanva confirm them.

export type Swatch = { name: string; hex: string };

export type WeddingEvent = {
  id: "sangeet" | "wedding" | "reception";
  page: string;
  title: string;
  order: string;
  /** ISO date in IST */
  date: string;
  dayLabel: string;
  dateLabel: string;
  place: string;
  /** 24h local IST start time, null while unconfirmed (calendar falls back to all-day) */
  start: string | null;
  durationHours: number;
  timeLabel: string;
  timeNote?: string;
  venue: { name: string; address: string; mapsUrl: string };
  dress: { title: string; note: string; swatches: Swatch[] };
};

const TEMPLE = {
  name: "Sree Santhana Gopala Krishna Temple, Oottupura",
  address: "Muthukulangara, Eroor Road, Tripunithura, Ernakulam, Kerala",
  // TODO: swap for the exact Google Maps share link of the venue
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Sree+Santhana+Gopala+Krishna+Temple+Oottupura+Eroor+Road+Tripunithura",
};

export const COUPLE = {
  bride: "Sneha",
  groom: "Sudhanva",
  dateLine: "Thursday, 26 November, 2026",
  city: "Kochi, Kerala",
};

export const EVENTS: WeddingEvent[] = [
  {
    id: "sangeet",
    page: "A3",
    title: "Sangeet",
    order: "Event 1 of 3",
    date: "2026-11-25",
    dayLabel: "Wednesday",
    dateLabel: "25 November, 2026",
    place: "Kochi, Kerala",
    start: null, // TODO: confirm start time
    durationHours: 4,
    timeLabel: "Evening",
    timeNote: "Time to be announced",
    venue: TEMPLE,
    dress: {
      // TODO: confirm dress code
      title: "Bright and festive",
      note: "Come in colour. Lehengas, anarkalis, sharara sets and kurtas, with comfortable shoes for the dance floor.",
      swatches: [
        { name: "Rani pink", hex: "#C2185B" },
        { name: "Marigold", hex: "#F2A007" },
        { name: "Emerald", hex: "#0F7B5F" },
        { name: "Royal blue", hex: "#1F3C88" },
      ],
    },
  },
  {
    id: "wedding",
    page: "A4",
    title: "Wedding",
    order: "Event 2 of 3",
    date: "2026-11-26",
    dayLabel: "Thursday",
    dateLabel: "26 November, 2026",
    place: "Kochi, Kerala",
    start: "09:31",
    durationHours: 3,
    timeLabel: "Muhurtham: 9:31 AM",
    timeNote: "(Dhanur Lagnam)",
    venue: TEMPLE,
    dress: {
      // TODO: confirm dress code
      title: "Traditional",
      note: "Kasavu or silk sarees, pattu pavadai, and mundu or veshti with a silk shirt or kurta.",
      swatches: [
        { name: "Kasavu cream", hex: "#F3EBD7" },
        { name: "Temple gold", hex: "#C9A24A" },
        { name: "Maroon", hex: "#7A1F24" },
        { name: "Leaf green", hex: "#3D6B35" },
      ],
    },
  },
  {
    id: "reception",
    page: "A5",
    title: "Reception",
    order: "Event 3 of 3",
    date: "2026-11-29",
    dayLabel: "Sunday",
    dateLabel: "29 November, 2026",
    place: "Karkala, Karnataka",
    start: null, // TODO: confirm start time
    durationHours: 4,
    timeLabel: "Evening",
    timeNote: "Time to be announced",
    venue: {
      // TODO: confirm reception venue and address
      name: "Berke House, Sanoor",
      address: "Sanoor, Karkala, Udupi district, Karnataka",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=Sanoor+Karkala+Karnataka",
    },
    dress: {
      // TODO: confirm dress code
      title: "Evening elegance",
      note: "Silk sarees, Indo-western, bandhgalas or a sharp suit. Deep evening colours work well.",
      swatches: [
        { name: "Midnight", hex: "#1C2541" },
        { name: "Wine", hex: "#6D1A36" },
        { name: "Champagne", hex: "#E6D5B0" },
        { name: "Ivory", hex: "#FFFBF0" },
      ],
    },
  },
];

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

// "wedding-music.wav" by xserra, Freesound, CC BY 4.0. Two nadaswarams and thavil at a Chennai wedding.
// Looped at 2:49 to skip a loud passage near the end, which counts as a modification under CC BY.
export const AUDIO = {
  src: "/audio/nadaswaram.mp3",
  loopEnd: 169,
  credit: {
    title: "wedding-music.wav",
    author: "xserra",
    url: "https://freesound.org/people/xserra/sounds/320245/",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
    note: "looped excerpt",
  },
};
