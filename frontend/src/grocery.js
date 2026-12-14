import { EAT_OUT } from "./data/eatout.js";
import { FOODS } from "./data/foods.js";
import { CUP, grams, PIECE, TBSP } from "./data/nutrition.js";
import { addDays } from "./stage.js";

// Turns the meals planned on a run of days into one shopping list.
const up = (n) => Math.ceil(n - 0.02);
const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
// Rounded up to the next quarter, as "1 3/4".
function quarters(n) {
  const q = Math.max(1, up(n * 4));
  return [Math.floor(q / 4) || "", ["", "1/4", "1/2", "3/4"][q % 4]].filter(Boolean).join(" ");
}

// How each kind of food is bought. Each takes the total in grams.
const weight = (g) => {
  const oz = up(g / 28.35);
  return `${[Math.floor(oz / 16) && `${Math.floor(oz / 16)} lb`, oz % 16 && `${oz % 16} oz`].filter(Boolean).join(" ")} (${Math.round(g)} g)`;
};
const count = (k) => (g) => String(up(g / PIECE[k]));
const cups = (k, what = "") => (g) => `${quarters(g / CUP[k])} ${g / CUP[k] > 1.02 ? "cups" : "cup"}${what}`;
const spoons = (k) => (g) => `${up(g / TBSP[k])} tbsp`;
// Dried beans and lentils swell to about two and a half times their size.
const dried = (k) => (g) => `${quarters(g / CUP[k] / 2.5)} ${g / CUP[k] / 2.5 > 1.02 ? "cups" : "cup"} dried`;

const each = (f, keys) => Object.fromEntries(keys.map((k) => [k, f(k)]));
const AISLES = [
  ["Meat, fish and eggs", { ...each(() => weight, ["chicken", "fish", "steak", "salmon", "shrimp", "thigh", "turkey"]), egg: count("egg"), tuna: (g) => many(up(g / 110), "can") }],
  ["Fruit and vegetables", {
    ...each(count, ["potato", "sweetPotato", "apple", "banana", "strawberry", "avocado", "tomato", "cucumber", "carrot", "onion", "zucchini", "mushroom", "pear", "peach", "kiwi", "redPepper"]),
    lemon: (g) => String(up(g / 45)), mango: (g) => String(up(g / CUP.mango)), spinach: cups("spinach"),
    blueberry: (g) => `1 small box (${up(g / PIECE.blueberry)} berries)`,
    melon: (g) => `${up(g / PIECE.melon / 8)} (${many(up(g / PIECE.melon), "slice")})`,
    lettuce: (g) => `${many(up(g / PIECE.lettuce / 12), "head")} (${up(g / PIECE.lettuce)} leaves)`,
    ...each((k) => (g) => `${many(up(g / PIECE[k] / 20), "head")} (${many(up(g / PIECE[k]), "floret")})`, ["broccoli", "cauliflower"]),
    garlic: (g) => `${many(up(g / 3 / 10), "head")} (${many(up(g / 3), "clove")})`,
    scallion: (n) => `1 bunch (${n} needed)`, ginger: () => "1 small piece",
  }],
  ["Fresh herbs", each(() => () => "1 bunch", ["mint", "oregano", "coriander", "rosemary", "basil", "thyme", "dill", "parsley"])],
  ["Pantry", {
    rice: cups("rice", " dry"), riceNoodles: weight, pasta: weight, riceFlour: cups("riceFlour"), wheatFlour: cups("wheatFlour"), bread: (g) => many(up(g / PIECE.bread), "slice"),
    oats: cups("oats"), quinoa: cups("quinoa", " dry"), lentils: dried("lentils"), chickpeas: dried("chickpeas"), blackBeans: dried("blackBeans"),
    oliveOil: spoons("oliveOil"), honey: spoons("honey"), tahini: spoons("tahini"), cocoa: spoons("cocoa"), almonds: count("almonds"), walnuts: (g) => `${up(g / PIECE.walnuts)} halves`,
    yogurt: cups("yogurt"), formula: (n) => many(n, "serving"), orgain: (g) => many(up(g / 18), "scoop"),
  }],
  ["Check you have", each(() => () => "", ["salt", "pepper", "paprika", "cinnamon", "cumin", "turmeric", "bakingPowder"])],
];
// Counted by number, not weight, because they have no weight in nutrition.js.
const BY_NUMBER = ["scallion", "formula"];
const NO_AMOUNT = ["ginger", ...Object.keys(AISLES[2][1]), ...Object.keys(AISLES[4][1])];
const NOT_BOUGHT = ["water", "ice"];
export const SHOPPED = AISLES.flatMap(([, foods]) => Object.keys(foods));

