import { useState } from "react";
import { api } from "../api.js";
import Message from "../components/Message.jsx";

const MAX = 1000;

const EXAMPLES = [
  { name: "Bank scam", text: "Dear customer, your SBI account will be blocked today. Update your KYC immediately at http://sbi-kyc.in" },
  { name: "Job scam", text: "Work from home and earn Rs 5000 daily. WhatsApp 9876543210 to register" },
  { name: "Friend", text: "Hey, are we still meeting for lunch tomorrow?" },
  { name: "Real OTP", text: "Your OTP is 482910. Do not share it with anyone." },
];

export default function Check() {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    if (!message.trim()) {
      setError("Paste a message first.");
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      setResult(await api("/api/check", { method: "POST", body: { message } }));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="check-grid">
      <section>
        <h1>Check a message</h1>
        <form onSubmit={onSubmit}>
          <label htmlFor="msg">Paste the SMS you received</label>
          <textarea id="msg" rows="7" maxLength={MAX} value={message} onChange={(e) => setMessage(e.target.value)} />
          <p className="counter">{message.length} / {MAX}</p>
          {error && <p className="error" role="alert">{error}</p>}
          <button className="btn" type="submit" disabled={loading}>
            {loading ? "Checking..." : "Check message"}
          </button>
        </form>
        <div className="examples">
          <span>Or try an example:</span>
          {EXAMPLES.map((ex) => (
            <button key={ex.name} type="button" className="chip" onClick={() => setMessage(ex.text)}>
              {ex.name}
            </button>
          ))}
        </div>
      </section>

      <section aria-live="polite">
        {result ? (
          <Result key={result.checkId} result={result} />
        ) : (
          <div className="result-empty">
            <p>{loading ? "Reading the message..." : "The result will appear here, with the suspicious words highlighted."}</p>
          </div>
        )}
      </section>
    </div>
  );
}

function Result({ result }) {
  const [rated, setRated] = useState(false);
  const [error, setError] = useState("");
  const spam = result.label === "spam";
  const percent = Math.min(99, Math.round(result.confidence * 100));

  async function rate(correct) {
    setError("");
    try {
      await api("/api/feedback", { method: "POST", body: { checkId: result.checkId, correct } });
      setRated(true);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <article className={`result ${result.label}`}>
      <h2>{spam ? "This looks like spam" : "This looks safe"}</h2>
      <div className="meter" aria-hidden="true">
        <span style={{ width: `${percent}%` }} />
      </div>
      <p className="sure">{percent}% sure</p>

      <Message text={result.message} keywords={result.keywords} />

      {result.flags.length > 0 && (
        <>
          <h3>{spam ? "Warning signs" : "Still worth a second look"}</h3>
          <ul className="flags">
            {result.flags.map((f) => <li key={f}>{f}</li>)}
          </ul>
        </>
      )}

      <h3>What to do</h3>
      {spam ? (
        <p>
          Do not reply, tap links or share an OTP. If you have already lost money, call the cybercrime helpline{" "}
          <a href="tel:1930">1930</a> or report it at{" "}
          <a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer">cybercrime.gov.in</a>.
        </p>
      ) : (
        <p>The AI can be wrong. Never share an OTP, PIN or password, whoever is asking.</p>
      )}

      <div className="rate">
        {rated ? (
          <p>Feedback saved. Thank you.</p>
        ) : (
          <>
            <span>Was this right?</span>
            <button type="button" className="chip" onClick={() => rate(true)}>Yes</button>
            <button type="button" className="chip" onClick={() => rate(false)}>No</button>
          </>
        )}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
    </article>
  );
}
