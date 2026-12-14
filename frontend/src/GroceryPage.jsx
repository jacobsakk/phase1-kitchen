import { useState } from "react";
import { Copy } from "lucide-react";
import { asText, gotId, groceryList, isGot } from "./grocery.js";
import { remove, save } from "./store.js";
import { fromIso } from "./tally.js";
import { longDate } from "./ui.jsx";

const DAYS_KEY = "kitchen-grocery-days";
const MAX = 60;
const savedDays = () => {
  try { const n = Number(localStorage.getItem(DAYS_KEY)); return n >= 1 && n <= MAX ? n : 7; } catch { return 7; }
};
const few = (meals) => (meals.length > 3 ? `${meals.slice(0, 3).join(", ")} and ${meals.length - 3} more` : meals.join(", "));

export default function GroceryPage({ calls, entries, recipeOf, today, onToast }) {
  const [typed, setTyped] = useState(() => String(savedDays()));
  const [days, setDays] = useState(savedDays);
  const [start, setStart] = useState(today);
  const pick = (text) => {
    setTyped(text);
    const n = Number(text);
    if (!Number.isInteger(n) || n < 1 || n > MAX) return;
    setDays(n);
    try { localStorage.setItem(DAYS_KEY, String(n)); } catch { /* the choice just isn't remembered */ }
  };
  const list = groceryList(entries, recipeOf, start, days);
  const items = list.aisles.flatMap((a) => a.items);
  const got = (i) => isGot(calls, i, start, list.to);
  const left = items.filter((i) => !got(i)).length;
  const tick = (i) => (got(i) ? remove("calls", gotId(i.key)) : save("calls", { id: gotId(i.key), need: i.need, from: start, to: list.to, at: Date.now() }));
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(asText(list));
      onToast("Grocery list copied. Paste it into a text or a note.");
    } catch {
      onToast("This browser wouldn't copy the list.");
    }
  };
  const range = days === 1 ? longDate(fromIso(start)) : `${longDate(fromIso(start))} to ${longDate(fromIso(list.to))}`;
  return (
    <div className="page">
      <div className="page-head">
        <h1>Grocery list</h1>
        {list.cooking > 0 && <button className="btn" onClick={copy}><Copy size={15} /> Copy list</button>}
      </div>
      <div className="shop-for">
        <label>Days to shop for<input type="number" inputMode="numeric" min="1" max={MAX} value={typed} onChange={(e) => pick(e.target.value)} onBlur={() => setTyped(String(days))} /></label>
        <span className="chips" role="group" aria-label="Quick picks">
          {[3, 5, 7, 14].map((n) => <button key={n} type="button" className={`chip${days === n ? " on" : ""}`} aria-pressed={days === n} onClick={() => pick(String(n))}>{n} days</button>)}
        </span>
        <label>Starting<input type="date" value={start} onChange={(e) => e.target.value && setStart(e.target.value)} /></label>
      </div>
      <p className="shop-range" role="status"><b>{range}</b>. {list.cooking === 1 ? "1 meal" : `${list.cooking} meals`} to make{list.eatingOut > 0 && `, ${list.eatingOut} eating out`}.{items.length > 0 && ` ${left ? `${left} left to get.` : "Everything's ticked off."}`}</p>
      {items.length === 0 && list.own.length === 0 && <p className="empty">Nothing to buy for these days. Add recipes to the calendar, or pick more days.</p>}
      <div className="aisles">
        {list.aisles.map((a) => (
          <section key={a.label}>
            <h2>{a.label}</h2>
            <ul className="shop">
              {a.items.map((i) => (
                <li key={i.key} className={got(i) ? "got" : ""}>
                  <label>
                    <input type="checkbox" checked={got(i)} onChange={() => tick(i)} />
                    <span>{i.name}<small>{few(i.meals)}</small></span>
                    <b>{i.amount}</b>
                  </label>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {list.own.map((r) => (
          <section key={r.id}>
            <h2>For your recipe: {r.title}</h2>
            <p className="hint">{r.times > 1 ? `Planned ${r.times} times, so buy ${r.times} times these amounts.` : "These are the amounts you typed."} They aren't added to the totals above.</p>
            <ul>{r.lines.map((l, n) => <li key={n}>{l}</li>)}</ul>
          </section>
        ))}
      </div>
      {items.length > 0 && <p className="hint">Amounts are rounded up. Ticks are shared with everyone on this calendar, and come off if you add meals that need more or change to days you haven't shopped for.</p>}
    </div>
  );
}
