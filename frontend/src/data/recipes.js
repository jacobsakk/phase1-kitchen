import { LATER } from "./recipesLater.js";

// Every recipe makes ONE serving. ingredients: [amount, food key from foods.js, prep note].
// counts: what one serving uses of the foods that have a daily amount (chicken in grams).
const r = (id, section, title, time, blurb, counts, ingredients, steps, tip, extra) => ({ id, section, title, time, blurb, counts, ingredients, steps, tip, ...extra });
const CH = "6 oz (170 g)";
const SP = [["pinch", "salt"], ["pinch", "pepper"]];
const SCOOPS = "2 scoops (36 g)";
const THIN = "The powder thickens as it sits. Add a splash of cold water if it gets too thick.";
const COLD = "Frozen fruit and plenty of ice keep it thick and hide the taste of the powder. Add a splash of cold water if it gets too thick.";
const COOKED = "Cook until the thickest part reaches 165°F (74°C).";

export const SECTIONS = [
  { key: "meals", label: "Meals", one: "Meal" },
  { key: "smoothies", label: "Smoothies", one: "Smoothie" },
  { key: "snacks", label: "Snacks", one: "Snack" },
  { key: "foods", label: "Foods", one: "Food" },
];

export const MEALS = ["Breakfast", "Lunch", "Dinner"];
// Which of the three each built-in meal is listed under. Any meal not named here is a dinner.
const LISTED = {
  Breakfast: ["spinach-tomato-omelet", "banana-pancakes", "apple-rice-porridge", "shakshuka", "oatmeal-banana", "fluffy-pancakes", "eggs-on-toast", "yogurt-bowl"],
  Lunch: ["potato-tortilla", "chicken-noodle-soup", "lettuce-wrap-burger", "golden-chicken-bowl", "chicken-potato-salad", "ginger-noodle-bowl", "quinoa-chicken-bowl", "lentil-soup", "chickpea-chicken-bowl", "stuffed-sweet-potato", "tuna-avocado-toast", "turkey-burger"],
};
// The family's own recipes carry the choice as `meal`; ones saved before there was a choice are guessed from the name.
export const mealOf = (x) => x.meal || MEALS.find((m) => LISTED[m]?.includes(x.id)) || (/omelet|pancake|porridge|oatmeal|breakfast/i.test(x.title || "") ? "Breakfast" : "Dinner");

