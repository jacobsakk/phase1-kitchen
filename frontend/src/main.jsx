import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { startSync } from "./store.js";
import "./styles.css";

startSync();
createRoot(document.getElementById("root")).render(<App />);

// A family link pasted into a tab that's already open only changes the hash, so load again to join it.
window.addEventListener("hashchange", () => { if (location.hash.startsWith("#/join/")) location.reload(); });
