import { useState } from "react";
import { api } from "../api.js";

const MAX = 1000;

const EXAMPLES = [
  { label: "Free prize!!", cls: "butter", text: "Congratulations!! You won a free iPhone. Click here now to claim your prize." },
  { label: "See you at lunch?", cls: "mint", text: "See you at lunch tomorrow? I saved you a seat." },
  { label: "Your OTP is 4821", cls: "sky", text: "Your OTP is 4821. Do not share it with anyone." },
];

const CIRC = 276.5;

function Ring({ confidence, spam }) {
  const pct = Math.round(confidence * 100);
  return (
    <svg width="104" height="104" viewBox="0 0 104 104" role="img" aria-label={`${pct}% confidence`} className="ring">
      <circle cx="52" cy="52" r="44" fill="none" stroke="#fff" strokeWidth="9" />
      <circle
        cx="52"
        cy="52"
        r="44"
        fill="none"
        stroke={spam ? "#FF8FB1" : "#8FDDB9"}
        strokeWidth="9"
        strokeLinecap="round"
        strokeDasharray={`${confidence * CIRC} ${CIRC}`}
        transform="rotate(-90 52 52)"
      />
      <text x="52" y="61" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight="600" fontSize="26" fill="#5B3A68">
        {pct}%
      </text>
    </svg>
  );
}

export default function Check() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);
  const [rated, setRated] = useState(false);
  const [ratingError, setRatingError] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    if (!message.trim()) {
      setError("Please paste a message first.");
      return;
    }
    setLoading(true);
    setResult(null);
    setRated(false);
    setRatingError("");
    try {
      const data = await api("/api/check", { method: "POST", body: { message } });
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function sendFeedback(correct) {
    setRatingError("");
    try {
      await api("/api/feedback", { method: "POST", body: { checkId: result.checkId, correct } });
      setRated(true);
    } catch (err) {
      setRatingError(err.message);
    }
  }

  const spam = result?.label === "spam";
  const pct = result ? Math.round(result.confidence * 100) : 0;

  return (
    <>
      <section className="card">
        <h1 className="big">Is this message a sneaky spam?</h1>
        <p className="soft">Paste it in and our little sprite will sniff it out.</p>
        <form onSubmit={onSubmit}>
          <label htmlFor="msg">Your message</label>
          <textarea
            id="msg"
            rows="5"
            maxLength={MAX}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Paste a message here..."
          />
          <div className="counter">{message.length} / {MAX}</div>
          <div className="chip-row">
            <span className="try">Try one:</span>
            {EXAMPLES.map((ex) => (
              <button key={ex.label} type="button" className={"chip " + ex.cls} onClick={() => setMessage(ex.text)}>
                {ex.label}
              </button>
            ))}
          </div>
          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Sniffing..." : "Sniff it out"}
          </button>
          {error && <p className="form-error" role="alert">{error}</p>}
        </form>
      </section>

      {result && (
        <section className={"card result " + (spam ? "spam" : "ham")}>
          <Ring confidence={result.confidence} spam={spam} />
          <div className="result-body">
            <span className={"badge " + (spam ? "badge-spam" : "badge-ham")}>{spam ? "SPAM" : "HAM"}</span>
            <h2>{spam ? "Oh no, that one is spam!" : "Looks lovely, that one is ham!"}</h2>
            <p className="soft">
              {spam
                ? `Our sprite is ${pct}% sure. Better not click that link.`
                : `Our sprite is ${pct}% sure it is safe.`}
            </p>
            {rated ? (
              <p className="thanks">Thanks for telling the sprite!</p>
            ) : (
              <div className="feedback-row">
                <span className="soft">Was the sprite right?</span>
                <button type="button" className="chip mint" onClick={() => sendFeedback(true)}>Yes, spot on</button>
                <button type="button" className="chip white" onClick={() => sendFeedback(false)}>Not quite</button>
              </div>
            )}
            {ratingError && <p className="form-error" role="alert">{ratingError}</p>}
          </div>
        </section>
      )}
    </>
  );
}
