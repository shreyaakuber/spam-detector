const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Shows an SMS. Words that made the AI suspicious are highlighted.
export default function Message({ text, keywords = [], className = "" }) {
  let parts = [text];
  if (keywords.length > 0) {
    // Longest first, so "click here" wins over "click". Whole words only.
    const words = [...keywords].sort((a, b) => b.length - a.length).map(escape);
    parts = text.split(new RegExp(`(?<![A-Za-z0-9])(${words.join("|")})(?![A-Za-z0-9])`, "gi"));
  }
  return (
    <p className={`sms ${className}`}>
      {parts.map((part, i) => (i % 2 === 1 ? <mark key={i}>{part}</mark> : part))}
    </p>
  );
}
