import { RECIPES } from "./data/recipes.js";
import { nutritionOf } from "./data/nutrition.js";

// Starting numbers until the family enters the care team's. Calories: USDA estimated needs, moderately active.
// Protein: the RDA. Formula: half the calories, as Phase 1 sets it, at about 3.5 g protein per 100 calories.
export const DEFAULT_GOAL = { kcal: 2400, protein: 52, formulaKcal: 1200, formulaProtein: 42 };
// Kept with the restaurant call notes because that list already syncs; no restaurant has this id.
export const GOAL_ID = "daily-goal";
export const goalFrom = (calls) => ({ ...DEFAULT_GOAL, ...calls[GOAL_ID] });

const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
const meals = RECIPES.filter((r) => r.section === "meals").map(nutritionOf);
export const TYPICAL = { kcal: middle(meals.map((m) => m.kcal)), protein: middle(meals.map((m) => m.protein)) };

// What the formula and the planned food add up to, what's left, and roughly how many more menu meals that is.
export function progress(goal, planned) {
  const kcal = goal.formulaKcal + planned.kcal;
  const protein = goal.formulaProtein + planned.protein;
  const kcalLeft = Math.max(0, Math.round(goal.kcal - kcal));
  const proteinLeft = Math.max(0, Math.round(goal.protein - protein));
  let next = "met";
  if (kcalLeft > 350 || proteinLeft > 15) {
    const n = Math.max(1, Math.round(kcalLeft / TYPICAL.kcal), Math.ceil(proteinLeft / TYPICAL.protein));
    next = `Add about ${n} more ${n === 1 ? "meal" : "meals"}`;
  } else if (kcalLeft > 50 || proteinLeft > 0) next = "Add a snack or smoothie";
  return { kcal, protein, kcalLeft, proteinLeft, next };
}
