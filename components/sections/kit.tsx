"use client";

import { useId, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { TrendUpIcon } from "@/components/ui/icons";

/* Building blocks shared by the dashboard sections, in the Bookings screens' visual language. */

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cn("rounded-[14px] border border-hairline bg-white p-5 leading-[normal]", className)}>{children}</section>;
}

export function CardTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-[15px] leading-5 font-semibold text-ink-900">{children}</h2>
      {action}
    </div>
  );
}

/** Headline number with its label and a week-on-week change. */
export function Stat({ label, value, change, icon }: { label: string; value: string; change?: string; icon?: ReactNode }) {
  const down = change?.startsWith("-");
  return (
    <div className="flex flex-col gap-3 rounded-[14px] border border-hairline bg-white p-4 leading-[normal]">
      <p className="flex items-center gap-2 text-[13px] text-body">
        {icon && <span className="flex size-7 items-center justify-center rounded-lg bg-surface text-heading [&>*]:size-[15px]">{icon}</span>}
        {label}
      </p>
      <p className="text-[22px] font-semibold text-ink-900 tabular-nums">{value}</p>
      {change && (
        <p className={cn("flex items-center gap-1 text-xs font-medium", down ? "text-[#be2828]" : "text-[#2e9260]")}>
          <TrendUpIcon className={cn("size-3.5", down && "-scale-y-100")} />
          {change} <span className="font-normal text-[#8a8a96]">vs last week</span>
        </p>
      )}
    </div>
  );
}

/** Segmented control (the Bookings "Brands / Fans" style). */
export function Tabs<T extends string>({ value, options, onChange, label }: { value: T; options: readonly { value: T; label: string; count?: number }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="inline-flex max-w-full gap-1 overflow-x-auto rounded-xl border border-hairline bg-white p-1 [scrollbar-width:none]">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3.5 whitespace-nowrap text-[13px] font-medium transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ink-900/60",
            value === o.value ? "bg-ink-900 text-white" : "text-body hover:bg-surface hover:text-ink-900",
          )}
        >
          {o.label}
          {o.count !== undefined && (
            <span className={cn("rounded-full px-1.5 text-[11px] tabular-nums", value === o.value ? "bg-white/15" : "bg-surface")}>{o.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-6 w-10 shrink-0 rounded-full transition-colors duration-200 outline-none focus-visible:ring-2 focus-visible:ring-ink-900/60 focus-visible:ring-offset-2",
        checked ? "bg-ink-900" : "bg-[#d8d5cf]",
      )}
    >
      <span className={cn("absolute top-0.5 left-0.5 size-5 rounded-full bg-white shadow transition-transform duration-200", checked && "translate-x-4")} />
    </button>
  );
}

export function Progress({ value, className }: { value: number; className?: string }) {
  return (
    <span role="progressbar" aria-valuenow={Math.round(value * 100)} aria-valuemin={0} aria-valuemax={100} className={cn("block h-1.5 overflow-hidden rounded-full bg-surface", className)}>
      <span className="block h-full rounded-full bg-ink-900 transition-[width] duration-500" style={{ width: `${value * 100}%` }} />
    </span>
  );
}

/** Letter tile for a brand (no logos in the demo). */
export function BrandMark({ name, color, size = 40 }: { name: string; color: string; size?: number }) {
  return (
    <span aria-hidden style={{ background: color, width: size, height: size, fontSize: size * 0.4 }} className="flex shrink-0 items-center justify-center rounded-xl font-bold text-white">
      {name.charAt(0)}
    </span>
  );
}

/** Rounds up to a value that splits into 4 readable gridlines (e.g. 3,712 → 4,000). */
export function niceMax(v: number) {
  if (v <= 0) return 1;
  const step = 10 ** Math.floor(Math.log10(v / 4));
  return Math.ceil(v / 4 / step) * step * 4;
}

