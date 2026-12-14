// Meal ideas for eating out. Each is built only from PARTS, and every part is an allowed food (later stages are marked), so nothing off the list
// can slip in. They're ideas, not items from a menu. Numbers are USDA estimates unless `from` says otherwise.
// Each part: the food in foods.js, calories, protein, what it uses of the daily amounts, and how much it is.
const PARTS = {
  chicken: ["chicken", 204, 38, { chicken: 170 }, "6 oz chicken breast"],
  fish: ["fish", 116, 25, { fish: 1 }, "5 oz white fish"],
  eggs: ["egg", 143, 13, { egg: 2 }, "2 eggs"],
  egg: ["egg", 72, 6, { egg: 1 }, "1 egg"],
  rice: ["rice", 205, 4, {}, "1 cup white rice"],
  rice2: ["rice", 410, 9, {}, "2 cups white rice"],
  lettuce: ["lettuce", 5, 0, { lettuce: 3 }, "3 lettuce leaves"],
  spinach: ["spinach", 7, 1, { spinach: 1 }, "1 cup spinach"],
  tomato: ["tomato", 22, 1, { tomato: 1 }, "1 tomato"],
  cucumber: ["cucumber", 14, 1, { cucumber: 0.5 }, "1/2 peeled cucumber"],
  carrot: ["carrot", 25, 1, { carrot: 1 }, "1 carrot"],
  avocado: ["avocado", 160, 2, { avocado: 0.5 }, "1/2 avocado"],
  banana: ["banana", 105, 1, { banana: 1 }, "1 banana"],
  berries: ["strawberry", 19, 0, { strawberry: 5 }, "5 strawberries"],
  melon: ["melon", 23, 1, { melon: 1 }, "1 slice melon"],
  oil: ["oliveOil", 119, 0, {}, "1 tbsp olive oil"],
  oil2tsp: ["oliveOil", 80, 0, {}, "2 tsp olive oil"],
  broccoli: ["broccoli", 10, 1, { veg: 1 }, "2 broccoli florets"],
  sweetPotato: ["sweetPotato", 56, 1, { sweetPotato: 0.5 }, "1/2 baked sweet potato"],
  steak: ["steak", 190, 31, { steak: 1 }, "5 oz lean steak"],
  oats: ["oats", 150, 5, { oats: 1 }, "oatmeal made with water"],
  salmon: ["salmon", 200, 28, { fish: 1 }, "5 oz salmon"],
  shrimp: ["shrimp", 120, 28, { fish: 1 }, "5 oz shrimp"],
  yogurt: ["yogurt", 110, 6, { yogurt: 0.75 }, "3/4 cup plain yogurt"],
};
// slot is where it goes on the calendar unless someone picks another.
const WEEKLY = "Once a week at most.";
const meal = (slot, name, parts, note) => {
  const p = parts.split(" ").map((k) => PARTS[k]);
  const sum = (i) => p.reduce((n, x) => n + x[i], 0);
  return { slot, name, portion: p.map((x) => x[4]).join(", "), kcal: Math.round(sum(1) / 10) * 10, protein: sum(2), counts: Object.assign({}, ...p.map((x) => x[3])), foods: p.map((x) => x[0]), ...(note && { note }) };
};
const HOME = "Bring the chicken, cooked plain at home.";
const MEZEH = "Mezeh's nutrition page";

