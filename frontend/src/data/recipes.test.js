import test from "node:test";
import assert from "node:assert/strict";
import { COUNTS_AS, DAILY, FOODS, LIMITS, limitsIn, stageOfFood } from "./foods.js";
import { mealOf, MEALS, RECIPES, SECTIONS } from "./recipes.js";
import { grams, nutritionOf, UNCOUNTED } from "./nutrition.js";
import { RESTAURANTS, TIERS } from "./restaurants.js";
import { addDays, DEFAULT_DATES, opensOn, stageInfo, stageOn } from "../stage.js";
import { DEFAULT_GOAL, goalFrom, goalIn, progress } from "../goal.js";
import { EAT_OUT } from "./eatout.js";
import { ALL, groupFor, mealsIn, miles, pickPlaces, placeRecord } from "../nearby.js";
import { rankings, ratingId, ratingOf } from "../ratings.js";
import { asText, groceryList, isGot, SHOPPED } from "../grocery.js";
import { monthGrid, iso, offPlan, SLOTS, tallyDay } from "../tally.js";

const tracked = [...DAILY, ...LIMITS];
const byId = (id) => RECIPES.find((x) => x.id === id);

test("recipes use only allowed foods and stay inside the daily limits", () => {
  assert.equal(new Set(RECIPES.map((x) => x.id)).size, RECIPES.length);
  for (const x of RECIPES) {
    assert.ok(SECTIONS.some((s) => s.key === x.section), x.id);
    assert.ok(x.steps.length, x.id);
    const used = new Set();
    for (const [, food] of x.ingredients) { assert.ok(FOODS[food] && stageOfFood(food) <= x.stage, `${x.id}: ${food}`); used.add(COUNTS_AS[food] || food); }
    if (x.stage > 1) assert.ok(x.ingredients.some((i) => stageOfFood(i[1]) === x.stage), `${x.id}: nothing new`);
    const now = limitsIn(x.stage);
    for (const f of tracked) {
      const n = x.counts[f.key] || 0;
      const max = (now.find((l) => l.key === f.key) || (DAILY.includes(f) ? f : {})).max;
      if (max) assert.ok(n <= max, `${x.id}: ${f.key}`);
      if (f.perMeal) assert.ok(n <= f.perMeal, `${x.id}: ${f.key} per meal`);
      const sauce = f.key === "tomato" && x.ingredients.some((i) => i[1] === "tomato" && /sauce/.test(i[2] || ""));
      if (!sauce) assert.equal(used.has(f.key), n > 0, `${x.id}: ${f.key} count doesn't match its ingredients`);
    }
    if (used.has("potato")) assert.match(x.steps.join(" "), /refrigerate until cold/, `${x.id}: potatoes must be cooled`);
    if (used.has("chicken")) assert.match(x.steps.join(" "), /165°F/, `${x.id}: safe temperature`);
  }
});

const e = (id, refId, slot, date = "2026-12-14") => ({ id, refId, slot, date, type: "recipe" });

test("a full day meets the daily list with no warnings", () => {
  const t = tallyDay([e("1", "banana-pancakes", "Breakfast"), e("2", "chicken-potato-salad", "Lunch"), e("3", "baked-apple", "Snack"), e("4", "green-smoothie", "Smoothie"), e("5", "chicken-fried-rice", "Dinner"), e("6", "cold-potato-wedges", "Snack")], "2026-12-14", byId);
  assert.ok(t.daily.every((d) => d.done), JSON.stringify(t.daily));
  assert.deepEqual(t.warnings, []);
});

test("limits, same-meal potatoes and weekly fish are flagged", () => {
  assert.match(tallyDay([e("1", "chicken-potato-salad", "Lunch"), e("2", "potato-salad-cup", "Lunch")], "2026-12-14", byId).warnings.join(), /separate meals/);
  assert.match(tallyDay([e("1", "boiled-eggs", "Snack"), e("2", "shakshuka", "Dinner")], "2026-12-14", byId).warnings.join(), /Eggs: 4/);
  const fish = tallyDay([e("1", "baked-white-fish", "Dinner"), e("2", "baked-white-fish", "Dinner", "2026-12-18")], "2026-12-14", byId);
  assert.match(fish.warnings.join(), /once a week/);
  assert.ok(fish.daily[0].done);
  assert.equal(tallyDay([{ id: "9", type: "restaurant", refId: "x", date: "2026-12-14", slot: "Lunch" }], "2026-12-14", byId).uncounted, 1);
});

