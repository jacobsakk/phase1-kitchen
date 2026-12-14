import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarDays, ChevronRight, House, Link2, MapPin, Utensils, X } from "lucide-react";
import { ThemeSwitcher, useTheme } from "./theme.jsx";
import { canShare, clearError, familyLink, useStore } from "./store.js";
import { recipeById } from "./data/recipes.js";
import { AddModal } from "./RecipeViews.jsx";
import { fromIso, iso, tallyDay } from "./tally.js";
import { goalIn } from "./goal.js";
import { stageOn, STAGES } from "./stage.js";
import StageBox from "./StageBox.jsx";
import { longDate } from "./ui.jsx";
import MenuPage from "./MenuPage.jsx";
import MapPage from "./MapPage.jsx";
import CalendarPage, { bySlot, DayModal, DayTally, entryTitle } from "./CalendarPage.jsx";

const TABS = [
  { key: "menu", label: "Menu", icon: Utensils, text: "Meals, smoothies and snacks that fit his current stage, plus your own recipes" },
  { key: "map", label: "Map", icon: MapPin, text: "Find restaurants near you, and plain meals to ask for" },
  { key: "calendar", label: "Calendar", icon: CalendarDays, text: "Plan each day, open the recipes and see what's left to reach the daily goal" },
];

const readTab = () => {
  const t = location.hash.replace(/^#\//, "");
  return TABS.some((x) => x.key === t) ? t : "home";
};

export default function App() {
  const [theme, setTheme] = useTheme();
  const [tab, setTab] = useState(readTab);
  const [adding, setAdding] = useState(null);
  const [day, setDay] = useState(null); // the day that's open
  const [target, setTarget] = useState(null); // the day "From the menu" was pressed on
  const [toast, setToast] = useState("");
  const main = useRef(null);
  const { data, sync, error } = useStore();
  const entries = useMemo(() => Object.values(data.entries), [data.entries]);
  const own = useMemo(() => Object.values(data.recipes).sort((a, b) => a.title.localeCompare(b.title)), [data.recipes]);
  const recipeOf = (id) => recipeById[id] || data.recipes[id];

  useEffect(() => {
    const f = () => setTab(readTab());
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  useEffect(() => { main.current?.scrollTo(0, 0); }, [tab]);
  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(""), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const go = (t) => { location.hash = t === "home" ? "#/" : `#/${t}`; };
  const nav = (t) => { setTarget(null); go(t); };
  const share = async () => {
    try {
      await navigator.clipboard.writeText(familyLink());
      setToast("Family link copied. Anyone with it can see and change the calendar.");
    } catch {
      window.prompt("Copy this family link:", familyLink());
    }
  };
  const add = (item, type, meal) => setAdding({ item, type, meal });
  const today = iso(new Date());
  const stage = stageOn(today, data.calls);
  // Adding to a chosen day shows that day's stage, so a plan for after the switch gets the right meals.
  const showStage = target ? stageOn(target, data.calls) : stage;
  const todays = entries.filter((e) => e.date === today).sort(bySlot);

  return (
    <div className="app-shell" data-theme={theme}>
      <header className="app-header">
        <button className="brand" onClick={() => nav("home")}>Oliver's Menu</button>
        <nav aria-label="Main">
          <button aria-current={tab === "home" ? "page" : undefined} onClick={() => nav("home")}><House size={16} />Dashboard</button>
          {TABS.map(({ key, label, icon: Icon }) => (
            <button key={key} aria-current={tab === key ? "page" : undefined} onClick={() => nav(key)}><Icon size={16} />{label}</button>
          ))}
        </nav>
        <div className="header-end">
          {canShare && sync === "shared" && <button className="btn" onClick={share}><Link2 size={15} /> Family link</button>}
          <ThemeSwitcher theme={theme} onChange={setTheme} />
        </div>
      </header>

      {error && (
        <div className="bar bad" role="alert"><span>{error}</span><button className="icon-btn" aria-label="Dismiss" onClick={clearError}><X size={16} /></button></div>
      )}
      {target && (tab === "menu" || tab === "map") && (
        <div className="bar">
          <span>Adding to <b>{longDate(fromIso(target))}</b></span>
          <button className="btn" onClick={() => { setDay(target); setTarget(null); go("calendar"); }}>Back to that day</button>
        </div>
      )}

      <main ref={main}>
        {tab === "home" && (
          <div className="page">
            <div className="page-head"><h1>Dashboard</h1></div>
            <StageBox today={today} calls={data.calls} />
            <div className="dash">
              {TABS.map(({ key, label, icon: Icon, text }, i) => (
                <button key={key} className="dashboard-card" style={{ animationDelay: `${80 + i * 80}ms` }} onClick={() => nav(key)}>
                  <span className="top"><Icon className="dashboard-card-icon" size={22} /><ChevronRight className="dashboard-card-arrow" size={18} /></span>
                  <span><b>{label}</b><small>{text}</small></span>
                </button>
              ))}
            </div>
            <section className="today-box">
              <div className="page-head"><h2>{longDate(new Date())}</h2><button className="btn" onClick={() => setDay(today)}>Open today</button></div>
              <div className="day-cols">
                <div>
                  {todays.length === 0 && <p className="empty">Nothing planned for today.</p>}
                  <ul className="plain">{todays.map((e) => <li key={e.id}><small>{e.slot}</small>{entryTitle(e, recipeOf)}</li>)}</ul>
                  <p className="hint">{STAGES[stage].formula}</p>
                </div>
                <DayTally tally={tallyDay(entries, today, recipeOf, stage)} goal={goalIn(data.calls, stage)} />
              </div>
            </section>
            <p className="hint">This is a planning tool, not medical advice. The care team's instructions come first.{!canShare && " Meals you add are saved on this device only."}</p>
          </div>
        )}
        {tab === "menu" && <MenuPage key={showStage} stage={showStage} own={own} calls={data.calls} onAdd={add} onToast={setToast} />}
        {tab === "map" && <MapPage stage={showStage} onAdd={add} />}
        {tab === "calendar" && <CalendarPage calls={data.calls} entries={entries} recipeOf={recipeOf} onDay={setDay} />}
      </main>

      {adding && (
        <AddModal
          {...adding}
          day={target}
          onClose={() => setAdding(null)}
          onAdded={(days, title) => { setAdding(null); setToast(`${title} added to ${days.length === 1 ? longDate(fromIso(days[0])) : `${days.length} days`}.`); }}
        />
      )}
      {day && (
        <DayModal date={day} entries={entries} recipeOf={recipeOf} calls={data.calls} onClose={() => setDay(null)} goAdd={(t, d) => { setDay(null); setTarget(d); go(t); }} />
      )}
      <div className="toast" role="status">{toast && <span>{toast}</span>}</div>
    </div>
  );
}
