"use client";

import type { KeyboardEvent } from "react";
import type { AccessType, Closure } from "@/types";

const WIDTH = 320;
const HEIGHT = 380;
const PAD = 32;
const LABEL_SPACE = 84;

// Colour is never the only cue: each type also has its own shape and a text legend.
const META: Record<AccessType, { label: string; color: string }> = {
  road: { label: "Road closure", color: "var(--danger)" },
  pedestrian: { label: "Pedestrian detour", color: "var(--secondary)" },
  business: { label: "Business access", color: "var(--warning)" },
};

function Marker({ type, x, y, r }: { type: AccessType; x: number; y: number; r: number }) {
  const style = { fill: META[type].color, stroke: "var(--card)", strokeWidth: 2 };

  if (type === "road") return <circle cx={x} cy={y} r={r} style={style} />;
  if (type === "pedestrian") {
    const s = r * 0.85;
    return (
      <rect
        x={x - s}
        y={y - s}
        width={s * 2}
        height={s * 2}
        rx={1}
        transform={`rotate(45 ${x} ${y})`}
        style={style}
      />
    );
  }
  return (
    <polygon
      points={`${x},${y - r - 1} ${x + r + 1},${y + r} ${x - r - 1},${y + r}`}
      style={style}
    />
  );
}

export default function HomeClosureMap({
  closures,
  selectedArea,
  onSelectArea,
}: {
  closures: Closure[];
  selectedArea: string;
  onSelectArea: (area: string) => void;
}) {
  if (closures.length === 0) {
    return (
      <p className="rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
        No active closures to show on the map.
      </p>
    );
  }

  const lats = closures.map((c) => c.lat);
  const lngs = closures.map((c) => c.lng);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);
  const spanLat = Math.max(maxLat - minLat, 0.001);
  const spanLng = Math.max(maxLng - minLng, 0.001);

  const innerW = WIDTH - PAD * 2 - LABEL_SPACE;
  const innerH = HEIGHT - PAD * 2;
  const scale = Math.min(innerW / spanLng, innerH / spanLat);
  const offsetX = PAD + (innerW - spanLng * scale) / 2;
  const offsetY = PAD + (innerH - spanLat * scale) / 2;

  const project = (c: Closure) => ({
    x: offsetX + (c.lng - minLng) * scale,
    y: offsetY + (maxLat - c.lat) * scale,
  });

  const points = closures
    .map((c) => ({ c, ...project(c) }))
    .sort((a, b) => a.y - b.y);

  // One label per area, placed beside its right-most marker.
  const labels = Array.from(new Set(points.map((p) => p.c.area))).map((area) => {
    const group = points.filter((p) => p.c.area === area);
    return {
      area,
      x: Math.max(...group.map((p) => p.x)) + 16,
      y: group.reduce((sum, p) => sum + p.y, 0) / group.length,
    };
  });

  const select = (area: string) => onSelectArea(area === selectedArea ? "all" : area);

  const onKey = (e: KeyboardEvent<SVGGElement>, area: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      select(area);
    }
  };

  return (
    <figure className="flex flex-col gap-3 rounded-xl border border-border bg-muted/40 p-4">
      <figcaption className="text-base font-bold text-foreground">
        Where closures are
      </figcaption>

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="mx-auto h-auto max-h-88 w-full max-w-sm"
        role="group"
        aria-label="Map of active closures along the Mutiara Line, north to south"
      >
        <polyline
          points={points.map((p) => `${p.x},${p.y}`).join(" ")}
          fill="none"
          stroke="var(--border)"
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {labels.map((l) => (
          <text
            key={l.area}
            x={l.x}
            y={l.y}
            dominantBaseline="middle"
            fontSize={11}
            fontWeight={l.area === selectedArea ? 700 : 400}
            fill={l.area === selectedArea ? "var(--foreground)" : "var(--muted-foreground)"}
          >
            {l.area}
          </text>
        ))}

        {points.map(({ c, x, y }) => {
          const selected = c.area === selectedArea;
          return (
            <g
              key={c.id}
              role="button"
              tabIndex={0}
              aria-pressed={selected}
              aria-label={`${META[c.type].label}: ${c.title}, ${c.area}. Press to show only this area.`}
              onClick={() => select(c.area)}
              onKeyDown={(e) => onKey(e, c.area)}
              className="cursor-pointer"
            >
              <title>{`${c.title} (${META[c.type].label})`}</title>
              <circle cx={x} cy={y} r={16} fill="transparent" />
              {selected && (
                <circle
                  cx={x}
                  cy={y}
                  r={13}
                  fill="none"
                  stroke="var(--foreground)"
                  strokeWidth={1.5}
                />
              )}
              <Marker type={c.type} x={x} y={y} r={7} />
            </g>
          );
        })}
      </svg>

      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
        {(Object.keys(META) as AccessType[]).map((t) => (
          <li key={t} className="inline-flex items-center gap-1.5">
            <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true">
              <Marker type={t} x={8} y={8} r={5} />
            </svg>
            {META[t].label}
          </li>
        ))}
      </ul>
    </figure>
  );
}
