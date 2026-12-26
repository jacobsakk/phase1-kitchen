import test from "node:test";
import assert from "node:assert/strict";
import { clean, importRecipe, minutes, recipeFromHtml } from "./importRecipe.js";

const page = `<html><head>
<script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"WebSite","name":"Site"},
{"@type":["Recipe","NewsArticle"],"name":"Lemon Garlic Chicken &amp; Rice","description":"A <b>bright</b>, easy weeknight dinner.",
"recipeYield":["4","4 servings"],"totalTime":"PT1H5M","recipeCategory":"Dinner",
"recipeIngredient":["1 &frac12; lb chicken breast","2 cups white rice","3 tbsp olive oil"],
"recipeInstructions":[{"@type":"HowToSection","name":"Rice","itemListElement":[{"@type":"HowToStep","text":"Cook the rice."}]},
{"@type":"HowToStep","text":"Sear the chicken until it reaches 165&#176;F."},"Serve."],
"nutrition":{"@type":"NutritionInformation","calories":"512 kcal","proteinContent":"41 g"}}]}</script></head></html>`;

test("a recipe page fills in the form", () => {
  const r = recipeFromHtml(page, "https://www.example.com/lemon-chicken");
  assert.equal(r.title, "Lemon Garlic Chicken & Rice");
  assert.equal(r.ingredients[0], "1 ½ lb chicken breast");
  assert.deepEqual(r.steps, ["Cook the rice.", "Sear the chicken until it reaches 165°F.", "Serve."]);
  assert.equal(r.time, 65);
  assert.equal(r.kcal, 512);
  assert.equal(r.protein, 41);
  assert.equal(r.section, "meals");
  assert.equal(r.meal, "Dinner");
  assert.match(r.blurb, /^A bright, easy weeknight dinner\. Makes 4 servings/);
  assert.ok(r.blurb.length <= 140);
  assert.equal(r.source, "https://www.example.com/lemon-chicken");
});

test("pages without a recipe, and odd formats", () => {
  assert.equal(recipeFromHtml("<html>no recipe</html>", "https://x.com"), null);
  assert.equal(recipeFromHtml('<script type="application/ld+json">{broken</script>', "https://x.com"), null);
  const one = recipeFromHtml('<script type="application/ld+json">[{"@type":"Recipe","name":"Shake","recipeCategory":"Smoothie","recipeInstructions":"Blend it.\\nPour it."}]</script>', "https://x.com");
  assert.equal(one.section, "smoothies");
  assert.deepEqual(one.steps, ["Blend it.", "Pour it."]);
  assert.equal(minutes("PT20M"), 20);
  assert.equal(clean("Mom&#39;s &quot;best&quot;"), `Mom's "best"`);
});

test("the second relay is tried when the first fails", async () => {
  let n = 0;
  const fake = async () => { n += 1; if (n === 1) throw new Error("down"); return { ok: true, text: async () => page }; };
  assert.equal((await importRecipe("https://example.com/r", fake)).kcal, 512);
  await assert.rejects(importRecipe("https://example.com/r", async () => ({ ok: true, text: async () => "<html></html>" })), /unreadable/);
  await assert.rejects(importRecipe("https://example.com/r", async () => ({ ok: false })), /unreachable/);
});
