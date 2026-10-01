// All wedding content lives here so it can be edited without touching components.

export type Swatch = { name: string; hex: string };
export type Venue = {
  name: string;
  address: string;
  /** Opens Google Maps directions to the exact place */
  mapsUrl: string;
};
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
  /** 24h local IST start time */
  start: string | null;
  durationHours: number;
  timeLabel: string;
  timeNote?: string;
  venue: Venue;
  /** Omit when there is no colour code */
  dress?: DressCode;
};

export type ArrivalSign = {
  eyebrow: string;
  place: string;
  native: { text: string; lang: "ml" | "kn" | "en" }[];
  line?: string;
};

export type Chapter = {
  id: "kochi" | "karkala";
  place: string;
  dates: string;
  kicker: string;
  title: string;
  venue: Venue;
  events: WeddingEvent[];
  /** The sign that appears in the mist on the way into this chapter */
  arrival: ArrivalSign;
  /** "With Best Wishes From" line at the foot of the page, as on the printed card */
  bestWishes?: { label: string; name: string };
};

const TEMPLE: Venue = {
  name: "Sree Santhana Gopala Krishna Temple, Oottupura",
  address: "Muthukulangara, Eroor Road, Tripunithura, Ernakulam, Kerala",
  // Muthukulangara Sree Santhana Gopala Sree Krishna Swamy Temple, Eroor Rd (X88Q+7PR), 9.96574, 76.33925
  mapsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=Muthukulangara%20Sree%20Santhana%20Gopala%20Sree%20Krishna%20Swamy%20Temple%2C%20Eroor%20Rd%2C%20Eroor%20South%2C%20Ernakulam%2C%20Kerala%20682306",
};

const RAGHAVENDRA_MATA: Venue = {
  name: "Shree Guru Raghavendra Mata",
  address: "Tellar Road, Karkala, Karnataka 574104",
  // Shree Guru Raghavendra Mata, Karkala (62F5+56), 13.22298, 75.00809
  mapsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=Shree%20Guru%20Raghavendra%20Mata%2C%20Tellar%20Rd%2C%20Karkala%2C%20Karnataka%20574104",
};

const SANGEET: WeddingEvent = {
  id: "sangeet",
  title: "Sangeet",
  date: "2026-11-25",
  weekday: "Wednesday",
  day: "25",
  month: "Nov",
  dateLabel: "25 November, 2026",
  start: "18:00",
  durationHours: 4,
  timeLabel: "6:00 PM",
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
  timeLabel: "9:31 AM",
  timeNote: "Muhurtham · Dhanur Lagnam",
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
  start: "10:00",
  durationHours: 4,
  timeLabel: "10:00 AM",
  venue: RAGHAVENDRA_MATA,
};

export const CHAPTERS: Chapter[] = [
  {
    id: "kochi",
    place: "Kochi, Kerala",
    dates: "25 & 26 November, 2026",
    kicker: "The Kochi edition",
    title: "Sangeet & Wedding",
    venue: TEMPLE,
    events: [SANGEET, WEDDING],
    arrival: {
      eyebrow: "The rituals begin in",
      place: "Kochi",
      native: [{ text: "കൊച്ചിയിലേക്ക് സ്വാഗതം", lang: "ml" }],
      line: "Sangeet & Wedding · 25 & 26 Nov",
    },
    bestWishes: { label: "With Best Wishes From", name: "Roshan R" },
  },
  {
    id: "karkala",
    place: "Karkala, Karnataka",
    dates: "Sunday, 29 November, 2026",
    kicker: "The Karkala edition",
    title: "Reception",
    venue: RAGHAVENDRA_MATA,
    events: [RECEPTION],
    arrival: {
      eyebrow: "The celebrations continue in",
      place: "Karnataka",
      native: [{ text: "ಕರ್ನಾಟಕಕ್ಕೆ ಸುಸ್ವಾಗತ", lang: "kn" }],
      line: "Reception in Karkala · 29 Nov",
    },
  },
];

export const EVENTS: WeddingEvent[] = [SANGEET, WEDDING, RECEPTION];

/**
 * The chapters for one copy of the paper.
 * - No Sangeet: the Kochi edition carries only the Wedding.
 * - Sudhanva's parents inviting ("groom"): no "With Best Wishes From" line (that's from Sneha's side).
 */
export function chaptersFor({ sangeet, host, reception = true }: { sangeet: boolean; host: "bride" | "groom"; reception?: boolean }): Chapter[] {
  return CHAPTERS.filter((c) => reception || c.id !== "karkala").map((c) => {
    if (c.id !== "kochi") return c;
    const kochi: Chapter = host === "groom" ? { ...c, bestWishes: undefined } : c;
    if (sangeet) return kochi;
    return {
      ...kochi,
      dates: "Thursday, 26 November, 2026",
      title: "Wedding",
      events: [WEDDING],
      arrival: { ...kochi.arrival, line: "Wedding · 26 Nov" },
    };
  });
}

export function dateRangeFor(sangeet: boolean, reception = true) {
  if (!reception) return sangeet ? "25 & 26 November, 2026" : "26 November, 2026";
  return sangeet ? "25 to 29 November, 2026" : "26 to 29 November, 2026";
}

export function summaryFor(sangeet: boolean, reception = true) {
  const kochi = sangeet ? "Sangeet 25 Nov and Wedding 26 Nov in Kochi" : "Wedding 26 Nov in Kochi";
  return `Sneha & Sudhanva are getting married. ${kochi}${reception ? ", Reception 29 Nov in Karkala" : ""}.`;
}

