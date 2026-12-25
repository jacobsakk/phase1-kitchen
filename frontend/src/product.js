// Looks up a scanned barcode in Open Food Facts, a free product database, and turns the answer into a recipe form.
const FIELDS = "product_name,product_name_en,brands,ingredients_text_en,ingredients_text,nutriments,serving_size,quantity";

// Ingredients come as one line separated by commas. Commas inside brackets stay, and the underscores that mark allergens go.
export function splitIngredients(text) {
  const out = [];
  let depth = 0;
  let cur = "";
  for (const ch of (text || "").replace(/_/g, "")) {
    if ("([".includes(ch)) depth += 1;
    if (")]".includes(ch)) depth = Math.max(0, depth - 1);
    if ((ch === "," || ch === ";") && depth === 0) { out.push(cur); cur = ""; } else cur += ch;
  }
  out.push(cur);
  return out.map((x) => x.trim().replace(/\.$/, "").trim()).filter(Boolean);
}

const num = (v) => (v === undefined || v === null || v === "" || Number.isNaN(Number(v)) ? null : Number(v));

// What the recipe form needs, from the database's answer. Numbers are per serving when the label gives one, else per 100 g.
export function productFromOFF(json, code) {
  const p = json?.product;
  if (!json || json.status !== 1 || !p) return null;
  const name = (p.product_name_en || p.product_name || "").trim();
  const brand = (p.brands || "").split(",")[0].trim();
  const n = p.nutriments || {};
  const perServing = num(n["energy-kcal_serving"]) != null;
  const kcal = perServing ? num(n["energy-kcal_serving"]) : num(n["energy-kcal_100g"]);
  const protein = perServing ? num(n.proteins_serving) : num(n.proteins_100g);
  const per = perServing ? (p.serving_size ? `Per serving (${p.serving_size})` : "Per serving") : kcal != null ? "Per 100 g" : "";
  const title = [brand && !name.toLowerCase().includes(brand.toLowerCase()) ? brand : "", name].filter(Boolean).join(" ") || `Product ${code}`;
  return {
    title: title.slice(0, 80),
    ingredients: splitIngredients(p.ingredients_text_en || p.ingredients_text),
    kcal: kcal == null ? "" : Math.round(kcal),
    protein: protein == null ? "" : Math.round(protein * 10) / 10,
    blurb: [per && `${per}, from the label.`, `Barcode ${code}.`].filter(Boolean).join(" ").slice(0, 140),
  };
}

// UPC codes are 12 digits and the database mostly files them under 13, so try both.
export async function lookupProduct(code, fetchFn = fetch) {
  const tries = code.length === 12 ? [code, `0${code}`] : [code];
  for (const c of tries) {
    const res = await fetchFn(`https://world.openfoodfacts.org/api/v2/product/${c}.json?fields=${FIELDS}`);
    if (!res.ok && res.status !== 404) throw new Error(`lookup failed: ${res.status}`);
    const found = productFromOFF(await res.json().catch(() => null), code);
    if (found) return found;
  }
  return null;
}
