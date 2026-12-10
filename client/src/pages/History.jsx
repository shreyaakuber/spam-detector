import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";
import Message from "../components/Message.jsx";

const FILTERS = [
  { name: "All", test: () => true },
  { name: "Spam", test: (i) => i.label === "spam" },
  { name: "Safe", test: (i) => i.label === "ham" },
  { name: "Marked wrong", test: (i) => i.feedback === false },
];

const formatDate = (iso) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export default function History() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState(FILTERS[0]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    api("/api/history")
      .then((data) => alive && setItems(data))
      .catch((err) => alive && setError(err.message))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  async function rate(checkId, correct) {
    setError("");
    try {
      await api(`/api/history/${checkId}`, { method: "PUT", body: { correct } });
      setItems((list) => list.map((i) => (i.checkId === checkId ? { ...i, feedback: correct } : i)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(checkId) {
    setError("");
    try {
      await api(`/api/history/${checkId}`, { method: "DELETE" });
      setItems((list) => list.filter((i) => i.checkId !== checkId));
    } catch (err) {
      setError(err.message);
    }
  }

  const shown = items.filter((i) => filter.test(i) && i.message.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <>
      <h1>History</h1>
      <div className="toolbar">
        <div className="filters">
          {FILTERS.map((f) => (
            <button key={f.name} type="button" className="chip" aria-pressed={filter.name === f.name} onClick={() => setFilter(f)}>
              {f.name} ({items.filter(f.test).length})
            </button>
          ))}
        </div>
        <input type="search" placeholder="Search messages" aria-label="Search messages" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      {loading && <p>Loading your checks...</p>}
      {!loading && !error && items.length === 0 && (
        <p>You have not checked anything yet. <Link to="/check">Check your first message</Link></p>
      )}
      {items.length > 0 && shown.length === 0 && <p>No messages match.</p>}

      <ul className="history">
        {shown.map((item) => (
          <Row key={item.checkId} item={item} onRate={rate} onRemove={remove} />
        ))}
      </ul>
    </>
  );
}

function Row({ item, onRate, onRemove }) {
  const [confirming, setConfirming] = useState(false);
  const id = item.checkId;

  return (
    <li>
      <div className="row-verdict">
        <span className={`tag ${item.label}`}>{item.label === "spam" ? "Spam" : "Safe"}</span>
        <span className="row-meta">{Math.min(99, Math.round(item.confidence * 100))}% sure</span>
        <span className="row-meta">{formatDate(item.createdAt)}</span>
      </div>
      <Message text={item.message} keywords={item.keywords} />
      <div className="row-actions">
        {confirming ? (
          <>
            <span>Delete this check?</span>
            <button type="button" className="chip danger" onClick={() => onRemove(id)}>Delete</button>
            <button type="button" className="chip" onClick={() => setConfirming(false)}>Keep</button>
          </>
        ) : (
          <>
            <button type="button" className="chip" aria-pressed={item.feedback === true} onClick={() => onRate(id, true)}>Correct</button>
            <button type="button" className="chip" aria-pressed={item.feedback === false} onClick={() => onRate(id, false)}>Wrong</button>
            <button type="button" className="btn-quiet" onClick={() => setConfirming(true)}>Delete</button>
          </>
        )}
      </div>
    </li>
  );
}
