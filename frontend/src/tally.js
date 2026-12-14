import { DAILY, LIMITS } from "./data/foods.js";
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
  if (e.meal) return { kcal: e.kcal ?? null, protein: e.protein ?? null, formula: 0 };
  const place = placeOf(e);
  if (!place) return null;
  const guess = eatOutEstimate(place);
  return { kcal: e.kcal ?? guess.kcal, protein: e.protein ?? guess.protein, formula: 0 };
}

// What an entry uses of the foods that have a daily amount, or null when nobody knows.
function countsOf(e, recipeOf) {
  if (e.type !== "recipe") return e.counts || null;
  const rec = recipeOf(e.refId);
  return rec ? rec.counts || {} : null;
}

// Adds up a day's planned recipes against the daily amounts. `recipeOf` finds a recipe by id (built-in or your own).
// `uncounted` is how many meals can't be counted toward the every-day foods, such as one typed in at a restaurant.
export function tallyDay(entries, date, recipeOf) {
  const day = entries.filter((e) => e.date === date);
  const total = {};
  const bySlot = {};
  let uncounted = 0;
  // kcal and protein leave out formula, which is counted in servings; noNumbers is how many planned meals have a number missing.
  const nutrition = { kcal: 0, protein: 0, noNumbers: 0, formula: 0 };
  for (const e of day) {
    const counts = countsOf(e, recipeOf);
    const n = entryNutrition(e, recipeOf);
    nutrition.kcal += n?.kcal ?? 0;
    nutrition.protein += n?.protein ?? 0;
    nutrition.formula += n?.formula ?? 0;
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
  for (const f of [...DAILY, ...LIMITS]) {
    const have = total[f.key] || 0;
    if (f.max && have > f.max + 0.05) warnings.push(`${f.label}: ${round(have)} planned, the daily limit is ${f.max}${f.unit ? ` ${f.unit}` : ""}.`);
    if (f.perMeal && Object.values(bySlot[f.key] || {}).some((v) => v > f.perMeal)) {
      warnings.push(f.key === "potato" ? "Both potatoes are at the same meal. They should be at separate meals." : `${f.label}: more than ${f.perMeal === 0.5 ? "half" : f.perMeal} at one meal.`);
    }
  }
  if (total.fish) {
    const d = fromIso(date);
    const from = iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay()));
    const to = iso(new Date(d.getFullYear(), d.getMonth(), d.getDate() - d.getDay() + 6));
    const fish = entries.filter((e) => e.date >= from && e.date <= to && countsOf(e, recipeOf)?.fish).length;
    if (fish > 1) warnings.push("Fish is planned more than once this week. The limit is once a week.");
  }
  // Fish stands in for that day's chicken.
  const daily = DAILY.map((f) => {
    const have = round(total[f.key] || 0);
    const swapped = f.key === "chicken" && !!total.fish && have < f.need;
    return { ...f, have, swapped, done: swapped || have >= f.need };
  });
  return { daily, warnings, uncounted, nutrition, count: day.length };
}

// Words that mean an ingredient someone typed is probably off the Phase 1 list.
const OFF = ["butter", "margarine", "milk", "cream", "cheese", "yogurt", "yoghurt", "bread", "flour tortilla", "pasta", "wheat", "oat", "oats", "oatmeal", "cereal", "quinoa", "corn", "cornstarch", "soy", "tofu", "tamari", "beans", "bean", "lentils", "lentil", "chickpeas", "peas", "hummus", "nuts", "almond", "almonds", "walnuts", "peanut", "cashews", "beef", "steak", "pork", "bacon", "ham", "sausage", "turkey", "salmon", "tuna", "shrimp", "crab", "thigh", "thighs", "canned", "frozen", "dried", "smoked", "ketchup", "mayo", "mayonnaise", "mustard", "vinegar", "sauce", "dressing", "syrup", "jam", "chocolate", "vanilla", "baking powder", "baking soda", "yeast", "broth", "stock", "bouillon", "coffee", "juice", "soda", "wine", "beer", "sweet potato", "broccoli", "pepper flakes", "bell pepper", "mushroom", "mushrooms", "zucchini", "blueberries", "pear", "peach", "kiwi", "mango", "pineapple", "orange", "grapes", "celery", "leek", "leeks", "kale", "asparagus", "curry", "seasoning", "spray"];
export function offPlan(lines) {
  return lines.flatMap((line) => {
    const t = ` ${line.toLowerCase().replace(/lemon juice|juice of|homemade (tomato )?sauce/g, "").replace(/[^a-z]+/g, " ")} `;
    const hit = OFF.find((w) => t.includes(` ${w} `));
    return hit ? [{ line, word: hit }] : [];
  });
}
