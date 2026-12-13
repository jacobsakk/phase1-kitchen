# Phase 1 Kitchen

A Phase 1 meal planner with three tabs: a menu of recipes (meals, smoothies, snacks, plus your own), a map of restaurants to call, and a calendar.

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

## The shared calendar

Calendar entries, your own recipes and restaurant call notes sync through Firestore. The "Family link" button at the top copies a link with a long random code. Anyone with that link can see and change the calendar, so only send it to family and never post it.

The project is set in `frontend/src/firebaseConfig.js`. The access rules are in `firestore.rules`; after changing them, paste them into the Rules tab in the Firebase console and publish.
