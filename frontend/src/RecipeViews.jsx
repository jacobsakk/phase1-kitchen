import { useState } from "react";
import { CalendarPlus, Clock, ExternalLink, Link2, Pencil, Trash2, TriangleAlert } from "lucide-react";
import { importRecipe } from "./importRecipe.js";
import { DAILY, FOODS, LIMITS } from "./data/foods.js";
import { EAT_OUT } from "./data/eatout.js";
import { nutritionOf } from "./data/nutrition.js";
import { placeRecord } from "./nearby.js";
import Stars from "./Stars.jsx";
import { mealOf, MEALS, SECTIONS } from "./data/recipes.js";
import { DayPicker, longDate, Modal } from "./ui.jsx";
import { fromIso, iso, offPlan, SLOTS } from "./tally.js";
import { opensOn, stageOn } from "./stage.js";
import { deleteRecipe, newId, save, useStore } from "./store.js";

const TRACKED = [...DAILY, ...LIMITS];
const frac = (n) => ({ 0.5: "1/2", 0.33: "1/3", 1.5: "1 1/2" })[n] || n;

// What one serving uses of the foods with a daily amount, as text.
export const countText = (counts = {}) =>
  TRACKED.filter((f) => counts[f.key]).map((f) => ({
    key: f.key,
    daily: DAILY.includes(f),
    text: `${frac(counts[f.key])}${f.unit ? ` ${f.unit}` : ""} ${(counts[f.key] <= 1 ? f.label.replace(/(oe)?s$/, (m) => (m === "oes" ? "o" : "")) : f.label).toLowerCase()}`,
  }));

// "520 cal" and "43 g protein" for one serving. Nothing shows for a recipe without numbers.
export function Nutrition({ recipe, numbers }) {
  const n = numbers || nutritionOf(recipe);
  if (!n) return null;
  return (
    <span className="nutrition">
      {n.kcal != null && <span><b>{n.kcal}</b> cal</span>}
      {n.protein != null && <span><b>{n.protein}</b> g protein</span>}
    </span>
  );
}

function OffPlanNote({ lines: typed }) {
  const stage = stageOn(iso(new Date()), useStore().data.calls);
  const hits = offPlan(typed, stage);
  if (!hits.length) return null;
  return (
    <p className="warn">
      <TriangleAlert size={16} />
      <span>May not fit stage {stage}: {[...new Set(hits.map((h) => h.word))].join(", ")}. Check the food list or ask the dietitian.</span>
    </p>
  );
}

// The body of a recipe, the same in the menu and on the calendar.
export function RecipeBody({ recipe }) {
  const counts = countText(recipe.counts);
  return (
    <>
      {recipe.blurb && <p className="lead">{recipe.blurb}</p>}
      <p className="meta">{recipe.time ? <><Clock size={14} /> {recipe.time} min</> : null}{!recipe.source && <span>1 serving</span>}{recipe.custom && <span>Your recipe</span>}</p>
      <Nutrition recipe={recipe} />
      {recipe.custom && <OffPlanNote lines={recipe.ingredients} />}
      <div className="recipe-cols">
        {recipe.ingredients.length > 0 && <section>
          <h3>Ingredients</h3>
          <ul className="ingredients">
            {recipe.ingredients.map((i, n) => (recipe.custom ? <li key={n}>{i}</li> : <li key={n}><b>{i[0]}</b> {FOODS[i[1]]}{i[2] ? `, ${i[2]}` : ""}</li>))}
          </ul>
        </section>}
        {(recipe.steps.length > 0 || recipe.tip) && <section>
          {recipe.steps.length > 0 && <><h3>Instructions</h3>
          <ol className="steps">{recipe.steps.map((s, n) => <li key={n}>{s}</li>)}</ol></>}
          {recipe.tip && <p className="tip">{recipe.tip}</p>}
        </section>}
      </div>
      {recipe.source && <p className="hint"><a href={recipe.source} target="_blank" rel="noopener noreferrer"><ExternalLink size={13} /> Original recipe</a></p>}
      {counts.length > 0 && <p className="counts-line"><b>Counts toward the day:</b> {counts.map((c) => c.text).join(", ")}</p>}
      {!recipe.custom && <p className="hint">Calories and protein are estimates from the ingredient amounts, counting all the oil.</p>}
    </>
  );
}

