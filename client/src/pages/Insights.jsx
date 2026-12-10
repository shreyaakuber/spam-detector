import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api.js";

const weekday = (date) => new Date(date + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short" });

export default function Insights() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    api("/api/stats")
      .then((data) => alive && setStats(data))
      .catch((err) => alive && setError(err.message));
    return () => {
      alive = false;
    };
  }, []);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!stats) return <p>Loading your insights...</p>;
  if (stats.total === 0)
    return (
      <>
        <h1>Insights</h1>
        <p>Your numbers appear after your first check. <Link to="/check">Check a message</Link></p>
      </>
    );

  const tallest = Math.max(1, ...stats.days.map((d) => d.spam + d.ham));
  const mostCommon = Math.max(1, ...stats.topFlags.map((f) => f.count));

  return (
    <>
      <h1>Insights</h1>
      <dl className="stats">
        <div><dt>Messages checked</dt><dd>{stats.total}</dd></div>
        <div><dt>Spam found</dt><dd>{stats.spam}</dd></div>
        <div><dt>Safe</dt><dd>{stats.ham}</dd></div>
        <div><dt>You agreed with the AI</dt><dd>{stats.rated ? `${stats.correct} of ${stats.rated}` : "Not rated"}</dd></div>
      </dl>

      <div className="insight-grid">
        <section>
          <h2>Last 7 days</h2>
          <p className="legend"><span className="key spam" /> Spam <span className="key ham" /> Safe</p>
          <div className="bars">
            {stats.days.map((d) => (
              <div key={d.date} className="bar-col">
                <div className="bar" role="img" aria-label={`${weekday(d.date)}: ${d.spam} spam, ${d.ham} safe`}>
                  <span className="bar-total">{d.spam + d.ham || ""}</span>
                  <span className="bar-spam" style={{ height: `${(d.spam / tallest) * 150}px` }} />
                  <span className="bar-ham" style={{ height: `${(d.ham / tallest) * 150}px` }} />
                </div>
                <span>{weekday(d.date)}</span>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2>Tricks used on you</h2>
          {stats.topFlags.length === 0 && <p>No warning signs found in your spam yet.</p>}
          <ul className="tricks">
            {stats.topFlags.map((f) => (
              <li key={f.name}>
                <span>{f.name}</span>
                <span>{f.count}</span>
                <div className="trick-bar"><span style={{ width: `${(f.count / mostCommon) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
