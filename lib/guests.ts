// Guest data access. Everything outside this file calls the async functions below,
// so moving the list into Postgres later only means rewriting their bodies, e.g.
//   const [row] = await db.select().from(guests).where(eq(guests.code, code));
// Columns to carry over: code, name, copy_no, host ('bride' | 'groom'), sangeet (boolean), personal (boolean).

export type Host = "bride" | "groom";

export type Guest = {
  /** Link code: https://<domain>/<code> */
  code: string;
  /** Shown on the delivery tag and, for personal links, on the front page */
  name: string;
  /** Print-run number printed on the tag */
  copyNo: number;
  /** Whose parents send the invitation: Sneha's ("bride") or Sudhanva's ("groom") */
  host: Host;
  /** false leaves the Sangeet out of the whole paper */
  sangeet: boolean;
  /** false leaves the Karkala reception out; omitted means included */
  reception?: boolean;
  /** Personal links print the guest's name on the front page; shared family links don't */
  personal: boolean;
};

const SHARED = { name: "Our dear guest", copyNo: 1, personal: false } as const;

// Shared links, one per version, for family groups and broadcasts.
const EDITIONS: Guest[] = [
  { ...SHARED, code: "sneha", host: "bride", sangeet: true, reception: false },
  { ...SHARED, code: "sudhanva", host: "groom", sangeet: true },
  { ...SHARED, code: "sneha-wedding", host: "bride", sangeet: false, reception: false },
  { ...SHARED, code: "sudhanva-wedding", host: "groom", sangeet: false },
];

