import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { fromIso, iso, monthGrid } from "./tally.js";

export const monthName = (d) => d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
export const longDate = (d) => d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

// The browser's own dialog: Escape closes it and focus stays inside.
export function Modal({ title, onClose, children, wide }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (!d.open) d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={`modal${wide ? " wide" : ""}`}
      aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onMouseDown={(e) => e.target === ref.current && onClose()}
    >
      <div className="modal-in">
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function MonthNav({ month, onChange }) {
  const go = (n) => onChange(new Date(month.getFullYear(), month.getMonth() + n, 1));
  return (
    <div className="month-nav">
      <button type="button" className="icon-btn" onClick={() => go(-1)} aria-label="Previous month"><ChevronLeft size={18} /></button>
      <h2 aria-live="polite">{monthName(month)}</h2>
      <button type="button" className="icon-btn" onClick={() => go(1)} aria-label="Next month"><ChevronRight size={18} /></button>
    </div>
  );
}

// A small month where any number of days can be picked. Days before `from` can't be.
export function DayPicker({ picked, onToggle, from = "" }) {
  const [month, setMonth] = useState(() => {
    const now = iso(new Date());
    const d = fromIso(picked[0] || (from > now ? from : now));
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const today = iso(new Date());
  return (
    <div className="picker">
      <MonthNav month={month} onChange={setMonth} />
      <div className="picker-grid">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => <span key={i} className="dow" aria-hidden="true">{d}</span>)}
        {monthGrid(month.getFullYear(), month.getMonth()).map((d) => {
          const key = iso(d);
          const on = picked.includes(key);
          if (d.getMonth() !== month.getMonth()) return <span key={key} />;
          return (
            <button key={key} type="button" disabled={key < from} aria-pressed={on} aria-label={longDate(d)} className={`pick${on ? " on" : ""}${key === today ? " today" : ""}`} onClick={() => onToggle(key)}>
              {d.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
