import "server-only";
import fs from "node:fs";
import path from "node:path";
import { DEFAULT_GALLERY, type MediaItem } from "./site";

// Drop photos into public/photos/ours (see the README there). Read at build time.
const FOLDER = "photos/ours";
const IMAGE = /\.(jpe?g|png|webp|avif)$/i;
const CAMERA_NAME = /^(img|dsc|dscn|pxl|mvimg|photo|image|whatsapp[ _-]?image)[-_ ]?\d/i;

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

/** "02-munnar-trip.jpg" -> "Munnar trip". Camera names like IMG_1234 get no caption. */
function captionFrom(file: string) {
  const base = file.replace(IMAGE, "");
  if (CAMERA_NAME.test(base)) return "";
  const words = base.replace(/^\d+[-_ .]*/, "").replace(/[-_]+/g, " ").trim();
  return words ? words[0].toUpperCase() + words.slice(1) : "";
}

const url = (file: string) => `/${FOLDER}/${encodeURIComponent(file)}`;

export function ourPhotos() {
  const all = files();
  const named = (name: string) => all.find((f) => f.replace(IMAGE, "").toLowerCase() === name);
  const bride = named("sneha");
  const groom = named("sudhanva");
  const gallery: MediaItem[] = all
    .filter((f) => f !== bride && f !== groom)
    .map((f) => ({ type: "image", src: url(f), alt: "Sneha and Sudhanva", caption: captionFrom(f) }));
  return {
    portraits: {
      bride: bride ? url(bride) : "/photos/fallback/sneha.jpg",
      groom: groom ? url(groom) : "/photos/fallback/sudhanva.jpg",
    },
    gallery: gallery.length ? gallery : DEFAULT_GALLERY,
  };
}
