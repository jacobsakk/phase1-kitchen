// Reads a recipe from a web page. Most recipe sites describe the recipe in a standard, hidden block (schema.org
// "Recipe" in JSON-LD), so the name, ingredients, steps, time and nutrition can be read without guessing.

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", ndash: "–", mdash: "—", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", hellip: "…", frac12: "½", frac14: "¼", frac34: "¾", deg: "°" };
export const clean = (t) => String(t ?? "")
  .replace(/<[^>]*>/g, " ")
  .replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi, (m, e) => (e[0] === "#" ? String.fromCodePoint(e[1].toLowerCase() === "x" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENTITIES[e.toLowerCase()] ?? m))
  .replace(/\s+/g, " ")
  .replace(/\s+([,.;:!?])/g, "$1")
  .trim();

const isRecipe = (n) => n && typeof n === "object" && [].concat(n["@type"] || []).some((t) => String(t).toLowerCase() === "recipe");

// The recipe node, wherever the page put it: alone, in a list, or in an @graph.
function findRecipe(node) {
  if (!node || typeof node !== "object") return null;
  if (Array.isArray(node)) { for (const x of node) { const r = findRecipe(x); if (r) return r; } return null; }
  if (isRecipe(node)) return node;
  return findRecipe(node["@graph"]) || findRecipe(node.mainEntity);
}

// Steps come as one string, a list of strings, steps with text, or sections of steps.
function steps(x) {
  if (!x) return [];
  if (typeof x === "string") return x.split(/\n+|(?<=\.)\s+(?=\d+[.)]\s)/).map(clean).filter(Boolean);
  if (Array.isArray(x)) return x.flatMap(steps);
  if (x.itemListElement) return steps(x.itemListElement);
  return [clean(x.text || x.name)].filter(Boolean);
}

// "PT1H20M" is 80 minutes.
export function minutes(iso) {
  const m = String(iso || "").match(/P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?/i);
  if (!m) return 0;
  return Number(m[1] || 0) * 1440 + Number(m[2] || 0) * 60 + Number(m[3] || 0);
}
const firstNumber = (v) => { const m = String(v ?? "").replace(",", "").match(/\d+(\.\d+)?/); return m ? Number(m[0]) : null; };

const CATEGORY = [[/smoothie|shake|drink|beverage/, "smoothies"], [/snack|dessert|appetizer|side/, "snacks"]];
const MEAL = [[/breakfast|brunch/, "Breakfast"], [/lunch|salad|sandwich|soup/, "Lunch"]];

// What the recipe form needs, or null when the page has no recipe in it.
export function recipeFromHtml(html, url) {
  const blocks = [...String(html).matchAll(/<script[^>]*type=["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  let r = null;
  for (const b of blocks) {
    try { r = findRecipe(JSON.parse(b.trim())); } catch { r = null; }
    if (r) break;
  }
  if (!r) return null;
  const kinds = clean([].concat(r.recipeCategory || [], r.keywords || []).join(" ")).toLowerCase();
  const section = CATEGORY.find(([re]) => re.test(kinds))?.[1] || "meals";
  const yieldText = clean([].concat(r.recipeYield || [])[0]);
  const serves = firstNumber(yieldText);
  let host = "";
  try { host = new URL(url).hostname.replace(/^www\./, ""); } catch { /* not a full link */ }
  const description = clean(r.description);
  const note = serves > 1 ? ` Makes ${serves} servings; the ingredients are for all of them.` : "";
  return {
    title: clean(r.name).slice(0, 80),
    blurb: (description.length + note.length > 140 ? `${description.slice(0, 137 - note.length).replace(/\s+\S*$/, "")}…` : description) + note,
    ingredients: [].concat(r.recipeIngredient || r.ingredients || []).map(clean).filter(Boolean),
    steps: steps(r.recipeInstructions),
    time: minutes(r.totalTime) || minutes(r.prepTime) + minutes(r.cookTime) || "",
    kcal: firstNumber(r.nutrition?.calories) ?? "",
    protein: firstNumber(r.nutrition?.proteinContent) ?? "",
    section,
    meal: MEAL.find(([re]) => re.test(kinds))?.[1] || "Dinner",
    source: host ? url : undefined,
  };
}

// Browsers won't let a page read another site, so the page is fetched through a free public relay. Only the link goes.
const RELAYS = [
  (u) => `https://api.allorigins.win/raw?url=${encodeURIComponent(u)}`,
  (u) => `https://api.codetabs.com/v1/proxy/?quest=${encodeURIComponent(u)}`,
];

export async function importRecipe(url, fetchFn = fetch) {
  let failed = false;
  for (const relay of RELAYS) {
    try {
      const res = await fetchFn(relay(url));
      if (!res.ok) { failed = true; continue; }
      const found = recipeFromHtml(await res.text(), url);
      if (found) return found;
    } catch { failed = true; }
  }
  // "unreadable": the page loaded but has no recipe block; "unreachable": it couldn't be fetched at all.
  throw new Error(failed ? "unreachable" : "unreadable");
}
