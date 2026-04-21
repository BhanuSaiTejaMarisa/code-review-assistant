import Badge from "./ui/Badge";
import { EmptyState } from "./ui/Misc";
import { miniBtn } from "../constants/styles";
import { scoreColor } from "../utils";
import { fmtDate } from "../utils";
import { LANGUAGES, LANG_META } from "../data";

export default function Dashboard({ history, setHistory, setCurrentResult, setActiveResultLang, setActiveLang, setEditedCodeMap, setPage, setReviewSubTab }) {
  const total = history.length;
  const avg = total ? Math.round(history.reduce((s, r) => s + r.score, 0) / total) : 0;
  const pass = history.filter(r => r.score >= 80).length;
  const warn = history.filter(r => r.score >= 55 && r.score < 80).length;
  const fail = history.filter(r => r.score < 55).length;
  const byLang = LANGUAGES.map(l => ({
    lang: l,
    count: history.filter(r => r.lang === l).length,
    avg: history.filter(r => r.lang === l).length
      ? Math.round(history.filter(r => r.lang === l).reduce((s, r) => s + r.score, 0) / history.filter(r => r.lang === l).length)
      : 0,
  }));
  const maxCount = Math.max(...byLang.map(b => b.count), 1);

  return (
    <div style={{ animation: "fadein 0.35s ease" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h2 style={{ fontFamily: "'Syne', sans-serif", fontWeight: 900, fontSize: 22, color: "#f1f5f9" }}>Review Dashboard</h2>
          <p style={{ color: "#475569", fontSize: 13, marginTop: 2 }}>{total} reviews conducted across {LANGUAGES.length} languages</p>
        </div>
        {total > 0 && <button onClick={() => setHistory([])} style={miniBtn("#ef4444")}>🗑 Clear History</button>}
      </div>

      {total === 0 ? (
        <EmptyState icon="📊" title="No Reviews Yet" sub="Run your first code review to populate the dashboard" />
      ) : (
        <>
          {/* KPI Cards */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 20 }}>
            {[
              { label: "Total Reviews", val: total, color: "#60a5fa", icon: "📋" },
              { label: "Average Score", val: avg, color: scoreColor(avg), icon: "📈" },
              { label: "Pass (≥80)", val: pass, color: "#22c55e", icon: "✅" },
              { label: "Warn (55-79)", val: warn, color: "#f59e0b", icon: "⚠️" },
              { label: "Fail (<55)", val: fail, color: "#ef4444", icon: "❌" },
            ].map((k) => (
              <div key={k.label} style={{ background: "#0a0f1e", border: `1px solid ${k.color}33`, borderRadius: 14, padding: 16, textAlign: "center" }}>
                <div style={{ fontSize: 22, marginBottom: 4 }}>{k.icon}</div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 900, fontSize: 28, color: k.color }}>{k.val}</div>
                <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>{k.label}</div>
              </div>
            ))}
          </div>

          {/* Bar chart + Avg score */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 20 }}>
            <div style={{ background: "#0a0f1e", border: "1px solid #1e293b", borderRadius: 14, padding: 20 }}>
              <div style={{ fontWeight: 800, fontSize: 13, color: "#94a3b8", marginBottom: 16, fontFamily: "'Syne', sans-serif" }}>Reviews by Language</div>
              <div style={{ display: "flex", gap: 14, alignItems: "flex-end", height: 100 }}>
                {byLang.map(b => (
                  <div key={b.lang} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                    <div style={{ fontSize: 11, color: LANG_META[b.lang].color, fontWeight: 700 }}>{b.count}</div>
                    <div style={{ width: "100%", height: 80, display: "flex", alignItems: "flex-end", background: LANG_META[b.lang].color + "15", borderRadius: 4 }}>
                      <div style={{ width: "100%", background: LANG_META[b.lang].color, borderRadius: 4, height: `${(b.count / maxCount) * 100}%`, minHeight: b.count ? 4 : 0, transition: "height 0.8s ease" }} />
                    </div>
                    <div style={{ fontSize: 14 }}>{LANG_META[b.lang].icon}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ background: "#0a0f1e", border: "1px solid #1e293b", borderRadius: 14, padding: 20 }}>
              <div style={{ fontWeight: 800, fontSize: 13, color: "#94a3b8", marginBottom: 14, fontFamily: "'Syne', sans-serif" }}>Avg Score by Language</div>
              {byLang.filter(b => b.count > 0).map(b => (
                <div key={b.lang} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                  <span style={{ fontSize: 14, width: 22 }}>{LANG_META[b.lang].icon}</span>
                  <span style={{ fontSize: 11, color: "#64748b", width: 80, fontFamily: "'Fira Code', monospace" }}>{LANG_META[b.lang].label.split(" ")[0]}</span>
                  <div style={{ flex: 1, height: 8, background: "#1e293b", borderRadius: 4 }}>
                    <div style={{ width: `${b.avg}%`, height: "100%", background: scoreColor(b.avg), borderRadius: 4, transition: "width 0.8s ease" }} />
                  </div>
                  <span style={{ fontSize: 11, color: scoreColor(b.avg), fontWeight: 700, width: 34 }}>{b.avg}</span>
                </div>
              ))}
              {byLang.every(b => b.count === 0) && <div style={{ color: "#334155", fontSize: 13, textAlign: "center" }}>No data yet</div>}
            </div>
          </div>

          {/* History Table */}
          <div style={{ background: "#0a0f1e", border: "1px solid #1e293b", borderRadius: 14, overflow: "hidden" }}>
            <div style={{ padding: "14px 20px", borderBottom: "1px solid #1e293b", fontWeight: 800, color: "#94a3b8", fontFamily: "'Syne', sans-serif", fontSize: 13 }}>
              Review History
            </div>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#060d1a" }}>
                  {["Time", "Language", "Score", "Grade", "Mode", "Issues", "File", "Actions"].map(h => (
                    <th key={h} style={{ padding: "10px 16px", color: "#334155", textAlign: "left", fontFamily: "'Syne', sans-serif", fontSize: 11, fontWeight: 700 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {history.map((r) => (
                  <tr key={r.id} style={{ borderTop: "1px solid #0f172a" }}>
                    <td style={{ padding: "10px 16px", fontSize: 11, color: "#475569", fontFamily: "'Fira Code', monospace" }}>{fmtDate(r.time)}</td>
                    <td style={{ padding: "10px 16px", fontSize: 12 }}><span style={{ color: LANG_META[r.lang]?.color }}>{LANG_META[r.lang]?.icon} {LANG_META[r.lang]?.label}</span></td>
                    <td style={{ padding: "10px 16px" }}><span style={{ color: scoreColor(r.score), fontWeight: 800, fontFamily: "'Syne', sans-serif" }}>{r.score}</span></td>
                    <td style={{ padding: "10px 16px" }}><Badge label={r.grade} color={scoreColor(r.score)} /></td>
                    <td style={{ padding: "10px 16px" }}><Badge label={r.mode} color="#60a5fa" /></td>
                    <td style={{ padding: "10px 16px", fontSize: 11, color: r.issues?.length ? "#f87171" : "#334155" }}>{r.issues?.length || 0}</td>
                    <td style={{ padding: "10px 16px", fontSize: 11, color: "#475569", fontFamily: "'Fira Code', monospace" }}>{r.file || "—"}</td>
                    <td style={{ padding: "10px 16px" }}>
                      <button onClick={() => {
                        setCurrentResult(r);
                        setActiveResultLang(r.lang);
                        setActiveLang(r.lang);
                        setEditedCodeMap(p => ({ ...p, [r.lang]: r.optimizedCode }));
                        setPage("review");
                        setReviewSubTab("result");
                      }} style={miniBtn("#60a5fa")}>View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
