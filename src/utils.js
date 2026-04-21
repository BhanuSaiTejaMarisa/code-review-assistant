export const ts = () => new Date().toLocaleTimeString("en-US", { hour12: false });
export const fmtDate = (d) => new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

export function scoreColor(s) {
  if (s >= 80) return "#22c55e";
  if (s >= 55) return "#f59e0b";
  return "#ef4444";
}

export function scoreGrade(s) {
  if (s >= 90) return "A";
  if (s >= 80) return "B";
  if (s >= 70) return "C";
  if (s >= 55) return "D";
  return "F";
}
