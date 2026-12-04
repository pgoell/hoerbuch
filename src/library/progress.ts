import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import type { Place } from "./types";

type Store = Record<string, Record<string, Place>>;

const storePath = () => process.env.PROGRESS_FILE ?? "/data/db/progress.json";

function load(): Store {
  const path = storePath();
  return existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as Store) : {};
}

export function placesOf(email: string): Record<string, Place> {
  return load()[email] ?? {};
}

/** Keeps the newer place, so a device that was offline cannot overwrite a later one. */
export function savePlace(email: string, book: string, place: Place): Place {
  const store = load();
  const mine = store[email] ?? {};
  const known = mine[book];
  const stamped = { ...place, updated_at: Math.min(place.updated_at, Date.now()) };
  if (known && known.updated_at >= stamped.updated_at) return known;
  store[email] = { ...mine, [book]: stamped };
  const path = storePath();
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(`${path}.tmp`, JSON.stringify(store));
  renameSync(`${path}.tmp`, path);
  return stamped;
}
