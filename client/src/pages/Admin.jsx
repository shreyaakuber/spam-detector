import { useEffect, useState } from "react";
import { api } from "../api.js";
import Message from "../components/Message.jsx";

export default function Admin() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    api("/api/admin/overview")
      .then((d) => alive && setData(d))
      .catch((err) => alive && setError(err.message));
    return () => {
      alive = false;
    };
  }, []);

  if (error) return <p className="error" role="alert">{error}</p>;
  if (!data) return <p>Loading...</p>;

  const rated = data.correct + data.wrong;
  return (
    <>
      <h1>Admin</h1>
      <dl className="stats">
        <div><dt>Users</dt><dd>{data.users}</dd></div>
        <div><dt>Messages checked</dt><dd>{data.total}</dd></div>
        <div><dt>Spam found</dt><dd>{data.spam}</dd></div>
        <div><dt>Rated correct by users</dt><dd>{rated ? `${data.correct} of ${rated}` : "None yet"}</dd></div>
      </dl>
      <h2>Results users marked wrong</h2>
      <p>Use these to improve the training data. Names are hidden.</p>
      {data.reported.length === 0 && <p>Nothing reported.</p>}
      <ul className="history">
        {data.reported.map((r) => (
          <li key={r.checkId}>
            <div className="row-verdict">
              <span className={`tag ${r.label}`}>AI said {r.label === "spam" ? "spam" : "safe"}</span>
              <span className="row-meta">{Math.min(99, Math.round(r.confidence * 100))}% sure</span>
            </div>
            <Message text={r.message} />
          </li>
        ))}
      </ul>
    </>
  );
}
