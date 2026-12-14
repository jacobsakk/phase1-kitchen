// Places near 21228. `shows` is only what the restaurant's own menu or site said when it was read on CHECKED;
// nobody has phoned them. Positions come from OpenStreetMap.
export const CHECKED = "December 13, 2026";
export const CENTER = [39.2745, -76.765];

export const TIERS = {
  best: { label: "Call first", text: "The menu has most of the pieces for a plain plate." },
  maybe: { label: "Worth asking", text: "Has one or two pieces. The kitchen would have to adapt." },
  side: { label: "Sides only", text: "Good for plain rice or an egg next to food from home." },
};

export const PLAIN = "One fresh, skinless chicken breast with no marinade, rub, sauce or butter. Cook it in olive or canola oil in a clean pan, with only salt and pepper.";
export const EGGS = "Two eggs, hard-boiled or poached. If fried, use olive or canola oil, not butter or spray.";
export const SALAD = "Lettuce, tomato and peeled cucumber with no dressing. Bring a lemon wedge and olive oil.";
export const RICE = "Plain steamed white rice with no butter, broth or seasoning.";

// Mezeh publishes calories and ingredients for everything it serves (mezeh.com/nutrition and /ourfood, read on CHECKED).
export const MEZEH = {
  meals: ["mezehBowl", "mezehBowlHome", "mezehRice", "mezehSalad"],
  ask: ["White basmati rice with only avocado and cherry tomatoes. No sauce and no dips.", "Romaine or baby spinach in place of some of the rice, if he wants greens.", "Is the avocado plain, with nothing mixed in?", "Is it okay to bring in plain chicken from home?"],
  watch: "None of the chicken fits: it's thigh meat, marinated in yogurt or a seasoning mix. The cucumbers have vinegar. Skip the hummus, dips, sauces, pickles, other grains and flatbread. The rice has one thing that isn't on the list, bay leaf, so ask the dietitian about it.",
};