test("off-plan words are caught without flagging allowed foods", () => {
  assert.deepEqual(offPlan(["2 tbsp butter", "1 cup white rice", "1 tbsp lemon juice", "black pepper", "soy sauce", "rice flour"]).map((x) => x.word), ["butter", "soy"]);
  for (const x of RECIPES) assert.deepEqual(offPlan(x.ingredients.map(([a, f]) => `${a} ${FOODS[f]}`), x.stage), [], x.id);
  assert.equal(offPlan(["1 slice bread"]).length, 1);
  assert.equal(offPlan(["1 slice bread"], 2).length, 0);
  assert.equal(offPlan(["1 cup yogurt"], 2).length, 1);
});

test("every ingredient has nutrition and the totals are sensible", () => {
  for (const x of RECIPES) {
    for (const [amount, food] of x.ingredients) {
      if (UNCOUNTED.includes(food)) continue;
      assert.ok(grams(amount, food) > 0 || /cooked/.test(amount), `${x.id}: ${amount} ${food}`);
    }
    const n = nutritionOf(x);
    assert.ok(n.kcal > (x.section === "foods" ? -1 : 20) && n.kcal < 1100 && n.protein >= 0 && n.protein < 70, `${x.id}: ${JSON.stringify(n)}`);
    if (x.counts.chicken === 170) assert.ok(n.protein >= 38, x.id);
  }
  assert.deepEqual(nutritionOf(byId("boiled-eggs")), { kcal: 180, protein: 13 });
  assert.deepEqual(nutritionOf(byId("food-banana")), { kcal: 110, protein: 1 });
  assert.equal(nutritionOf({ custom: true, ingredients: [] }), null);
});

test("single foods count toward the day like recipes", () => {
  const foods = RECIPES.filter((x) => x.section === "foods");
  assert.ok(foods.length >= 14);
  const t = tallyDay([e("1", "food-chicken", "Dinner"), e("2", "food-egg", "Breakfast"), e("3", "food-egg", "Lunch"), e("4", "food-potato", "Lunch"), e("5", "food-potato", "Dinner"), e("6", "food-apple", "Snack"), e("7", "food-banana", "Snack"), e("8", "food-banana", "Snack")], "2026-12-14", byId);
  assert.ok(t.daily.every((d) => d.done), JSON.stringify(t.daily));
  assert.deepEqual(t.warnings, []);
  assert.match(tallyDay([e("1", "food-potato", "Lunch"), e("2", "food-potato", "Lunch")], "2026-12-14", byId).warnings.join(), /separate meals/);
});

test("a day adds up, and own recipes without numbers are reported", () => {
  const own = { id: "o", custom: true, ingredients: [], counts: {}, kcal: 100 };
  const t = tallyDay([e("1", "boiled-eggs", "Snack"), e("2", "o", "Lunch"), e("3", "strawberry-banana", "Smoothie")], "2026-12-14", (id) => (id === "o" ? own : byId(id)));
  assert.equal(t.nutrition.kcal, 280 + nutritionOf(byId("strawberry-banana")).kcal);
  assert.equal(t.nutrition.noNumbers, 1);
  assert.equal(t.nutrition.shakeKcal, nutritionOf(byId("strawberry-banana")).kcal);
});

test("shakes are about half of the day, and two power shakes get there", () => {
  assert.deepEqual(goalFrom({}), DEFAULT_GOAL);
  assert.equal(DEFAULT_GOAL.kcal, 1500);
  const goal = goalIn({ "daily-goal": { id: "daily-goal", kcal: 2400 } }, 1);
  const at = (kcal, protein, shakeKcal) => progress(goal, { kcal, protein, shakeKcal });
  assert.equal(at(0, 0, 0).kcalLeft, 2400);
  assert.equal(at(0, 0, 0).next, "Add about 2 more meals and 2 power shakes");
  assert.equal(at(1200, 45, 0).next, "Add about 2 more power shakes");
  assert.equal(at(1100, 48, 1100).next, "Add about 2 more meals");
  assert.equal(at(2250, 60, 1050).next, "Add a snack");
  assert.equal(at(2400, 60, 1050).next, "met");
  assert.equal(goalIn({ "daily-goal": { id: "daily-goal", kcal: 2000, protein: 60, formulaKcal: 700 } }, 1).shakeKcal, 1000);
  assert.deepEqual(nutritionOf({ custom: true, ingredients: [], formula: 2 }), { kcal: 500, protein: 18 });
  const two = tallyDay([e("1", "strawberry-rice-power", "Smoothie"), e("2", "melon-avocado-power", "Breakfast")], "2026-12-14", byId);
  assert.ok(two.nutrition.shakeKcal >= 1000 && two.nutrition.shakeKcal === two.nutrition.kcal);
  assert.deepEqual(two.warnings, []);
});

