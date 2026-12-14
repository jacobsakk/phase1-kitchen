import { Star } from "lucide-react";
import { ratingId, ratingOf } from "./ratings.js";
import { remove, save, useStore } from "./store.js";

// Five stars to tap. Tapping the rating it already has takes it off.
export default function Stars({ entry, title = entry.title }) {
  const id = ratingId(entry);
  const stars = useStore().data.calls[id]?.stars || 0;
  if (!id) return null;
  const rate = (n) => (n === stars ? remove("calls", id) : save("calls", ratingOf({ ...entry, title }, n, Date.now())));
  return (
    <span className="stars" role="group" aria-label={`Rating for ${title}`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" className={n <= stars ? "on" : ""} aria-pressed={n === stars} aria-label={`${n} ${n === 1 ? "star" : "stars"}`} onClick={() => rate(n)}><Star size={22} /></button>
      ))}
    </span>
  );
}
