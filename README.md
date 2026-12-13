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

## Share one calendar across devices

Without this, each device keeps its own calendar.

1. At console.firebase.google.com, create a project. Analytics isn't needed.
2. Open Firestore Database and create a database in production mode.
3. On its Rules tab, paste in `firestore.rules` and publish.
4. In Project settings, add a web app and copy its `firebaseConfig` values into `frontend/src/firebaseConfig.js`.

After that a "Family link" button appears at the top. Anyone with that link can see and change the calendar, so only send it to family and never post it.
