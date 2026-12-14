import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { CalendarPlus, ExternalLink, LocateFixed, Navigation, Phone } from "lucide-react";
import { CENTER, CHECKED, TIERS } from "./data/restaurants.js";
import { EAT_OUT } from "./data/eatout.js";
import { MOST, pickPlaces } from "./nearby.js";
import { save } from "./store.js";

const CALL = { yes: "Can do it", no: "Can't do it" };

// What to know about a place, the same on the map and on the calendar.
export function RestaurantBody({ place, call }) {
  return (
    <>
      <p className="meta">{[place.kind, place.address].filter(Boolean).join(", ")}</p>
      <div className="links">
        {place.phone && <a className="btn" href={`tel:+${place.phone.replace(/\D/g, "").replace(/^(\d{10})$/, "1$1")}`}><Phone size={15} /> {place.phone}</a>}
        <a className="btn" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(place.address ? `${place.name}, ${place.address}` : place.pos.join(","))}`} target="_blank" rel="noreferrer"><Navigation size={15} /> Directions</a>
        {place.url && <a className="btn" href={place.url} target="_blank" rel="noreferrer"><ExternalLink size={15} /> Website</a>}
        {!place.url && <a className="btn" href={`https://www.google.com/search?q=${encodeURIComponent(`${place.name} ${place.address} menu`)}`} target="_blank" rel="noreferrer"><ExternalLink size={15} /> Find its menu</a>}
      </div>
      {place.live
        ? <p className="hint">This listing comes from OpenStreetMap. Check that it's open and can make these before you go.</p>
        : <><h3>On its menu or website</h3><ul>{place.shows.map((s) => <li key={s}>{s}</li>)}</ul></>}
      <h3>What to ask for</h3>
      <ul>{place.ask.map((s) => <li key={s}>{s}</li>)}</ul>
      <p className="tip"><b>Watch for:</b> {place.watch}</p>
      <fieldset className="chips">
        <legend>Did you call? Save what they said.</legend>
        {Object.entries(CALL).map(([k, label]) => (
          <label key={k} className={`chip${call?.answer === k ? " on" : ""}`}>
            <input type="radio" name={`call-${place.id}`} checked={call?.answer === k} onChange={() => save("calls", { id: place.id, answer: k, at: Date.now() })} />{label}
          </label>
        ))}
      </fieldset>
      {call && <p className="hint">Saved {new Date(call.at).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}. Check again if the menu or kitchen changes.</p>}
    </>
  );
}

// Where this device is, kept while the site is open so switching tabs doesn't ask again. It's never saved or sent.
let lastMe = null;