export function RecipeModal({ recipe, onClose, onAdd, onEdit, onRemove }) {
  const del = () => {
    if (!window.confirm(`Delete "${recipe.title}"? It also comes off the calendar. This can't be undone.`)) return;
    onClose();
    deleteRecipe(recipe.id);
  };
  return (
    <Modal title={recipe.title} onClose={onClose} wide>
      <div className="rate"><b>Rating</b><Stars entry={{ type: "recipe", refId: recipe.id, title: recipe.title }} /></div>
      <RecipeBody recipe={recipe} />
      <div className="actions">
        <button className="btn primary" onClick={onAdd}><CalendarPlus size={16} /> Add to calendar</button>
        {recipe.custom && <button className="btn" onClick={onEdit}><Pencil size={15} /> Edit</button>}
        <button className="btn danger" onClick={onRemove}><Trash2 size={15} /> Remove from menu</button>
        {recipe.custom && <button className="btn danger" onClick={del}>Delete for good</button>}
      </div>
    </Modal>
  );
}

const slotFor = (item) => {
  if (item.section === "snacks") return "Snack";
  if (item.section === "smoothies") return "Smoothie";
  if (item.section === "foods") return "Snack";
  return mealOf(item);
};

// Calories and protein for a restaurant meal. A blank or bad number keeps the last good one.
export function EatOutNumbers({ numbers, onChange }) {
  const put = (k) => (e) => { if (e.target.value !== "" && e.target.validity.valid) onChange({ ...numbers, [k]: Number(e.target.value) }); };
  return (
    <>
      <div className="row numbers">
        <label>Calories<input type="number" min="0" max="9999" step="any" defaultValue={numbers.kcal ?? ""} onChange={put("kcal")} /></label>
        <label>Protein in grams<input type="number" min="0" max="999" step="any" defaultValue={numbers.protein ?? ""} onChange={put("protein")} /></label>
      </div>
      <p className="hint">Change these to match what's really served. Some restaurants list calories on the menu or website.</p>
    </>
  );
}

