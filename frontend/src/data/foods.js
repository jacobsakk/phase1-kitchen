// The allowed foods. These are stage 1 (Phase 1 on the diet sheets); STAGE_FOODS below adds the later ones. Recipes can only use foods in this list (recipes.test.js checks it), so a recipe
// with something off the list can't slip in. The one exception is in ASK_FIRST. Where the sheets disagree, the stricter one wins.
const FIRST = {
  chicken: "Fresh skinless chicken breast",
  fish: "Fresh lean white fish (cod, haddock, tilapia or flounder)",
  egg: "Egg",
  potato: "Fresh potato, peeled",
  rice: "White rice",
  riceNoodles: "Rice noodles (no preservatives)",
  riceFlour: "White rice flour",
  apple: "Apple, peeled",
  banana: "Banana",
  strawberry: "Strawberries",
  melon: "Cantaloupe or honeydew",
  avocado: "Avocado",
  tomato: "Fresh tomato",
  cucumber: "Cucumber, peeled",
  carrot: "Carrot",
  spinach: "Fresh spinach leaves",
  lettuce: "Lettuce leaves",
  onion: "Onion",
  scallion: "Green onion",
  garlic: "Garlic",
  ginger: "Fresh ginger",
  lemon: "Fresh lemon juice",
  oliveOil: "Olive oil",
  salt: "Salt",
  pepper: "Black pepper",
  paprika: "Paprika",
  cinnamon: "Cinnamon",
  cumin: "Cumin",
  turmeric: "Turmeric",
  mint: "Fresh mint",
  oregano: "Fresh oregano",
  coriander: "Fresh coriander (cilantro)",
  rosemary: "Fresh rosemary",
  basil: "Fresh basil",
  thyme: "Fresh thyme",
  dill: "Fresh dill",
  parsley: "Fresh parsley",
  honey: "Honey",
  water: "Water",
  ice: "Ice",
  formula: "Prescribed formula, mixed as directed",
  orgain: "Orgain unflavored protein powder",
};

// What stages 2 and 3 add, from the family's own sheet, with amounts from Children's Wisconsin's Phase 2 sheet (January 2026).
// Their Phase 3 sheet couldn't be read, so stage 3 amounts come from the family's sheet and tract.health's food list.
export const STAGE_FOODS = {
  2: {
    tuna: "Canned tuna in olive or canola oil", steak: "Fresh lean beef steak", bread: "Whole grain bread, homemade or additive-free", wheatFlour: "Whole wheat flour",
    oats: "Plain oats", quinoa: "Quinoa", lentils: "Lentils", chickpeas: "Chickpeas", blackBeans: "Black beans", almonds: "Almonds, plain", walnuts: "Walnuts, plain",
    tahini: "Raw tahini, no additives", sweetPotato: "Sweet potato", zucchini: "Zucchini", mushroom: "Mushrooms", broccoli: "Broccoli", cauliflower: "Cauliflower",
    pear: "Pear", peach: "Peach", kiwi: "Kiwi", blueberry: "Blueberries", bakingPowder: "Baking powder",
  },
  3: {
    salmon: "Fresh salmon", shrimp: "Fresh shrimp", thigh: "Skinless chicken thigh", turkey: "Fresh turkey", pasta: "Whole grain pasta", yogurt: "Plain additive-free yogurt",
    cocoa: "Unsweetened cocoa powder", redPepper: "Red bell pepper", mango: "Mango",
  },
};
export const FOODS = { ...FIRST, ...STAGE_FOODS[2], ...STAGE_FOODS[3] };
export const stageOfFood = (k) => (STAGE_FOODS[3][k] ? 3 : STAGE_FOODS[2][k] ? 2 : 1);

// Foods that share one daily amount with others, and the name it's counted under.
export const COUNTS_AS = {
  blueberry: "strawberry", wheatFlour: "bread", pasta: "bread", lentils: "legumes", chickpeas: "legumes", blackBeans: "legumes", almonds: "nuts", walnuts: "nuts",
  zucchini: "veg", mushroom: "veg", broccoli: "veg", cauliflower: "veg", pear: "fruit2", peach: "fruit2", kiwi: "fruit2", salmon: "fish", shrimp: "fish",
};

// Used because the family chose it, but not on the lists, so every recipe with it says why to ask first.
export const ASK_FIRST = {
  orgain: "Orgain powder isn't on the diet sheets' food lists. Its label lists pea protein, brown rice protein and chia, and stage 1 leaves out peas and other legumes. Ask the dietitian before using it.",
};

// Foods to eat every day. `need` is the daily target; `max` is set where the sheet gives a fixed number.
export const DAILY = [
  { key: "chicken", label: "Chicken breast", need: 150, unit: "g", note: "150-200 g, more is allowed" },
  { key: "egg", label: "Eggs", need: 2, max: 2 },
  { key: "potato", label: "Potatoes", need: 2, max: 2, perMeal: 1, note: "peeled, cooked and cooled, at separate meals" },
  { key: "apple", label: "Apple", need: 1, max: 1, note: "peeled" },
  { key: "banana", label: "Bananas", need: 2, max: 2 },
];

// Optional foods with a daily limit. `from` and `until` are the stages a limit applies in, and `max3` is a different one for stage 3.
// In stage 3 fruit and vegetables go by what he tolerates, so their limits stop.
export const LIMITS = [
  { key: "strawberry", label: "Strawberries", max: 5, until: 2, note: "or 10 blueberries in their place" },
  { key: "melon", label: "Melon", max: 1, unit: "slice", until: 2 },
  { key: "avocado", label: "Avocado", max: 1, perMeal: 0.5, until: 2 },
  { key: "tomato", label: "Tomatoes", max: 2, until: 2, note: "2 medium or 6 cherry; homemade sauce is extra" },
  { key: "cucumber", label: "Cucumbers", max: 2, until: 2 },
  { key: "carrot", label: "Carrot", max: 1, until: 2 },
  { key: "spinach", label: "Spinach", max: 1, unit: "cup", until: 2 },
  { key: "lettuce", label: "Lettuce", max: 3, unit: "leaves", until: 2 },
  { key: "honey", label: "Honey", max: 3, unit: "tbsp" },
  { key: "bread", label: "Bread", max: 1, max3: 2, unit: "slices", from: 2 },
  { key: "legumes", label: "Beans or lentils", max: 0.5, unit: "cup", from: 2 },
  { key: "sweetPotato", label: "Sweet potato", max: 0.5, from: 2, until: 2 },
  { key: "veg", label: "Zucchini, mushrooms, broccoli or cauliflower", max: 1, unit: "portion", from: 2, until: 2 },
  { key: "fruit2", label: "Pear, peach or kiwi", max: 1, from: 2, until: 2 },
  { key: "nuts", label: "Almonds or walnuts", max: 8, from: 2 },
  { key: "tahini", label: "Tahini", max: 2, unit: "tbsp", from: 2 },
  { key: "yogurt", label: "Yogurt", max: 1, unit: "cup", from: 3 },
];
export const limitsIn = (stage) => LIMITS.filter((f) => stage >= (f.from || 1) && stage <= (f.until || 3)).map((f) => (stage === 3 && f.max3 ? { ...f, max: f.max3 } : f));

// Foods with a weekly limit: how many days a week in stages 1, 2 and 3.
export const WEEKLY = [
  { key: "fish", label: "Fish", days: [1, 1, 2] },
  { key: "tuna", label: "Tuna", days: [0, 1, 1] },
  { key: "steak", label: "Steak", days: [0, 1, 1] },
  { key: "oats", label: "Oatmeal", days: [0, 1, 1] },
];
