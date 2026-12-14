import { useState } from "react";
import { ArrowLeft, Check, ChevronRight, MapPin, Plus, Star, Trash2, TriangleAlert, Utensils } from "lucide-react";
import Stars from "./Stars.jsx";
import { ratingId } from "./ratings.js";
import { placeOf } from "./nearby.js";
import { Modal, MonthNav, longDate } from "./ui.jsx";
import { fromIso, iso, monthGrid, entryNutrition, SLOTS, tallyDay } from "./tally.js";
import { EatOutNumbers, Nutrition, RecipeBody } from "./RecipeViews.jsx";
import { RestaurantBody } from "./MapPage.jsx";
import { remove, save } from "./store.js";
import { datesFrom, stageOn } from "./stage.js";
import { GOAL_ID, goalIn, progress } from "./goal.js";

export const bySlot = (a, b) => SLOTS.indexOf(a.slot) - SLOTS.indexOf(b.slot) || a.at - b.at;
// A recipe you renamed shows its new name on days it was already planned.
export const entryTitle = (e, recipeOf) => (e.type === "recipe" && recipeOf(e.refId)?.title) || e.title;

const FIELDS = [["kcal", "Calories for the day"], ["protein", "Protein for the day (g)"], ["formulaKcal", "Formula calories in stage 1"], ["servingKcal", "Calories in 1 formula serving"], ["servingProtein", "Protein in 1 formula serving (g)"]];

function GoalForm({ goal, onDone }) {
  const submit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    save("calls", { id: GOAL_ID, ...Object.fromEntries(FIELDS.map(([k]) => [k, Number(f.get(k))])) });
    onDone();
  };
  // Formula is half of the day's calories in stage 1, so it follows a new calorie goal until it's changed by hand.
  const follow = (e) => {
    if (e.target.name !== "kcal") return;
    e.currentTarget.elements.formulaKcal.value = Math.round(Number(e.target.value) / 2);
  };
  return (
    <form className="goal-form" onSubmit={submit} onInput={follow}>
      <div className="row">
        {FIELDS.map(([k, label]) => <label key={k}>{label}<input name={k} type="number" required min={k === "formulaKcal" || k === "servingProtein" ? 0 : 1} max="9999" step="any" defaultValue={goal[k]} /></label>)}
      </div>
      <p className="hint">Stage 2 uses half of the stage 1 formula calories, and formula is optional in stage 3. Use the care team's numbers if you have them, and copy the two formula serving numbers from how you mix one smoothie. This changes every day, for everyone on this calendar.</p>
      <div className="actions">
        <button className="btn primary">Save goal</button>
        <button type="button" className="btn" onClick={onDone}>Cancel</button>
      </div>
    </form>
  );
}

const n0 = (n) => Math.round(n).toLocaleString("en-US");

// The day's calories and protein against the goal. Formula counts once its smoothie is planned.
function Goal({ goal, planned, eaten, count }) {
  const [editing, setEditing] = useState(false);
  if (editing) return <section className="totals"><h3>Daily goal</h3><GoalForm goal={goal.base} onDone={() => setEditing(false)} /></section>;
  const p = progress(goal, planned);
  const had = progress(goal, eaten);
  const left = [p.kcalLeft > 0 && `${n0(p.kcalLeft)} calories`, p.proteinLeft > 0 && `${n0(p.proteinLeft)} g protein`].filter(Boolean).join(" and ");
  const rows = [["Calories", p.kcal, p.formulaKcal, planned.kcal, goal.kcal, ""], ["Protein", p.protein, p.formulaProtein, planned.protein, goal.protein, " g"]];
  return (
    <section className="totals">
      <div className="goal-head"><h3>Daily goal</h3><button className="btn" onClick={() => setEditing(true)}>Change goal</button></div>
      <p className={`goal-next${p.next === "met" ? " met" : ""}`}>{p.next === "met" ? <><Check size={16} /> Calories and protein met</> : <><b>{p.next}</b> {left && <span>{left} to go</span>}</>}</p>
      {rows.map(([label, have, formula, food, need, unit]) => (
        <div key={label} className="goal-row">
          <p><span>{label}</span><b>{n0(have)} of {n0(need)}{unit}</b></p>
          <div className="meter" aria-hidden="true">
            <i className="formula" style={{ width: `${Math.min(100, (formula / need) * 100)}%` }} />
            <i style={{ width: `${Math.max(0, Math.min(100 - (formula / need) * 100, (food / need) * 100))}%` }} />
          </div>
          <small>{n0(formula)}{unit} from formula + {n0(food)}{unit} from food</small>
        </div>
      ))}
      {eaten.count > 0 && <p className="eaten-sum"><Check size={16} /> <span><b>Eaten: {eaten.count} of {count} planned.</b> {n0(had.kcal)} calories and {n0(had.protein)} g protein so far.</span></p>}
      <p className="hint">{goal.formulaKcal > 0 ? `Formula smoothies planned: ${n0(p.formulaKcal)} of ${n0(goal.formulaKcal)} formula calories.` : "Formula is optional in stage 3."}</p>
      {planned.noNumbers > 0 && <p className="hint">{planned.noNumbers === 1 ? "1 planned meal is" : `${planned.noNumbers} planned meals are`} missing a number, so the real total is higher.</p>}
    </section>
  );
}

