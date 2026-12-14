// Star ratings, one per meal, shared by everyone on the calendar. They're kept in the calls list because that already
// syncs; no restaurant's id starts with "rating-".
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

// The same meal on different days shares one rating: a recipe by its id, a restaurant meal by the place and what it was.
// Null for old restaurant entries that never said what the meal was.
export function ratingId(e) {
  if (e.type === "recipe") return `rating-${e.refId}`;
  return e.meal ? `rating-out-${e.refId}-${slug(e.meal) || "meal"}` : null;
}

// What to save. A restaurant meal keeps enough to go back on the calendar; recipes are looked up by id.
export function ratingOf(e, stars, at) {
  const base = { id: ratingId(e), stars, at, type: e.type, refId: e.refId, title: e.title };
  if (e.type === "recipe") return base;
  const more = { meal: e.meal, kcal: e.kcal ?? null, protein: e.protein ?? null };
  for (const k of ["slot", "counts", "stage", "place"]) if (e[k] !== undefined) more[k] = e[k];
  return { ...base, ...more };
}

// `ranked` is every rated meal, best first, then by how often he's had it. `toRate` is what he's eaten with no rating yet.
// Only meals confirmed as eaten on the calendar count.
export function rankings(calls, entries, recipeOf) {
  const exists = (x) => x.type !== "recipe" || recipeOf(x.refId);
  const times = {};
  const toRate = {};
  for (const e of entries) {
    const id = ratingId(e);
    if (!id || !e.eaten || !exists(e)) continue;
    times[id] = (times[id] || 0) + 1;
    if (!calls[id] && (!toRate[id] || e.date > toRate[id].date)) toRate[id] = e;
  }
  const ranked = Object.values(calls).filter((r) => r.id.startsWith("rating-") && exists(r)).map((r) => ({ ...r, times: times[r.id] || 0 }))
    .sort((a, b) => b.stars - a.stars || b.times - a.times || b.at - a.at);
  return { ranked, toRate: Object.values(toRate).sort((a, b) => b.date.localeCompare(a.date)) };
}
