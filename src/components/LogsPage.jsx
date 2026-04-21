import Badge from "./ui/Badge";
import LogLine from "./ui/LogLine";
import { miniBtn } from "../constants/styles";

const LEVEL_COLORS = { info: "#60a5fa", warn: "#fbbf24", error: "#f87171", success: "#34d399", voice: "#a78bfa" };

export default function LogsPage({ logs, setLogs, logEndRef }) {
  return (
    <div style={{ animation: "fadein 0.35s ease" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 900, fontSize: 22, color: "#f1f5f9" }}>Activity & Error Logs</h2>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {["info", "warn", "error", "success", "voice"].map(lv => {
            const count = logs.filter(l => l.level === lv).length;
            return <Badge key={lv} label={`${lv} ${count}`} color={LEVEL_COLORS[lv]} />;
          })}
          <button onClick={() => setLogs([])} style={miniBtn("#475569")}>🗑 Clear</button>
        </div>
      </div>
      <div style={{ background: "#020912", border: "1px solid #0f172a", borderRadius: 14, padding: "14px 18px", minHeight: 500, maxHeight: "60vh", overflowY: "auto", fontFamily: "'Fira Code', monospace" }}>
        {logs.length === 0
          ? <div style={{ color: "#1e293b", textAlign: "center", padding: 60, fontSize: 13 }}>No log entries</div>
          : logs.map((e, i) => <LogLine key={i} entry={e} />)}
        <div ref={logEndRef} />
      </div>
    </div>
  );
}