const FIRST = [
  // ------------------------------------------------------------------ meals
  r("lemon-herb-chicken", "meals", "Lemon Herb Chicken and Rice", 30, "Pan-seared chicken with garlic, thyme and lemon over white rice.", { chicken: 170 },
    [[CH, "chicken"], ["1/2 cup dry", "rice"], ["1 tbsp", "oliveOil"], ["2 cloves", "garlic", "minced"], ["1 tbsp", "lemon"], ["1 tsp", "thyme", "leaves only"], ["1 tbsp", "parsley", "chopped"], ...SP],
    ["Cook the rice in water with a pinch of salt.", "Pound the chicken to an even 1/2 inch. Season with salt and pepper.", `Heat the oil over medium-high. Cook the chicken 5-6 minutes a side. ${COOKED}`, "Turn the heat to low. Add the garlic and thyme for 1 minute, then the lemon juice. Spoon it over the chicken.", "Rest 5 minutes, slice, and serve over the rice with parsley."]),
  r("chicken-fried-rice", "meals", "Chicken Fried Rice", 25, "The takeout favorite with ginger and garlic in place of soy sauce.", { chicken: 170, egg: 1, carrot: 0.5 },
    [[CH, "chicken", "small dice"], ["1 1/2 cups cooked", "rice", "cold"], ["1", "egg", "beaten"], ["1/2", "carrot", "finely diced"], ["2", "scallion", "sliced"], ["1 clove", "garlic", "minced"], ["1 tsp", "ginger", "grated"], ["1 1/2 tbsp", "oliveOil"], ["1 tsp", "lemon"], ...SP],
    ["Heat half the oil over medium-high. Cook the chicken with salt and pepper for 6-7 minutes, until 165°F (74°C). Set aside.", "Cook the carrot in the rest of the oil for 4 minutes, until tender.", "Add the garlic, ginger and scallions for 30 seconds.", "Push everything aside, scramble the egg in the gap until set.", "Add the rice and chicken. Stir-fry 3 minutes until hot, then finish with lemon."],
    "Chill leftover rice within an hour of cooking and use it the next day."),
  r("ginger-noodle-bowl", "meals", "Ginger Chicken Noodle Bowl", 25, "Rice noodles, seared chicken, cucumber and lots of fresh herbs.", { chicken: 170, cucumber: 0.5, carrot: 0.5, honey: 0.33 },
    [[CH, "chicken", "thin strips"], ["3 oz (85 g) dry", "riceNoodles"], ["1/2", "cucumber", "thin strips"], ["1/2", "carrot", "grated"], ["2 tsp", "ginger", "grated"], ["1 clove", "garlic", "grated"], ["2 tbsp", "lemon"], ["1 tsp", "honey"], ["2 tbsp", "oliveOil"], ["small handful", "mint"], ["small handful", "coriander"], ...SP],
    ["Cook the noodles as the package says. Rinse in cold water and drain.", "Whisk the lemon, honey, half the ginger, half the oil and a pinch of salt.", "Cook the chicken in the rest of the oil with the garlic and remaining ginger for 6-7 minutes, until 165°F (74°C).", "Toss the noodles with the dressing. Top with chicken, cucumber, carrot and herbs."],
    "Check the noodle label: rice and water only."),
  r("chicken-noodle-soup", "meals", "Homemade Chicken Noodle Soup", 40, "A gentle soup that makes its own broth, so there's no carton or cube.", { chicken: 170, carrot: 1 },
    [[CH, "chicken"], ["2 oz (55 g) dry", "riceNoodles"], ["1", "carrot", "thin coins"], ["1/2", "onion", "diced"], ["2 cloves", "garlic", "smashed"], ["2 slices", "ginger"], ["4 cups", "water"], ["1 tbsp", "oliveOil"], ["1 tbsp", "dill", "chopped"], ["1 tbsp", "parsley", "chopped"], ...SP],
    ["Soften the onion and carrot in the oil for 5 minutes.", "Add the water, garlic, ginger, chicken and 1/2 tsp salt. Bring to a gentle simmer.", "Simmer 15-18 minutes, until the chicken reaches 165°F (74°C). Lift it out and shred it.", "Add the noodles and cook until soft. Remove the ginger.", "Return the chicken and finish with herbs and pepper."]),
  r("tomato-basil-chicken", "meals", "Tomato Basil Chicken with Rice Noodles", 40, "A fresh tomato sauce made from scratch: the stand-in for spaghetti night.", { chicken: 170 },
    [[CH, "chicken", "bite-size pieces"], ["4 medium", "tomato", "chopped, for the sauce"], ["3 oz (85 g) dry", "riceNoodles", "wide"], ["1/2", "onion", "finely diced"], ["2 cloves", "garlic", "minced"], ["2 tbsp", "oliveOil"], ["6 leaves", "basil", "torn"], ["1 tsp", "oregano", "chopped"], ...SP],
    ["Brown the chicken in half the oil for 4 minutes, then set it aside.", "Soften the onion in the rest of the oil for 5 minutes. Add the garlic for 30 seconds.", "Add the tomatoes and a pinch of salt. Simmer 15-20 minutes, until thick.", "Return the chicken and simmer 5 minutes, until 165°F (74°C).", "Cook the noodles, then toss with the sauce, basil and oregano."],
    "Tomatoes cooked into homemade sauce are allowed on top of the daily two. Canned tomatoes and jarred sauce are not."),
  r("crispy-chicken-bites", "meals", "Crispy Chicken Bites", 30, "Rice-flour nuggets with a honey-lemon drizzle.", { chicken: 170, egg: 1, honey: 1 },
    [[CH, "chicken", "1-inch pieces"], ["1/3 cup", "riceFlour"], ["1", "egg", "beaten"], ["1 tsp", "paprika"], ["3 tbsp", "oliveOil"], ["1 tbsp", "honey"], ["2 tsp", "lemon"], ...SP],
    ["Mix the rice flour, paprika, salt and pepper.", "Dip the chicken in the egg, then press it into the flour.", "Heat the oil over medium. Cook the pieces 4 minutes a side, until crisp and 165°F (74°C).", "Stir the honey and lemon together and drizzle over."]),
  r("lettuce-wrap-burger", "meals", "Chicken Burger in Lettuce", 25, "A juicy patty from chicken you chop yourself, wrapped in crisp lettuce.", { chicken: 170, lettuce: 3, tomato: 0.5, avocado: 0.5 },
    [[CH, "chicken", "cubed"], ["2 tbsp", "onion", "grated"], ["1 clove", "garlic", "minced"], ["1/2 tsp", "cumin"], ["1/2 tsp", "paprika"], ["1 tbsp", "oliveOil"], ["3", "lettuce"], ["1/2", "tomato", "sliced"], ["1/2", "avocado", "mashed"], ["1 tsp", "lemon"], ...SP],
    ["Pulse the chicken in a food processor until coarsely ground.", "Mix with the onion, garlic, spices, salt and pepper. Shape into one patty.", "Cook in the oil over medium, 5-6 minutes a side, until 165°F (74°C).", "Mash the avocado with lemon. Wrap the patty in the lettuce with avocado and tomato."],
    "Grind it at home: packaged ground chicken often has dark meat and additives."),
  r("cumin-chicken-skewers", "meals", "Cumin Chicken Skewers", 30, "Grilled skewers with a chopped cucumber and tomato salad.", { chicken: 170, cucumber: 1, tomato: 1 },
    [[CH, "chicken", "1-inch cubes"], ["1 tsp", "cumin"], ["1 tsp", "paprika"], ["2 tbsp", "oliveOil"], ["2 tbsp", "lemon"], ["1 clove", "garlic", "grated"], ["1", "cucumber", "diced"], ["1 medium", "tomato", "diced"], ["1 tbsp", "mint", "chopped"], ["1/2 cup dry", "rice"], ...SP],
    ["Toss the chicken with the cumin, paprika, garlic, half the oil and half the lemon. Chill 10 minutes.", "Cook the rice.", "Thread onto skewers. Grill or broil 10-12 minutes, turning, until 165°F (74°C).", "Mix the cucumber, tomato, mint and the rest of the oil and lemon. Serve alongside."]),
  r("golden-chicken-bowl", "meals", "Golden Turmeric Chicken Bowl", 30, "Turmeric rice, seared chicken, spinach and avocado.", { chicken: 170, avocado: 0.5, spinach: 1 },
    [[CH, "chicken", "strips"], ["1/2 cup dry", "rice"], ["3/4 tsp", "turmeric"], ["1/2 tsp", "cumin"], ["1 cup", "spinach"], ["1/2", "avocado", "sliced"], ["1 clove", "garlic", "minced"], ["1 1/2 tbsp", "oliveOil"], ["1 tbsp", "lemon"], ...SP],
    ["Cook the rice with 1/4 tsp of the turmeric and a pinch of salt.", "Toss the chicken with the rest of the turmeric, the cumin, salt and pepper.", "Cook the chicken in 1 tbsp oil for 7-8 minutes, until 165°F (74°C).", "Add the garlic and spinach for 1 minute, until just wilted.", "Serve over the rice with avocado, lemon and the rest of the oil."]),
  r("chicken-potato-salad", "meals", "Chilled Chicken Potato Salad", 35, "A make-ahead lunch that covers one of the day's two cooled potatoes.", { chicken: 170, potato: 1, cucumber: 0.5 },
    [[CH, "chicken"], ["1 medium", "potato", "3/4-inch cubes"], ["1/2", "cucumber", "diced"], ["1", "scallion", "sliced"], ["2 tbsp", "oliveOil"], ["1 tbsp", "lemon"], ["1 tbsp", "dill", "chopped"], ...SP],
    ["Boil the potato in salted water for 10-12 minutes, until tender. Drain.", "Cool the potato, then refrigerate until cold all the way through.", "Poach the chicken in gently simmering water for 12-15 minutes, until 165°F (74°C). Cool and dice.", "Whisk the oil, lemon, dill, salt and pepper. Toss with everything and serve cold."],
    "The time doesn't include chilling. Make the potato the night before."),
  r("baked-white-fish", "meals", "Baked White Fish with Dill Rice", 25, "The once-a-week swap for chicken.", { fish: 1, tomato: 1 },
    [["up to 5 oz (140 g)", "fish"], ["1/2 cup dry", "rice"], ["1 medium", "tomato", "sliced"], ["1 clove", "garlic", "sliced"], ["1 1/2 tbsp", "oliveOil"], ["1 tbsp", "lemon"], ["1 tbsp", "dill", "chopped"], ...SP],
    ["Heat the oven to 400°F (200°C). Start the rice.", "Lay the tomato and garlic in a small dish. Set the fish on top with oil, salt and pepper.", "Bake 12-15 minutes, until the fish flakes and reaches 145°F (63°C).", "Stir the dill and lemon into the rice and serve."],
    "Allowed once a week, in place of that day's chicken. Buy it fresh, not smoked, breaded or canned."),
  r("spinach-tomato-omelet", "meals", "Spinach Tomato Omelet", 12, "A quick breakfast that covers both eggs.", { egg: 2, spinach: 1, tomato: 0.5 },
    [["2", "egg"], ["1 cup", "spinach"], ["1/2", "tomato", "diced"], ["1 tbsp", "oliveOil"], ["4 leaves", "basil", "torn"], ...SP],
    ["Beat the eggs with salt and pepper.", "Wilt the spinach and tomato in half the oil for 2 minutes. Set aside.", "Add the rest of the oil and the eggs. Cook gently until set.", "Fill with the vegetables and basil, then fold."]),
  r("banana-pancakes", "meals", "Banana Cinnamon Pancakes", 15, "Thin, soft pancakes with rice flour and no baking powder.", { banana: 1, egg: 1, strawberry: 3, honey: 1 },
    [["1 ripe", "banana", "mashed"], ["1", "egg"], ["1/4 cup", "riceFlour"], ["1/2 tsp", "cinnamon"], ["1 tbsp", "oliveOil"], ["3", "strawberry", "sliced"], ["1 tbsp", "honey"], ["pinch", "salt"]],
    ["Mix the banana, egg, rice flour, cinnamon and salt until smooth. Rest 5 minutes.", "Heat the oil over medium-low. Cook small pancakes 2-3 minutes a side, until set in the middle.", "Top with strawberries and honey."],
    "Baking powder isn't on the stage 1 list, so these are flat like crepes. Maple syrup is out, honey is fine."),
  r("apple-rice-porridge", "meals", "Apple Cinnamon Rice Porridge", 35, "A warm bowl that stands in for oatmeal.", { apple: 1, honey: 1 },
    [["1/3 cup dry", "rice"], ["2 1/2 cups", "water"], ["1", "apple", "small dice"], ["1/2 tsp", "cinnamon"], ["1 tbsp", "honey"], ["pinch", "salt"]],
    ["Simmer the rice, water and salt on low for 20 minutes, stirring often.", "Add the apple and cinnamon. Cook 10 minutes more, until creamy and the apple is soft.", "Add a splash of water if it gets too thick. Stir in the honey."]),
  r("shakshuka", "meals", "Eggs in Tomato Sauce", 30, "Two eggs cooked in a homemade cumin tomato sauce, over rice.", { egg: 2 },
    [["2", "egg"], ["4 medium", "tomato", "chopped, for the sauce"], ["1/2", "onion", "diced"], ["2 cloves", "garlic", "minced"], ["1 tsp", "cumin"], ["1 tsp", "paprika"], ["1 1/2 tbsp", "oliveOil"], ["1 tbsp", "parsley", "chopped"], ["1 cup cooked", "rice"], ...SP],
    ["Soften the onion in the oil for 5 minutes. Add the garlic, cumin and paprika for 30 seconds.", "Add the tomatoes and salt. Simmer 12-15 minutes, until thick.", "Make two wells, crack in the eggs, cover, and cook 6-8 minutes, until the whites and yolks are set.", "Serve over rice with parsley."]),
  r("potato-tortilla", "meals", "Spanish Potato Omelet", 35, "Potato, onion and egg, served cold in wedges. Good for a lunchbox.", { egg: 2, potato: 1 },
    [["1 medium", "potato", "thinly sliced"], ["2", "egg"], ["1/4", "onion", "thinly sliced"], ["2 tbsp", "oliveOil"], ["1 tbsp", "parsley", "chopped"], ...SP],
    ["Cook the potato and onion in the oil over medium-low for 15 minutes, until soft but not brown.", "Beat the eggs with salt, pepper and parsley. Stir in the potato.", "Return to a small pan over low heat for 6 minutes. Flip with a plate and cook 3-4 minutes, until fully set.", "Cool, then refrigerate until cold all the way through. Slice and eat cold."],
    "The time doesn't include chilling."),

  r("pesto-chicken-noodles", "meals", "Basil Pesto Chicken with Rice Noodles", 25, "Thin-sliced chicken and rice noodles tossed in a bright, dairy-free basil pesto.", { chicken: 170, spinach: 0.5 },
    [[CH, "chicken", "sliced thin"], ["1 1/4 oz (35 g) dry", "riceNoodles"], ["1 cup packed", "basil", "leaves only"], ["1/2 cup", "spinach"], ["2 1/2 tbsp", "oliveOil"], ["1 clove", "garlic"], ["1 tbsp", "lemon"], ...SP],
    ["Blend the basil, spinach, garlic, lemon, 2 tbsp of the oil and a pinch of salt until smooth. Add a spoonful of water if it's too thick.", "Cook the noodles as the package says. Drain, saving a few spoonfuls of the cooking water.", `Season the chicken with salt and pepper. Cook in the rest of the oil over medium-high for 2-3 minutes a side. ${COOKED}`, "Toss the noodles with the pesto and a splash of the noodle water off the heat, so the basil stays green.", "Top with the chicken."],
    "Store-bought pesto has cheese and pine nuts, which aren't on the list. This one is just basil, spinach, garlic, lemon and olive oil."),
  r("shawarma-chicken-bowl", "meals", "Chicken Shawarma Rice Bowl", 30, "Warm-spiced chicken over rice with a cool cucumber and tomato salad.", { chicken: 170, cucumber: 0.5, tomato: 1 },
    [[CH, "chicken", "thin strips"], ["1/2 cup dry", "rice"], ["1 tsp", "cumin"], ["1 tsp", "paprika"], ["1/2 tsp", "turmeric"], ["2 cloves", "garlic", "grated"], ["2 tbsp", "lemon"], ["1 1/2 tbsp", "oliveOil"], ["1/2", "cucumber", "diced"], ["1 medium", "tomato", "diced"], ["2 tbsp", "parsley", "chopped"], ...SP],
    ["Cook the rice.", "Toss the chicken with the spices, garlic, half the lemon, 1 tbsp of the oil, salt and pepper. Rest 10 minutes.", `Cook over medium-high for 6-8 minutes, until browned at the edges. ${COOKED}`, "Mix the cucumber, tomato, parsley and the rest of the lemon and oil.", "Serve the chicken over the rice with the salad."]),
  r("rosemary-chicken-potatoes", "meals", "Rosemary Chicken with Crispy Potatoes", 35, "Golden pan-crisped potatoes next to garlicky rosemary chicken.", { chicken: 170, potato: 1 },
    [[CH, "chicken"], ["1 medium", "potato", "peeled, in chunks"], ["2 tsp", "rosemary", "chopped"], ["2 cloves", "garlic", "smashed"], ["1 1/2 tbsp", "oliveOil"], ["1 tsp", "lemon"], ...SP],
    ["Boil the potato in salted water for 10-12 minutes, until just tender. Drain, cool, then refrigerate until cold all the way through. A potato cooked the day before works best.", "Season the chicken with salt, pepper and half the rosemary.", `Cook in 1/2 tbsp of the oil over medium heat, 5-6 minutes a side. ${COOKED} Rest it on a plate.`, "Add the rest of the oil, the cold potato, garlic and rosemary to the pan. Cook 8-10 minutes, turning, until golden.", "Slice the chicken, squeeze over the lemon and serve with the potatoes."],
    "The time doesn't include chilling the potato."),
  r("chicken-meatballs", "meals", "Chicken Meatballs in Tomato Sauce", 40, "Tender homemade meatballs simmered in fresh tomato sauce over rice.", { chicken: 170 },
    [[CH, "chicken", "cubed"], ["4 medium", "tomato", "chopped, for the sauce"], ["1/2 cup dry", "rice"], ["2 cloves", "garlic", "minced"], ["1/4", "onion", "finely diced"], ["1 tbsp", "parsley", "chopped"], ["6 leaves", "basil", "torn"], ["1 1/2 tbsp", "oliveOil"], ...SP],
    ["Pulse the chicken in a food processor until coarsely ground. Mix with half the garlic, the parsley, salt and pepper. Roll into 8 balls with wet hands.", "Brown the meatballs in 1 tbsp of the oil for 5 minutes, turning. Set aside.", "Soften the onion and the rest of the garlic in the rest of the oil for 3 minutes. Add the tomatoes and a pinch of salt and simmer 12 minutes, until thick.", "Start the rice.", "Return the meatballs to the sauce. Cover and simmer 10 minutes, until they reach 165°F (74°C). Add the basil and serve over the rice."],
    "Grind it at home: packaged ground chicken often has dark meat and additives. Tomatoes cooked into homemade sauce are allowed on top of the daily two."),
  r("honey-garlic-chicken", "meals", "Honey Garlic Chicken with Carrots", 25, "Sticky, sweet and garlicky, with tender carrots over rice.", { chicken: 170, carrot: 1, honey: 1 },
    [[CH, "chicken", "bite-size pieces"], ["1/2 cup dry", "rice"], ["1", "carrot", "thin coins"], ["1 tbsp", "honey"], ["3 cloves", "garlic", "minced"], ["1 tsp", "ginger", "grated"], ["1 tbsp", "lemon"], ["2 tbsp", "water"], ["1 tbsp", "oliveOil"], ["2", "scallion", "sliced"], ...SP],
    ["Cook the rice.", "Cook the carrot in the oil over medium heat for 5 minutes. Push it aside.", `Add the chicken with salt and pepper. Cook 6-7 minutes, stirring, until browned. ${COOKED}`, "Stir the honey, garlic, ginger, lemon and water together. Pour it in and cook 1-2 minutes, until sticky.", "Serve over the rice with the scallions."]),
  r("chicken-burrito-bowl", "meals", "Chicken Burrito Bowl", 30, "Cumin chicken, cilantro rice, fresh salsa and avocado.", { chicken: 170, avocado: 0.5, tomato: 1, lettuce: 2 },
    [[CH, "chicken"], ["1/2 cup dry", "rice"], ["1 tsp", "cumin"], ["1/2 tsp", "paprika"], ["1/2", "avocado", "sliced"], ["1 medium", "tomato", "diced"], ["2", "lettuce", "shredded"], ["2 tbsp", "onion", "finely diced"], ["2 tbsp", "coriander", "chopped"], ["2 tbsp", "lemon"], ["1 tbsp", "oliveOil"], ...SP],
    ["Cook the rice. Stir in half the cilantro and 1 tbsp of the lemon.", `Rub the chicken with the cumin, paprika, salt and pepper. Cook in the oil over medium-high, 5-6 minutes a side. ${COOKED} Rest, then slice.`, "Mix the tomato, onion, the rest of the cilantro and lemon, and a pinch of salt for the salsa.", "Build the bowl: rice, lettuce, chicken, salsa and avocado."]),
  r("fish-lettuce-tacos", "meals", "Fish Tacos in Lettuce Cups", 20, "Spiced white fish in crisp lettuce with avocado and salsa. A once-a-week swap for chicken.", { fish: 1, lettuce: 3, avocado: 0.5, tomato: 1 },
    [["up to 5 oz (140 g)", "fish"], ["3", "lettuce", "large cups"], ["1/2", "avocado", "mashed"], ["1 medium", "tomato", "diced"], ["1 tsp", "cumin"], ["1 tsp", "paprika"], ["2 tbsp", "coriander", "chopped"], ["2 tbsp", "lemon"], ["1 tbsp", "oliveOil"], ["1/2 cup dry", "rice"], ...SP],
    ["Cook the rice.", "Rub the fish with the cumin, paprika, salt and pepper.", "Cook in the oil over medium heat, 3-4 minutes a side, until it flakes and reaches 145°F (63°C). Break into chunks.", "Mash the avocado with half the lemon and a pinch of salt. Mix the tomato, cilantro and the rest of the lemon.", "Fill the lettuce cups with fish, avocado and salsa. Serve the rice on the side."]),
  // -------------------------------------------------------------- smoothies
  r("avocado-banana-power", "smoothies", "Avocado Banana Power Shake", 5, "Thick, creamy and lightly sweet.", { avocado: 0.5, banana: 1, honey: 1 },
    [["1 cup", "water", "cold"], [SCOOPS, "orgain"], ["1/2", "avocado"], ["1 ripe", "banana"], ["1 tbsp", "honey"], ["2 tsp", "oliveOil", "mild"], ["4 cubes", "ice"]], ["Blend the avocado, banana, honey, oil and ice with half the water until creamy.", "Add the powder and blend until no lumps are left.", "Add the rest of the water and blend for a few seconds."], THIN),
  r("apple-pie-power", "smoothies", "Apple Pie Power Shake", 10, "Soft apple and cinnamon, made creamy with avocado.", { apple: 1, avocado: 0.5, honey: 1.5 },
    [["3/4 cup", "water", "cold"], [SCOOPS, "orgain"], ["1", "apple", "peeled and diced"], ["1/2", "avocado"], ["1 1/2 tbsp", "honey"], ["2 tsp", "oliveOil", "light"], ["2 tsp", "lemon"], ["1/2 tsp", "cinnamon"], ["2 tbsp", "water", "to cook the apple"], ["4 cubes", "ice"]], ["Simmer the apple with the 2 tbsp of water, covered, for 5 minutes until soft. Let it cool.", "Blend the apple, avocado, honey, oil, lemon, cinnamon and ice with the cold water until smooth and creamy.", "Add the powder and blend for about 5 seconds, just until no lumps are left."], COLD),
  r("strawberry-rice-power", "smoothies", "Strawberry Avocado Power Shake", 5, "Thick and creamy strawberry, with no rice and no banana.", { strawberry: 5, avocado: 0.5, honey: 1.5 },
    [["3/4 cup", "water", "cold"], [SCOOPS, "orgain"], ["5", "strawberry", "hulled and frozen"], ["1/2", "avocado"], ["1 1/2 tbsp", "honey"], ["2 tsp", "oliveOil", "light"], ["2 tsp", "lemon"], ["4 cubes", "ice"]], ["Blend the strawberries, avocado, honey, oil, lemon and ice with the water until smooth and creamy.", "Add the powder and blend for about 5 seconds, just until no lumps are left."], COLD),
  r("strawberry-banana-power", "smoothies", "Strawberry Banana Power Shake", 5, "The classic, made creamy with avocado.", { strawberry: 5, banana: 1, avocado: 0.5, honey: 1 },
    [["3/4 cup", "water", "cold"], [SCOOPS, "orgain"], ["5", "strawberry", "hulled and frozen"], ["1 ripe", "banana", "frozen"], ["1/2", "avocado"], ["1 tbsp", "honey"], ["2 tsp", "oliveOil", "light"], ["2 tsp", "lemon"], ["4 cubes", "ice"]], ["Blend the strawberries, banana, avocado, honey, oil, lemon and ice with the water until smooth and creamy.", "Add the powder and blend for about 5 seconds, just until no lumps are left."], COLD),
  r("cinnamon-roll-power", "smoothies", "Cinnamon Roll Power Shake", 5, "Honey and cinnamon, made creamy with avocado.", { avocado: 0.5, honey: 2 },
    [["3/4 cup", "water", "cold"], [SCOOPS, "orgain"], ["1/2", "avocado"], ["2 tbsp", "honey"], ["2 tsp", "oliveOil", "light"], ["2 tsp", "lemon"], ["1 tsp", "cinnamon"], ["4 cubes", "ice"]], ["Blend the avocado, honey, oil, lemon, cinnamon and ice with the water until smooth and creamy.", "Add the powder and blend for about 5 seconds, just until no lumps are left."], COLD),
  r("green-power", "smoothies", "Green Power Shake", 5, "Avocado and banana hide the spinach.", { spinach: 1, avocado: 0.5, banana: 1, honey: 1.5 },
    [[SCOOPS, "orgain"], ["1 cup", "spinach"], ["1/2", "avocado"], ["1 ripe", "banana"], ["1 1/2 tbsp", "honey"], ["1 tbsp", "oliveOil", "mild"], ["1 cup", "water", "cold"], ["4 cubes", "ice"]], ["Blend the spinach and water until no flecks are left.", "Add the avocado, banana, honey, oil and ice. Blend until creamy.", "Add the powder and blend until no lumps are left."], THIN),
  r("melon-avocado-power", "smoothies", "Melon Avocado Power Shake", 5, "Fresh and creamy, with no banana.", { melon: 1, avocado: 0.5, honey: 1.5 },
    [[SCOOPS, "orgain"], ["1 slice", "melon", "cubed"], ["1/2", "avocado"], ["1 1/2 tbsp", "honey"], ["1 tbsp", "oliveOil", "mild"], ["1 tbsp", "lemon"], ["3/4 cup", "water", "cold"], ["4 cubes", "ice"]], ["Blend everything except the powder until creamy.", "Add the powder and blend until no lumps are left."], THIN),
  r("strawberry-banana", "smoothies", "Strawberry Banana", 5, "The classic, with no milk.", { strawberry: 5, banana: 1 },
    [["3/4 cup", "water", "cold"], ["1", "banana"], ["5", "strawberry", "hulled"], ["4 cubes", "ice"]], ["Blend the fruit and ice until smooth.", "Add the water and blend for a few seconds.", "Drink right away."]),
  r("banana-cinnamon-shake", "smoothies", "Banana Cinnamon Shake", 5, "Sweet and cold, with a little cinnamon.", { banana: 1, honey: 1 },
    [["3/4 cup", "water", "cold"], ["1 ripe", "banana"], ["1 tbsp", "honey"], ["1/2 tsp", "cinnamon"], ["5 cubes", "ice"]], ["Blend the banana, honey, cinnamon and ice until thick.", "Add the water and blend for a few seconds."]),
  r("apple-pie-smoothie", "smoothies", "Apple Pie", 10, "Soft-cooked apple, banana and cinnamon.", { apple: 1, banana: 1 },
    [["3/4 cup", "water", "cold"], ["1", "apple", "diced"], ["1", "banana"], ["1/2 tsp", "cinnamon"], ["2 tbsp", "water", "to cook the apple"], ["4 cubes", "ice"]], ["Simmer the apple with the 2 tbsp of water, covered, for 5 minutes until soft. Let it cool.", "Blend the apple, banana, cinnamon and ice until smooth.", "Add the water and blend for a few seconds."]),
  r("green-smoothie", "smoothies", "Mellow Green", 5, "A cup of spinach you can't taste.", { spinach: 1, banana: 1, honey: 1 },
    [["3/4 cup", "water", "cold"], ["1 cup", "spinach"], ["1", "banana"], ["1 tbsp", "honey"], ["4 cubes", "ice"]], ["Blend the spinach, banana, honey and ice with a splash of the water until very smooth.", "Add the rest of the water and blend for a few seconds."]),
  r("avocado-cream", "smoothies", "Avocado Banana Cream", 5, "Rich and creamy, with a little lemon.", { avocado: 0.5, banana: 1, honey: 1 },
    [["3/4 cup", "water", "cold"], ["1/2", "avocado"], ["1", "banana"], ["1 tbsp", "honey"], ["1 tsp", "lemon"], ["4 cubes", "ice"]], ["Blend the avocado, banana, honey, lemon and ice until creamy.", "Add the water and blend for a few seconds."]),
  r("melon-mint", "smoothies", "Melon Mint Cooler", 5, "Light and cold.", { melon: 1, cucumber: 0.5, honey: 1 },
    [["1 slice", "melon", "cubed"], ["1/2", "cucumber"], ["5 leaves", "mint"], ["1 tbsp", "honey"], ["1 tbsp", "lemon"], ["1/2 cup", "water"], ["6 cubes", "ice"]], ["Blend everything until smooth.", "Pour over more ice."]),
  r("carrot-ginger", "smoothies", "Carrot Apple Ginger", 15, "Bright and a little spicy.", { carrot: 1, apple: 1, honey: 1 },
    [["1", "carrot", "sliced"], ["1", "apple", "diced"], ["1 tsp", "ginger", "grated"], ["1 tbsp", "lemon"], ["1 tbsp", "honey"], ["3/4 cup", "water"], ["5 cubes", "ice"]], ["Simmer the carrot in a little water for 8-10 minutes, until very soft. Drain and cool.", "Blend everything until smooth."]),
  r("strawberry-basil", "smoothies", "Strawberry Basil Lemonade", 5, "A slushy for hot days.", { strawberry: 5, honey: 1.5 },
    [["5", "strawberry", "hulled"], ["4 leaves", "basil"], ["2 tbsp", "lemon"], ["1 1/2 tbsp", "honey"], ["3/4 cup", "water"], ["8 cubes", "ice"]], ["Blend everything until slushy."]),
  r("strawberry-melon", "smoothies", "Strawberry Melon", 5, "Sweet melon and strawberry.", { melon: 1, strawberry: 3 },
    [["3/4 cup", "water", "cold"], ["1 slice", "melon", "cubed"], ["3", "strawberry", "hulled"], ["4 cubes", "ice"]], ["Blend the fruit and ice until smooth.", "Add the water and blend for a few seconds."]),

  // ----------------------------------------------------------------- snacks
  r("baked-apple", "snacks", "Warm Cinnamon Apple Slices", 20, "Apple pie filling without the pie.", { apple: 1, honey: 1 },
    [["1", "apple", "sliced"], ["1/2 tsp", "cinnamon"], ["1 tbsp", "honey"], ["1 tsp", "lemon"], ["1 tbsp", "water"]], ["Heat the oven to 375°F (190°C).", "Toss everything in a small baking dish and cover.", "Bake 15 minutes, until soft."]),
  r("cold-potato-wedges", "snacks", "Chilled Paprika Potato Wedges", 40, "Roasted ahead and eaten cold: one of the day's two potatoes.", { potato: 1 },
    [["1 medium", "potato", "wedges"], ["1 tbsp", "oliveOil"], ["1 tsp", "paprika"], ["1 tsp", "rosemary", "chopped"], ["pinch", "salt"]], ["Heat the oven to 425°F (220°C).", "Toss everything together. Roast 30-35 minutes, turning once.", "Cool, then refrigerate until cold all the way through."], "The time doesn't include chilling. Roast a batch and keep it up to 3 days."),
  r("potato-salad-cup", "snacks", "Lemon Dill Potato Cup", 20, "A small cold potato salad with no mayo.", { potato: 1 },
    [["1 medium", "potato", "cubed"], ["1 tbsp", "oliveOil"], ["2 tsp", "lemon"], ["1 tbsp", "dill", "chopped"], ["1", "scallion", "sliced"], ...SP], ["Boil the potato 10-12 minutes, until tender. Drain.", "Cool, then refrigerate until cold all the way through.", "Toss with everything else."], "The time doesn't include chilling."),
  r("guac-cucumber", "snacks", "Guacamole with Cucumber Chips", 10, "Half an avocado, the most for one sitting.", { avocado: 0.5, cucumber: 1, tomato: 0.5 },
    [["1/2", "avocado"], ["1", "cucumber", "thick rounds"], ["1/2", "tomato", "diced"], ["1 tbsp", "onion", "minced"], ["2 tsp", "lemon"], ["1 tbsp", "coriander", "chopped"], ["pinch", "salt"]], ["Mash the avocado with the lemon and salt.", "Stir in the tomato, onion and coriander.", "Scoop with the cucumber."]),
  r("boiled-eggs", "snacks", "Paprika Boiled Eggs", 15, "Both daily eggs in one snack.", { egg: 2 },
    [["2", "egg"], ["1 tsp", "oliveOil"], ["pinch", "paprika"], ["pinch", "salt"]], ["Lower the eggs into boiling water for 11 minutes.", "Cool in ice water and peel.", "Halve, then top with oil, paprika and salt."]),
  r("banana-ice-cream", "snacks", "Banana Soft Serve", 5, "One ingredient does all the work.", { banana: 1, strawberry: 2 },
    [["1 ripe", "banana", "sliced and frozen at home"], ["2", "strawberry", "sliced"], ["pinch", "cinnamon"], ["1 tbsp", "water", "if needed"]], ["Blend the frozen banana and cinnamon, scraping down often, until creamy.", "Add water a little at a time if it won't blend.", "Top with strawberries."], "Freeze the banana slices for at least 3 hours first."),
  r("rice-flatbread", "snacks", "Herb Rice Flatbread", 20, "A soft bread stand-in that needs no yeast.", {},
    [["1/2 cup", "riceFlour"], ["1/2 cup", "water", "boiling"], ["1 tbsp", "oliveOil"], ["1 tsp", "oregano", "chopped"], ["1/4 tsp", "salt"]], ["Stir the rice flour, salt, oregano and half the oil into the hot water. Cover 5 minutes.", "Knead until smooth. Add a little flour if it's sticky.", "Split in two and roll thin between sheets of parchment.", "Cook in the rest of the oil over medium-high, 2 minutes a side."]),
  r("banana-bites", "snacks", "Baked Banana Bites", 25, "Soft little cookies for something sweet.", { banana: 1, egg: 1, honey: 1 },
    [["1 ripe", "banana", "mashed"], ["1", "egg"], ["1/2 cup", "riceFlour"], ["1 tbsp", "honey"], ["1/2 tsp", "cinnamon"], ["1 tbsp", "oliveOil"], ["pinch", "salt"]], ["Heat the oven to 350°F (175°C). Line a tray with parchment.", "Mix everything into a thick batter.", "Drop 8 spoonfuls and flatten a little.", "Bake 14-16 minutes, until firm."]),
  r("chicken-cucumber-bites", "snacks", "Chicken Cucumber Bites", 20, "A small high-protein plate that adds to the day's chicken.", { chicken: 85, cucumber: 0.5 },
    [["3 oz (85 g)", "chicken"], ["1/2", "cucumber", "rounds"], ["2 tsp", "oliveOil"], ["1 tsp", "lemon"], ["1 tsp", "dill", "chopped"], ...SP], ["Poach the chicken in simmering water for 10-12 minutes, until 165°F (74°C). Cool.", "Slice, then toss with the oil, lemon, dill, salt and pepper.", "Serve on the cucumber rounds."]),
  r("honey-fruit-cup", "snacks", "Honey Mint Fruit Cup", 5, "Strawberries and melon with lemon.", { strawberry: 5, melon: 1, honey: 0.5 },
    [["5", "strawberry", "quartered"], ["1 slice", "melon", "cubed"], ["1/2 tbsp", "honey"], ["1 tsp", "lemon"], ["3 leaves", "mint", "sliced"]], ["Stir the honey and lemon together.", "Toss with the fruit and mint."]),
];

