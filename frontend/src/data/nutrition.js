// Calories and protein, worked out from each recipe's ingredients.
// PER_100G is [calories, grams of protein] per 100 g, raw unless noted (beans and lentils cooked), from USDA FoodData Central (SR Legacy).
const PER_100G = {
  chicken: [120, 22.5], fish: [82, 17.8], egg: [143, 12.6], potato: [77, 2.05],
  rice: [365, 7.13], riceCooked: [130, 2.69], riceNoodles: [364, 5.95], riceFlour: [366, 5.95],
  apple: [48, 0.27], banana: [89, 1.09], strawberry: [32, 0.67], melon: [34, 0.84], avocado: [160, 2],
  tomato: [18, 0.88], cucumber: [10, 0.59], carrot: [41, 0.93], spinach: [23, 2.86], lettuce: [15, 1.36],
  // From Orgain's label: 140 calories and 21 g protein in 2 scoops (36 g).
  orgain: [388.9, 58.3],
  tuna: [198, 29.1], steak: [135, 22], bread: [252, 12.5], wheatFlour: [340, 13.2], oats: [379, 13.2], quinoa: [368, 14.1],
  lentils: [116, 9], chickpeas: [164, 8.9], blackBeans: [132, 8.9], almonds: [579, 21.2], walnuts: [654, 15.2], tahini: [595, 17],
  sweetPotato: [86, 1.6], zucchini: [17, 1.2], mushroom: [22, 3.1], broccoli: [34, 2.8], cauliflower: [25, 1.9], pear: [57, 0.36], peach: [39, 0.9], kiwi: [61, 1.1], blueberry: [57, 0.7],
  salmon: [142, 19.8], shrimp: [85, 20], thigh: [121, 19.7], turkey: [114, 23.7], pasta: [352, 13.9], yogurt: [61, 3.5], cocoa: [228, 19.6], redPepper: [31, 1], mango: [60, 0.8],
  onion: [40, 1.1], garlic: [149, 6.36], lemon: [22, 0.35], oliveOil: [884, 0], honey: [304, 0.3],
};
// Grams in one piece, or in one of the unit named.
export const PIECE = { egg: 50, potato: 170, apple: 161, banana: 118, strawberry: 12, melon: 69, avocado: 200, tomato: 123, cucumber: 280, carrot: 61, lettuce: 10, onion: 110, bread: 40, almonds: 1.2, walnuts: 2, sweetPotato: 130, zucchini: 196, mushroom: 18, broccoli: 11, cauliflower: 13, pear: 178, peach: 150, kiwi: 69, blueberry: 1.4, redPepper: 119 };
export const CUP = { rice: 185, riceCooked: 158, riceFlour: 158, spinach: 30, wheatFlour: 120, oats: 80, quinoa: 170, lentils: 198, chickpeas: 164, blackBeans: 172, yogurt: 245, mango: 165 };
export const TBSP = { oliveOil: 13.5, honey: 21, lemon: 15, onion: 10, tahini: 15, cocoa: 5 };
// Too little to matter in the amounts used.
export const UNCOUNTED = ["salt", "pepper", "paprika", "cinnamon", "cumin", "turmeric", "mint", "oregano", "coriander", "rosemary", "basil", "thyme", "dill", "parsley", "ginger", "scallion", "water", "ice", "bakingPowder"];

const number = (t) => {
  const m = t.match(/^(?:(\d+) )?(\d+)\/(\d+)/);
  return m ? Number(m[1] || 0) + m[2] / m[3] : Number(t.match(/^\d+/)?.[0]);
};

// [amount, food] as it's written in a recipe, in grams.
export function grams(amount, food) {
  const said = amount.match(/\((\d+) g\)/);
  if (said) return Number(said[1]);
  const n = number(amount);
  if (/clove/.test(amount)) return n * 3;
  if (/\bcups?\b/.test(amount)) return n * CUP[food];
  if (/\btbsp\b/.test(amount)) return n * TBSP[food];
  if (/\btsp\b/.test(amount)) return (n * TBSP[food]) / 3;
  return n * PIECE[food];
}

// A restaurant meal before anyone enters real numbers: a plain chicken breast with a cup of rice and 2 tsp oil,
// or just the rice at a place that can only do sides. No restaurant here publishes numbers for a plain plate.
export const eatOutEstimate = (place) => (place.tier === "side" ? { kcal: 210, protein: 4 } : { kcal: 490, protein: 42 });

// { kcal, protein } for one serving, or null for one of your own recipes with no numbers entered. Recipes saved back when
// formula was entered apart (250 calories and 9 g protein a serving) keep those calories.
export function nutritionOf(recipe) {
  if (recipe.custom) {
    const f = recipe.formula || 0;
    if (recipe.kcal == null && recipe.protein == null && !f) return null;
    return { kcal: f ? (recipe.kcal ?? 0) + f * 250 : recipe.kcal ?? null, protein: f ? (recipe.protein ?? 0) + f * 9 : recipe.protein ?? null };
  }
  let kcal = 0;
  let protein = 0;
  for (const [amount, food] of recipe.ingredients) {
    if (UNCOUNTED.includes(food)) continue;
    const key = food === "rice" && /cooked/.test(amount) ? "riceCooked" : food;
    const g = grams(amount, key) / 100;
    kcal += g * PER_100G[key][0];
    protein += g * PER_100G[key][1];
  }
  // Single foods show their exact calories; recipes round to the nearest 10.
  return { kcal: recipe.section === "foods" ? Math.round(kcal) : Math.round(kcal / 10) * 10, protein: Math.round(protein) };
}
