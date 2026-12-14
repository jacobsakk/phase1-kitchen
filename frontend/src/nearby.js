import { MORE } from "./data/eatout.js";
import { LISTINGS } from "./data/listings.js";
import { EGGS, MEZEH, PLAIN, RICE, restaurantById, RESTAURANTS, SALAD } from "./data/restaurants.js";

const FISH = "A lean white fish, up to 5 oz, cooked in olive or canola oil with only salt, pepper and lemon.";
// What a kind of kitchen can most likely make plain. `match` is tried against the place's cuisine and name, in order.
const GROUPS = [
  { key: "mezeh", tier: "side", match: /mezeh/, kind: "Mediterranean bowls", ...MEZEH },
  { key: "chipotle", tier: "side", match: /chipotle/, kind: "Mexican", meals: ["chipotleHome", "chipotleRice"], ask: ["White rice on its own, and plain romaine."], watch: "The chicken is marinated, and the beans, salsas and dressing are off the list. Bring your own chicken." },
  { key: "rice", tier: "side", match: /chinese|panda express|thai|vietnam|pho\b|japan|sushi|hibachi|korean|asian|poke|hawaiian|indian|pakistani|nepal|noodle|ramen|teriyaki/, kind: "Good for plain rice", meals: ["homeRice", "homeRiceLarge", "homeRiceSalad", "riceAvocado", "eggsRice", "riceEgg", "rice", "riceLarge", "oneEgg"], ask: [RICE, "A hard-boiled egg, plain."], watch: "Chicken is usually marinated or cooked in sauce, and soy sauce, broths and frying oil are off the list. Bring your own chicken." },
  { key: "breakfast", tier: "best", match: /breakfast|diner\b|pancake|brunch|ihop|denny|bob evans|cracker barrel|first watch|waffle|perkins/, kind: "Breakfast or diner", meals: ["eggs", "friedEggs", "eggsFruit", "eggsAvocado", "eggsSpinach", "chickenEggs", "chicken", "chickenSalad", "chickenAvocado", "eggSalad", "fruit", "avocadoTomato"], ask: [EGGS, PLAIN, SALAD], watch: "Ask for a clean pan with no butter or spray. Skip toast, home fries, pancakes and bought soup. Scrambled eggs and omelets can have milk or batter added." },
  { key: "fish", tier: "maybe", match: /seafood|fish|oyster/, kind: "Seafood", meals: ["fish", "fishRice", "fishSalad", "chicken", "chickenRice", "chickenSalad", "chickenAvocado", "rice", "salad"], ask: [FISH, PLAIN, RICE], watch: "Fish is once a week, in place of chicken. Shellfish is off the list, so ask for a clean pan. Skip breading, butter and sauces." },
  { key: "grill", tier: "maybe", match: /american|steak|grill|greek|mediterranean|leban|turk|persian|afghan|kebab|kabob|peru|chicken|portug|brazil|applebee|outback|friday|tuesday|texas roadhouse|longhorn|carrabba|italian|regional|bistro|tavern/, kind: "Grill or American", meals: ["chicken", "chickenRice", "chickenRiceSalad", "chickenRiceAvocado", "chickenRiceCarrot", "chickenSalad", "chickenAvocado", "chickenWraps", "fishRice", "rice", "salad"], ask: [PLAIN, RICE, SALAD], watch: "Chicken is often marinated or seasoned before it reaches the kitchen. If it is, it doesn't fit. Skip sauces, dressing and butter." },
  { key: "other", tier: "maybe", match: /^$/, kind: "Restaurant, type not listed", meals: ["eggs", "friedEggs", "chicken", "chickenRice", "chickenRiceSalad", "chickenSalad", "chickenAvocado", "eggSalad", "rice", "salad"], ask: [PLAIN, EGGS, RICE], watch: "We don't know what kind of food it serves, so look at its menu first." },
];
const OTHER = GROUPS.at(-1);
const SKIP = /pizza|burger|ice_cream|ice cream|frozen|donut|doughnut|coffee|bubble|dessert|bagel|bakery|sandwich|wings|hot_dog|hot dog|pretzel|juice|smoothie|barbe|bbq|crab|fried chicken|\btea\b|\bsubs?\b|candy|cookie|starbucks|dunkin|mcdonald|wendy|subway|domino|papa john|taco bell|\bkfc\b|popeyes|arby|jimmy john|jersey mike|chick-fil-a|raising cane|zaxby|bojangles|church's|carry.?out|dining hall/;

// A place saved on the calendar or from the listings, filled out with what to ask for.
export function makePlace(p) {
  const g = GROUPS.find((x) => x.key === p.group) || OTHER;
  return { ...p, live: true, tier: g.tier, kind: g.kind, meals: g.meals, ask: g.ask, watch: g.watch, shows: [] };
}
// The little that has to be kept with a calendar entry so the place still opens on another device.
export const placeRecord = ({ id, name, group, pos, address, phone, url }) => ({ id, name, group, pos, address, phone, url });
export const placeOf = (e) => restaurantById[e.refId] || (e.place ? makePlace(e.place) : null);

// Straight-line distance between two [lat, lon] points.
export function miles(a, b) {
  const r = Math.PI / 180;
  const h = Math.sin(((b[0] - a[0]) * r) / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(((b[1] - a[1]) * r) / 2) ** 2;
  return 7917.5 * Math.asin(Math.sqrt(h));
}

// The places we looked into have no group of their own, so this says which later meals suit them.
const LIKE = { "double-t": "breakfast", jam: "breakfast", trolley: "breakfast", atwaters: "breakfast", outback: "grill", xenia: "grill", atlantic: "fish", "pho-saigon": "rice", kpot: "rice" };
// New meals for the stage come first.
export const mealsIn = (place, stage) => [...[3, 2].filter((s) => s <= stage).flatMap((s) => MORE[s][place.group || LIKE[place.id]] || []), ...place.meals];

// Which group a listing belongs to, or null when it can't help (pizza, coffee and so on).
export function groupFor(name, cuisine = "") {
  const about = `${cuisine} ${name}`.toLowerCase();
  if (SKIP.test(about) && !/diner\b|breakfast|panda express/.test(about)) return null;
  return (GROUPS.find((g) => g !== OTHER && g.match.test(about)) || (cuisine ? null : OTHER))?.key ?? null;
}

const same = (a, b) => miles(a.pos, b.pos) < 0.1 && a.name.slice(0, 4).toLowerCase() === b.name.slice(0, 4).toLowerCase();
// Every place on the site: the ones we looked into, then the rest of the listings.
export const ALL = [
  ...RESTAURANTS,
  ...LISTINGS.map(([id, name, group, lat, lon, address, phone]) => makePlace({ id, name, group, pos: [lat, lon], address, phone, url: "" })).filter((p) => !RESTAURANTS.some((r) => same(r, p))),
];

export const MOST = 60;
const TIER_ORDER = ["best", "maybe", "side"];
// What to show. `me` is this device's position, which never leaves it. Words match a name, town, street or kind of food.
export function pickPlaces({ me, range, words }) {
  const q = words.trim().toLowerCase();
  let list = me || q ? ALL : RESTAURANTS;
  if (q) list = list.filter((p) => `${p.name} ${p.kind} ${p.address}`.toLowerCase().includes(q));
  if (me) list = list.map((p) => ({ ...p, away: miles(me, p.pos) })).filter((p) => p.away <= range).sort((a, b) => a.away - b.away);
  return list.slice(0, MOST).sort((a, b) => TIER_ORDER.indexOf(a.tier) - TIER_ORDER.indexOf(b.tier));
}