export const EAT_OUT = {
  eggs: meal("Breakfast", "Two boiled or poached eggs", "eggs"),
  friedEggs: meal("Breakfast", "Two eggs fried in olive oil", "eggs oil2tsp"),
  eggsFruit: meal("Breakfast", "Two eggs with banana and strawberries", "eggs banana berries"),
  eggsAvocado: meal("Breakfast", "Two eggs with avocado and tomato", "eggs avocado tomato"),
  eggsSpinach: meal("Breakfast", "Two eggs with spinach and tomato", "eggs spinach tomato oil2tsp"),
  eggsRice: meal("Breakfast", "Two eggs over white rice", "eggs rice oil2tsp"),
  chickenEggs: meal("Breakfast", "Chicken breast with two eggs", "chicken eggs oil"),
  chicken: meal("Dinner", "Grilled chicken breast", "chicken oil2tsp"),
  chickenRice: meal("Dinner", "Chicken breast with white rice", "chicken rice oil2tsp"),
  chickenRiceAvocado: meal("Dinner", "Chicken, rice and avocado bowl", "chicken rice avocado tomato oil2tsp"),
  chickenRiceSalad: meal("Dinner", "Chicken and rice with a side salad", "chicken rice lettuce tomato cucumber oil"),
  chickenRiceCarrot: meal("Dinner", "Chicken and rice with carrots", "chicken rice carrot oil2tsp"),
  chickenSalad: meal("Dinner", "Chicken salad plate", "chicken lettuce tomato cucumber oil"),
  chickenAvocado: meal("Dinner", "Chicken and avocado salad", "chicken avocado lettuce tomato oil2tsp"),
  chickenWraps: meal("Dinner", "Chicken lettuce wraps", "chicken lettuce cucumber carrot oil2tsp"),
  eggSalad: meal("Dinner", "Salad with two boiled eggs", "eggs lettuce tomato cucumber oil"),
  fish: meal("Dinner", "Grilled white fish with lemon", "fish oil2tsp", "Counts as his fish for the week."),
  fishRice: meal("Dinner", "White fish with rice", "fish rice oil2tsp", "Counts as his fish for the week."),
  fishSalad: meal("Dinner", "White fish with a salad", "fish lettuce tomato cucumber oil", "Counts as his fish for the week."),
  homeRice: meal("Dinner", "White rice with your own chicken", "chicken rice oil2tsp", HOME),
  homeRiceLarge: meal("Dinner", "Large white rice with your own chicken", "chicken rice2 oil2tsp", HOME),
  homeRiceSalad: meal("Dinner", "Rice and salad with your own chicken", "chicken rice lettuce tomato cucumber oil", HOME),
  riceAvocado: meal("Dinner", "Rice with avocado and cucumber", "rice avocado cucumber"),
  rice: meal("Snack", "White rice", "rice"),
  riceLarge: meal("Snack", "White rice, large", "rice2"),
  riceEgg: meal("Snack", "White rice with a boiled egg", "rice egg"),
  oneEgg: meal("Snack", "One boiled egg", "egg"),
  salad: meal("Snack", "Side salad with olive oil", "lettuce tomato cucumber oil"),
  avocadoTomato: meal("Snack", "Avocado and tomato", "avocado tomato"),
  fruit: meal("Snack", "Fruit bowl", "banana berries melon"),
  // Stage 2 and 3 meals; see MORE.
  chickenBroccoli: meal("Dinner", "Chicken with rice and broccoli", "chicken rice broccoli oil2tsp"),
  chickenSweetPotato: meal("Dinner", "Chicken with a baked sweet potato", "chicken sweetPotato lettuce tomato oil2tsp"),
  steakRice: meal("Dinner", "Lean steak with rice", "steak rice lettuce tomato oil2tsp", WEEKLY),
  oatmeal: meal("Breakfast", "Plain oatmeal with banana", "oats banana", WEEKLY),
  riceBroccoli: meal("Snack", "White rice with steamed broccoli", "rice broccoli"),
  salmonRice: meal("Dinner", "Grilled salmon with rice", "salmon rice oil2tsp"),
  salmonSalad: meal("Dinner", "Grilled salmon salad", "salmon lettuce tomato cucumber oil"),
  shrimpRice: meal("Dinner", "Grilled shrimp with rice", "shrimp rice oil2tsp"),
  yogurtFruit: meal("Breakfast", "Plain yogurt with fruit", "yogurt banana berries"),
  mezehBowl: { ...meal("Dinner", "Rice bowl with avocado and cherry tomatoes", "rice avocado tomato"), portion: "white basmati rice, avocado, cherry tomatoes", kcal: 355, protein: 5, from: MEZEH },
  mezehSpinach: { ...meal("Dinner", "Rice and spinach bowl with avocado", "rice spinach avocado tomato"), portion: "white basmati rice, baby spinach, avocado, cherry tomatoes", kcal: 370, protein: 7, from: MEZEH },
  mezehBowlHome: { ...meal("Dinner", "Rice bowl with your own chicken", "chicken rice avocado tomato"), portion: "the avocado and tomato bowl, 6 oz chicken breast", kcal: 635, protein: 43, from: `${MEZEH}, with the chicken estimated`, note: HOME },
  mezehSaladHome: { ...meal("Dinner", "Romaine and avocado salad with your own chicken", "chicken avocado lettuce tomato"), portion: "romaine, avocado, cherry tomatoes, 6 oz chicken breast", kcal: 415, protein: 41, from: `${MEZEH}, with the chicken estimated`, note: HOME },
  mezehRice: { ...meal("Snack", "White basmati rice", "rice"), portion: "1 full serving", kcal: 230, protein: 3, from: MEZEH },
  mezehSalad: { ...meal("Snack", "Romaine with avocado and cherry tomatoes", "avocado lettuce tomato"), portion: "no dressing", kcal: 135, protein: 3, from: MEZEH },
  chipotleRice: { ...meal("Snack", "Cilantro-lime white rice", "rice"), portion: "4 oz", kcal: 210, protein: 4, from: "Chipotle's 2021 nutrition sheet", note: "It has lime, which isn't on his list." },
  chipotleHome: { ...meal("Dinner", "White rice and romaine with your own chicken", "chicken rice lettuce"), portion: "4 oz rice, romaine, 6 oz chicken breast", kcal: 495, protein: 42, from: "Chipotle's 2021 nutrition sheet, with the chicken estimated", note: `The rice has lime, which isn't on his list. ${HOME}` },
};

// What each kind of place can add once a later stage starts.
export const MORE = {
  2: { breakfast: ["oatmeal"], grill: ["steakRice", "chickenSweetPotato", "chickenBroccoli"], fish: ["chickenBroccoli"], rice: ["riceBroccoli"], other: ["chickenBroccoli"] },
  3: { breakfast: ["yogurtFruit"], grill: ["salmonRice", "salmonSalad"], fish: ["salmonRice", "salmonSalad", "shrimpRice"], other: ["salmonRice"] },
};
for (const s of [2, 3]) for (const k of Object.values(MORE[s]).flat()) EAT_OUT[k].stage = s;