// Single foods from the stage 1 list, one portion each, so they can go on the calendar on their own.
const f = (id, title, blurb, counts, ingredients, steps, tip) => r(`food-${id}`, "foods", title, 0, blurb, counts, ingredients, steps, tip);
const SINGLE = [
  f("chicken", "Chicken Breast", "Plain cooked chicken breast. One of these covers the day's chicken.", { chicken: 170 },
    [[CH, "chicken"], ["1 tsp", "oliveOil"], ...SP], ["Season with salt and pepper.", `Cook in the oil over medium heat, 5-6 minutes a side, or poach it in simmering water for 12-15 minutes. ${COOKED}`]),
  f("egg", "Egg", "One egg, cooked how you like it.", { egg: 1 },
    [["1", "egg"], ["pinch", "salt"]], ["Boil for 11 minutes, or scramble in a nonstick pan until fully set.", "Season with salt."]),
  f("potato", "Potato", "One peeled potato, cooked and cooled.", { potato: 1 },
    [["1 medium", "potato", "peeled"], ["pinch", "salt"]], ["Boil in salted water for 15-20 minutes, until tender. Drain.", "Cool, then refrigerate until cold all the way through. Eat it cold or gently warmed."],
    "The two daily potatoes go at separate meals."),
  f("rice", "White Rice", "About a cup of plain cooked white rice.", {},
    [["1/3 cup dry", "rice"], ["2/3 cup", "water"], ["pinch", "salt"]], ["Bring the water and salt to a boil. Add the rice, cover and cook on low for 15 minutes.", "Rest 5 minutes covered, then fluff."],
    "Refrigerate leftovers within an hour of cooking."),
  f("apple", "Apple", "One peeled apple, raw or baked.", { apple: 1 }, [["1", "apple", "peeled"]], ["Peel, core and slice."]),
  f("banana", "Banana", "One banana.", { banana: 1 }, [["1", "banana"]], ["Peel and eat."]),
  f("strawberry", "Strawberries", "Five strawberries, the day's limit.", { strawberry: 5 }, [["5", "strawberry"]], ["Rinse and hull."]),
  f("melon", "Melon", "One slice of cantaloupe or honeydew.", { melon: 1 }, [["1 slice", "melon"]], ["Remove the rind and seeds, then cube."]),
  f("avocado", "Avocado", "Half an avocado, the most for one meal.", { avocado: 0.5 }, [["1/2", "avocado"], ["pinch", "salt"]], ["Slice or mash, and season with salt."]),
  f("tomato", "Tomato", "One fresh tomato.", { tomato: 1 }, [["1 medium", "tomato"], ["pinch", "salt"]], ["Slice and season with salt."]),
  f("cucumber", "Cucumber", "One peeled cucumber.", { cucumber: 1 }, [["1", "cucumber", "peeled"], ["pinch", "salt"]], ["Peel, slice and season with salt."]),
  f("carrot", "Carrot", "One carrot, raw or cooked.", { carrot: 1 }, [["1", "carrot"]], ["Peel and cut into sticks, or boil coins for 8-10 minutes until tender."]),
  f("spinach", "Spinach", "A cup of fresh spinach, raw or wilted.", { spinach: 1 }, [["1 cup", "spinach"], ["1 tsp", "oliveOil"], ["pinch", "salt"]], ["Eat raw, or wilt in the oil for 1 minute and season with salt."]),
  f("lettuce", "Lettuce", "Three lettuce leaves.", { lettuce: 3 }, [["3", "lettuce"]], ["Rinse and pat dry."]),
];

// `stage` is the first stage a recipe fits; everything above is stage 1.
const ALL = [...FIRST.map((x) => ({ ...x, stage: 1 })), ...SINGLE.map((x) => ({ ...x, stage: 1 })), ...LATER];
// A retired recipe is off the menu, but days it was already planned on still find it.
export const RECIPES = ALL.filter((x) => !x.retired);

export const recipeById = Object.fromEntries(ALL.map((x) => [x.id, x]));
