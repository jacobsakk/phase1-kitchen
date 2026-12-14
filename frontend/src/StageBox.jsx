import { useState } from "react";
import { save } from "./store.js";
import { addDays, datesFrom, STAGE_ID, stageInfo, STAGES } from "./stage.js";
import { fromIso } from "./tally.js";

const long = (d) => fromIso(d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

function DatesForm({ dates, onDone }) {
  const [d, setD] = useState({ two: dates.two, three: dates.three });
  const bad = !d.two || !d.three || d.three <= d.two;
  const submit = (e) => {
    e.preventDefault();
    if (bad) return;
    save("calls", { id: STAGE_ID, ...d });
    onDone();
  };
  return (
    <form className="goal-form" onSubmit={submit}>
      <div className="row">
        {/* Stage 2 is six weeks long, so stage 3 moves with it until it's changed by hand. */}
        <label>Stage 2 starts<input type="date" required value={d.two} onChange={(e) => setD({ two: e.target.value, three: e.target.value ? addDays(e.target.value, 42) : d.three })} /></label>
        <label>Stage 3 starts<input type="date" required value={d.three} onChange={(e) => setD({ ...d, three: e.target.value })} /></label>
      </div>
      <p className="hint">{d.two && d.three && bad ? "Stage 3 has to start after stage 2." : "This changes the menu, map and calendar for everyone on this calendar."}</p>
      <div className="actions">
        <button className="btn primary" disabled={bad}>Save dates</button>
        <button type="button" className="btn" onClick={onDone}>Cancel</button>
      </div>
    </form>
  );
}

// The stage he's in today, when the next one starts, and a way to move the dates.
export default function StageBox({ today, calls }) {
  const [editing, setEditing] = useState(false);
  const s = stageInfo(today, calls);
  return (
    <section className="stage-box" aria-label="Current stage">
      <div className="page-head">
        <h2>Stage {s.stage} of 3{s.weeks ? `, week ${s.week} of ${s.weeks}` : ""}</h2>
        {!editing && <button className="btn" onClick={() => setEditing(true)}>Change dates</button>}
      </div>
      <ol className="stage-bar" aria-hidden="true">{[1, 2, 3].map((n) => <li key={n} className={n < s.stage ? "past" : n === s.stage ? "now" : ""}>Stage {n}</li>)}</ol>
      {editing ? <DatesForm dates={datesFrom(calls)} onDone={() => setEditing(false)} /> : (
        <>
          <p>{STAGES[s.stage].adds}</p>
          {s.next && <p><b>Stage {s.stage + 1} starts {long(s.next)}</b>, in {s.daysLeft} {s.daysLeft === 1 ? "day" : "days"}. The menu changes by itself that day. Check with his dietitian before then, and move the date if they want to wait.</p>}
          <p className="hint">The diet sheets call this Phase {s.stage}.</p>
        </>
      )}
    </section>
  );
}