// Put a recipe or a restaurant on one or more days. `again` is a rated restaurant meal going back on as it was.
export function AddModal({ item, type, meal: first, again, day, onClose, onAdded }) {
  const [chosen, setDays] = useState(day ? [day] : []);
  const [slot, setSlot] = useState(again?.slot || EAT_OUT[first]?.slot || slotFor(item));
  const toggle = (d) => setDays((x) => (x.includes(d) ? x.filter((y) => y !== d) : [...x, d].sort()));
  const title = item.title || item.name;
  const eatOut = type === "restaurant";
  // The meal's key in EAT_OUT, or "other" for one typed in.
  const [pick, setPick] = useState(first || "other");
  const [typed, setTyped] = useState("");
  const numbersFor = (k) => (EAT_OUT[k] ? { kcal: EAT_OUT[k].kcal, protein: EAT_OUT[k].protein } : {});
  const [numbers, setNumbers] = useState(again ? { kcal: again.kcal, protein: again.protein } : numbersFor(pick));
  const choose = (k) => { setPick(k); setNumbers(numbersFor(k)); if (EAT_OUT[k]) setSlot(EAT_OUT[k].slot); };
  const meal = again ? { name: again.meal, counts: again.counts, stage: again.stage } : eatOut ? EAT_OUT[pick] : null;
  const needs = (eatOut ? meal?.stage : item.stage) || 1;
  const calls = useStore().data.calls;
  // A stage 2 or 3 meal only goes on days from when that stage starts.
  const from = opensOn(needs, calls);
  const days = chosen.filter((d) => d >= from);
  const mealName = meal ? meal.name : typed.trim();
  const add = () => {
    const order = eatOut
      ? { title: `${mealName}, ${item.name}`, meal: mealName, kcal: numbers.kcal ?? null, protein: numbers.protein ?? null, ...(meal?.counts && { counts: meal.counts }), ...(needs > 1 && { stage: needs }), ...(item.live && { place: placeRecord(item) }) }
      : { title };
    days.forEach((date) => save("entries", { id: newId(), date, slot, type, refId: item.id, at: Date.now(), ...order }));
    onAdded(days, order.title);
  };
  return (
    <Modal title={again ? `Add ${again.title}` : eatOut ? `Add a meal from ${title}` : `Add ${title}`} onClose={onClose}>
      {eatOut && !again && (
        <div className="numbers">
          <label>What will he order?
            <select value={pick} onChange={(e) => choose(e.target.value)}>
              {item.meals.map((k) => <option key={k} value={k}>{EAT_OUT[k].name} ({EAT_OUT[k].kcal} cal)</option>)}
              <option value="other">Something else</option>
            </select>
          </label>
          {meal && <p className="hint">{meal.portion}</p>}
        </div>
      )}
      {eatOut && !meal && <div className="numbers"><label>What is it?<input maxLength={80} value={typed} onChange={(e) => setTyped(e.target.value)} /></label></div>}
      {eatOut && <EatOutNumbers key={pick} numbers={numbers} onChange={setNumbers} />}
      <fieldset className="chips">
        <legend>Which meal of the day?</legend>
        {SLOTS.map((s) => (
          <label key={s} className={`chip${slot === s ? " on" : ""}`}><input type="radio" name="slot" checked={slot === s} onChange={() => setSlot(s)} />{s}</label>
        ))}
      </fieldset>
      <p className="label">Which days? Pick as many as you like.</p>
      {from && <p className="hint">This is a stage {needs} meal, so it can only go on {longDate(fromIso(from))}, {from.slice(0, 4)} or later.</p>}
      <DayPicker key={from} from={from} picked={days} onToggle={toggle} />
      <div className="actions">
        <button className="btn primary" disabled={!days.length || (eatOut && !mealName)} onClick={add}>
          {days.length > 1 ? `Add to ${days.length} days` : !days.length ? "Pick a day" : eatOut && !mealName ? "Type the meal" : "Add to calendar"}
        </button>
      </div>
    </Modal>
  );
}

// One item per line; bullets and "1." numbering that came along with a paste are dropped.
const lines = (t) => t.split("\n").map((x) => x.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, "").trim()).filter(Boolean);