type Person = {
  honorific: string;
  name: string;
  /** "parents" lines are set a size up from "lineage" lines, as on the printed card */
  lines: { text: string; kind: "parents" | "lineage" }[];
};

export type Invitation = {
  hosts: [string, string];
  home: string;
  child: "daughter" | "son";
  first: Person;
  second: Person;
};

const SNEHA_LINEAGE = "(Granddaughter of Smt. Bhoomi Ammal & Late Shri Madhusudhanan Potti, and Smt. Leelavathi Ammal & Late Shri Rajagopala Kukkilaya)";
const SUDHANVA_LINEAGE =
  "(Grandson of Late Shri.\u00a0Ramakrishna Bhat & Late Smt.\u00a0Leelavathi, and Late Smt.\u00a0Ratnavathi & Late Shri.\u00a0Madhava Acharya, Sanoor)";

/** The formal invitation, from Sneha's parents ("bride") or from Sudhanva's parents ("groom"). */
export const INVITATION: Record<"bride" | "groom", Invitation> = {
  bride: {
    hosts: ["Smt. M. Preetha", "Shri M. Rajesh"],
    home: "(MLA Road, Udayamperoor)",
    child: "daughter",
    first: { honorific: "Chi. Sou.", name: "Sneha", lines: [{ text: SNEHA_LINEAGE, kind: "lineage" }] },
    second: {
      honorific: "Chi.",
      name: "Sudhanva Acharya",
      lines: [
        { text: "(Son of Smt.\u00a0Ambuja & Shri.\u00a0Muralidhara Acharya, Berke House, Sanoor)", kind: "parents" },
        { text: SUDHANVA_LINEAGE, kind: "lineage" },
      ],
    },
  },
  groom: {
    hosts: ["Smt. Ambuja", "Shri. Muralidhara Acharya"],
    home: "(Berke House, Sanoor)",
    child: "son",
    first: { honorific: "Chi.", name: "Sudhanva Acharya", lines: [{ text: SUDHANVA_LINEAGE, kind: "lineage" }] },
    second: {
      honorific: "Chi. Sou.",
      name: "Sneha",
      lines: [
        { text: "(Daughter of Smt.\u00a0M.\u00a0Preetha & Shri\u00a0M.\u00a0Rajesh, MLA Road, Udayamperoor)", kind: "parents" },
        { text: SNEHA_LINEAGE, kind: "lineage" },
      ],
    },
  },
};

/** The cloud break before the couple's story */
export const STORY_ARRIVAL: ArrivalSign = {
  eyebrow: "And now",
  place: "Meet the couple",
  native: [
    { text: "സ്നേഹ", lang: "ml" },
    { text: "&", lang: "en" },
    { text: "ಸುಧನ್ವ", lang: "kn" },
  ],
  line: "Kerala weds Karnataka",
};


export const STORY = {
  first: {
    title: "An Arranged Beginning",
    body: "What began with a simple exchange of biodatas soon became something neither of us expected. Our first call was a little nervous, but the next night, a two-and-a-half-hour conversation changed everything. We talked about marriage, dreams and expectations, and found a comfort that felt surprisingly natural.",
  },
  second: {
    body: "Two weeks later, Sudhanva came to Kochi, and we finally met. From café to waterfalls, and quiet moments together, those two days made us feel comfortable, safe and connected. As the days passed, our conversations grew deeper and our bond stronger. Somewhere along the way, an arranged beginning became a love we chose, and a person we knew we wanted beside us for all the chapters ahead.",
  },
};

/** The story is told as "we"; only the Kochi visit gives away who is telling it. */
const KOCHI_VISIT = {
  bride: "Two weeks later, Sudhanva came to Kochi, and we finally met.",
  groom: "Two weeks later, I went to Kochi, and Sneha and I finally met.",
};

/** Sneha's parents' versions ("bride") keep her telling; Sudhanva's parents' versions ("groom") use his. */
export function storyFor(host: "bride" | "groom") {
  return {
    first: STORY.first,
    second: { ...STORY.second, body: STORY.second.body.replace(KOCHI_VISIT.bride, KOCHI_VISIT[host]) },
  };
}

export type MediaItem =
  | { type: "image"; src: string; alt: string }
  | { type: "video"; src: string; poster: string };

/** Shown in "In Pictures" until photos are added to public/photos/ours */
export const DEFAULT_GALLERY: MediaItem[] = [
  { type: "image", src: "/photos/cover.jpg", alt: "Sneha and Sudhanva, foreheads touching, smiling" },
  { type: "image", src: "/photos/hills.jpg", alt: "Sudhanva and Sneha hugging in the misty hills among pink flowers" },
  { type: "image", src: "/photos/cafe.jpg", alt: "Sudhanva holding Sneha from behind in a warmly lit café" },
];

// "wedding-music.wav" by xserra on Freesound (https://freesound.org/s/320245/), CC BY 4.0:
// two nadaswarams and thavil at a Chennai wedding. Looped at 2:49 to skip a loud passage.
// Credit, kept here: "wedding-music.wav" by xserra, freesound.org/s/320245, CC BY 4.0 (trimmed).
export const AUDIO = {
  src: "/audio/nadaswaram.mp3",
  loopEnd: 169,
};