// The day's required foods with what's planned so far, then anything over a limit.
export function DayTally({ tally, goal }) {
  return (
    <div className="tally">
      <p className="stage-tag">Stage {tally.stage}</p>
      {tally.freeMeals && <p className="tip">Weekend: up to 2 home-cooked meals today can include other foods.</p>}
      <Goal goal={goal} planned={tally.nutrition} eaten={tally.eaten} count={tally.count} />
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
      {tally.uncounted > 0 && <p className="hint">{tally.uncounted === 1 ? "1 meal isn't" : `${tally.uncounted} meals aren't`} counted in the every-day foods.</p>}
    </div>
  );
}

// Confirms a meal was eaten; tapping again takes that back. Days still to come don't have it.
function Ate({ entry, title }) {
  if (entry.date > iso(new Date())) return null;
  const flip = () => {
    const { eaten, ...rest } = entry;
    save("entries", eaten ? rest : { ...rest, eaten: true });
  };
  return <button type="button" className={`btn ate${entry.eaten ? " on" : ""}`} aria-pressed={!!entry.eaten} aria-label={`Ate ${title}`} onClick={flip}>{entry.eaten ? <><Check size={15} /> Eaten</> : "Ate it"}</button>;
}

export function DayModal({ date, entries, recipeOf, calls, onClose, goAdd }) {
  const [openId, setOpenId] = useState(null);
  const list = entries.filter((e) => e.date === date).sort(bySlot);
  const entry = list.find((e) => e.id === openId);
  const day = longDate(fromIso(date));

  if (entry) {
    const item = entry.type === "recipe" ? recipeOf(entry.refId) : placeOf(entry);
    return (
      <Modal key="meal" title={entryTitle(entry, recipeOf)} onClose={onClose} wide>
        <button className="btn back" onClick={() => setOpenId(null)}><ArrowLeft size={15} /> {day}</button>
        <div className="rate"><Ate entry={entry} title={entryTitle(entry, recipeOf)} /></div>
        {item && ratingId(entry) && <div className="rate"><b>How was it?</b><Stars entry={entry} title={entryTitle(entry, recipeOf)} /></div>}
        {!item && <p>This one is no longer on the site.</p>}
        {item && (entry.type === "recipe" ? <RecipeBody recipe={item} /> : <>
          <EatOutNumbers numbers={entryNutrition(entry, recipeOf)} onChange={({ kcal, protein }) => save("entries", { ...entry, kcal, protein })} />
          <RestaurantBody place={item} />
        </>)}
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
                    {e.type === "recipe" ? <Utensils size={15} /> : <MapPin size={15} />}<span>{entryTitle(e, recipeOf)}{entryNutrition(e, recipeOf) && <Nutrition numbers={entryNutrition(e, recipeOf)} />}{calls[ratingId(e)] && <small className="rated"><Star size={13} /> {calls[ratingId(e)].stars} of 5</small>}</span><ChevronRight size={16} />
                  </button>
                  <Ate entry={e} title={entryTitle(e, recipeOf)} />
                  <button className="icon-btn" aria-label={`Remove ${entryTitle(e, recipeOf)}`} onClick={() => remove("entries", e.id)}><Trash2 size={15} /></button>
                </div>
              ))}
            </section>
          ))}
          <div className="actions">
            <button className="btn primary" onClick={() => goAdd("menu", date)}><Plus size={16} /> From the menu</button>
            <button className="btn" onClick={() => goAdd("map", date)}><MapPin size={15} /> From the map</button>
            <button className="btn" onClick={() => goAdd("rankings", date)}><Star size={15} /> From rankings</button>
          </div>
        </div>
        <DayTally tally={tallyDay(entries, date, recipeOf, stageOn(date, calls))} goal={goalIn(calls, stageOn(date, calls))} />
      </div>
    </Modal>
  );
}

export default function CalendarPage({ calls, entries, recipeOf, onDay }) {
  const now = new Date();
  const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const [month, setMonth] = useState(thisMonth);
  const today = iso(now);
  const starts = datesFrom(calls);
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
          const t = tallyDay(entries, key, recipeOf, stageOn(key, calls));
          const begins = { [starts.two]: 2, [starts.three]: 3 }[key];
          const over = t.warnings.length > 0;
          return (
            <button
              key={key}
              className={`cell${d.getMonth() !== month.getMonth() ? " out" : ""}${key === today ? " today" : ""}`}
              onClick={() => onDay(key)}
              aria-label={`${longDate(d)}, ${list.length} planned${t.eaten.count ? `, ${t.eaten.count} eaten` : ""}${begins ? `, stage ${begins} starts` : ""}${over ? ", check the amounts" : ""}`}
            >
              <span className="num">{d.getDate()}{over ? <TriangleAlert size={14} className="w" /> : t.daily.every((x) => x.done) && <Check size={14} className="ok" />}</span>
              {begins && <span className="begins">Stage {begins} starts</span>}
              {list.slice(0, 4).map((e) => <span key={e.id} className={`ev ${e.type === "restaurant" ? "eat-out" : e.slot.toLowerCase()}${e.eaten ? " eaten" : ""}`}>{entryTitle(e, recipeOf)}</span>)}
              {list.length > 4 && <span className="more">+{list.length - 4} more</span>}
            </button>
          );
        })}
      </div>
      <p className="hint legend"><span><Check size={14} className="ok" /> by the date: every-day foods all planned</span><span><span className="ate-mark">✓</span> by a meal: eaten</span><span><TriangleAlert size={14} className="w" /> Check the amounts</span></p>
    </div>
  );
}
