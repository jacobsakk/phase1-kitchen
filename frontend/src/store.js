import { useSyncExternalStore } from "react";
import { firebaseConfig } from "./firebaseConfig.js";

// Three lists: entries (meals on the calendar), recipes (your own) and calls (what a restaurant said).
// They're always kept on this device. With Firebase set up they also sync under a long random plan code: whoever
// has the family link has the code, and the code is the only way in.
const KINDS = ["entries", "recipes", "calls"];
const DATA_KEY = "kitchen-data";
const PLAN_KEY = "kitchen-plan";
export const canShare = !!firebaseConfig;

const empty = () => ({ entries: {}, recipes: {}, calls: {} });
function load() {
  try { return { ...empty(), ...JSON.parse(localStorage.getItem(DATA_KEY)) }; } catch { return empty(); }
}

let state = { data: load(), sync: canShare ? "connecting" : "local", error: "" };
const listeners = new Set();
let remote = null;

function set(patch) {
  state = { ...state, ...patch };
  if (patch.data) {
    try { localStorage.setItem(DATA_KEY, JSON.stringify(state.data)); } catch { state = { ...state, error: "This browser is blocking storage, so changes won't be kept." }; }
  }
  listeners.forEach((f) => f());
}
const subscribe = (f) => { listeners.add(f); return () => listeners.delete(f); };
export const useStore = () => useSyncExternalStore(subscribe, () => state);

export const newId = () => crypto.randomUUID();
const failed = () => set({ error: "That change didn't reach the shared calendar. Check your connection and try again." });

export function save(kind, item) {
  set({ data: { ...state.data, [kind]: { ...state.data[kind], [item.id]: item } } });
  remote?.put(kind, item).catch(failed);
}

export function remove(kind, id) {
  const next = { ...state.data[kind] };
  delete next[id];
  set({ data: { ...state.data, [kind]: next } });
  remote?.del(kind, id).catch(failed);
}

// Deleting one of your own recipes also takes it off every day it was planned.
export function deleteRecipe(id) {
  Object.values(state.data.entries).filter((e) => e.refId === id).forEach((e) => remove("entries", e.id));
  remove("recipes", id);
  if (state.data.calls[`rating-${id}`]) remove("calls", `rating-${id}`);
}

// Taking a recipe off the menu only hides it, so it can be put back and days already planned keep it. One small record
// each, in the calls list because that already syncs; no restaurant's id starts this way.
const offMenuId = (id) => `off-menu-${id}`;
export const isOffMenu = (calls, id) => !!calls[offMenuId(id)];
export const takeOffMenu = (id) => save("calls", { id: offMenuId(id), at: Date.now() });
export const putBackOnMenu = (id) => remove("calls", offMenuId(id));

export const clearError = () => set({ error: "" });

// Two tabs on the same device stay in step.
window.addEventListener("storage", (e) => {
  if (e.key !== DATA_KEY) return;
  state = { ...state, data: load() };
  listeners.forEach((f) => f());
});

const validCode = (c) => /^[a-f0-9]{32}$/.test(c || "");
export const familyLink = () => `${location.origin}${location.pathname}#/join/${localStorage.getItem(PLAN_KEY)}`;

export async function startSync() {
  if (!canShare) return;
  const joining = location.hash.match(/^#\/join\/([a-f0-9]{32})$/)?.[1];
  if (joining) history.replaceState(null, "", "#/");
  let plan = localStorage.getItem(PLAN_KEY);
  // A device's own meals go up once, the first time it connects.
  const upload = !validCode(plan);
  if (joining && joining !== plan) {
    if (upload || window.confirm("Switch this device to the calendar in this link?")) plan = joining;
  } else if (upload) {
    plan = newId().replace(/-/g, "");
  }
  localStorage.setItem(PLAN_KEY, plan);
  const offline = () => set({ sync: "error", error: "The shared calendar couldn't be opened. Changes are only on this device for now." });
  try {
    const [{ initializeApp }, fs] = await Promise.all([import("firebase/app"), import("firebase/firestore")]);
    const db = fs.initializeFirestore(initializeApp(firebaseConfig), { localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager() }) });
    const at = (kind, id) => fs.doc(db, "plans", plan, kind, id);
    remote = { put: (kind, item) => fs.setDoc(at(kind, item.id), item), del: (kind, id) => fs.deleteDoc(at(kind, id)) };
    for (const kind of KINDS) {
      if (upload) Object.values(state.data[kind]).forEach((item) => remote.put(kind, item).catch(failed));
      // Metadata changes matter: for an empty list, the server confirming it is the only news there is.
      fs.onSnapshot(fs.collection(db, "plans", plan, kind), { includeMetadataChanges: true }, (snap) => {
        // An empty answer from the cache while offline isn't news; keep what's on the device.
        if (snap.metadata.fromCache && snap.empty) return;
        set({ data: { ...state.data, [kind]: Object.fromEntries(snap.docs.map((d) => [d.id, d.data()])) }, sync: "shared" });
      }, offline);
    }
  } catch {
    offline();
  }
}
