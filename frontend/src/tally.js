import { DAILY, limitsIn, WEEKLY } from "./data/foods.js";
import { eatOutEstimate, nutritionOf } from "./data/nutrition.js";
import { placeOf } from "./nearby.js";

export const pad = (n) => String(n).padStart(2, "0");
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromIso = (s) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
export const SLOTS = ["Breakfast", "Lunch", "Dinner", "Snack", "Smoothie"];

// The calendar grid for a month: whole weeks, Sunday first.
export function monthGrid(year, month) {
  const start = new Date(year, month, 1 - new Date(year, month, 1).getDay());
  const weeks = Math.ceil((new Date(year, month, 1).getDay() + new Date(year, month + 1, 0).getDate()) / 7);
  return Array.from({ length: weeks * 7 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
}

const round = (n) => Math.round(n * 10) / 10;

// Calories and protein for something on the calendar. Restaurant meals use the numbers saved with them, or an estimate.
export function entryNutrition(e, recipeOf) {
  if (e.type === "recipe") return recipeOf(e.refId) ? nutritionOf(recipeOf(e.refId)) : null;
  // A meal picked or typed in has its own numbers, and may have been left without them.
  if (e.meal) return { kcal: e.kcal ?? null, protein: e.protein ?? null };
  const place = placeOf(e);
  if (!place) return null;
  const guess = eatOutEstimate(place);
  return { kcal: e.kcal ?? guess.kcal, protein: e.protein ?? guess.protein };
}

// What an entry uses of the foods that have a daily amount, or null when nobody knows.
function countsOf(e, recipeOf) {
  if (e.type !== "recipe") return e.counts || null;
  const rec = recipeOf(e.refId);
  return rec ? rec.counts || {} : null;
}

// Adds up a day's planned recipes against the daily amounts. `recipeOf` finds a recipe by id (built-in or your own).
// `uncounted` is how many meals can't be counted toward the every-day foods, such as one typed in at a restaurant.
// `stage` is the stage that day is in, which sets the limits.
export function tallyDay(entries, date, recipeOf, stage = 1) {
  const day = entries.filter((e) => e.date === date);
  const total = {};
  const bySlot = {};
  let uncounted = 0;
  // shakeKcal and shakeProtein are the part that comes from shakes; noNumbers is how many planned meals have a number missing.
  const nutrition = { kcal: 0, protein: 0, noNumbers: 0, shakeKcal: 0, shakeProtein: 0 };
  // The same sums for only the meals confirmed as eaten.
  const eaten = { kcal: 0, protein: 0, count: 0 };
  for (const e of day) {
    const counts = countsOf(e, recipeOf);
    const n = entryNutrition(e, recipeOf);
    nutrition.kcal += n?.kcal ?? 0;
    nutrition.protein += n?.protein ?? 0;
    if (e.slot === "Smoothie" || (e.type === "recipe" && recipeOf(e.refId)?.section === "smoothies")) {
      nutrition.shakeKcal += n?.kcal ?? 0;
      nutrition.shakeProtein += n?.protein ?? 0;
    }
    if (e.eaten) {
      eaten.count += 1;
      for (const k of ["kcal", "protein"]) eaten[k] += n?.[k] ?? 0;
    }
    if (n?.kcal == null || n?.protein == null) nutrition.noNumbers += 1;
    if (!counts) { uncounted += 1; continue; }
    for (const [k, v] of Object.entries(counts)) {
      total[k] = (total[k] || 0) + v;
      // Snacks and smoothies are separate sittings, so only breakfast, lunch and dinner are grouped.
      const sitting = e.slot === "Snack" || e.slot === "Smoothie" ? e.id : e.slot;
      bySlot[k] = bySlot[k] || {};
      bySlot[k][sitting] = (bySlot[k][sitting] || 0) + v;
    }
  }
  const warnings = [];
  for (const e of day) {
    const rec = e.type === "recipe" ? recipeOf(e.refId) : e;
    if (rec?.stage > stage) warnings.push(`${rec.title || e.title} is for stage ${rec.stage}. This day is in stage ${stage}.`);
  }
  for (const f of [...DAILY, ...limitsIn(stage)]) {
    const have = total[f.key] || 0;
    if (f.max && have > f.max + 0.05) warnings.push(`${f.label}: ${round(have)} planned, the daily limit is ${f.max}${f.unit ? ` ${f.unit}` : ""}.`);
    if (f.perMeal && Object.values(bySlot[f.key] || {}).some((v) => v > f.perMeal)) {
      warnings.push(f.key === "potato" ? "Both potatoes are at the same meal. They should be at separate meals." : `${f.label}: more than ${f.perMeal === 0.5 ? "half" : f.perMeal} at one meal.`);
    }
  }
  const d = fromIso(date);
  const from = iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay()));
  const to = iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay() + 6));
  for (const w of WEEKLY) {
    const max = w.days[stage - 1];
    if (!total[w.key] || !max) continue;
    const n = entries.filter((e) => e.date >= from && e.date <= to && countsOf(e, recipeOf)?.[w.key]).length;
    const times = max === 1 ? "once" : "twice";
    if (n > max) warnings.push(`${w.label} is planned more than ${times} this week. The limit is ${times} a week.`);
  }
  // Fish stands in for that day's chicken.
  const daily = DAILY.map((f) => {
    const have = round(total[f.key] || 0);
    const swapped = f.key === "chicken" && !!total.fish && have < f.need;
    return { ...f, have, swapped, done: swapped || have >= f.need };
  });
  const freeMeals = stage === 3 && (d.getDay() === 0 || d.getDay() === 6);
  return { stage, freeMeals, daily, warnings, uncounted, nutrition, eaten, count: day.length };
}