function need(amount, food) {
  if (NO_AMOUNT.includes(food)) return 1;
  if (BY_NUMBER.includes(food)) return Number(amount.match(/^\d+/)[0]);
  // Rice triples when it's cooked, so cooked rice is turned back into dry.
  if (food === "rice" && /cooked/.test(amount)) return (grams(amount, "riceCooked") / CUP.riceCooked / 3) * CUP.rice;
  return grams(amount, food);
}

// Restaurant meals built around chicken brought from home still need that chicken bought.
const OWN_CHICKEN = new Set(Object.values(EAT_OUT).filter((m) => /your own chicken/.test(m.name)).map((m) => m.name));

// `aisles` is what to buy for `days` days from `from`; `own` is lines from recipes the family typed, which can't be added up.
export function groceryList(entries, recipeOf, from, days) {
  const to = addDays(from, days - 1);
  const total = {};
  const own = {};
  const put = (food, n, meal) => {
    total[food] = total[food] || { need: 0, meals: {} };
    total[food].need += n;
    total[food].meals[meal] = (total[food].meals[meal] || 0) + 1;
  };
  let cooking = 0;
  let eatingOut = 0;
  for (const e of entries) {
    // A meal he's already eaten needs no shopping.
    if (e.date < from || e.date > to || e.eaten) continue;
    if (e.type !== "recipe") {
      eatingOut += 1;
      if (OWN_CHICKEN.has(e.meal)) put("chicken", 170, e.title);
      continue;
    }
    const r = recipeOf(e.refId);
    if (!r) continue;
    cooking += 1;
    if (r.custom) {
      own[r.id] = own[r.id] || { id: r.id, title: r.title, lines: r.ingredients, times: 0 };
      own[r.id].times += 1;
      continue;
    }
    // A recipe can list a food twice, so each is added up before it's counted as one use.
    const uses = {};
    for (const [amount, food] of r.ingredients) if (!NOT_BOUGHT.includes(food)) uses[food] = (uses[food] || 0) + need(amount, food);
    for (const [food, n] of Object.entries(uses)) put(food, n, r.title);
  }
  const aisles = AISLES.map(([label, foods]) => ({
    label,
    items: Object.keys(foods).filter((k) => total[k]).map((k) => ({
      key: k, name: k === "lemon" ? "Lemon, for juice" : FOODS[k], need: total[k].need, amount: foods[k](total[k].need),
      meals: Object.entries(total[k].meals).map(([t, n]) => (n > 1 ? `${t} x${n}` : t)),
    })),
  })).filter((a) => a.items.length);
  return { to, aisles, own: Object.values(own), cooking, eatingOut };
}

// Ticks are kept in the calls list because that already syncs; no restaurant's id starts with "got-". A tick remembers how
// much was bought and for which days, so it comes off when more is needed or the list moves to other days.
export const gotId = (key) => `got-${key}`;
export const isGot = (calls, item, from, to) => {
  const g = calls[gotId(item.key)];
  return !!g && g.need >= item.need - 0.01 && g.from <= from && g.to >= to;
};

export const asText = (list) =>
  [...list.aisles.map((a) => `${a.label}\n${a.items.map((i) => `- ${i.name}${i.amount && `: ${i.amount}`}`).join("\n")}`),
    ...list.own.map((r) => `For ${r.title}${r.times > 1 ? ` (make ${r.times})` : ""}\n${r.lines.map((l) => `- ${l}`).join("\n")}`)].join("\n\n");
