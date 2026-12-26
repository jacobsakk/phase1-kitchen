# Oliver's Menu

A meal planner for a three-stage diet: a menu of recipes (meals, smoothies, snacks, plus your own), a map of restaurants with meal ideas, and a calendar. The menu, map and limits follow the stage dates (`frontend/src/stage.js`, or "Change dates" on the dashboard).

A planning tool, not medical advice. Follow the care team's instructions.

## Run it

```
cd frontend
npm install
npm run dev
npm test
```

## Publish changes

From `frontend`, run `npm run deploy`. It needs the GitHub command-line tool, signed in.

## Where things are

- `frontend/src/data/foods.js`: the allowed foods and daily amounts
- `frontend/src/data/recipes.js`: the recipes (the tests reject any food that isn't in `foods.js`)
- `frontend/src/data/restaurants.js`: the map
- `frontend/src/tally.js`: daily totals and warnings

## Scanning products

"Scan a product" on the Menu reads a barcode with the phone's camera (or the typed number) and looks it up in Open Food Facts, a free product database. It fills in the name, calories, protein and ingredients, and the form warns about ingredients that aren't on the list. The code is in `frontend/src/Scanner.jsx` and `frontend/src/product.js`.

## Recipes from a link

"Add your own" has a box for a recipe link. Most recipe sites describe the recipe in a standard hidden block (schema.org Recipe), which `frontend/src/importRecipe.js` reads for the name, description, ingredients, steps, time and nutrition. A browser can't read another site directly, so the page is fetched through a free public relay (allorigins.win, then codetabs.com); only the link is sent. If both are down, or a site has no recipe block, the form says so and the recipe can be typed in.

## The shared calendar

Calendar entries, your own recipes and restaurant call notes sync through Firestore. The "Family link" button at the top copies a link with a long random code. Anyone with that link can see and change the calendar, so only send it to family and never post it.

The project is set in `frontend/src/firebaseConfig.js`. The access rules are in `firestore.rules`; after changing them, paste them into the Rules tab in the Firebase console and publish.