export default function MapPage({ calls, onAdd }) {
  const el = useRef(null);
  const map = useRef(null);
  const pins = useRef({});
  const [sel, setSel] = useState(null);
  const [me, setMe] = useState(lastMe);
  const [range, setRange] = useState(5);
  const [words, setWords] = useState("");
  const [status, setStatus] = useState("");
  const [tileError, setTileError] = useState(false);
  const places = useMemo(() => pickPlaces({ me, range, words }), [me, range, words]);

  useEffect(() => {
    const m = L.map(el.current, { scrollWheelZoom: false, zoomAnimation: false }).setView(CENTER, 12);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).on("tileerror", () => setTileError(true)).on("tileload", () => setTileError(false)).addTo(m);
    map.current = m;
    return () => m.remove();
  }, []);

  useEffect(() => {
    const layer = L.layerGroup().addTo(map.current);
    pins.current = {};
    places.forEach((r, i) => {
      const icon = L.divIcon({ className: "pin-wrap", html: `<span class="pin ${r.tier}">${i + 1}</span>`, iconSize: [30, 30] });
      pins.current[r.id] = L.marker(r.pos, { title: r.name, icon }).addTo(layer).on("click", () => setSel(r.id));
    });
    if (me) L.circleMarker(me, { pane: "tooltipPane", radius: 8, color: "#fff", weight: 3, fillColor: "#1A66C9", fillOpacity: 1 }).addTo(layer);
    const all = [...(me ? [me] : []), ...places.map((r) => r.pos)];
    if (all.length) map.current.fitBounds(all, { padding: [34, 34], maxZoom: 15 });
    return () => layer.remove();
  }, [places, me]);

  useEffect(() => {
    for (const [id, p] of Object.entries(pins.current)) {
      p.getElement()?.firstChild.classList.toggle("on", id === sel);
      p.setZIndexOffset(id === sel ? 1000 : 0);
    }
    const r = places.find((x) => x.id === sel);
    if (!r) return;
    map.current.setView(r.pos, Math.max(map.current.getZoom(), 16));
    document.getElementById(`place-${sel}`)?.scrollIntoView({ block: "nearest" });
  }, [sel, places]);

  const locate = () => {
    if (!navigator.geolocation) { setStatus("This browser can't share a location. Search by town or street instead."); return; }
    setStatus("Finding you...");
    navigator.geolocation.getCurrentPosition(
      (p) => { lastMe = [p.coords.latitude, p.coords.longitude]; setSel(null); setMe(lastMe); setStatus(""); },
      (e) => setStatus(e.code === 1 ? "Location is blocked for this site. Allow it in the browser's settings, or search by town or street." : "Your location couldn't be found. Try again, or search by town or street."),
      { enableHighAccuracy: true, timeout: 15000 },
    );
  };
  const count = places.length === MOST ? `The first ${MOST} places` : `${places.length || "No"} ${places.length === 1 ? "place" : "places"}`;
  let found = "These are the places we looked into. Find the ones near you, or search, to see many more. Your location stays on this device.";
  if (me) found = places.length ? `${count} within ${range} miles of you, closest first in each group. Distances are in a straight line.` : `No places within ${range} miles. The list covers about 6.5 miles around Catonsville, so try a wider distance or clear the search.`;
  else if (words.trim()) found = `${count} found.`;

  return (
    <div className="page">
      <div className="page-head"><h1>Map</h1></div>
      <div className="near">
        <button className="btn primary" onClick={locate}><LocateFixed size={15} /> Find places near me</button>
        <input type="search" aria-label="Search places" placeholder="Search a name, town or street" value={words} onChange={(e) => { setSel(null); setWords(e.target.value); }} />
        {me && (
          <select aria-label="How far" value={range} onChange={(e) => { setSel(null); setRange(Number(e.target.value)); }}>
            {[1, 2, 5, 10].map((n) => <option key={n} value={n}>Within {n} {n === 1 ? "mile" : "miles"}</option>)}
          </select>
        )}
      </div>
      <p className="hint" role="status">{status || found}</p>
      <p className="hint">This list only covers the Catonsville, Ellicott City and west Baltimore area. Somewhere else? <a href="https://www.google.com/maps/search/diner+near+me" target="_blank" rel="noreferrer">Look for diners near you on Google Maps</a>.</p>
      <p className="warn">
        <span><b>None of these is confirmed yet.</b> We haven't called anyone, and no menu we read ({CHECKED}) shows a full Phase 1 meal. Phone first, ask about oil, marinade and butter, and check with the dietitian before eating out in Phase 1. Calories are estimates.</span>
      </p>
      <div className="map-layout">
        <div className="map-box">
          <div ref={el} className="map" role="region" aria-label="Map of restaurants" />
          {tileError && <p className="hint">The map background isn't loading. The list still works.</p>}
        </div>
        <div className="places">
          {Object.entries(TIERS).map(([tier, t]) => places.some((r) => r.tier === tier) && (
            <section key={tier}>
              <h2 className="tier"><i className={`dot ${tier}`} />{t.label}</h2>
              <p className="hint">{t.text}</p>
              {places.map((r, i) => r.tier === tier && (
                <article key={r.id} id={`place-${r.id}`} className={`place${sel === r.id ? " on" : ""}`}>
                  <button className="place-open" aria-expanded={sel === r.id} onClick={() => setSel(sel === r.id ? null : r.id)}>
                    <span className={`pin ${r.tier}`}>{i + 1}</span>
                    <span><b>{r.name}</b><small>{r.kind}{r.away != null && `, ${r.away.toFixed(1)} mi away`}</small></span>
                    <small className={`call ${calls[r.id]?.answer || ""}`}>{CALL[calls[r.id]?.answer] || "Not called"}</small>
                  </button>
                  {sel === r.id && (
                    <div className="place-body">
                      <h3>Meals to ask for</h3>
                      <ul className="meals">
                        {r.meals.map((k) => [k, EAT_OUT[k]]).map(([k, m]) => (
                          <li key={k}>
                            <span>{m.name}<small>{m.kcal} cal, {m.protein} g protein ({m.portion})</small>{m.from && <small>From {m.from}. {m.note}</small>}</span>
                            <button className="btn" onClick={() => onAdd(r, "restaurant", k)} aria-label={`Add ${m.name} to calendar`}><CalendarPlus size={16} /> Add</button>
                          </li>
                        ))}
                        <li>
                          <span>Something else<small>Type the meal and its calories</small></span>
                          <button className="btn" onClick={() => onAdd(r, "restaurant", "other")} aria-label="Add another meal to calendar"><CalendarPlus size={16} /> Add</button>
                        </li>
                      </ul>
                      <RestaurantBody place={r} call={calls[r.id]} />
                    </div>
                  )}
                </article>
              ))}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
