export function EmptyState({ icon, title, sub }) {
  return (
    <div style={{ textAlign: "center", padding: "80px 0", color: "#1e293b" }}>
      <div style={{ fontSize: 52, marginBottom: 16 }}>{icon}</div>
      <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 900, fontSize: 18, color: "#334155" }}>{title}</div>
      <div style={{ fontSize: 13, marginTop: 8, color: "#1e293b" }}>{sub}</div>
    </div>
  );
}

export function Spinner() {
  return <span style={{ display: "inline-block", animation: "spin 0.7s linear infinite" }}>⟳</span>;
}

export function WaveAnim() {
  return (
    <span style={{ display: "flex", gap: 2, alignItems: "center", height: 16 }}>
      {[0, 1, 2, 3].map(i => (
        <span key={i} style={{ display: "block", width: 3, background: "#ef4444", borderRadius: 2, animation: `wave 1s ease-in-out ${i * 0.15}s infinite`, height: 14 }} />
      ))}
    </span>
  );
}
