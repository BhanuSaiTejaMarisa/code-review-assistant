export function miniBtn(col) {
  return {
    padding: "5px 12px", borderRadius: 7, border: `1px solid ${col}44`, background: col + "15",
    color: col, cursor: "pointer", fontSize: 11, fontFamily: "'Syne', sans-serif", fontWeight: 700,
    transition: "all 0.15s", whiteSpace: "nowrap",
  };
}

export function navBtn(page, id) {
  return {
    padding: "11px 22px", border: "none", cursor: "pointer",
    fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 13, letterSpacing: 0.5,
    background: "transparent",
    color: page === id ? "#f1f5f9" : "#475569",
    borderBottom: `2px solid ${page === id ? "#f1f5f9" : "transparent"}`,
    transition: "all 0.2s",
  };
}

export function subTabBtn(reviewSubTab, id) {
  return {
    padding: "7px 16px", border: "none", cursor: "pointer",
    fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 12,
    background: reviewSubTab === id ? "#1e293b" : "transparent",
    color: reviewSubTab === id ? "#e2e8f0" : "#475569",
    borderRadius: 8, transition: "all 0.2s",
  };
}

export function langBtn(activeLang, l, LANG_META) {
  return {
    padding: "8px 14px", borderRadius: 10, cursor: "pointer",
    fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 12,
    border: `1.5px solid ${activeLang === l ? LANG_META[l].color : "#1e293b"}`,
    background: activeLang === l ? LANG_META[l].color + "20" : "#0a0f1e",
    color: activeLang === l ? LANG_META[l].color : "#475569",
    display: "flex", alignItems: "center", gap: 6,
    transition: "all 0.2s",
  };
}
