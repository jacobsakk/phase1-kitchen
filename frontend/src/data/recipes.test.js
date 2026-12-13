import test from "node:test";
import assert from "node:assert/strict";
import { DAILY, FOODS, LIMITS } from "./foods.js";
import { RECIPES, SECTIONS } from "./recipes.js";
import { RESTAURANTS, TIERS } from "./restaurants.js";
import { monthGrid, iso, offPlan, tallyDay } from "../tally.js";

const tracked = [...DAILY, ...LIMITS];
const byId = (id) => RECIPES.find((x) => x.id === id);

test("recipes use only allowed foods and stay inside the daily limits", () => {
  assert.equal(new Set(RECIPES.map((x) => x.id)).size, RECIPES.length);
  for (const x of RECIPES) {
    assert.ok(SECTIONS.some((s) => s.key === x.section), x.id);
    assert.ok(x.steps.length, x.id);
    const used = new Set();
    for (const [, food] of x.ingredients) { assert.ok(FOODS[food], `${x.id}: ${food}`); used.add(food); }
    for (const f of tracked) {
      const n = x.counts[f.key] || 0;
      if (f.max) assert.ok(n <= f.max, `${x.id}: ${f.key}`);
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
  const lines = RECIPES.flatMap((x) => x.ingredients.map(([a, f]) => `${a} ${FOODS[f]}`)).filter((l) => !/flounder/.test(l));
  assert.deepEqual(offPlan(lines), []);
});

test("month grid starts on Sunday and covers the month", () => {
  const g = monthGrid(2026, 11).map(iso);
  assert.equal(g[0], "2026-11-29");
  assert.ok(g.includes("2026-12-31"));
  assert.equal(g.length % 7, 0);
  for (const r of RESTAURANTS) assert.ok(TIERS[r.tier] && r.pos.length === 2, r.id);
});
