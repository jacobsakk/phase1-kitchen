// Which stage of the diet a day falls in. The diet sheets call these Phase 1, 2 and 3, six weeks each for the first two.
// The dates are kept in the calls list because that already syncs; no restaurant has this id.
export const STAGE_ID = "stage-dates";
export const DEFAULT_DATES = { two: "2027-01-24", three: "2027-03-07" };
export const datesFrom = (calls) => ({ ...DEFAULT_DATES, ...calls[STAGE_ID] });

// ISO dates sort in calendar order, so they can be compared as text.
export function stageOn(date, calls) {
  const { two, three } = datesFrom(calls);
  if (date >= three) return 3;
  return date >= two ? 2 : 1;
}

// The first day something for this stage can be planned, or "" when any day is fine.
export const opensOn = (stage, calls) => ({ 2: datesFrom(calls).two, 3: datesFrom(calls).three }[stage] || "");

const DAY = 86400000;
const utc = (s) => Date.parse(`${s}T00:00:00Z`);
export const addDays = (date, n) => new Date(utc(date) + n * DAY).toISOString().slice(0, 10);
export const daysBetween = (a, b) => Math.round((utc(b) - utc(a)) / DAY);

// Where a day sits: its stage, which week of it, and how long until the next one. Stage 1 runs the six weeks before stage 2.
export function stageInfo(date, calls) {
  const { two, three } = datesFrom(calls);
  const stage = stageOn(date, calls);
  const start = { 1: addDays(two, -42), 2: two, 3: three }[stage];
  const next = { 1: two, 2: three }[stage] || null;
  return {
    stage, next,
    week: Math.max(1, Math.floor(daysBetween(start, date) / 7) + 1),
    weeks: next ? Math.max(1, Math.ceil(daysBetween(start, next) / 7)) : null,
    daysLeft: next ? daysBetween(date, next) : null,
  };
}

export const STAGES = {
  1: { formula: "Formula is half of the day's calories in stage 1. Add a Plain Formula Shake for each serving he'll drink so it counts.", adds: "Chicken breast, eggs, potatoes, rice, and the fruit and vegetables on the first list." },
  2: { formula: "Formula drops to a quarter of the day's calories in stage 2. Add a Plain Formula Shake for each serving he'll drink so it counts.", adds: "Adds bread (1 slice a day), oats, quinoa, beans and lentils, sweet potato, tuna, lean steak, almonds and walnuts, broccoli, cauliflower, zucchini, mushrooms, pear, peach, kiwi and blueberries." },
  3: { formula: "Formula is optional in stage 3, up to a quarter of the day's calories.", adds: "Adds seafood, other skinless poultry, pasta, a second slice of bread, plain yogurt, cocoa and more fruit and vegetables. Two home-cooked free meals a day on weekends." },
};
