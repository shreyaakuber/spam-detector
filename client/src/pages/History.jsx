import { useEffect, useState } from "react";
import { api } from "../api.js";

const FILTERS = [
  { name: "All", cls: "lavender" },
  { name: "Spam", cls: "pink" },
  { name: "Ham", cls: "mint" },
];

function formatDate(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function feedbackText(f) {
  if (f === true) return "Spot on";
  if (f === false) return "Not quite";
  return "Not rated";
}

export default function History() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    api("/api/history")
      .then((data) => alive && setItems(Array.isArray(data) ? data : []))
      .catch((err) => alive && setError(err.message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const shown = items.filter((i) => filter === "All" || i.label === filter.toLowerCase());

  return (
    <section>
      <h1 className="big">Your sniff history</h1>
      <p className="soft">Everything the sprite has checked for you.</p>
      <div className="chip-row">
        {FILTERS.map((f) => (
          <button
            key={f.name}
            type="button"
            className={"chip round " + f.cls + (filter === f.name ? " selected" : "")}
            aria-pressed={filter === f.name}
            onClick={() => setFilter(f.name)}
          >
            {f.name}
          </button>
        ))}
      </div>

      {loading && <p className="soft">Loading...</p>}
      {error && <p className="form-error" role="alert">{error}</p>}
      {!loading && !error && shown.length === 0 && (
        <p className="empty">No checks yet, go sniff something out!</p>
      )}

      <div className="history-list">
        {shown.map((i) => {
          const spam = i.label === "spam";
          return (
            <article key={i.checkId} className={"history-item " + (spam ? "spam" : "ham")}>
              <span className={"badge " + (spam ? "badge-spam" : "badge-ham")}>{spam ? "SPAM" : "HAM"}</span>
              <div className="history-text">
                <p className="history-msg" title={i.message}>{i.message}</p>
                <p className="history-meta">
                  {Math.round(i.confidence * 100)}% sure, {formatDate(i.createdAt)}
                </p>
              </div>
              <span className="badge badge-butter">{feedbackText(i.feedback)}</span>
            </article>
          );
        })}
      </div>
    </section>
  );
}
