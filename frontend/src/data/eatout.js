// Plain things to order when eating out, with calories and protein for one serving. Most are estimates from USDA values
// for the portion named, because few kitchens publish numbers for a plain plate. `from` says when one isn't.
// counts: what it uses of the foods that have a daily amount, as in recipes.js.
export const EAT_OUT = {
  chicken: { name: "Plain grilled chicken breast", portion: "6 oz raw weight, 2 tsp oil", kcal: 280, protein: 38, counts: { chicken: 170 } },
  chickenRice: { name: "Plain chicken breast with white rice", portion: "6 oz chicken, 1 cup rice, 2 tsp oil", kcal: 490, protein: 42, counts: { chicken: 170 } },
  chickenSalad: { name: "Plain chicken breast on a plain salad", portion: "6 oz chicken, lettuce, tomato, cucumber, 1 tbsp olive oil", kcal: 370, protein: 41, counts: { chicken: 170, tomato: 1, cucumber: 0.5, lettuce: 3 } },
  chickenEggs: { name: "Plain chicken breast with two eggs", portion: "6 oz chicken, 2 eggs, 1 tbsp oil", kcal: 470, protein: 51, counts: { chicken: 170, egg: 2 } },
  eggs: { name: "Two eggs, poached or hard-boiled", portion: "2 large eggs", kcal: 140, protein: 13, counts: { egg: 2 } },
  friedEggs: { name: "Two eggs, cooked in olive or canola oil", portion: "2 large eggs, 1 tsp oil", kcal: 180, protein: 13, counts: { egg: 2 } },
  oneEgg: { name: "One hard-boiled egg", portion: "1 large egg", kcal: 70, protein: 6, counts: { egg: 1 } },
  fish: { name: "Plain white fish", portion: "5 oz, 2 tsp oil", kcal: 200, protein: 25, counts: { fish: 1 } },
  fishRice: { name: "Plain white fish with white rice", portion: "5 oz fish, 1 cup rice, 2 tsp oil", kcal: 400, protein: 29, counts: { fish: 1 } },
  rice: { name: "Plain steamed white rice", portion: "1 cup cooked", kcal: 210, protein: 4, counts: {} },
  riceLarge: { name: "Plain steamed white rice, large", portion: "2 cups cooked", kcal: 410, protein: 9, counts: {} },
  salad: { name: "Plain salad with olive oil", portion: "lettuce, tomato, cucumber, 1 tbsp oil", kcal: 160, protein: 2, counts: { tomato: 1, cucumber: 0.5, lettuce: 3 } },
  mezehBowl: { name: "Rice bowl with avocado and cherry tomatoes", portion: "white basmati rice, avocado, cherry tomatoes", kcal: 355, protein: 5, counts: { avocado: 0.5, tomato: 1 }, from: "Mezeh's nutrition page", note: "The rice is made with olive oil, salt, cumin, cilantro and bay leaf." },
  mezehBowlHome: { name: "Rice bowl plus plain chicken from home", portion: "the bowl above and 6 oz chicken breast cooked at home", kcal: 635, protein: 43, counts: { avocado: 0.5, tomato: 1, chicken: 170 }, from: "Mezeh's nutrition page, plus an estimate for the chicken", note: "Their own chicken doesn't fit." },
  mezehRice: { name: "White basmati rice", portion: "1 full serving", kcal: 230, protein: 3, counts: {}, from: "Mezeh's nutrition page", note: "" },
  mezehSalad: { name: "Romaine with avocado and cherry tomatoes", portion: "no dressing", kcal: 135, protein: 3, counts: { avocado: 0.5, tomato: 1, lettuce: 3 }, from: "Mezeh's nutrition page", note: "Bring olive oil and lemon." },
  chipotleRice: { name: "Cilantro-lime white rice", portion: "4 oz", kcal: 210, protein: 4, counts: {}, from: "Chipotle's printed nutrition sheet (2021)", note: "It's seasoned, so ask what oil and seasoning are in it." },
};