// Words that mean an ingredient someone typed is probably off the stage 1 list, then the ones later stages allow.
const OFF = ["butter", "margarine", "milk", "cream", "cheese", "yogurt", "yoghurt", "bread", "flour tortilla", "pasta", "wheat", "oat", "oats", "oatmeal", "cereal", "quinoa", "corn", "cornstarch", "soy", "tofu", "tamari", "beans", "bean", "lentils", "lentil", "chickpeas", "peas", "hummus", "nuts", "almond", "almonds", "walnuts", "peanut", "cashews", "beef", "steak", "pork", "bacon", "ham", "sausage", "turkey", "salmon", "tuna", "shrimp", "crab", "thigh", "thighs", "canned", "frozen", "dried", "smoked", "ketchup", "mayo", "mayonnaise", "mustard", "vinegar", "sauce", "dressing", "syrup", "jam", "chocolate", "vanilla", "baking powder", "baking soda", "yeast", "broth", "stock", "bouillon", "coffee", "juice", "soda", "wine", "beer", "sweet potato", "broccoli", "pepper flakes", "bell pepper", "mushroom", "mushrooms", "zucchini", "blueberries", "pear", "peach", "kiwi", "mango", "pineapple", "orange", "grapes", "celery", "leek", "leeks", "kale", "asparagus", "curry", "seasoning", "spray",
  // What packaged foods add.
  "sunflower", "canola", "soybean", "safflower", "palm", "vegetable oil", "sugar", "agave", "maltodextrin", "dextrose", "fructose", "carrageenan", "gum", "lecithin", "flavor", "flavors", "flavoring", "preservative", "whey", "casein", "pea protein"];
const FINE = {
  2: ["bread", "wheat", "oat", "oats", "oatmeal", "quinoa", "beans", "bean", "lentils", "lentil", "chickpeas", "peas", "hummus", "nuts", "almond", "almonds", "walnuts", "steak", "tuna", "baking powder", "baking soda", "sweet potato", "broccoli", "mushroom", "mushrooms", "zucchini", "blueberries", "pear", "peach", "kiwi"],
  3: ["pasta", "yogurt", "yoghurt", "turkey", "salmon", "shrimp", "crab", "thigh", "thighs", "bell pepper", "mango", "pineapple", "orange", "grapes", "asparagus"],
};
export function offPlan(lines, stage = 1) {
  const ok = [2, 3].filter((s) => s <= stage).flatMap((s) => FINE[s]);
  const off = OFF.filter((w) => !ok.includes(w));
  return lines.flatMap((line) => {
    const t = ` ${line.toLowerCase().replace(/lemon juice|juice of|homemade (tomato )?sauce/g, "").replace(stage > 1 ? /canned tuna( in olive or canola oil)?|(lean )?beef steak/g : /$^/, "").replace(/[^a-z]+/g, " ")} `;
    const hit = off.find((w) => t.includes(` ${w} `));
    return hit ? [{ line, word: hit }] : [];
  });
}
