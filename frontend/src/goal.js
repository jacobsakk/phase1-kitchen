import { RECIPES } from "./data/recipes.js";
import { nutritionOf } from "./data/nutrition.js";

// Starting numbers until the family enters the care team's. Calories: USDA estimated needs, moderately active.
// Protein: the RDA.
export const DEFAULT_GOAL = { kcal: 2400, protein: 52 };
// Kept with the restaurant call notes because that list already syncs; no restaurant has this id.
export const GOAL_ID = "daily-goal";
export const goalFrom = (calls) => ({ ...DEFAULT_GOAL, ...calls[GOAL_ID] });
// The goal for a stage. Shakes are about half of the day's calories in stage 1, a quarter in stage 2 and optional in stage 3.
export function goalIn(calls, stage) {
  const g = goalFrom(calls);
  return { ...g, shakeKcal: Math.round(g.kcal * { 1: 0.5, 2: 0.25, 3: 0 }[stage]) };
}

const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
const typical = (recipes) => {
  const n = recipes.map(nutritionOf);
  return { kcal: middle(n.map((m) => m.kcal)), protein: middle(n.map((m) => m.protein)) };
};
export const TYPICAL = typical(RECIPES.filter((r) => r.section === "meals" && r.stage === 1));
// The big shakes, which are the ones that can reach half of the day.
export const TYPICAL_SHAKE = typical(RECIPES.filter((r) => r.ingredients.some((i) => i[1] === "orgain")));

const some = (n, one, many) => `${n} more ${n === 1 ? one : many}`;

// What's left for the day, and roughly what to add. `planned` is the nutrition from tallyDay.
export function progress(goal, planned) {
  const kcalLeft = Math.max(0, Math.round(goal.kcal - planned.kcal));
  const proteinLeft = Math.max(0, Math.round(goal.protein - planned.protein));
  const shakeLeft = Math.max(0, goal.shakeKcal - planned.shakeKcal);
  // "About half", so being within 200 calories is close enough.
  const shakes = shakeLeft > 200 ? Math.max(1, Math.round(shakeLeft / TYPICAL_SHAKE.kcal)) : 0;
  // The shakes still to add bring their own calories and protein, so meals only fill what's left after them.
  const foodLeft = kcalLeft - (shakes ? shakeLeft : 0);
  const proteinAfter = proteinLeft - shakes * TYPICAL_SHAKE.protein;
  let food = "";
  if (foodLeft > 350 || proteinAfter > 15) food = some(Math.max(1, Math.round(foodLeft / TYPICAL.kcal), Math.ceil(proteinAfter / TYPICAL.protein)), "meal", "meals");
  else if (foodLeft > 50 || proteinAfter > 0) food = "a snack";
  const add = [food, shakes && (food.includes("more") ? `${shakes} power ${shakes === 1 ? "shake" : "shakes"}` : some(shakes, "power shake", "power shakes"))].filter(Boolean).join(" and ");
  return { kcalLeft, proteinLeft, next: add ? `Add about ${add}`.replace("about a snack", "a snack") : "met" };
}
