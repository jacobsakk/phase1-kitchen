import { useState } from "react";
import { ArrowLeft, Check, ChevronRight, MapPin, Plus, Trash2, TriangleAlert, Utensils } from "lucide-react";
import { restaurantById } from "./data/restaurants.js";
import { Modal, MonthNav, longDate } from "./ui.jsx";
import { fromIso, iso, monthGrid, SLOTS, tallyDay } from "./tally.js";
import { RecipeBody } from "./RecipeViews.jsx";
import { RestaurantBody } from "./MapPage.jsx";
import { remove } from "./store.js";

export const bySlot = (a, b) => SLOTS.indexOf(a.slot) - SLOTS.indexOf(b.slot) || a.at - b.at;
// A recipe you renamed shows its new name on days it was already planned.
export const entryTitle = (e, recipeOf) => (e.type === "recipe" && recipeOf(e.refId)?.title) || e.title;

// The day's required foods with what's planned so far, then anything over a limit.
export function DayTally({ tally }) {
  return (
    <div className="tally">
      <h3>Every-day foods</h3>
      <ul>
        {tally.daily.map((d) => (
          <li key={d.key} className={d.done ? "done" : ""}>
            <span className="box">{d.done && <Check size={13} />}</span>
            <span>{d.label}{d.note && <small>{d.note}</small>}</span>
            <b>{d.swapped ? "fish day" : `${d.have} of ${d.need}${d.unit ? ` ${d.unit}` : ""}`}</b>
          </li>
        ))}
      </ul>
      {tally.warnings.map((w) => <p key={w} className="warn"><TriangleAlert size={16} /><span>{w}</span></p>)}
      {tally.uncounted > 0 && <p className="hint">{tally.uncounted === 1 ? "1 restaurant meal isn't" : `${tally.uncounted} restaurant meals aren't`} counted here.</p>}
    </div>
  );
}

export function DayModal({ date, entries, recipeOf, calls, onClose, goAdd }) {
  const [openId, setOpenId] = useState(null);
  const list = entries.filter((e) => e.date === date).sort(bySlot);
  const entry = list.find((e) => e.id === openId);
  const day = longDate(fromIso(date));

  if (entry) {
    const item = entry.type === "recipe" ? recipeOf(entry.refId) : restaurantById[entry.refId];
    return (
      <Modal key="meal" title={entryTitle(entry, recipeOf)} onClose={onClose} wide>
        <button className="btn back" onClick={() => setOpenId(null)}><ArrowLeft size={15} /> {day}</button>
        {!item && <p>This one is no longer on the site.</p>}
        {item && (entry.type === "recipe" ? <RecipeBody recipe={item} /> : <RestaurantBody place={item} call={calls[item.id]} />)}
        <div className="actions">
          <button className="btn danger" onClick={() => { remove("entries", entry.id); setOpenId(null); }}><Trash2 size={15} /> Remove from this day</button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal key="day" title={day} onClose={onClose} wide>
      <div className="day-cols">
        <div>
          {list.length === 0 && <p className="empty">Nothing planned yet. Add a recipe from the menu or a place from the map.</p>}
          {SLOTS.filter((s) => list.some((e) => e.slot === s)).map((s) => (
            <section key={s}>
              <h3>{s}</h3>
              {list.filter((e) => e.slot === s).map((e) => (
                <div key={e.id} className="day-row">
                  <button onClick={() => setOpenId(e.id)}>
                    {e.type === "recipe" ? <Utensils size={15} /> : <MapPin size={15} />}<span>{entryTitle(e, recipeOf)}</span><ChevronRight size={16} />
                  </button>
                  <button className="icon-btn" aria-label={`Remove ${entryTitle(e, recipeOf)}`} onClick={() => remove("entries", e.id)}><Trash2 size={15} /></button>
                </div>
              ))}
            </section>
          ))}
          <div className="actions">
            <button className="btn primary" onClick={() => goAdd("menu", date)}><Plus size={16} /> From the menu</button>
            <button className="btn" onClick={() => goAdd("map", date)}><MapPin size={15} /> From the map</button>
          </div>
        </div>
        <DayTally tally={tallyDay(entries, date, recipeOf)} />
      </div>
    </Modal>
  );
}

export default function CalendarPage({ entries, recipeOf, onDay }) {
  const now = new Date();
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const [month, setMonth] = useState(thisMonth);
  const today = iso(now);
  return (
    <div className="page">
      <div className="page-head">
        <h1>Calendar</h1>
        <MonthNav month={month} onChange={setMonth} />
        <button className="btn" onClick={() => setMonth(thisMonth)}>This month</button>
      </div>
      <div className="cal">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => <div key={d} className="dow">{d}</div>)}
        {monthGrid(month.getFullYear(), month.getMonth()).map((d) => {
          const key = iso(d);
          const list = entries.filter((e) => e.date === key).sort(bySlot);
          const t = tallyDay(entries, key, recipeOf);
          const over = t.warnings.length > 0;
          return (
            <button
              key={key}
              className={`cell${d.getMonth() !== month.getMonth() ? " out" : ""}${key === today ? " today" : ""}`}
              onClick={() => onDay(key)}
              aria-label={`${longDate(d)}, ${list.length} planned${over ? ", check the amounts" : ""}`}
            >
              <span className="num">{d.getDate()}{over ? <TriangleAlert size={14} className="w" /> : t.daily.every((x) => x.done) && <Check size={14} className="ok" />}</span>
              {list.slice(0, 4).map((e) => <span key={e.id} className={`ev ${e.type === "restaurant" ? "eat-out" : e.slot.toLowerCase()}`}>{entryTitle(e, recipeOf)}</span>)}
              {list.length > 4 && <span className="more">+{list.length - 4} more</span>}
            </button>
          );
        })}
      </div>
      <p className="hint legend"><span><Check size={14} className="ok" /> Every-day foods all planned</span><span><TriangleAlert size={14} className="w" /> Check the amounts</span></p>
    </div>
  );
}
