// The Phase 1 allowed foods. Recipes can only use foods in this list (recipes.test.js checks it), so a recipe
// with something off the list can't slip in. The one exception is in ASK_FIRST. Where the sheets disagree, the stricter one wins.
export const FOODS = {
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

// Used because the family chose it, but not on the Phase 1 lists, so every recipe with it says why to ask first.
export const ASK_FIRST = {
  orgain: "Orgain powder isn't on the Phase 1 food list. Its label lists pea protein, brown rice protein and chia, and Phase 1 leaves out peas and other legumes. Ask the dietitian before using it.",
};

// Foods to eat every day. `need` is the daily target; `max` is set where the sheet gives a fixed number.
export const DAILY = [
  { key: "chicken", label: "Chicken breast", need: 150, unit: "g", note: "150-200 g, more is allowed" },
  { key: "egg", label: "Eggs", need: 2, max: 2 },
  { key: "potato", label: "Potatoes", need: 2, max: 2, perMeal: 1, note: "peeled, cooked and cooled, at separate meals" },
  { key: "apple", label: "Apple", need: 1, max: 1, note: "peeled" },
  { key: "banana", label: "Bananas", need: 2, max: 2 },
];

// Optional foods with a daily limit.
export const LIMITS = [
  { key: "strawberry", label: "Strawberries", max: 5 },
  { key: "melon", label: "Melon", max: 1, unit: "slice" },
  { key: "avocado", label: "Avocado", max: 1, perMeal: 0.5 },
  { key: "tomato", label: "Tomatoes", max: 2, note: "2 medium or 6 cherry; homemade sauce is extra" },
  { key: "cucumber", label: "Cucumbers", max: 2 },
  { key: "carrot", label: "Carrot", max: 1 },
  { key: "spinach", label: "Spinach", max: 1, unit: "cup" },
  { key: "lettuce", label: "Lettuce", max: 3, unit: "leaves" },
  { key: "honey", label: "Honey", max: 3, unit: "tbsp" },
];
