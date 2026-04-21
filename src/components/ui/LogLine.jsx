const LEVEL_COLORS = { info: "#60a5fa", warn: "#fbbf24", error: "#f87171", success: "#34d399", voice: "#a78bfa" };

export default function LogLine({ entry }) {
  return (
    <div style={{ display: "flex", gap: 10, padding: "3px 0", borderBottom: "1px solid #0f172a", fontFamily: "'Fira Code', monospace", fontSize: 11 }}>
      <span style={{ color: "#334155", minWidth: 80 }}>{entry.time}</span>
      <span style={{ color: LEVEL_COLORS[entry.level] || "#94a3b8", minWidth: 60, textTransform: "uppercase", fontWeight: 700 }}>[{entry.level}]</span>
      <span style={{ color: "#94a3b8" }}>{entry.msg}</span>
    </div>
  );
}