export const RESTAURANTS = [
  { id: "mezeh", tier: "side", name: "Mezeh", kind: "Mediterranean bowls", pos: [39.2515, -76.8157], address: "4394 Montgomery Rd, Ellicott City, MD 21043", phone: "", url: "https://mezeh.com/nutrition",
    shows: ["White basmati rice: rice, olive oil, salt, cumin, cilantro, bay leaf", "Plain cherry tomatoes, romaine and baby spinach", "Avocado", "Calories for every item"], ...MEZEH },
  { id: "double-t", meals: ["eggs", "chickenEggs", "chickenSalad", "chickenRice", "rice"], tier: "best", name: "Double T Diner", kind: "Diner", pos: [39.2842, -76.7539], address: "6300 Baltimore National Pike, Catonsville, MD 21228", phone: "410-744-4151", url: "https://www.doubletdiner.com",
    shows: ["Two eggs any style with grilled chicken breast, all day", "Grilled chicken breast over a tossed salad with tomato and cucumber", "Broiled flounder (listed with lemon butter)", "Rice as a side with some dinners"],
    ask: [PLAIN, EGGS, SALAD, RICE], watch: "Its char-grilled chicken sandwich breast is marinated, so ask for an unmarinated one. Skip the soup, toast, home fries and fries that come with meals." },
  { id: "limas", meals: ["rice", "riceLarge", "salad"], tier: "best", name: "Lima's Chicken", kind: "Peruvian chicken", pos: [39.28443, -76.76039], address: "6473 Baltimore National Pike, Catonsville, MD 21228", phone: "410-747-4100", url: "https://www.limaschicken.com/location/limas-chicken-catonsville/",
    shows: ["White rice as a side", "Quarter charbroiled chicken, white meat", "House salad: greens, tomato, red onion, cucumber"],
    ask: [RICE, "Is any chicken breast cooked without the marinade? If not, get only the rice and salad.", SALAD], watch: "The whole chicken is described as marinated, and the rest likely is too. Skip the green and yellow sauces, cilantro rice and fried rice." },
  { id: "atwaters", meals: ["chicken", "chickenSalad"], tier: "maybe", name: "Atwater's", kind: "Cafe", pos: [39.27113, -76.73443], address: "815 Frederick Rd, Catonsville, MD 21228", phone: "410-747-4120", url: "https://www.atwatersfood.com/catonsvillemenu",
    shows: ["Chicken breast as an add-on to salads and entrees", "Breakfast and weekend brunch"],
    ask: [PLAIN, SALAD, EGGS], watch: "No rice on the dinner menu. The salads come with cheese, nuts or kale, so ask for plain lettuce and cucumber." },
  { id: "atlantic", meals: ["fish", "chickenSalad", "salad"], tier: "maybe", name: "Atlantic Food & Spirits", kind: "Seafood", pos: [39.2645, -76.76582], address: "2205 Frederick Rd, Catonsville, MD 21228", phone: "410-441-3954", url: "https://www.atlanticfoodandspirits.com/general-3",
    shows: ["Fresh catch, grilled or pan-seared", "Grilled chicken as a salad add-on", "House salad with tomato and cucumber"],
    ask: ["If today's catch is a lean white fish: up to 5 oz, cooked in olive or canola oil with only salt, pepper and lemon.", PLAIN, SALAD], watch: "Fish is once a week, in place of chicken. Shellfish is off the list, so ask for a clean pan. Skip the sauces and potatoes." },
  { id: "jam", meals: ["eggs", "chicken", "chickenEggs"], tier: "maybe", name: "JAM Eateries", kind: "Breakfast and lunch", pos: [39.20939, -76.79731], address: "6010 University Blvd, Ellicott City, MD 21043", phone: "410-750-3115", url: "https://www.jameateries.com",
    shows: ["Single eggs as a side", "Grilled chicken as a side", "Asks guests to tell the server about dietary restrictions"],
    ask: [EGGS, PLAIN, "Sliced tomato and cucumber, plain."], watch: "Skip the home fries, pancakes and maple syrup. The menu warns that fried items share fryers with other foods." },
  { id: "outback", meals: ["chicken", "chickenSalad", "salad"], tier: "maybe", name: "Outback Steakhouse", kind: "Steakhouse", pos: [39.25092, -76.8146], address: "4420 Long Gate Pkwy, Ellicott City, MD 21043", phone: "410-480-0472", url: "https://locations.outback.com/maryland/ellicott-city/4420-long-gate-parkway",
    shows: ["Grilled Chicken on the Barbie (listed as seasoned, with BBQ sauce)", "House salad", "Asks to be told about allergies and intolerances before you order"],
    ask: [PLAIN, SALAD], watch: "Ask whether the chicken arrives already seasoned or marinated. If it does, it doesn't fit. Skip the potatoes and steamed vegetables." },
  { id: "xenia", meals: ["chickenSalad", "fish", "salad"], tier: "maybe", name: "Xenia Greek Kouzina", kind: "Greek", pos: [39.23239, -76.81431], address: "8850 Columbia 100 Pkwy, Columbia, MD 21045", phone: "410-740-2500", url: "https://xeniagreekcouzina.com/menu/",
    shows: ["Grilled chicken breast as a salad add-on", "Whole grilled fish, including sea bass", "Asks guests to tell the server about dietary restrictions"],
    ask: [PLAIN, "Or a lean white fish, up to 5 oz, with only olive oil, lemon, salt and pepper.", SALAD], watch: "The spinach rice has leeks and cheese. Skip the pita, tzatziki, feta and dressing." },
  { id: "trolley", meals: ["eggs", "friedEggs"], tier: "maybe", name: "The Trolley Stop", kind: "Breakfast and American", pos: [39.26795, -76.79329], address: "6 Oella Ave, Ellicott City, MD 21043", phone: "410-465-8546", url: "http://www.newtrolleystop.com/",
    shows: ["Farm eggs at breakfast", "Closed Mondays"],
    ask: [EGGS, PLAIN, "Sliced tomato, plain."], watch: "Its full menu couldn't be read online, so ask what's available. Skip the home fries and toast." },
  { id: "pho-saigon", meals: ["rice", "oneEgg"], tier: "side", name: "Pho Saigon", kind: "Vietnamese", pos: [39.28599, -76.75403], address: "1116 N Rolling Rd, Catonsville, MD 21228", phone: "410-744-2740", url: "https://phosaigoncatonsville.com/food/",
    shows: ["Small bowl of steamed rice", "One hard-boiled or fried egg", "Closed Tuesdays"],
    ask: [RICE, "Hard-boiled eggs, plain."], watch: "The chicken is marinated or dark meat, and the broth and fish sauce are off the list. Bring your own chicken." },
  { id: "kpot", meals: ["rice", "riceLarge"], tier: "side", name: "KPOT Korean BBQ & Hot Pot", kind: "Cook-your-own", pos: [39.28201, -76.75535], address: "718 N Rolling Rd, Catonsville, MD 21228", phone: "443-860-9036", url: "https://thekpot.com/location/catonsville/",
    shows: ["White rice", "Green leaf lettuce", "Sliced chicken for hot pot (cut not stated)", "Asks to be told about allergies"],
    ask: [RICE, "Is the sliced chicken plain breast? If so, can it be cooked in a pot of plain water?", "Plain lettuce leaves."], watch: "The grill chicken is all marinated, and the broths and sauces are off the list." },
];
export const restaurantById = Object.fromEntries(RESTAURANTS.map((x) => [x.id, x]));
