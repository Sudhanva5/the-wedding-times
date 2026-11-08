// Sizing for the guest's name on the delivery tag (components/Delivery.tsx) and the link preview (app/og/[code]/route.tsx).
// Names wrap between words, but a single word can't break cleanly, so a word too long for the tag shrinks the whole name.

/** Advance widths of Instrument Serif Italic, in em (measured in Chrome). Anything else counts as a wide letter. */
const ADVANCE: Record<string, number> = {
  a: 0.474, b: 0.431, c: 0.351, d: 0.474, e: 0.348, f: 0.273, g: 0.401, h: 0.476, i: 0.288, j: 0.266, k: 0.447, l: 0.24, m: 0.745,
  n: 0.521, o: 0.414, p: 0.45, q: 0.425, r: 0.368, s: 0.302, t: 0.272, u: 0.508, v: 0.412, w: 0.609, x: 0.45, y: 0.418, z: 0.385,
  A: 0.457, B: 0.479, C: 0.475, D: 0.536, E: 0.454, F: 0.411, G: 0.514, H: 0.545, I: 0.25, J: 0.251, K: 0.499, L: 0.414, M: 0.665,
  N: 0.542, O: 0.54, P: 0.469, Q: 0.541, R: 0.525, S: 0.424, T: 0.461, U: 0.537, V: 0.458, W: 0.653, X: 0.545, Y: 0.478, Z: 0.427,
  "&": 0.525, ".": 0.219, "'": 0.235, "’": 0.166, "-": 0.426,
};
const OTHER = 0.55;

/** Share of the tag's text box the longest word may fill, leaving room for kerning (under 0.1em a word). */
export const NAME_FIT = 0.95;

/** Width of the name's longest word, in em. */
export function longestWordEm(name: string) {
  const widths = name.split(/\s+/).map((word) => [...word].reduce((sum, ch) => sum + (ADVANCE[ch] ?? OTHER), 0));
  return Math.max(1, ...widths);
}
