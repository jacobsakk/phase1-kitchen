import { useState } from "react";
import { CalendarPlus, Clock, Plus, ScanBarcode, Search, Trash2, Undo2 } from "lucide-react";
import Scanner from "./Scanner.jsx";
import { FOODS } from "./data/foods.js";
import { mealOf, MEALS, RECIPES, SECTIONS } from "./data/recipes.js";
import { countText, Nutrition, RecipeForm, RecipeModal } from "./RecipeViews.jsx";
import { stageOn } from "./stage.js";
import { iso } from "./tally.js";
import { isOffMenu, putBackOnMenu, takeOffMenu } from "./store.js";

const words = (r) => `${r.title} ${r.blurb} ${r.ingredients.map((i) => (r.custom ? i : FOODS[i[1]])).join(" ")}`.toLowerCase();

export default function MenuPage({ stage, own, calls, onAdd, onToast }) {
  const [section, setSection] = useState("meals");
  const [meal, setMeal] = useState("All");
  const [view, setView] = useState(stage);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(null);
  const [form, setForm] = useState(null);
  const [scanning, setScanning] = useState(false);
  const every = [...own, ...RECIPES.filter((r) => r.stage <= view).sort((a, b) => b.stage - a.stage)];
  const all = every.filter((r) => !isOffMenu(calls, r.id));
  const removed = every.filter((r) => r.section === section && isOffMenu(calls, r.id));
  const takeOff = (r) => {
    setOpen(null);
    takeOffMenu(r.id);
    onToast(`${r.title} removed. You can put it back at the bottom of this page.`);
  };
  // Meals are split into breakfast, lunch and dinner; smoothies and snacks stay as one list.
  const split = section === "meals";
  const found = all.filter((r) => r.section === section && words(r).includes(q.trim().toLowerCase()));
  const list = split && meal !== "All" ? found.filter((r) => mealOf(r) === meal) : found;
  const groups = split ? MEALS.map((m) => [m, list.filter((r) => mealOf(r) === m)]).filter(([, l]) => l.length) : [["", list]];
  const now = SECTIONS.find((s) => s.key === section);
  const kind = split && meal !== "All" ? `${meal.toLowerCase()} meals` : now.label.toLowerCase();
  const current = open && all.find((r) => r.id === open);
  return (
    <div className="page">
      <div className="page-head">
        <h1>Menu</h1>
        <label className="search">
          <Search size={16} />
          <input type="search" placeholder="Search name or ingredient" aria-label="Search recipes" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <button className="btn" onClick={() => setScanning(true)}><ScanBarcode size={16} /> Scan a product</button>
        <button className="btn primary" onClick={() => setForm({ section, meal: meal === "All" ? undefined : meal })}><Plus size={16} /> Add your own</button>
      </div>
      <div className="stage-pick" role="group" aria-label="Stage">
        {[1, 2, 3].map((n) => <button key={n} aria-pressed={view === n} onClick={() => { setOpen(null); setView(n); }}>Stage {n}{n === stage && <small>{n === stageOn(iso(new Date()), calls) ? "now" : "that day"}</small>}</button>)}
      </div>
      {view !== stage && <p className="hint">{view > stage ? `A look ahead at stage ${view}. These aren't for now.` : `The stage ${view} menu. Everything on it is still fine.`}</p>}
      <div className="segments" role="group" aria-label="Menu section">
        {SECTIONS.map((s) => (
          <button key={s.key} aria-pressed={section === s.key} onClick={() => setSection(s.key)}>
            {s.label} <span>{all.filter((r) => r.section === s.key).length}</span>
          </button>
        ))}
      </div>
      {split && (
        <div className="chips" role="group" aria-label="Meal of the day">
          {["All", ...MEALS].map((m) => <button key={m} type="button" className={`chip${meal === m ? " on" : ""}`} aria-pressed={meal === m} onClick={() => setMeal(m)}>{m}</button>)}
        </div>
      )}
      {list.length === 0 && !q.trim() && <p className="empty">No {kind} on the menu. Put one back below, or add your own.</p>}
      {list.length === 0 && q.trim() && <p className="empty">No {kind} match "{q}". Try one ingredient, or add your own {now.one.toLowerCase()}.</p>}
      {groups.map(([label, some]) => (
      <section key={label} className="menu-group">
      {label && <h2>{label} <span>{some.length}</span></h2>}
      <div className="cards">
        {some.map((r) => (
          <article key={r.id} className="card">
            <button className="card-open" onClick={() => setOpen(r.id)}>
              <h2>{r.title}</h2>
              <span className="meta">{r.time ? <><Clock size={13} /> {r.time} min</> : null}{r.custom && <em>Yours</em>}{r.stage > 1 && <em>New in stage {r.stage}</em>}</span>
              <Nutrition recipe={r} />
              <span className="blurb">{r.blurb}</span>
            </button>
            <div className="card-foot">
              <span className="covers">{countText(r.counts).filter((c) => c.daily).map((c) => <span key={c.key}>{c.text}</span>)}</span>
              <span className="card-btns">
                <button className="icon-btn" onClick={() => takeOff(r)} aria-label={`Remove ${r.title} from menu`} title="Remove from menu"><Trash2 size={17} /></button>
                <button className="icon-btn accent" onClick={() => onAdd(r, "recipe")} aria-label={`Add ${r.title} to calendar`} title="Add to calendar"><CalendarPlus size={18} /></button>
              </span>
            </div>
          </article>
        ))}
      </div>
      </section>
      ))}
      {removed.length > 0 && (
        <details className="removed">
          <summary>Removed {now.label.toLowerCase()} ({removed.length})</summary>
          <p className="hint">These are off the menu for everyone on this calendar. Days they were already planned on keep them.</p>
          <ul>
            {removed.map((r) => <li key={r.id}><span>{r.title}</span><button className="btn" onClick={() => putBackOnMenu(r.id)} aria-label={`Put ${r.title} back`}><Undo2 size={15} /> Put back</button></li>)}
          </ul>
        </details>
      )}
      {current && !form && (
        <RecipeModal
          recipe={current}
          onClose={() => setOpen(null)}
          onAdd={() => { setOpen(null); onAdd(current, "recipe"); }}
          onRemove={() => takeOff(current)}
          onEdit={() => setForm({ recipe: current })}
        />
      )}
      {scanning && <Scanner
        onClose={() => setScanning(false)}
        onFound={(p) => { setScanning(false); setForm({ section: "snacks", prefill: p }); }}
        onManual={() => { setScanning(false); setForm({ section: "snacks" }); }}
      />}
      {form && <RecipeForm {...form} onClose={() => setForm(null)} onSaved={(r) => { setForm(null); setSection(r.section); setMeal("All"); setQ(""); setOpen(r.id); }} />}
    </div>
  );
}