/**
 * Single-series area chart with a hover crosshair and tooltip. One series, so no legend;
 * the screen-reader table below carries every value.
 */
export function AreaChart({ points, format, height = 220, label }: { points: { x: string; y: number }[]; format: (n: number) => string; height?: number; label: string }) {
  const [hover, setHover] = useState<number | null>(null);
  const id = useId();
  const W = 640;
  const H = height;
  const pad = { t: 12, r: 8, b: 26, l: 44 };
  const max = niceMax(Math.max(...points.map((p) => p.y)));
  const x = (i: number) => pad.l + (i * (W - pad.l - pad.r)) / (points.length - 1);
  const y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b);
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.y).toFixed(1)}`).join("");
  const area = `${line}L${x(points.length - 1)},${y(0)}L${x(0)},${y(0)}Z`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const every = Math.ceil(points.length / 7);

  return (
    <figure className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-auto w-full touch-none overflow-visible"
        role="img"
        aria-label={label}
        onPointerLeave={() => setHover(null)}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const px = ((e.clientX - r.left) / r.width) * W;
          setHover(Math.max(0, Math.min(points.length - 1, Math.round(((px - pad.l) / (W - pad.l - pad.r)) * (points.length - 1)))));
        }}
      >
        <defs>
          <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--color-stat)" stopOpacity="0.18" />
            <stop offset="1" stopColor="var(--color-stat)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} stroke="#ededed" />
            <text x={pad.l - 8} y={y(t) + 4} textAnchor="end" className="fill-[#8a8a96] text-[11px]">
              {format(t)}
            </text>
          </g>
        ))}
        {points.map((p, i) =>
          i % every === 0 ? (
            <text key={p.x} x={x(i)} y={H - 6} textAnchor="middle" className="fill-[#8a8a96] text-[11px]">
              {p.x}
            </text>
          ) : null,
        )}
        <path d={area} fill={`url(#${id})`} />
        <path d={line} fill="none" stroke="var(--color-stat)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={y(0)} stroke="#c8c7d0" strokeDasharray="3 3" />
            <circle cx={x(hover)} cy={y(points[hover].y)} r="5" fill="var(--color-stat)" stroke="white" strokeWidth="2" />
          </g>
        )}
      </svg>
      {hover !== null && (
        <div
          className="pointer-events-none absolute top-0 rounded-lg bg-ink-900 px-2.5 py-1.5 text-xs whitespace-nowrap text-white shadow-lg"
          style={{ left: `${(x(hover) / W) * 100}%`, transform: `translateX(${hover > points.length / 2 ? "-105%" : "5%"})` }}
        >
          <span className="text-[#c8c7d0]">{points[hover].x}</span> · <span className="font-semibold tabular-nums">{format(points[hover].y)}</span>
        </div>
      )}
      <table className="sr-only">
        <caption>{label}</caption>
        <tbody>
          {points.map((p) => (
            <tr key={p.x}>
              <th>{p.x}</th>
              <td>{format(p.y)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

/** Horizontal magnitude bars, labelled in text inks (one hue: it's magnitude, not identity). */
export function BarList({ rows, format }: { rows: { label: string; value: number; note?: string }[]; format: (n: number) => string }) {
  const max = Math.max(...rows.map((r) => r.value));
  return (
    <ul className="flex flex-col gap-3.5">
      {rows.map((r) => (
        <li key={r.label} className="group" title={`${r.label}: ${format(r.value)}`}>
          <div className="flex items-baseline justify-between gap-3 text-[13px]">
            <span className="font-medium text-heading">{r.label}</span>
            <span className="text-body tabular-nums">
              {format(r.value)}
              {r.note && <span className="ml-1.5 text-[#8a8a96]">{r.note}</span>}
            </span>
          </div>
          <span className="mt-1.5 block h-2 rounded-full bg-surface">
            <span className="block h-full rounded-full bg-stat/80 transition-colors group-hover:bg-stat" style={{ width: `${(r.value / max) * 100}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}
