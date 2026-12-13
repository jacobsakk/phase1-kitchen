import { useState } from "react";
import { CalendarPlus, Clock, Plus, Search } from "lucide-react";
import { FOODS } from "./data/foods.js";
import { RECIPES, SECTIONS } from "./data/recipes.js";
import { askFirst, countText, Nutrition, RecipeForm, RecipeModal } from "./RecipeViews.jsx";

const words = (r) => `${r.title} ${r.blurb} ${r.ingredients.map((i) => (r.custom ? i : FOODS[i[1]])).join(" ")}`.toLowerCase();

export default function MenuPage({ own, onAdd }) {
  const [section, setSection] = useState("meals");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(null);
  const [form, setForm] = useState(null);
  const all = [...own, ...RECIPES];
  const list = all.filter((r) => r.section === section && words(r).includes(q.trim().toLowerCase()));
  const now = SECTIONS.find((s) => s.key === section);
  const current = open && all.find((r) => r.id === open);
  return (
    <div className="page">
      <div className="page-head">
        <h1>Menu</h1>
        <label className="search">
          <Search size={16} />
          <input type="search" placeholder="Search name or ingredient" aria-label="Search recipes" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <button className="btn primary" onClick={() => setForm({ section })}><Plus size={16} /> Add your own</button>
      </div>
      <div className="segments" role="group" aria-label="Menu section">
        {SECTIONS.map((s) => (
          <button key={s.key} aria-pressed={section === s.key} onClick={() => setSection(s.key)}>
            {s.label} <span>{all.filter((r) => r.section === s.key).length}</span>
          </button>
        ))}
      </div>
      {list.length === 0 && <p className="empty">No {now.label.toLowerCase()} match "{q}". Try one ingredient, or add your own {now.one.toLowerCase()}.</p>}
      <div className="cards">
        {list.map((r) => (
          <article key={r.id} className="card">
            <button className="card-open" onClick={() => setOpen(r.id)}>
              <h2>{r.title}</h2>
              <span className="meta">{r.time ? <><Clock size={13} /> {r.time} min</> : null}{r.custom && <em>Yours</em>}{askFirst(r).length > 0 && <em>Ask dietitian first</em>}</span>
              <Nutrition recipe={r} />
              <span className="blurb">{r.blurb}</span>
            </button>
            <div className="card-foot">
              <span className="covers">{countText(r.counts).filter((c) => c.daily).map((c) => <span key={c.key}>{c.text}</span>)}</span>
              <button className="icon-btn accent" onClick={() => onAdd(r, "recipe")} aria-label={`Add ${r.title} to calendar`} title="Add to calendar"><CalendarPlus size={18} /></button>
            </div>
          </article>
        ))}
      </div>
      {current && !form && (
        <RecipeModal
          recipe={current}
          onClose={() => setOpen(null)}
          onAdd={() => { setOpen(null); onAdd(current, "recipe"); }}
          onEdit={() => setForm({ recipe: current })}
        />
      )}
      {form && <RecipeForm {...form} onClose={() => setForm(null)} onSaved={(r) => { setForm(null); setSection(r.section); setQ(""); setOpen(r.id); }} />}
    </div>
  );
}
