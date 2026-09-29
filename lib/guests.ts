// Guest data access. Everything outside this file calls the async functions below,
// so moving the list into Postgres later only means rewriting their bodies, e.g.
//   const [row] = await db.select().from(guests).where(eq(guests.code, code));

export type Guest = {
  /** Short, unguessable link code: https://<domain>/<code> */
  code: string;
  /** Shown on the delivery tag and the front page, e.g. "Ravi Uncle & Family" */
  name: string;
  /** Print-run number printed on the tag */
  copyNo: number;
  /** Optional personal line from the couple, shown as an editor's note */
  note?: string;
};

// Sample guests until the Postgres table exists.
const SAMPLE_GUESTS: Guest[] = [
  {
    code: "k7m2q",
    name: "Ravi Uncle & Family",
    copyNo: 47,
    note: "We can't wait to see you all in Kochi. Please come early for the muhurtham.",
  },
  { code: "p3xw8", name: "Ananya", copyNo: 112 },
];

const CODE_SHAPE = /^[a-z0-9]{3,16}$/i;

/** True for anything shaped like a guest link code, known or not. */
export function isGuestCode(code: string | undefined): code is string {
  return Boolean(code && CODE_SHAPE.test(code));
}

export const DEFAULT_GUEST: Guest = { code: "", name: "Our dear guest", copyNo: 1 };

export async function getGuest(code: string | undefined): Promise<Guest | undefined> {
  if (!code) return undefined;
  const normalised = code.trim().toLowerCase();
  return SAMPLE_GUESTS.find((g) => g.code === normalised);
}

export async function listGuestCodes(): Promise<string[]> {
  return SAMPLE_GUESTS.map((g) => g.code);
}

export function copyNumber(n: number) {
  return String(n).padStart(3, "0");
}
