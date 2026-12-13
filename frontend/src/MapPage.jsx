import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { CalendarPlus, ExternalLink, LocateFixed, Navigation, Phone } from "lucide-react";
import { CENTER, CHECKED, RESTAURANTS, TIERS } from "./data/restaurants.js";
import { save } from "./store.js";

const CALL = { yes: "Can do it", no: "Can't do it" };

// What to know about a place, the same on the map and on the calendar.
export function RestaurantBody({ place, call }) {
  return (
    <>
      <p className="meta">{place.kind}, {place.address}</p>
      <div className="links">
        <a className="btn" href={`tel:+1${place.phone.replace(/\D/g, "")}`}><Phone size={15} /> {place.phone}</a>
        <a className="btn" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${place.name}, ${place.address}`)}`} target="_blank" rel="noreferrer"><Navigation size={15} /> Directions</a>
        <a className="btn" href={place.url} target="_blank" rel="noreferrer"><ExternalLink size={15} /> Website</a>
      </div>
      <h3>On its menu or website</h3>
      <ul>{place.shows.map((s) => <li key={s}>{s}</li>)}</ul>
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

export default function MapPage({ calls, onAdd }) {
  const el = useRef(null);
  const map = useRef(null);
  const pins = useRef({});
  const [sel, setSel] = useState(null);
  const [me, setMe] = useState(null); // where this device is, kept only while the page is open
  const [locating, setLocating] = useState("");
  const [tileError, setTileError] = useState(false);

  useEffect(() => {
    const m = L.map(el.current, { scrollWheelZoom: false, zoomAnimation: false }).setView(CENTER, 12);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).on("tileerror", () => setTileError(true)).on("tileload", () => setTileError(false)).addTo(m);
    m.fitBounds(RESTAURANTS.map((r) => r.pos), { padding: [34, 34] });
    RESTAURANTS.forEach((r, i) => {
      const icon = L.divIcon({ className: "pin-wrap", html: `<span class="pin ${r.tier}">${i + 1}</span>`, iconSize: [30, 30] });
      pins.current[r.id] = L.marker(r.pos, { title: r.name, icon }).addTo(m).on("click", () => setSel(r.id));
    });
    map.current = m;
    return () => m.remove();
  }, []);

  const locate = () => {
    if (!navigator.geolocation) { setLocating("This browser can't share a location."); return; }
    setLocating("Finding you...");
    navigator.geolocation.getCurrentPosition(
      (p) => { setMe([p.coords.latitude, p.coords.longitude]); setLocating(""); },
      (e) => setLocating(e.code === 1 ? "Location is blocked for this site. Allow it in the browser's settings, then try again." : "Your location couldn't be found. Try again."),
      { enableHighAccuracy: true, timeout: 15000 },
    );
  };
  useEffect(() => {
    if (!me) return undefined;
    const dot = L.circleMarker(me, { pane: "tooltipPane", radius: 8, color: "#fff", weight: 3, fillColor: "#1A66C9", fillOpacity: 1 }).bindTooltip("You are here").addTo(map.current);
    map.current.fitBounds([me, ...RESTAURANTS.map((r) => r.pos)], { padding: [34, 34] });
    return () => dot.remove();
  }, [me]);
  const miles = (pos) => (map.current.distance(me, pos) / 1609.34).toFixed(1);

  useEffect(() => {
    for (const [id, p] of Object.entries(pins.current)) {
      p.getElement()?.firstChild.classList.toggle("on", id === sel);
      p.setZIndexOffset(id === sel ? 1000 : 0);
    }
    const r = RESTAURANTS.find((x) => x.id === sel);
    if (!r) return;
    map.current.setView(r.pos, Math.max(map.current.getZoom(), 16));
    document.getElementById(`place-${sel}`)?.scrollIntoView({ block: "nearest" });
  }, [sel]);

  return (
    <div className="page">
      <div className="page-head"><h1>Map</h1><button className="btn" onClick={locate}><LocateFixed size={15} /> Use my location</button></div>
      <p className="hint" role="status">{locating || (me ? "Distances are in a straight line from you. Directions gives the driving distance. Your location isn't saved or shared." : "")}</p>
      <p className="warn">
        <span><b>None of these is confirmed yet.</b> No menu we read ({CHECKED}) shows a full Phase 1 meal, and we haven't called anyone. Phone first, ask about oil, marinade and butter, and check with the dietitian before eating out in Phase 1.</span>
      </p>
      <div className="map-layout">
        <div className="map-box">
          <div ref={el} className="map" role="region" aria-label="Map of restaurants" />
          {tileError && <p className="hint">The map background isn't loading. The list still works.</p>}
        </div>
        <div className="places">
          {Object.entries(TIERS).map(([tier, t]) => (
            <section key={tier}>
              <h2 className="tier"><i className={`dot ${tier}`} />{t.label}</h2>
              <p className="hint">{t.text}</p>
              {RESTAURANTS.map((r, i) => r.tier === tier && (
                <article key={r.id} id={`place-${r.id}`} className={`place${sel === r.id ? " on" : ""}`}>
                  <button className="place-open" aria-expanded={sel === r.id} onClick={() => setSel(sel === r.id ? null : r.id)}>
                    <span className={`pin ${r.tier}`}>{i + 1}</span>
                    <span><b>{r.name}</b><small>{r.kind}{me && `, ${miles(r.pos)} mi away`}</small></span>
                    <small className={`call ${calls[r.id]?.answer || ""}`}>{CALL[calls[r.id]?.answer] || "Not called"}</small>
                  </button>
                  {sel === r.id && (
                    <div className="place-body">
                      <RestaurantBody place={r} call={calls[r.id]} />
                      <div className="actions"><button className="btn primary" onClick={() => onAdd(r, "restaurant")}><CalendarPlus size={16} /> Add to calendar</button></div>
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
