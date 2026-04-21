import Badge from "./ui/Badge";
import ScoreRing from "./ui/ScoreRing";
import { EmptyState, Spinner } from "./ui/Misc";
import { miniBtn, subTabBtn, langBtn } from "../constants/styles";
import { LANGUAGES, LANG_META, CHECKLIST, SAMPLE_CODE } from "../data";

export default function ReviewPage({
  activeLang, setActiveLang,
  codeMap, setCodeMap,
  editedCodeMap, setEditedCodeMap,
  checkedMap, setCheckedMap,
  reviewing, currentResult, setCurrentResult,
  activeResultLang, results,
  reviewSubTab, setReviewSubTab,
  uploadedFile, setUploadedFile,
  fileInputRef,
  emailAddr, setEmailAddr,
  emailStatus, sendingEmail,
  listening, speaking, voiceCmd,
  toggleListen,
  speak,
  runReview,
  handleSendEmail,
  handleFileUpload,
}) {
  const langColor = LANG_META[activeLang]?.color || "#3b82f6";

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 300px", gap: 20, alignItems: "start" }}>
      {/* LEFT PANEL */}
      <div>
        {/* Language Tabs */}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
          {LANGUAGES.map(l => (
            <button key={l} style={langBtn(activeLang, l, LANG_META)} onClick={() => { setActiveLang(l); setCurrentResult(results[l] || null); }}>
              {LANG_META[l].icon} {LANG_META[l].label}
            </button>
          ))}
        </div>

        {/* Sub-tabs */}
        <div style={{ display: "flex", gap: 4, marginBottom: 14, background: "#0a0f1e", borderRadius: 10, padding: 4, width: "fit-content" }}>
          {[["editor", "✏️ Editor"], ["result", "📊 Results"], ["modify", "🛠️ Modify"]].map(([id, lbl]) => (
            <button key={id} style={subTabBtn(reviewSubTab, id)} onClick={() => setReviewSubTab(id)}>{lbl}</button>
          ))}
        </div>

        {/* EDITOR */}
        {reviewSubTab === "editor" && (
          <div style={{ background: "#0a0f1e", border: `1px solid ${langColor}33`, borderRadius: 14, overflow: "hidden" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 16px", background: "#060d1a", borderBottom: `1px solid ${langColor}22` }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 16 }}>{LANG_META[activeLang].icon}</span>
                <span style={{ color: langColor, fontWeight: 700, fontSize: 13, fontFamily: "'Syne', sans-serif" }}>{LANG_META[activeLang].label}</span>
                {uploadedFile && <Badge label={`📎 ${uploadedFile}`} color="#94a3b8" />}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button onClick={() => fileInputRef.current?.click()} style={miniBtn("#475569")}>📎 Upload File</button>
                <input ref={fileInputRef} type="file" accept=".py,.jsx,.tsx,.js,.cs,.sql,.pls,.go" style={{ display: "none" }} onChange={handleFileUpload} />
                <button onClick={() => setCodeMap(p => ({ ...p, [activeLang]: SAMPLE_CODE[activeLang] }))} style={miniBtn("#475569")}>Load Sample</button>
                <button onClick={() => { setCodeMap(p => ({ ...p, [activeLang]: "" })); setUploadedFile(null); }} style={miniBtn("#475569")}>Clear</button>
              </div>
            </div>
            <textarea
              value={codeMap[activeLang] || ""}
              onChange={e => setCodeMap(p => ({ ...p, [activeLang]: e.target.value }))}
              style={{ width: "100%", minHeight: 340, background: "transparent", border: "none", outline: "none", color: "#93c5fd", fontFamily: "'Fira Code', monospace", fontSize: 13, lineHeight: 1.75, padding: "16px 20px", resize: "vertical" }}
              placeholder={`Paste ${LANG_META[activeLang].label} code here, or upload a file above…`}
              spellCheck={false}
            />
          </div>
        )}

        {/* RESULT */}
        {reviewSubTab === "result" && (
          <div style={{ animation: "fadein 0.35s ease" }}>
            {!currentResult ? (
              <EmptyState icon="📊" title="No Results Yet" sub="Run a review to see results here" />
            ) : (
              <>
                <div style={{ display: "flex", gap: 20, background: "#0a0f1e", border: "1px solid #1e293b", borderRadius: 14, padding: 20, marginBottom: 16, alignItems: "center" }}>
                  <ScoreRing score={currentResult.score} size={110} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, color: "#64748b", marginBottom: 4, fontFamily: "'Syne', sans-serif" }}>{LANG_META[activeResultLang || activeLang]?.label} Review</div>
                    <div style={{ fontSize: 13, color: "#e2e8f0", lineHeight: 1.7, fontFamily: "'Fira Code', monospace" }}>{currentResult.summary}</div>
                    <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
                      <Badge label={`${currentResult.issues?.length || 0} Issues`} color="#ef4444" />
                      <Badge label={`${currentResult.optimizations?.length || 0} Optimizations`} color="#22c55e" />
                      <Badge label={`${currentResult.securityFindings?.length || 0} Security Findings`} color="#f59e0b" />
                    </div>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    <button onClick={() => speak(`${currentResult.summary}. Found ${currentResult.issues?.length} issues.`)} style={miniBtn("#a78bfa")}>🔊 Read</button>
                    <button onClick={() => setReviewSubTab("modify")} style={miniBtn("#22c55e")}>🛠️ Modify</button>
                  </div>
                </div>

                {/* Issue table */}
                <div style={{ background: "#0a0f1e", border: "1px solid #1e293b", borderRadius: 14, overflow: "hidden", marginBottom: 14 }}>
                  <div style={{ padding: "12px 16px", borderBottom: "1px solid #1e293b", fontWeight: 800, color: "#ef4444", fontSize: 13, fontFamily: "'Syne', sans-serif" }}>
                    ⚠️ Issues ({currentResult.issues?.length})
                  </div>
                  {currentResult.issues?.length ? (
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, fontFamily: "'Fira Code', monospace" }}>
                      <thead>
                        <tr style={{ background: "#060d1a" }}>
                          {["Severity", "Line", "Description", "Suggested Fix"].map(h => (
                            <th key={h} style={{ padding: "8px 14px", color: "#475569", textAlign: "left", fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 11 }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {currentResult.issues.map((iss, i) => {
                          const sc = iss.severity === "critical" ? "#ef4444" : iss.severity === "major" ? "#f59e0b" : "#60a5fa";
                          return (
                            <tr key={i} style={{ borderTop: "1px solid #1e293b" }}>
                              <td style={{ padding: "8px 14px" }}><Badge label={iss.severity || "minor"} color={sc} /></td>
                              <td style={{ padding: "8px 14px", color: "#64748b" }}>{iss.line || "—"}</td>
                              <td style={{ padding: "8px 14px", color: "#94a3b8" }}>{iss.desc}</td>
                              <td style={{ padding: "8px 14px", color: "#86efac" }}>{iss.fix}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  ) : <div style={{ padding: 20, color: "#334155", fontSize: 13, textAlign: "center" }}>✅ No issues found</div>}
                </div>

                {/* 3-col cards */}
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                  {[
                    { title: "✨ Optimizations", items: currentResult.optimizations, color: "#22c55e" },
                    { title: "📐 Best Practices", items: currentResult.bestPractices, color: "#60a5fa" },
                    { title: "🔐 Security", items: currentResult.securityFindings, color: "#f59e0b" },
                  ].map(({ title, items, color }) => (
                    <div key={title} style={{ background: "#0a0f1e", border: `1px solid ${color}22`, borderRadius: 12, padding: 14 }}>
                      <div style={{ fontWeight: 800, fontSize: 12, color, marginBottom: 10, fontFamily: "'Syne', sans-serif" }}>{title}</div>
                      {items?.length ? items.map((it, i) => (
                        <div key={i} style={{ fontSize: 11, color: "#94a3b8", padding: "3px 0", borderBottom: "1px solid #0f172a", fontFamily: "'Fira Code', monospace" }}>→ {it}</div>
                      )) : <div style={{ fontSize: 11, color: "#334155" }}>None found</div>}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* MODIFY */}
        {reviewSubTab === "modify" && (
          <div style={{ animation: "fadein 0.35s ease" }}>
            {!currentResult ? (
              <EmptyState icon="🛠️" title="No Review Yet" sub="Run a review first, then modify the suggested code" />
            ) : (
              <>
                <div style={{ background: "#0a0f1e", border: "1px solid #22c55e33", borderRadius: 14, overflow: "hidden" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 16px", background: "#060d1a", borderBottom: "1px solid #22c55e22" }}>
                    <span style={{ color: "#22c55e", fontWeight: 700, fontSize: 13, fontFamily: "'Syne', sans-serif" }}>🛠️ AI-Optimised Code — Edit Freely</span>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={() => { setCodeMap(p => ({ ...p, [activeLang]: editedCodeMap[activeLang] || "" })); setReviewSubTab("editor"); }} style={miniBtn("#22c55e")}>✅ Apply to Editor</button>
                      <button onClick={() => setEditedCodeMap(p => ({ ...p, [activeLang]: currentResult?.optimizedCode || "" }))} style={miniBtn("#475569")}>↩ Reset</button>
                    </div>
                  </div>
                  <textarea
                    value={editedCodeMap[activeLang] || ""}
                    onChange={e => setEditedCodeMap(p => ({ ...p, [activeLang]: e.target.value }))}
                    style={{ width: "100%", minHeight: 380, background: "transparent", border: "none", outline: "none", color: "#86efac", fontFamily: "'Fira Code', monospace", fontSize: 13, lineHeight: 1.75, padding: "16px 20px", resize: "vertical" }}
                    spellCheck={false}
                  />
                </div>
                <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  {currentResult.issues?.filter(i => i.fix).slice(0, 4).map((iss, idx) => (
                    <div key={idx} style={{ background: "#0a0f1e", border: "1px solid #1e293b", borderRadius: 10, padding: 12 }}>
                      <Badge label={iss.severity || "minor"} color={iss.severity === "critical" ? "#ef4444" : iss.severity === "major" ? "#f59e0b" : "#60a5fa"} />
                      <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 6, fontFamily: "'Fira Code', monospace" }}>{iss.desc}</div>
                      <div style={{ fontSize: 11, color: "#86efac", marginTop: 4, fontFamily: "'Fira Code', monospace" }}>→ {iss.fix}</div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        )}

        {/* Run Review button */}
        {reviewSubTab === "editor" && (
          <button onClick={runReview} disabled={reviewing}
            style={{
              marginTop: 14, width: "100%", padding: 14, borderRadius: 12, border: "none",
              background: reviewing ? "#1e293b" : `linear-gradient(135deg, ${langColor}, ${langColor}99)`,
              color: "#fff", fontWeight: 900, fontSize: 15, cursor: reviewing ? "not-allowed" : "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
              fontFamily: "'Syne', sans-serif", letterSpacing: 0.5,
              boxShadow: reviewing ? "none" : `0 4px 24px ${langColor}40`,
              transition: "all 0.3s",
            }}>
            {reviewing ? <Spinner /> : "🔍"}
            {reviewing ? "Analysing code…" : `Run Code Review — ${LANG_META[activeLang].label}`}
          </button>
        )}
      </div>

      {/* RIGHT SIDEBAR */}
      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {/* Voice */}
        <div style={{ background: "#0a0f1e", border: "1px solid #1e293b", borderRadius: 14, padding: 16 }}>
          <div style={{ fontWeight: 800, fontSize: 12, color: "#a78bfa", marginBottom: 10, fontFamily: "'Syne', sans-serif", letterSpacing: 1, textTransform: "uppercase" }}>🎤 Voice Agent</div>
          <button onClick={toggleListen}
            style={{
              width: "100%", padding: "10px 0", borderRadius: 10, border: `1.5px solid ${listening ? "#ef4444" : "#a78bfa"}`,
              background: listening ? "#2d0a0a" : "#0f0a2a", color: listening ? "#fca5a5" : "#c4b5fd",
              cursor: "pointer", fontWeight: 800, fontSize: 13, fontFamily: "'Syne', sans-serif",
              display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transition: "all 0.2s",
            }}>
            {listening ? "🎤" : "🎤"}
            {listening ? "Listening…" : "Activate Voice"}
          </button>
          {speaking && (
            <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#34d399", fontFamily: "'Fira Code', monospace" }}>
              <span style={{ animation: "pulse 1s infinite" }}>🔊</span> Speaking…
            </div>
          )}
          {voiceCmd && !listening && (
            <div style={{ marginTop: 8, fontSize: 11, color: "#64748b", fontFamily: "'Fira Code', monospace", fontStyle: "italic" }}>
              "{voiceCmd}"
            </div>
          )}
          <div style={{ marginTop: 12, borderTop: "1px solid #1e293b", paddingTop: 10 }}>
            {[["review", "Run review"], ["python / react / golang…", "Switch language"], ["load sample", "Load sample"], ["clear", "Clear editor"], ["send email", "Email report"], ["dashboard", "Open dashboard"]].map(([cmd, desc]) => (
              <div key={cmd} style={{ display: "flex", justifyContent: "space-between", padding: "3px 0", fontSize: 11 }}>
                <code style={{ color: "#93c5fd", fontFamily: "'Fira Code', monospace" }}>"{cmd}"</code>
                <span style={{ color: "#334155" }}>{desc}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Email */}
        <div style={{ background: "#0a0f1e", border: "1px solid #1e293b", borderRadius: 14, padding: 16 }}>
          <div style={{ fontWeight: 800, fontSize: 12, color: "#34d399", marginBottom: 10, fontFamily: "'Syne', sans-serif", letterSpacing: 1, textTransform: "uppercase" }}>📧 Email Report</div>
          <input
            type="email" placeholder="reviewer@company.com" value={emailAddr}
            onChange={e => setEmailAddr(e.target.value)}
            style={{ width: "100%", padding: "9px 12px", borderRadius: 8, border: "1px solid #1e293b", background: "#060d1a", color: "#e2e8f0", fontSize: 12, fontFamily: "'Fira Code', monospace", outline: "none", marginBottom: 8 }}
          />
          <button onClick={handleSendEmail} disabled={sendingEmail || !currentResult}
            style={{
              width: "100%", padding: "9px 0", borderRadius: 8, border: "none",
              background: !currentResult ? "#1e293b" : "linear-gradient(135deg, #059669, #10b981)",
              color: !currentResult ? "#475569" : "#fff",
              cursor: !currentResult ? "not-allowed" : "pointer",
              fontWeight: 800, fontSize: 12, fontFamily: "'Syne', sans-serif",
            }}>
            {sendingEmail ? "Preparing…" : "📤 Send Review Email"}
          </button>
          {emailStatus === "sent" && <div style={{ marginTop: 6, fontSize: 11, color: "#34d399" }}>✅ Email prepared in mail client</div>}
          {emailStatus === "error" && <div style={{ marginTop: 6, fontSize: 11, color: "#ef4444" }}>✗ Failed — check logs</div>}
          <div style={{ marginTop: 8, fontSize: 10, color: "#334155", lineHeight: 1.5 }}>Sends score, all issues, optimizations & security findings</div>
        </div>

        {/* Checklist */}
        <div style={{ background: "#0a0f1e", border: "1px solid #1e293b", borderRadius: 14, padding: 16, maxHeight: 420, overflow: "auto" }}>
          <div style={{ fontWeight: 800, fontSize: 12, color: "#fbbf24", marginBottom: 10, fontFamily: "'Syne', sans-serif", letterSpacing: 1, textTransform: "uppercase" }}>
            📋 Checklist — {LANG_META[activeLang].label}
            <span style={{ marginLeft: 6, color: "#64748b", fontSize: 10 }}>
              ({CHECKLIST[activeLang].filter(it => checkedMap[`${activeLang}_${it.id}`]).length}/{CHECKLIST[activeLang].length})
            </span>
          </div>
          <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
            <button onClick={() => { const all = {}; CHECKLIST[activeLang].forEach(it => { all[`${activeLang}_${it.id}`] = true; }); setCheckedMap(p => ({ ...p, ...all })); }} style={miniBtn("#fbbf24")}>All</button>
            <button onClick={() => { const none = {}; CHECKLIST[activeLang].forEach(it => { none[`${activeLang}_${it.id}`] = false; }); setCheckedMap(p => ({ ...p, ...none })); }} style={miniBtn("#475569")}>None</button>
          </div>
          {CHECKLIST[activeLang].map(item => {
            const key = `${activeLang}_${item.id}`;
            const checked = !!checkedMap[key];
            return (
              <label key={item.id} style={{
                display: "flex", alignItems: "flex-start", gap: 8, padding: "6px 8px", borderRadius: 7, cursor: "pointer",
                background: checked ? "#0f2a1a" : "transparent",
                border: `1px solid ${checked ? "#16a34a" : "#1e293b"}`,
                marginBottom: 4, transition: "all 0.15s",
              }}>
                <input type="checkbox" checked={checked} onChange={() => setCheckedMap(p => ({ ...p, [key]: !p[key] }))} style={{ accentColor: "#22c55e", marginTop: 1 }} />
                <span style={{ fontSize: 11, color: checked ? "#86efac" : "#64748b", fontFamily: "'Fira Code', monospace", lineHeight: 1.4 }}>{item.label}</span>
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
}
