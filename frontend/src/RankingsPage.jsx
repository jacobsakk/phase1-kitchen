import { CalendarPlus } from "lucide-react";
import { entryTitle } from "./CalendarPage.jsx";
import { placeOf } from "./nearby.js";
import { rankings } from "./ratings.js";
import { Nutrition } from "./RecipeViews.jsx";
import Stars from "./Stars.jsx";
import { entryNutrition, fromIso } from "./tally.js";
import { longDate } from "./ui.jsx";

export default function RankingsPage({ calls, entries, recipeOf, today, onAdd }) {
  const { ranked, toRate } = rankings(calls, entries, recipeOf, today);
  const again = (r) => (r.type === "recipe" ? onAdd(recipeOf(r.refId), "recipe") : onAdd(placeOf(r), "restaurant", undefined, r));
  const groups = [["Favorites", ranked.filter((r) => r.stars >= 4)], ["Other rated meals", ranked.filter((r) => r.stars < 4)]];
  return (
    <div className="page">
      <div className="page-head"><h1>Rankings</h1></div>
      {toRate.length > 0 && (
        <section className="rank-box">
          <h2>How was it?</h2>
          <p className="hint">Meals he's had that don't have stars yet.</p>
          <ul className="ranks">
            {toRate.slice(0, 6).map((e) => (
              <li key={e.id}>
                <span className="rank-name"><b>{entryTitle(e, recipeOf)}</b><small>{longDate(fromIso(e.date))}</small></span>
                <Stars entry={e} title={entryTitle(e, recipeOf)} />
              </li>
            ))}
          </ul>
          {toRate.length > 6 && <p className="hint">{toRate.length - 6} more will show as you rate these.</p>}
        </section>
      )}
      {ranked.length === 0 && <p className="empty">No ratings yet. After a meal, open it on the calendar and tap the stars. Meals on the calendar up to today also show up here to rate.</p>}
      {groups.map(([label, list]) => list.length > 0 && (
        <section key={label}>
          <h2 className="rank-head">{label}</h2>
          <ol className="ranks">
            {list.map((r) => {
              const title = entryTitle(r, recipeOf);
              const numbers = entryNutrition(r, recipeOf);
              return (
                <li key={r.id}>
                  <span className="rank-num">{ranked.indexOf(r) + 1}</span>
                  <span className="rank-name"><b>{title}</b>{numbers && <Nutrition numbers={numbers} />}{r.times > 0 && <small>Had {r.times === 1 ? "once" : `${r.times} times`}</small>}</span>
                  <Stars entry={r} title={title} />
                  {(r.type === "recipe" || placeOf(r)) && <button className="btn" onClick={() => again(r)} aria-label={`Add ${title} to calendar`}><CalendarPlus size={16} /> Add again</button>}
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}