test("restaurant meals count toward the goal, estimated or as entered", () => {
  const out = (extra) => tallyDay([{ id: "9", type: "restaurant", refId: "limas", date: "2026-12-14", slot: "Lunch", ...extra }], "2026-12-14", byId).nutrition;
  assert.equal(out({}).kcal, 490);
  assert.equal(out({ kcal: 600, protein: 50 }).protein, 50);
});

test("power shakes are high in calories", () => {
  const shakes = RECIPES.filter((x) => x.ingredients.some((i) => i[1] === "orgain"));
  assert.equal(shakes.length, 7);
  assert.ok(!shakes.some((x) => x.ingredients.some((i) => i[1] === "rice")));
  for (const x of shakes) assert.ok(nutritionOf(x).kcal >= 450, x.id);
});

test("restaurant meals have numbers and count toward the day", () => {
  for (const r of RESTAURANTS) for (const k of r.meals) assert.ok(EAT_OUT[k], r.id + k);
  for (const [k, m] of Object.entries(EAT_OUT)) {
    assert.ok(m.kcal >= 60 && m.kcal < 750 && m.protein > 0 && m.portion && SLOTS.includes(m.slot), k);
    for (const f of m.foods) assert.ok(FOODS[f] && stageOfFood(f) <= (m.stage || 1), k + f);
    assert.deepEqual(tallyDay([{ id: "1", type: "restaurant", refId: "x", date: "2026-12-14", slot: m.slot, meal: m.name, counts: m.counts, stage: m.stage }], "2026-12-14", byId, m.stage || 1).warnings, [], k);
  }
  const day = (x) => tallyDay([{ id: "1", type: "restaurant", refId: "osm-n1", date: "2026-12-14", slot: "Lunch", ...x }], "2026-12-14", byId);
  const picked = day({ meal: "x", kcal: 470, protein: 51, counts: EAT_OUT.chickenEggs.counts });
  assert.equal(picked.nutrition.kcal, 470);
  assert.equal(picked.uncounted, 0);
  assert.ok(picked.daily.find((d) => d.key === "egg").done);
  const typed = day({ meal: "Soup", kcal: null, protein: null });
  assert.equal(typed.uncounted, 1);
  assert.equal(typed.nutrition.noNumbers, 1);
});

test("listings are grouped, findable and sorted by distance", () => {
  assert.equal(groupFor("Joe's Diner", "diner"), "breakfast");
  assert.equal(groupFor("Panda Express", "chinese"), "rice");
  assert.equal(groupFor("The Harbor", "seafood"), "fish");
  assert.equal(groupFor("Mezeh Mediterranean Grill", "mediterranean"), "mezeh");
  assert.equal(groupFor("Tony's", "pizza"), null);
  assert.equal(new Set(ALL.map((p) => p.id)).size, ALL.length);
  assert.equal(ALL.filter((p) => /mezeh/i.test(p.name)).length, 1);
  for (const p of ALL) {
    assert.ok(TIERS[p.tier] && p.meals.every((k) => EAT_OUT[k]), p.id);
    for (const v of Object.values(placeRecord(p))) if (p.live) assert.notEqual(v, undefined);
  }
  assert.equal(pickPlaces({ me: null, range: 5, words: "" }).length, RESTAURANTS.length);
  assert.ok(pickPlaces({ me: null, range: 5, words: "ellicott" }).length > 10);
  const close = pickPlaces({ me: [39.251, -76.815], range: 2, words: "" });
  assert.ok(close.some((p) => p.id === "mezeh") && close.every((p) => p.away <= 2));
  assert.equal(pickPlaces({ me: [34, -118], range: 10, words: "" }).length, 0);
  assert.ok(Math.abs(miles([39, -76], [40, -76]) - 69) < 0.5);
});

