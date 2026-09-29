import "server-only";
import fs from "node:fs";
import path from "node:path";
import { DEFAULT_GALLERY, type MediaItem } from "./site";

// Drop photos into public/photos/ours (see the README there). Read at build time.
const FOLDER = "photos/ours";
const IMAGE = /\.(jpe?g|png|webp|avif)$/i;

function files(): string[] {
  try {
    return fs
      .readdirSync(path.join(process.cwd(), "public", FOLDER))
      .filter((f) => IMAGE.test(f) && !f.startsWith("."))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  } catch {
    return [];
  }
}


/** Photos for "In Pictures": the folder's contents, or the invite's own photos until some are added. */
export function galleryPhotos(): MediaItem[] {
  const gallery: MediaItem[] = files().map((f) => ({
    type: "image",
    src: `/${FOLDER}/${encodeURIComponent(f)}`,
    alt: "Sneha and Sudhanva",
  }));
  return gallery.length ? gallery : DEFAULT_GALLERY;
}