// Personal links. Codes are short and random (no 0/o, 1/l/i).
// Names are first names only (Sudhanva's rule): they show on the tag, the front page and the preview.
// host: "groom" = Sudhanva's parents invite, "bride" = Sneha's parents invite. sangeet: false leaves it out.
const PEOPLE: Guest[] = [
  // samples used while building the site
  { code: "k7m2q", name: "Ravi Uncle & Family", copyNo: 47, host: "bride", sangeet: true, personal: true },
  { code: "p3xw8", name: "Ananya", copyNo: 112, host: "groom", sangeet: false, personal: true },
  // guests
  { code: "89hej", name: "Sagar", copyNo: 101, host: "groom", sangeet: true, personal: true },
  { code: "dz8sw", name: "Preeta", copyNo: 102, host: "bride", sangeet: true, personal: true },
  { code: "xb4a4", name: "Prachi", copyNo: 103, host: "groom", sangeet: false, personal: true },
  { code: "733yp", name: "Gauri", copyNo: 104, host: "groom", sangeet: true, personal: true },
  { code: "vqrq8", name: "Sneha", copyNo: 105, host: "groom", sangeet: true, personal: true },
  { code: "fe9nz", name: "Preetha", copyNo: 106, host: "bride", sangeet: true, personal: true },
  { code: "8ucah", name: "Rajesh", copyNo: 107, host: "bride", sangeet: true, personal: true },
  { code: "f8mh6", name: "Roshan", copyNo: 108, host: "bride", sangeet: true, personal: true },
  { code: "vj686", name: "Muralidhar", copyNo: 109, host: "groom", sangeet: true, personal: true },
  { code: "2ubyg", name: "Ambuja", copyNo: 110, host: "groom", sangeet: true, personal: true },
  // Tharle Bois, from the Marriage Invitation sheet (Sagar Prabhu is 89hej above)
  { code: "tbp6y", name: "Shreya", copyNo: 113, host: "groom", sangeet: true, personal: true },
  { code: "utgd8", name: "Prathik", copyNo: 114, host: "groom", sangeet: true, personal: true },
  { code: "9faac", name: "Sahana", copyNo: 115, host: "groom", sangeet: true, personal: true },
  { code: "daq5h", name: "Udith", copyNo: 116, host: "groom", sangeet: true, personal: true },
  { code: "3qcff", name: "Vineeth", copyNo: 117, host: "groom", sangeet: true, personal: true },
  { code: "gu9qe", name: "Megha", copyNo: 118, host: "groom", sangeet: true, personal: true },
  { code: "fznc9", name: "Sudesh", copyNo: 119, host: "groom", sangeet: true, personal: true },
  { code: "bf6r9", name: "Sahana", copyNo: 120, host: "groom", sangeet: true, personal: true },
  { code: "t79sm", name: "Leeladhar", copyNo: 121, host: "groom", sangeet: true, personal: true },
  { code: "pbc9a", name: "Kritika", copyNo: 122, host: "groom", sangeet: true, personal: true },
  // Marriage Invitation sheet, rows 17 to 32 (Gauri is 733yp and Prachi is xb4a4 above)
  { code: "8yc5w", name: "Kishan", copyNo: 123, host: "groom", sangeet: true, personal: true },
  { code: "sdvz5", name: "Priyansh", copyNo: 124, host: "groom", sangeet: true, personal: true },
  { code: "y432z", name: "Ajay", copyNo: 125, host: "groom", sangeet: true, personal: true },
  { code: "d4ee3", name: "Shreyansh", copyNo: 126, host: "groom", sangeet: true, personal: true },
  { code: "rh89c", name: "Bivek", copyNo: 127, host: "groom", sangeet: true, personal: true },
  { code: "dx6dj", name: "Karandeep", copyNo: 128, host: "groom", sangeet: true, personal: true },
  { code: "2hmu3", name: "Aayush", copyNo: 129, host: "groom", sangeet: false, personal: true },
  { code: "w3t5j", name: "Surya", copyNo: 130, host: "groom", sangeet: true, personal: true },
  { code: "puwa9", name: "Shreyas", copyNo: 131, host: "groom", sangeet: false, personal: true },
  { code: "dv8n2", name: "Tauseef", copyNo: 132, host: "groom", sangeet: false, personal: true },
  { code: "8jvjq", name: "Aanshul", copyNo: 133, host: "groom", sangeet: false, personal: true },
  { code: "s8hac", name: "Sumran", copyNo: 134, host: "groom", sangeet: false, personal: true },
  { code: "c8rxb", name: "Janardhan", copyNo: 135, host: "groom", sangeet: false, personal: true },
  { code: "3f6kt", name: "Ish", copyNo: 136, host: "groom", sangeet: false, personal: true },
  // Atreya Bois, Marriage Invitation sheet rows 36 to 47 (Wedding & Reception, no Sangeet)
  { code: "hzb9u", name: "Abhishek", copyNo: 137, host: "groom", sangeet: false, personal: true },
  { code: "rf3yy", name: "Dhanush", copyNo: 138, host: "groom", sangeet: false, personal: true },
  { code: "2dgj8", name: "Rahul", copyNo: 139, host: "groom", sangeet: false, personal: true },
  { code: "2vhfs", name: "Shashank", copyNo: 140, host: "groom", sangeet: false, personal: true },
  { code: "jm886", name: "Shashank", copyNo: 141, host: "groom", sangeet: false, personal: true },
  { code: "chb4x", name: "Sharath", copyNo: 142, host: "groom", sangeet: false, personal: true },
  { code: "jghe3", name: "Pavan", copyNo: 143, host: "groom", sangeet: false, personal: true },
  { code: "y7kkh", name: "Gagan", copyNo: 144, host: "groom", sangeet: false, personal: true },
  { code: "5zujf", name: "Harshita", copyNo: 145, host: "groom", sangeet: false, personal: true },
  { code: "cdw36", name: "Meghana", copyNo: 146, host: "groom", sangeet: false, personal: true },
  { code: "4ymwb", name: "Kavya", copyNo: 147, host: "groom", sangeet: false, personal: true },
  { code: "jxqm7", name: "Prakruthi", copyNo: 148, host: "groom", sangeet: false, personal: true },
  // Marriage Invitation sheet row 33
  { code: "7b7kv", name: "Anay", copyNo: 149, host: "groom", sangeet: true, personal: true },
  // Relatives, Marriage Invitation sheet rows 52 to 68 (all three events)
  // Relative Gagan is separate from Atreya Gagan; Ananya is separate from the old sample.
  { code: "2tr6v", name: "Madhumita", copyNo: 150, host: "groom", sangeet: true, personal: true },
  { code: "8b7h6", name: "Aditi", copyNo: 151, host: "groom", sangeet: true, personal: true },
  { code: "ak64a", name: "Aniruddha", copyNo: 152, host: "groom", sangeet: true, personal: true },
  { code: "r84zr", name: "Gurukiran", copyNo: 153, host: "groom", sangeet: true, personal: true },
  { code: "gfw2h", name: "Pradyumna", copyNo: 154, host: "groom", sangeet: true, personal: true },
  { code: "u3zj8", name: "Gowrish", copyNo: 155, host: "groom", sangeet: true, personal: true },
  { code: "bvdx3", name: "Pranav", copyNo: 156, host: "groom", sangeet: true, personal: true },
  { code: "vg8ye", name: "Sanjana", copyNo: 157, host: "groom", sangeet: true, personal: true },
  { code: "jbhb3", name: "Samrudh", copyNo: 158, host: "groom", sangeet: true, personal: true },
  { code: "36p3x", name: "Gagan", copyNo: 159, host: "groom", sangeet: true, personal: true },
  { code: "tx9ur", name: "Vyshnavi", copyNo: 160, host: "groom", sangeet: true, personal: true },
  { code: "52ejv", name: "Lakshmish", copyNo: 161, host: "groom", sangeet: true, personal: true },
  { code: "q3q84", name: "Mahesh", copyNo: 162, host: "groom", sangeet: true, personal: true },
  { code: "rxxq2", name: "Lavanya", copyNo: 163, host: "groom", sangeet: true, personal: true },
  { code: "s2kcq", name: "Ananya", copyNo: 164, host: "groom", sangeet: true, personal: true },
  { code: "7r8k6", name: "Guruprasad", copyNo: 165, host: "groom", sangeet: true, personal: true },
  { code: "r7ppp", name: "Hariprasad", copyNo: 166, host: "groom", sangeet: true, personal: true },
  // AthrV Bois, Marriage Invitation sheet rows 74 to 96 (Wedding & Reception, no Sangeet)
  // Shreyas reuses puwa9. AthrV Harshita keeps a separate link.
  { code: "c7cry", name: "Goutam", copyNo: 167, host: "groom", sangeet: false, personal: true },
  { code: "b5skv", name: "Vanshika", copyNo: 168, host: "groom", sangeet: false, personal: true },
  { code: "w5hj2", name: "Ananth", copyNo: 169, host: "groom", sangeet: false, personal: true },
  { code: "fmj97", name: "Kartik", copyNo: 170, host: "groom", sangeet: false, personal: true },
  { code: "nj64c", name: "Ankit", copyNo: 171, host: "groom", sangeet: false, personal: true },
  { code: "a65ee", name: "Sushmita", copyNo: 172, host: "groom", sangeet: false, personal: true },
  { code: "pn6wr", name: "Avish", copyNo: 173, host: "groom", sangeet: false, personal: true },
  { code: "46fah", name: "Revati", copyNo: 174, host: "groom", sangeet: false, personal: true },
  { code: "c74ab", name: "Harshita", copyNo: 175, host: "groom", sangeet: false, personal: true },
  { code: "e5xkg", name: "Basya", copyNo: 176, host: "groom", sangeet: false, personal: true },
  { code: "qm7xe", name: "AkashRaj", copyNo: 177, host: "groom", sangeet: false, personal: true },
  { code: "4k8dr", name: "Akshatha", copyNo: 178, host: "groom", sangeet: false, personal: true },
  { code: "de4zq", name: "Anjali", copyNo: 179, host: "groom", sangeet: false, personal: true },
  { code: "3ccz6", name: "Poornima", copyNo: 180, host: "groom", sangeet: false, personal: true },
  { code: "7ptnr", name: "Aditi", copyNo: 181, host: "groom", sangeet: false, personal: true },
  { code: "xuc6j", name: "Tejasvi", copyNo: 182, host: "groom", sangeet: false, personal: true },
  { code: "cdw3h", name: "Shrinivas", copyNo: 183, host: "groom", sangeet: false, personal: true },
  { code: "jxpc6", name: "Preetam", copyNo: 184, host: "groom", sangeet: false, personal: true },
  { code: "f2vdn", name: "Nidhish", copyNo: 185, host: "groom", sangeet: false, personal: true },
  { code: "t88gc", name: "Akash", copyNo: 186, host: "groom", sangeet: false, personal: true },
  { code: "k6rgk", name: "Mokshith", copyNo: 187, host: "groom", sangeet: false, personal: true },
  { code: "2hy75", name: "Divya", copyNo: 188, host: "groom", sangeet: false, personal: true },
  // AthrV Bois row 97, added while the batch was deploying
  { code: "kcm5g", name: "Meghana", copyNo: 189, host: "groom", sangeet: false, personal: true },
  // AthrV Bois row 98
  { code: "bay7s", name: "Samarth", copyNo: 190, host: "groom", sangeet: false, personal: true },
  // AthrV Bois, Marriage Invitation sheet row 99 (Wedding & Reception, no Sangeet)
  { code: "xa2n8", name: "Shubham", copyNo: 191, host: "groom", sangeet: false, personal: true },
  // AthrV Bois, Marriage Invitation sheet row 100 (Wedding & Reception, no Sangeet)
  { code: "mx2h8", name: "Amulya", copyNo: 192, host: "groom", sangeet: false, personal: true },
  // AthrV Bois, Marriage Invitation sheet row 101 (Wedding & Reception, no Sangeet)
  { code: "mkf5v", name: "Varsha", copyNo: 193, host: "groom", sangeet: false, personal: true },
  // AthrV Bois, Marriage Invitation sheet row 102 (Wedding & Reception, no Sangeet)
  { code: "w83qq", name: "Rathan", copyNo: 194, host: "groom", sangeet: false, personal: true },
  // AthrV Bois, Marriage Invitation sheet row 103 (Wedding & Reception, no Sangeet)
  { code: "q5u2u", name: "Royston", copyNo: 195, host: "groom", sangeet: false, personal: true },
  // AthrV Bois, Marriage Invitation sheet row 104 (Wedding & Reception, no Sangeet)
  { code: "2b2bj", name: "Viraj", copyNo: 196, host: "groom", sangeet: false, personal: true },
  // AthrV Bois, Marriage Invitation sheet rows 105 to 111 (Wedding & Reception, no Sangeet)
  // Row 105 reads "Shreehsa" in the sheet; Sudhanva confirmed Shreesha. Abhishek is separate from Atreya Abhishek.
  { code: "w3h5k", name: "Shreesha", copyNo: 197, host: "groom", sangeet: false, personal: true },
  { code: "vaqg4", name: "Pratheek", copyNo: 198, host: "groom", sangeet: false, personal: true },
  { code: "2yc3p", name: "Pranati", copyNo: 199, host: "groom", sangeet: false, personal: true },
  { code: "b4dvm", name: "Prithvi", copyNo: 200, host: "groom", sangeet: false, personal: true },
  { code: "9dewu", name: "Rakshith", copyNo: 201, host: "groom", sangeet: false, personal: true },
  { code: "q4dy7", name: "Venkatesh", copyNo: 202, host: "groom", sangeet: false, personal: true },
  { code: "tbg59", name: "Abhishek", copyNo: 203, host: "groom", sangeet: false, personal: true },
  // Marriage Invitation sheet row 34 (Wedding & Reception, no Sangeet)
  { code: "bc9wc", name: "Shruti", copyNo: 204, host: "groom", sangeet: false, personal: true },
  // AthrV Bois, Marriage Invitation sheet row 112 (Wedding & Reception, no Sangeet)
  { code: "m6cdk", name: "Divyamshu", copyNo: 205, host: "groom", sangeet: false, personal: true },
  // AthrV Bois, Marriage Invitation sheet rows 113 and 114 (Wedding & Reception, no Sangeet)
  { code: "7mxkz", name: "Deekshith", copyNo: 206, host: "groom", sangeet: false, personal: true },
  { code: "b95en", name: "Vaishnavi", copyNo: 207, host: "groom", sangeet: false, personal: true },
  // AthrV Bois, Marriage Invitation sheet rows 115 and 116 (Wedding & Reception, no Sangeet)
  { code: "dg2qn", name: "Karak", copyNo: 208, host: "groom", sangeet: false, personal: true },
  { code: "s7mzr", name: "Girish", copyNo: 209, host: "groom", sangeet: false, personal: true },
  // Sent in chat, not yet in the Marriage Invitation sheet (Wedding & Reception, no Sangeet)
  { code: "3pvwg", name: "Ash", copyNo: 210, host: "groom", sangeet: false, personal: true },
  { code: "2zce3", name: "Praveen", copyNo: 211, host: "groom", sangeet: false, personal: true },
  { code: "sds5f", name: "Dattakumar", copyNo: 212, host: "groom", sangeet: false, personal: true },
  // Sent in chat on 27 Oct, not yet in the Marriage Invitation sheet (Sangeet not specified; defaulted to Wedding & Reception, no Sangeet)
  { code: "g66yf", name: "Prajwal", copyNo: 213, host: "groom", sangeet: false, personal: true },
  // Sent in chat on 8 Nov, not yet in the Marriage Invitation sheet (side and Sangeet not specified;
  // defaulted to Sudhanva's guests, Wedding & Reception, no Sangeet). Honorifics kept as Sudhanva typed them.
  { code: "4fev4", name: "Suryanarayan Sir", copyNo: 214, host: "groom", sangeet: false, personal: true },
  { code: "6u3qu", name: "Latha Maam", copyNo: 215, host: "groom", sangeet: false, personal: true },
  { code: "x7dwr", name: "Yogish", copyNo: 216, host: "groom", sangeet: false, personal: true },
  // Family broadcast (Sangeet, Wedding and Reception): the tag reads "Dear Family"
  { code: "au793", name: "Dear Family", copyNo: 217, host: "groom", sangeet: true, personal: false },
  // Chat-only (not in the sheet)
  { code: "7m63q", name: "Pachchu Mama", copyNo: 218, host: "groom", sangeet: true, personal: true },
];

const ALL = [...EDITIONS, ...PEOPLE];

const CODE_SHAPE = /^[a-z0-9](?:[a-z0-9-]{1,30})[a-z0-9]$/i;

/** True for anything shaped like a link code, known or not. */
export function isGuestCode(code: string | undefined): code is string {
  return Boolean(code && CODE_SHAPE.test(code));
}

/** The general edition at "/" and for unknown codes: Sneha's parents inviting, with the Sangeet. */
export const DEFAULT_GUEST: Guest = { ...SHARED, code: "", host: "bride", sangeet: true };

export async function getGuest(code: string | undefined): Promise<Guest | undefined> {
  if (!code) return undefined;
  const normalised = code.trim().toLowerCase();
  return ALL.find((g) => g.code === normalised);
}

export async function listGuestCodes(): Promise<string[]> {
  return ALL.map((g) => g.code);
}

export function copyNumber(n: number) {
  return String(n).padStart(3, "0");
}
