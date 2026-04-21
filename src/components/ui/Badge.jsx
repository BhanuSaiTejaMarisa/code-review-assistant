export default function Badge({ label, color }) {
  return (
    <span style={{ padding: "2px 9px", borderRadius: 20, background: color + "22", color, fontSize: 11, fontWeight: 700, border: `1px solid ${color}44` }}>
      {label}
    </span>
  );
}
