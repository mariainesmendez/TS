import { useId } from "react";

export function LineChart({
  data,
  color = "#ea580c",
}: {
  data: { label: string; value: number }[];
  color?: string;
}) {
  const gradientId = useId();
  const width = 600;
  const height = 180;
  const padding = 20;
  const max = Math.max(...data.map((d) => d.value), 1);

  const stepX = (width - padding * 2) / Math.max(data.length - 1, 1);
  const points = data.map((d, i) => ({
    x: padding + i * stepX,
    y: height - padding - (d.value / max) * (height - padding * 2),
  }));

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x},${p.y}`).join(" ");
  const areaPath =
    points.length > 0
      ? `${linePath} L${points[points.length - 1].x},${height - padding} L${points[0].x},${height - padding} Z`
      : "";

  return (
    <svg viewBox={`0 0 ${width} ${height + 24}`} className="w-full overflow-visible">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {areaPath ? <path d={areaPath} fill={`url(#${gradientId})`} /> : null}
      <path d={linePath} fill="none" stroke={color} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={3.5} fill="white" stroke={color} strokeWidth={2} />
      ))}
      {data.map((d, i) => (
        <text
          key={d.label + i}
          x={points[i].x}
          y={height + 16}
          textAnchor="middle"
          className="fill-gray-400"
          style={{ fontSize: 10 }}
        >
          {d.label}
        </text>
      ))}
    </svg>
  );
}
