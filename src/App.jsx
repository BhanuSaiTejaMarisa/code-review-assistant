import { useState, useRef } from "react";
import { useLogs } from "./hooks/useLogs";
import { useVoice } from "./hooks/useVoice";
import { navBtn } from "./constants/styles";
// import { miniBtn } from "./constants/styles";
import { LANGUAGES, LANG_META, CHECKLIST, SAMPLE_CODE } from "./data";
import ReviewPage from "./components/ReviewPage";
import Dashboard from "./components/Dashboard";
import LogsPage from "./components/LogsPage";
import { WaveAnim } from "./components/ui/Misc";
import Badge from "./components/ui/Badge";

const APP_NAME = "CodeReviewAssistant";

async function callClaude(system, userMsg) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system,
      messages: [{ role: "user", content: userMsg }],
    }),
  });
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return data.content?.map(b => b.text || "").join("") || "";
}

export default function App() {
  const [page, setPage] = useState("review");

  const [activeLang, setActiveLang] = useState("Python");
  const [codeMap, setCodeMap] = useState({ Python: SAMPLE_CODE.Python, React: SAMPLE_CODE.React, DotNet: SAMPLE_CODE.DotNet, OraclePLSQL: SAMPLE_CODE.OraclePLSQL, Golang: SAMPLE_CODE.Golang });
  const [editedCodeMap, setEditedCodeMap] = useState({});
  const [checkedMap, setCheckedMap] = useState({});

  const [reviewing, setReviewing] = useState(false);
  const [results, setResults] = useState({});
  const [currentResult, setCurrentResult] = useState(null);
  const [activeResultLang, setActiveResultLang] = useState(null);
  const [history, setHistory] = useState([]);

  const [emailAddr, setEmailAddr] = useState("");
  const [emailStatus, setEmailStatus] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);

  const [reviewSubTab, setReviewSubTab] = useState("editor");
  const [uploadedFile, setUploadedFile] = useState(null);
  const fileInputRef = useRef(null);

  const { logs, setLogs, addLog, logEndRef } = useLogs();

  const handleVoiceCommand = (voiceCmd, speak) => {
    const t = voiceCmd.toLowerCase();
    if (t.includes("review") || t.includes("analyse") || t.includes("analyze")) runReview();
    else if (t.includes("dashboard")) { setPage("dashboard"); speak("Opening dashboard"); }
    else if (t.includes("log")) { setPage("logs"); speak("Opening logs"); }
    else if (t.includes("python")) { setActiveLang("Python"); speak("Switched to Python"); }
    else if (t.includes("react")) { setActiveLang("React"); speak("Switched to React"); }
    else if (t.includes("golang") || t.includes("go ")) { setActiveLang("Golang"); speak("Switched to Go"); }
    else if (t.includes("dotnet") || t.includes("dot net") || t.includes(".net")) { setActiveLang("DotNet"); speak("Switched to DotNet"); }
    else if (t.includes("oracle") || t.includes("sql")) { setActiveLang("OraclePLSQL"); speak("Switched to Oracle"); }
    else if (t.includes("clear")) { setCodeMap(p => ({ ...p, [activeLang]: "" })); speak("Editor cleared"); addLog("info", "Editor cleared by voice"); }
    else if (t.includes("sample") || t.includes("load")) { setCodeMap(p => ({ ...p, [activeLang]: SAMPLE_CODE[activeLang] })); speak("Sample loaded"); }
    else if (t.includes("email") || t.includes("send")) { handleSendEmail(); speak("Sending email"); }
    else { addLog("warn", `Unknown command: ${voiceCmd}`); speak("Command not recognised"); }
  };

  const { listening, speaking, voiceCmd, speak, toggleListen } = useVoice({ addLog, onCommand: handleVoiceCommand });

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    addLog("info", `File uploaded: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`);
    const ext = file.name.split(".").pop().toLowerCase();
    const detected = LANGUAGES.find(l => LANG_META[l].ext.includes(ext)) || "Python";
    const text = await file.text();
    setCodeMap(p => ({ ...p, [detected]: text }));
    setActiveLang(detected);
    setUploadedFile(file.name);
    setReviewSubTab("editor");
    addLog("success", `Code loaded from ${file.name} into ${LANG_META[detected].label} editor`);
    speak(`File ${file.name} loaded into ${LANG_META[detected].label} editor`);
  };

  const runReview = async () => {
    const code = codeMap[activeLang];
    if (!code?.trim()) { addLog("warn", "No code to review"); speak("No code found to review"); return; }

    const selected = CHECKLIST[activeLang].filter(it => checkedMap[`${activeLang}_${it.id}`]);
    const checklistTxt = selected.length ? selected.map(i => `• ${i.label}`).join("\n") : null;

    setReviewing(true);
    setCurrentResult(null);
    setReviewSubTab("editor");
    addLog("info", `Starting ${LANG_META[activeLang].label} review${checklistTxt ? " (checklist mode)" : " (default)"}…`);

    const system = `You are an elite code reviewer and software architect. 
Return ONLY a valid JSON object — no markdown fences, no preamble:
{
  "score": <0-100>,
  "grade": "<A|B|C|D|F>",
  "summary": "<3 sentences>",
  "issues": [{"severity":"critical|major|minor","line":"<approx line or n/a>","desc":"<description>","fix":"<fix suggestion>"}],
  "optimizations": ["<optimization 1>","<optimization 2>"],
  "bestPractices": ["<practice 1>","<practice 2>"],
  "securityFindings": ["<finding or 'No security issues found'>"],
  "optimizedCode": "<full improved code, same language>"
}`;

    const user = checklistTxt
      ? `Review this ${LANG_META[activeLang].label} code strictly against these checklist items:\n${checklistTxt}\n\nCode:\n\`\`\`\n${code}\n\`\`\``
      : `Perform a comprehensive review and optimisation of this ${LANG_META[activeLang].label} code:\n\`\`\`\n${code}\n\`\`\``;

    try {
      addLog("info", "Calling Claude AI…");
      const raw = await callClaude(system, user);
      addLog("success", "Response received from Claude AI");

      let parsed;
      try {
        parsed = JSON.parse(raw.replace(/```json|```/g, "").trim());
      } catch {
        addLog("error", "JSON parse failed — using fallback");
        parsed = { score: 50, grade: "D", summary: raw, issues: [], optimizations: [], bestPractices: [], securityFindings: [], optimizedCode: code };
      }

      setCurrentResult(parsed);
      setActiveResultLang(activeLang);
      setEditedCodeMap(p => ({ ...p, [activeLang]: parsed.optimizedCode || code }));
      setReviewSubTab("result");

      const entry = {
        id: Date.now(), lang: activeLang, score: parsed.score, grade: parsed.grade,
        summary: parsed.summary, issues: parsed.issues || [], optimizations: parsed.optimizations || [],
        bestPractices: parsed.bestPractices || [], securityFindings: parsed.securityFindings || [],
        optimizedCode: parsed.optimizedCode || code, originalCode: code,
        mode: checklistTxt ? "Checklist" : "Default", time: Date.now(), file: uploadedFile,
      };
      setHistory(prev => [entry, ...prev]);
      setResults(p => ({ ...p, [activeLang]: entry }));

      addLog(parsed.score >= 80 ? "success" : parsed.score >= 55 ? "warn" : "error",
        `Score: ${parsed.score}/100 (Grade ${parsed.grade}) — ${parsed.issues?.length || 0} issues`);
      speak(`Review complete. Score ${parsed.score} out of 100, grade ${parsed.grade}. ${parsed.summary}`);
    } catch (err) {
      addLog("error", `Review failed: ${err.message}`);
      speak("Review failed. Check error logs.");
    } finally {
      setReviewing(false);
    }
  };

  function buildEmailBody(result, lang) {
    return `CodeReviewAssistant Report\n\nLanguage: ${LANG_META[lang]?.label}\nScore: ${result.score}/100  Grade: ${result.grade}\n\nSummary:\n${result.summary}\n\nIssues Found (${result.issues?.length}):\n${result.issues?.map(i => `[${i.severity?.toUpperCase()}] Line ${i.line}: ${i.desc}\nFix: ${i.fix}`).join("\n\n")}\n\nOptimizations:\n${result.optimizations?.join("\n")}\n\nBest Practices:\n${result.bestPractices?.join("\n")}\n\nSecurity Findings:\n${result.securityFindings?.join("\n")}`;
  }

  const handleSendEmail = async () => {
    if (!emailAddr) { addLog("warn", "No email address provided"); return; }
    if (!currentResult) { addLog("warn", "No review result to email"); return; }
    setSendingEmail(true);
    setEmailStatus("sending");
    addLog("info", `Sending review to ${emailAddr}…`);
    const body = buildEmailBody(currentResult, activeResultLang || activeLang);
    try {
      const emailContent = await callClaude(
        "You generate professional HTML email bodies for code review reports. Return ONLY the email body text (no HTML tags), formatted clearly with sections.",
        `Generate a professional email to send to ${emailAddr} with this code review summary for ${LANG_META[activeResultLang || activeLang]?.label}:\n\nScore: ${currentResult.score}/100\nGrade: ${currentResult.grade}\nSummary: ${currentResult.summary}\n\nIssues: ${currentResult.issues?.map(i => `[${i.severity}] ${i.desc}`).join("; ")}\n\nOptimizations: ${currentResult.optimizations?.join("; ")}`
      );
      const subject = `Code Review Report — ${LANG_META[activeResultLang || activeLang]?.label} | Score ${currentResult.score}/100`;
      const mailtoLink = `mailto:${emailAddr}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(emailContent || body)}`;
      window.open(mailtoLink, "_blank");
      setEmailStatus("sent");
      addLog("success", `Review email prepared for ${emailAddr} — opened in mail client`);
      speak(`Email prepared for ${emailAddr}`);
      setTimeout(() => setEmailStatus(""), 4000);
    } catch (e) {
      setEmailStatus("error");
      addLog("error", `Email error: ${e.message}`);
    } finally {
      setSendingEmail(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#020912", color: "#e2e8f0" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Syne:wght@700;800;900&family=Fira+Code:wght@400;500;600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: #0a0f1e; }
        ::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: #334155; }
        @keyframes fadein { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.3} }
        @keyframes spin { to{transform:rotate(360deg)} }
        @keyframes wave { 0%,60%,100%{transform:scaleY(0.35)} 30%{transform:scaleY(1)} }
        textarea:focus { outline: none; }
        input:focus { outline: none; box-shadow: 0 0 0 1.5px #3b82f6; }
      `}</style>

      {/* HEADER */}
      <header style={{ borderBottom: "1px solid #0f172a", background: "rgba(2,9,18,0.97)", backdropFilter: "blur(12px)", position: "sticky", top: 0, zIndex: 200, boxShadow: "0 1px 0 #0f172a, 0 4px 20px #00000080" }}>
        <div style={{ maxWidth: 1360, margin: "0 auto", padding: "0 28px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 60 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #1d4ed8, #6d28d9)", fontSize: 18, boxShadow: "0 0 16px #3b82f640" }}>🔬</div>
            <div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 900, fontSize: 16, letterSpacing: -0.3, color: "#f1f5f9" }}>{APP_NAME}</div>
              <div style={{ fontSize: 9, color: "#334155", letterSpacing: 2, textTransform: "uppercase" }}>AI · Voice · Multi-Language</div>
            </div>
          </div>

          <nav style={{ display: "flex", gap: 2 }}>
            {[["review", "⚡ Review"], ["dashboard", "📊 Dashboard"], ["logs", "📋 Logs"]].map(([id, lbl]) => (
              <button key={id} style={navBtn(page, id)} onClick={() => setPage(id)}>{lbl}</button>
            ))}
          </nav>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {history.length > 0 && <Badge label={`${history.length} reviews`} color="#60a5fa" />}
            <button onClick={toggleListen} style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 16px", borderRadius: 10, background: listening ? "#1a0505" : "#0a0f1e", border: `1.5px solid ${listening ? "#ef4444" : "#1e293b"}`, color: listening ? "#fca5a5" : "#64748b", cursor: "pointer", fontWeight: 800, fontSize: 12, fontFamily: "'Syne', sans-serif", transition: "all 0.2s" }}>
              {listening ? <WaveAnim /> : "🎤"}
              {listening ? "Listening…" : "Voice"}
            </button>
          </div>
        </div>

        {voiceCmd && !listening && (
          <div style={{ background: "#0a0f1e", borderTop: "1px solid #0f172a", padding: "4px 56px", fontSize: 11, color: "#64748b", fontFamily: "'Fira Code', monospace" }}>
            Last command: <span style={{ color: "#a78bfa" }}>"{voiceCmd}"</span>
          </div>
        )}
      </header>

      {/* MAIN */}
      <main style={{ maxWidth: 1360, margin: "0 auto", padding: "28px 28px 60px" }}>
        {page === "review" && (
          <ReviewPage
            activeLang={activeLang} setActiveLang={setActiveLang}
            codeMap={codeMap} setCodeMap={setCodeMap}
            editedCodeMap={editedCodeMap} setEditedCodeMap={setEditedCodeMap}
            checkedMap={checkedMap} setCheckedMap={setCheckedMap}
            reviewing={reviewing} currentResult={currentResult} setCurrentResult={setCurrentResult}
            activeResultLang={activeResultLang} results={results}
            reviewSubTab={reviewSubTab} setReviewSubTab={setReviewSubTab}
            uploadedFile={uploadedFile} setUploadedFile={setUploadedFile}
            fileInputRef={fileInputRef}
            emailAddr={emailAddr} setEmailAddr={setEmailAddr}
            emailStatus={emailStatus} sendingEmail={sendingEmail}
            listening={listening} speaking={speaking} voiceCmd={voiceCmd}
            toggleListen={toggleListen} speak={speak}
            runReview={runReview}
            handleSendEmail={handleSendEmail}
            handleFileUpload={handleFileUpload}
          />
        )}
        {page === "dashboard" && (
          <Dashboard
            history={history} setHistory={setHistory}
            setCurrentResult={setCurrentResult} setActiveResultLang={setActiveResultLang}
            setActiveLang={setActiveLang} setEditedCodeMap={setEditedCodeMap}
            setPage={setPage} setReviewSubTab={setReviewSubTab}
          />
        )}
        {page === "logs" && (
          <LogsPage logs={logs} setLogs={setLogs} logEndRef={logEndRef} />
        )}
      </main>
    </div>
  );
}
