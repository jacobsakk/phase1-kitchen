import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { fromIso, iso, monthGrid } from "./tally.js";

export const monthName = (d) => d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
export const longDate = (d) => d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

// The browser's own dialog: Escape closes it and focus stays inside. On a phone it's a sheet from the bottom: the close
// button stays in view, a tap above it or a swipe down from the top closes it, and the page behind doesn't scroll.
export function Modal({ title, onClose, children, wide }) {
  const ref = useRef(null);
  const start = useRef(null);
  const [drag, setDrag] = useState(0);
  useEffect(() => {
    const d = ref.current;
    if (!d.open) d.showModal();
    return () => d.close();
  }, []);
  // A swipe down only counts while the sheet is scrolled to the top, so it never fights scrolling the contents.
  const down = (e) => { start.current = ref.current.scrollTop <= 0 ? e.touches[0].clientY : null; };
  const move = (e) => {
    if (start.current == null) return;
    const dy = e.touches[0].clientY - start.current;
    if (dy < 0 && !drag) { start.current = null; return; }
    setDrag(Math.max(0, dy));
  };
  const up = () => {
    if (drag > 90) onClose();
    else setDrag(0);
    start.current = null;
  };
  return (
    <dialog
      ref={ref}
      className={`modal${wide ? " wide" : ""}${drag ? " dragging" : ""}`}
      style={drag ? { transform: `translateY(${drag}px)` } : undefined}
      aria-label={title}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onMouseDown={(e) => e.target === ref.current && onClose()}
      onTouchStart={down}
      onTouchMove={move}
      onTouchEnd={up}
      onTouchCancel={up}
    >
      <div className="modal-in">
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn close" onClick={onClose} aria-label="Close"><X size={20} /></button>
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
