import { scoreColor, scoreGrade } from "../../utils";

export default function ScoreRing({ score, size = 120 }) {
  const r = size * 0.38, c = size / 2, circ = 2 * Math.PI * r;
  const dash = (score / 100) * circ;
  const col = scoreColor(score);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={c} cy={c} r={r} fill="none" stroke="#1e293b" strokeWidth={size * 0.085} />
      <circle cx={c} cy={c} r={r} fill="none" stroke={col} strokeWidth={size * 0.085}
        strokeDasharray={`${dash} ${circ - dash}`} strokeLinecap="round"
        transform={`rotate(-90 ${c} ${c})`} style={{ transition: "stroke-dasharray 1s ease" }} />
      <text x={c} y={c - 4} textAnchor="middle" fill={col} fontSize={size * 0.2} fontWeight="900" fontFamily="'Syne', sans-serif">{score}</text>
      <text x={c} y={c + size * 0.14} textAnchor="middle" fill={col} fontSize={size * 0.11} fontWeight="700" fontFamily="'Syne', sans-serif">{scoreGrade(score)}</text>
    </svg>
  );
}