test("the stage follows the dates, and so do the limits, shakes and meals", () => {
  assert.equal(addDays("2026-12-13", 42), DEFAULT_DATES.two);
  assert.equal(addDays(DEFAULT_DATES.two, 42), DEFAULT_DATES.three);
  assert.deepEqual(["2026-12-13", "2027-01-23", "2027-01-24", "2027-03-06", "2027-03-07"].map((d) => stageOn(d, {})), [1, 1, 2, 2, 3]);
  assert.equal(stageOn("2027-01-25", { "stage-dates": { two: "2027-02-01", three: "2027-03-15" } }), 1);
  assert.deepEqual(stageInfo("2026-12-13", {}), { stage: 1, next: "2027-01-24", week: 1, weeks: 6, daysLeft: 42 });
  assert.equal(stageInfo("2027-01-23", {}).week, 6);
  assert.equal(stageInfo("2027-04-01", {}).next, null);
  assert.deepEqual([1, 2, 3].map((s) => goalIn({}, s).shakeKcal), [750, 375, 0]);
  assert.deepEqual([1, 2, 3].map((s) => opensOn(s, {})), ["", "2027-01-24", "2027-03-07"]);
  const on = (id, date, stage) => tallyDay([e("1", id, "Dinner", date)], date, byId, stage).warnings;
  assert.match(on("oatmeal-banana", "2026-12-14", 1).join(), /for stage 2/);
  assert.deepEqual(on("oatmeal-banana", "2027-01-25", 2), []);
  assert.match(tallyDay([e("1", "tuna-avocado-toast", "Lunch", "2027-01-25"), e("2", "tuna-avocado-toast", "Lunch", "2027-01-27")], "2027-01-25", byId, 2).warnings.join(), /Tuna is planned more than once/);
  assert.ok(tallyDay([], "2027-03-07", byId, 3).freeMeals && !tallyDay([], "2027-03-08", byId, 3).freeMeals);
  const ihop = ALL.find((p) => p.group === "breakfast");
  assert.deepEqual(mealsIn(ihop, 1), ihop.meals);
  assert.ok(mealsIn(ihop, 2).includes("oatmeal") && !mealsIn(ihop, 2).includes("yogurtFruit") && mealsIn(ihop, 3).includes("yogurtFruit"));
  for (const p of ALL) for (const k of mealsIn(p, 3)) assert.ok(EAT_OUT[k], p.id + k);
});

test("ratings are one per meal, ranked best first, and ask about meals already eaten", () => {
  const out = { id: "a", type: "restaurant", refId: "mezeh", meal: "White basmati rice", title: "White basmati rice, Mezeh", date: "2026-12-14", slot: "Lunch", kcal: 230, protein: 3, counts: {} };
  const list = [out, { ...out, id: "b", date: "2026-12-15" }, e("c", "boiled-eggs", "Snack"), e("d", "shakshuka", "Dinner", "2026-12-30"), { ...out, id: "x", meal: undefined }];
  assert.equal(ratingId(list[0]), ratingId(list[1]));
  assert.equal(ratingId(list[4]), null);
  assert.deepEqual(rankings({}, list, byId).toRate, []);
  for (const x of list) if (x.id !== "d") x.eaten = true;
  const first = rankings({}, list, byId);
  assert.deepEqual(first.toRate.map((x) => x.id), ["b", "c"]);
  const calls = {};
  for (const r of [ratingOf(out, 4, 1), ratingOf(list[2], 5, 2), ratingOf({ type: "recipe", refId: "gone", title: "x" }, 5, 3)]) calls[r.id] = r;
  const then = rankings({ ...calls, "daily-goal": { id: "daily-goal" } }, list, byId);
  assert.deepEqual(then.ranked.map((x) => [x.refId, x.times]), [["boiled-eggs", 1], ["mezeh", 2]]);
  assert.deepEqual(then.toRate, []);
  const full = ratingOf({ ...out, stage: 2, place: {} }, 3, 1);
  assert.ok(Object.keys(full).length <= 14 && Object.values(full).every((v) => v !== undefined));
});

