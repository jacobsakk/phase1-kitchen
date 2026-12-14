import { RECIPES } from "./data/recipes.js";
import { nutritionOf } from "./data/nutrition.js";

// Starting numbers until the family enters the care team's. Calories: USDA estimated needs, moderately active.
// Protein: the RDA. formulaKcal is how much of the day should come from formula: half, as stage 1 sets it.
// servingKcal and servingProtein are what one formula smoothie's serving of formula holds; the label has the real ones.
export const DEFAULT_GOAL = { kcal: 2400, protein: 52, formulaKcal: 1200, servingKcal: 250, servingProtein: 9 };
// Kept with the restaurant call notes because that list already syncs; no restaurant has this id.
export const GOAL_ID = "daily-goal";
export const goalFrom = (calls) => ({ ...DEFAULT_GOAL, ...calls[GOAL_ID] });
// The goal for a stage. Formula is half of the day in stage 1, a quarter in stage 2 and optional in stage 3. The saved
// number is always the stage 1 one, kept in `base` for the form.
export function goalIn(calls, stage) {
  const base = goalFrom(calls);
  return { ...base, base, formulaKcal: { 1: base.formulaKcal, 2: base.formulaKcal / 2, 3: 0 }[stage] };
}

const middle = (list) => [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
const meals = RECIPES.filter((r) => r.section === "meals" && r.stage === 1).map(nutritionOf);
export const TYPICAL = { kcal: middle(meals.map((m) => m.kcal)), protein: middle(meals.map((m) => m.protein)) };

// A recipe's numbers with its formula counted in.
export const withFormula = (n, goal) =>
  n && n.formula > 0 ? { ...n, kcal: (n.kcal ?? 0) + n.formula * goal.servingKcal, protein: (n.protein ?? 0) + n.formula * goal.servingProtein } : n;

const some = (n, one, many) => `${n} more ${n === 1 ? one : many}`;

// What's planned, what's left, and roughly what to add. Formula counts only when a smoothie made with it is planned.
export function progress(goal, planned) {
  const formulaKcal = planned.formula * goal.servingKcal;
  const formulaProtein = planned.formula * goal.servingProtein;
  const kcal = formulaKcal + planned.kcal;
  const protein = formulaProtein + planned.protein;
  const kcalLeft = Math.max(0, Math.round(goal.kcal - kcal));
  const proteinLeft = Math.max(0, Math.round(goal.protein - protein));
  const formulaLeft = Math.max(0, goal.formulaKcal - formulaKcal);
  const smoothies = formulaLeft > 50 ? Math.max(1, Math.round(formulaLeft / goal.servingKcal)) : 0;
  // The smoothies still to add bring their own calories and protein, so meals only fill what's left after them.
  const foodLeft = kcalLeft - formulaLeft;
  const proteinAfter = proteinLeft - smoothies * goal.servingProtein;
  let food = "";
  if (foodLeft > 350 || proteinAfter > 15) food = some(Math.max(1, Math.round(foodLeft / TYPICAL.kcal), Math.ceil(proteinAfter / TYPICAL.protein)), "meal", "meals");
  else if (foodLeft > 50 || proteinAfter > 0) food = "a snack";
  const add = [food, smoothies && (food.includes("more") ? `${smoothies} formula ${smoothies === 1 ? "smoothie" : "smoothies"}` : some(smoothies, "formula smoothie", "formula smoothies"))].filter(Boolean).join(" and ");
  return { kcal, protein, formulaKcal, formulaProtein, kcalLeft, proteinLeft, next: add ? `Add about ${add}`.replace("about a snack", "a snack") : "met" };
}