// Write your own recipe, or change one you wrote.
export function RecipeForm({ recipe, section, meal, prefill, onClose, onSaved }) {
  const [f, setF] = useState(() =>
    recipe
      ? { ...recipe, meal: mealOf(recipe), time: recipe.time || "", kcal: nutritionOf(recipe)?.kcal ?? "", protein: nutritionOf(recipe)?.protein ?? "", ingredients: recipe.ingredients.join("\n"), steps: recipe.steps.join("\n") }
      : { title: "", section, meal: meal || "Dinner", time: "", kcal: "", protein: "", blurb: "", ingredients: "", steps: "", counts: {}, ...prefill, ...(prefill?.ingredients && { ingredients: prefill.ingredients.join("\n") }) },
  );
  const [problem, setProblem] = useState("");
  const [link, setLink] = useState("");
  const [fetching, setFetching] = useState("");
  // Fills the form from a recipe page. Anything already typed is replaced.
  const fromLink = async () => {
    const url = (link.match(/https?:\/\/\S+/) || [])[0];
    if (!url) { setFetching("Paste the whole link, starting with https://"); return; }
    setFetching("Reading the recipe…");
    try {
      const r = await importRecipe(url);
      setF((old) => ({ ...old, ...r, ingredients: r.ingredients.join("\n"), steps: r.steps.join("\n"), counts: {} }));
      setFetching(`Filled in from ${new URL(url).hostname.replace(/^www\./, "")}. Check it over, then save.`);
    } catch (err) {
      setFetching(err.message === "unreadable"
        ? "That page doesn't have a recipe the site can read. Copy the ingredients and steps into the boxes below instead."
        : "Couldn't open that page right now. Try again in a minute, or copy the recipe into the boxes below.");
    }
  };
  const put = (k) => (e) => { setProblem(""); setF({ ...f, [k]: e.target.value }); };
  const submit = (e) => {
    e.preventDefault();
    const counts = Object.fromEntries(Object.entries(f.counts).map(([k, v]) => [k, Number(v)]).filter(([, v]) => v > 0));
    const out = {
      id: recipe?.id || `own-${newId()}`, custom: true, title: f.title.trim(), section: f.section, time: Number(f.time) || 0,
      blurb: f.blurb.trim(), ingredients: lines(f.ingredients), steps: lines(f.steps), counts,
    };
    if (f.section === "meals") out.meal = f.meal;
    if (f.source) out.source = f.source;
    // Left out when blank, so an unknown amount never counts as zero.
    for (const k of ["kcal", "protein"]) if (f[k] !== "") out[k] = Number(f[k]);
    // Only a name is needed: a store-bought product has no steps. Said in words, since a phone may not show the browser's own warning.
    if (!out.title) { setProblem("Give it a name to save it."); e.target.querySelector("input")?.focus(); return; }
    save("recipes", out);
    onSaved(out);
  };
  return (
    <Modal title={recipe ? "Edit your recipe" : "Add your own recipe"} onClose={onClose} wide>
      {!recipe && (
        <div className="from-link">
          <label>Paste a recipe link to fill this in
            <span className="row-inline">
              <input type="url" inputMode="url" autoComplete="off" placeholder="https://…" value={link} onChange={(e) => { setLink(e.target.value); setFetching(""); }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); fromLink(); } }} />
              <button type="button" className="btn" onClick={fromLink} disabled={fetching === "Reading the recipe…"}><Link2 size={15} /> Fill in</button>
            </span>
          </label>
          {fetching && <p className="hint" aria-live="polite">{fetching}</p>}
        </div>
      )}
      <form onSubmit={submit} className="form" noValidate>
        <label>Name<input maxLength={80} value={f.title} onChange={put("title")} aria-invalid={!!problem} /></label>
        {problem && <p className="warn" role="alert"><TriangleAlert size={16} /><span>{problem}</span></p>}
        <div className="row">
          <label>Section<select value={f.section} onChange={put("section")}>{SECTIONS.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}</select></label>
          <label>Minutes (optional)<input type="number" min="0" max="999" value={f.time} onChange={put("time")} /></label>
        </div>
        {f.section === "meals" && <label>Which meal?<select value={f.meal} onChange={put("meal")}>{MEALS.map((m) => <option key={m}>{m}</option>)}</select></label>}
        <div className="row">
          <label>Calories per serving (optional)<input type="number" min="0" max="9999" step="any" value={f.kcal} onChange={put("kcal")} /></label>
          <label>Protein in grams (optional)<input type="number" min="0" max="999" step="any" value={f.protein} onChange={put("protein")} /></label>
        </div>
        <label>Short description (optional)<input maxLength={140} value={f.blurb} onChange={put("blurb")} /></label>
        <label>Ingredients, one per line (optional)<textarea rows={6} maxLength={3000} value={f.ingredients} onChange={put("ingredients")} placeholder={"6 oz chicken breast\n1 cup cooked white rice"} /></label>
        <OffPlanNote lines={lines(f.ingredients)} />
        <label>Instructions, one step per line (optional)<textarea rows={6} maxLength={6000} value={f.steps} onChange={put("steps")} /></label>
        <details>
          <summary>Daily amounts in one serving (optional)</summary>
          <p className="hint">Fill these in so the calendar can count this recipe toward the day.</p>
          <div className="count-grid">
            {TRACKED.map((t) => (
              <label key={t.key}>{t.label}{t.unit ? ` (${t.unit})` : ""}
                <input type="number" min="0" step="any" value={f.counts[t.key] ?? ""} onChange={(e) => setF({ ...f, counts: { ...f.counts, [t.key]: e.target.value } })} />
              </label>
            ))}
          </div>
        </details>
        {problem && <p className="warn"><TriangleAlert size={16} /><span>{problem}</span></p>}
        <div className="actions">
          <button className="btn primary" type="submit">Save recipe</button>
          <button className="btn" type="button" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Modal>
  );
}