test("the grocery list adds up the planned days and nothing else", () => {
  for (const x of RECIPES) {
    const one = groceryList([e("1", x.id, "Dinner")], byId, "2026-12-14", 1);
    const bought = one.aisles.flatMap((a) => a.items);
    for (const [, food] of x.ingredients) assert.ok(["water", "ice"].includes(food) || (SHOPPED.includes(food) && bought.some((i) => i.key === food)), x.id + food);
    for (const i of bought) assert.ok(i.need > 0 && i.name && !/NaN|undefined|^0/.test(i.amount), x.id + i.key + i.amount);
  }
  const plan = [e("1", "chicken-fried-rice", "Dinner"), e("2", "lemon-herb-chicken", "Dinner", "2026-12-15"), e("3", "lemon-herb-chicken", "Dinner", "2026-12-16"), e("4", "boiled-eggs", "Snack", "2026-12-20"),
    { id: "5", type: "restaurant", refId: "limas", meal: "White rice with your own chicken", title: "x", date: "2026-12-15", slot: "Lunch" }, e("6", "o", "Lunch", "2026-12-15"), e("7", "gone", "Lunch", "2026-12-15")];
  const own = { id: "o", custom: true, title: "Mine", ingredients: ["2 carrots"] };
  const l = groceryList(plan, (id) => (id === "o" ? own : byId(id)), "2026-12-14", 3);
  const get = (k) => l.aisles.flatMap((a) => a.items).find((i) => i.key === k);
  assert.equal(l.to, "2026-12-16");
  assert.equal(get("chicken").amount, "1 lb 8 oz (680 g)");
  assert.equal(get("rice").amount, "1 1/2 cups dry");
  assert.equal(get("egg").amount, "1");
  assert.deepEqual(get("lemon").meals, ["Chicken Fried Rice", "Lemon Herb Chicken and Rice x2"]);
  assert.deepEqual([l.cooking, l.eatingOut, l.own.length], [4, 1, 1]);
  assert.match(asText(l), /Mine\n- 2 carrots/);
  const tick = { "got-chicken": { need: 680, from: "2026-12-14", to: "2026-12-16" } };
  assert.ok(isGot(tick, get("chicken"), "2026-12-14", "2026-12-16") && isGot(tick, get("chicken"), "2026-12-15", "2026-12-16"));
  assert.ok(!isGot(tick, get("chicken"), "2026-12-14", "2026-12-17") && !isGot(tick, { key: "chicken", need: 850 }, "2026-12-14", "2026-12-16"));
});

test("every stage has breakfasts, lunches and dinners, and a family recipe keeps its own choice", () => {
  const meals = RECIPES.filter((x) => x.section === "meals");
  for (const s of [1, 2, 3]) for (const m of MEALS) assert.ok(meals.some((x) => x.stage === s && mealOf(x) === m), s + m);
  assert.deepEqual(MEALS.map((m) => meals.filter((x) => mealOf(x) === m).length), [8, 12, 14]);
  assert.equal(mealOf({ id: "own-1", title: "Pancakes", meal: "Dinner" }), "Dinner");
  assert.equal(mealOf({ id: "own-1", title: "Pancakes" }), "Breakfast");
});

test("a confirmed meal counts as eaten, leaves the plan alone, and needs no shopping", () => {
  const plan = [{ ...e("1", "chicken-fried-rice", "Dinner"), eaten: true }, e("2", "boiled-eggs", "Snack")];
  const t = tallyDay(plan, "2026-12-14", byId);
  const without = tallyDay(plan.map(({ eaten, ...x }) => x), "2026-12-14", byId);
  assert.equal(t.eaten.count, 1);
  assert.equal(without.eaten.count, 0);
  assert.ok(t.eaten.kcal > 0 && t.eaten.kcal < t.nutrition.kcal);
  assert.deepEqual(t.nutrition, without.nutrition);
  assert.deepEqual(groceryList(plan, byId, "2026-12-14", 1).cooking, 1);
});

test("no recipe mentions formula", () => {
  for (const x of RECIPES) assert.ok(!/formula/i.test(JSON.stringify(x)), x.id);
});

test("month grid starts on Sunday and covers the month", () => {
  const g = monthGrid(2026, 11).map(iso);
  assert.equal(g[0], "2026-11-29");
  assert.ok(g.includes("2026-12-31"));
  assert.equal(g.length % 7, 0);
  for (const r of RESTAURANTS) assert.ok(TIERS[r.tier] && r.pos.length === 2, r.id);
});
