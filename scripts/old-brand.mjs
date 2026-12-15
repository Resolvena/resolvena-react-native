// The SDK's previous brand, and how text written for Resolvena is turned into
// text for it. Used by publish-alias.mjs (the old npm package name) and
// mirror-old-brand.mjs (the repository in the old brand's organization).
//
// This file, publish-alias.mjs and check-brand.mjs are the only files in the
// repository that name the old brand (check-brand.mjs enforces it).

import { join } from "node:path";

export const OLD = { lower: "goya24", title: "Goya24", upper: "GOYA24", org: "Goya-24" };
export const NEW = { lower: "resolvena", title: "Resolvena", upper: "RESOLVENA", org: "Resolvena" };

// This repository, and its copy under the old brand.
export const REPOSITORY = "Resolvena/resolvena-react-native";
export const MIRROR = "Goya-24/goya24-react-native";

/** Old-brand text for `text`. */
export function toOldBrand(text) {
  return (
    text
      .replaceAll(REPOSITORY, MIRROR)
      .replaceAll(`${NEW.org}/.github`, `${OLD.org}/.github`)
      // The old brand writes its name in lower case in prose; identifiers
      // (ResolvenaMessenger), the copyright holder and the author keep Goya24.
      .replace(/(Copyright \(c\) \d{4} |"author": ")Resolvena\b/g, `$1${OLD.title}`)
      .replace(/Resolvena(?=\w)/g, OLD.title)
      .replaceAll(NEW.title, OLD.lower)
      .replaceAll(NEW.upper, OLD.upper)
      .replaceAll(NEW.lower, OLD.lower)
  );
}

/** Per-file changes on top of toOldBrand for the mirror's copy. */
export function adjust(path, text) {
  // The copy does not carry the brand check.
  if (path === "package.json") return text.replace(" && node scripts/check-brand.mjs", "");
  return text;
}

// Files the mirror keeps in its own brand and the sync never overwrites.
export const KEEP = new Set();

// Formats the copy with this checkout's own Prettier and the copy's config.
export const FORMAT = (src) => [
  join(src, "node_modules", ".bin", "prettier"),
  "--write",
  "--log-level",
  "warn",
  ".",
];

// Files attached to each of the mirror's releases.
export const ASSETS = () => [];
