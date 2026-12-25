import test from "node:test";
import assert from "node:assert/strict";
import { lookupProduct, productFromOFF, splitIngredients } from "./product.js";
import { offPlan } from "./tally.js";

const sample = {
  status: 1,
  product: {
    product_name: "Organic Nutrition Shake Strawberry", brands: "Kate Farms, Kate Farms Inc", serving_size: "325 ml",
    ingredients_text: "Purified water, pea protein*, agave syrup*, brown rice syrup solids*, sunflower oil*, natural flavors, vitamins (calcium, potassium)",
    nutriments: { "energy-kcal_serving": 330, proteins_serving: 16, "energy-kcal_100g": 101 },
  },
};

test("a scanned product fills in the recipe form", () => {
  const p = productFromOFF(sample, "811112030799");
  assert.equal(p.title, "Kate Farms Organic Nutrition Shake Strawberry");
  assert.equal(p.kcal, 330);
  assert.equal(p.protein, 16);
  assert.match(p.blurb, /Per serving \(325 ml\)/);
  assert.equal(p.ingredients.at(-1), "vitamins (calcium, potassium)");
  assert.equal(productFromOFF({ status: 0 }, "1"), null);
  assert.deepEqual(splitIngredients("Water, _milk_ protein, sugar."), ["Water", "milk protein", "sugar"]);
  const per100 = productFromOFF({ status: 1, product: { product_name: "Rice", nutriments: { "energy-kcal_100g": 360, proteins_100g: 7 } } }, "1");
  assert.match(per100.blurb, /Per 100 g/);
});

test("the off-plan check catches what packaged foods add", () => {
  const lines = ["pea protein", "agave", "sunflower oil", "natural flavors", "corn syrup solids", "carrageenan", "soybean oil", "cane sugar", "maltodextrin", "gellan gum", "whey protein"];
  for (const l of lines) assert.equal(offPlan([l]).length, 1, l);
  assert.deepEqual(offPlan(["water", "strawberries", "honey"]), []);
});

test("a 12-digit code is tried again with a leading zero", async () => {
  const asked = [];
  const fake = async (url) => { asked.push(url); return { ok: true, json: async () => (url.includes("/0123456789012.") ? sample : { status: 0 }) }; };
  assert.equal((await lookupProduct("123456789012", fake)).kcal, 330);
  assert.equal(asked.length, 2);
});
