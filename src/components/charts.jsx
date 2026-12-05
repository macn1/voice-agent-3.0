// Small SVG charts. Rules from the dataviz guide: one y-axis, thin marks with
// 4px rounded data ends, 2px gaps, recessive grid, hover tooltip on every
// mark, legend for 2+ series, categorical colours in fixed order.

import { useEffect, useMemo, useRef, useState } from 'react';
import { number as fmtNum } from '../lib/format';

export const SERIES = ['var(--series-1)', 'var(--series-2)', 'var(--series-3)', 'var(--series-4)'];
// Sequential copper ramp (light → dark) for magnitude, derived from the accent token.
const SEQ = [8, 20, 34, 48, 62, 76, 90].map((p) => `color-mix(in srgb, var(--accent) ${p}%, var(--surface))`).concat('color-mix(in srgb, var(--accent) 70%, var(--ink))');

function niceMax(v) {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}

const shortDay = (d) => {
  const t = new Date(d);
  return Number.isNaN(t.getTime()) ? d : t.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
};

function Tip({ x, y, children }) {
  return (
    <div className="chart-tip" style={{ left: x, top: y }}>
      {children}
    </div>
  );
}

export function Legend({ series }) {
  if (series.length < 2) return null;
  return (
    <div className="legend" style={{ marginBottom: 10 }}>
      {series.map((s, i) => (
        <span key={s.key}>
          <i style={{ background: SERIES[i] }} />
          {s.label}
        </span>
      ))}
    </div>
  );
}

/**
 * Time series. `kind="bar"` draws grouped bars per x; `kind="line"` draws
 * 2px lines with a crosshair. Every series shares one y-axis.
 */
export function TimeChart({ data, x, series, kind = 'bar', height = 220, format = (v) => fmtNum(v), label = 'Chart' }) {
  const ref = useRef(null);
  const [hover, setHover] = useState(null);
  // Draw at the real container width so text and marks keep their size.
  const [W, setW] = useState(640);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(Math.max(280, el.clientWidth)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const pad = { l: 40, r: 8, t: 8, b: 24 };
  const iw = W - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const max = niceMax(Math.max(0, ...data.flatMap((d) => series.map((s) => Number(d[s.key] ?? 0)))));
  const band = iw / Math.max(1, data.length);
  const y = (v) => pad.t + ih - (v / max) * ih;
  const ticks = [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => t * max);
  const labelEvery = Math.ceil(data.length / Math.max(2, Math.floor(iw / 70)));

  const legendH = series.length > 1 ? 28 : 0;
  const tipX = hover !== null ? pad.l + band * (hover + 0.5) : 0;
  const tipY = hover !== null ? legendH + y(Math.max(...series.map((s) => Number(data[hover][s.key] ?? 0)))) : 0;

  return (
    <div className="chart" ref={ref}>
      <Legend series={series} />
      <svg width={W} height={height} viewBox={`0 0 ${W} ${height}`} role="img" aria-label={label} onMouseLeave={() => setHover(null)}>
        <g className="grid">
          {ticks.map((t) => (
            <line key={t} x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} />
          ))}
        </g>
        <g className="axis">
          {ticks.map((t) => (
            <text key={t} x={pad.l - 6} y={y(t) + 4} textAnchor="end">
              {format(t)}
            </text>
          ))}
          {data.map((d, i) =>
            i % labelEvery === 0 ? (
              <text key={i} x={pad.l + band * (i + 0.5)} y={height - 6} textAnchor="middle">
                {shortDay(String(d[x]))}
              </text>
            ) : null,
          )}
        </g>
        {kind === 'bar' &&
          data.map((d, i) => {
            const gw = Math.min(28, band - 4);
            const bw = Math.max(2, (gw - 2 * (series.length - 1)) / series.length);
            return series.map((s, k) => {
              const v = Number(d[s.key] ?? 0);
              const bx = pad.l + band * i + (band - gw) / 2 + k * (bw + 2);
              const h = Math.max(0, y(0) - y(v));
              return (
                <path
                  key={`${i}-${s.key}`}
                  d={roundedTop(bx, y(v), bw, h, Math.min(4, bw / 2))}
                  fill={SERIES[k]}
                  opacity={hover === null || hover === i ? 1 : 0.45}
                />
              );
            });
          })}
        {kind === 'line' &&
          series.map((s, k) => (
            <path
              key={s.key}
              fill="none"
              stroke={SERIES[k]}
              strokeWidth={2}
              strokeLinejoin="round"
              d={data.map((d, i) => `${i ? 'L' : 'M'}${pad.l + band * (i + 0.5)},${y(Number(d[s.key] ?? 0))}`).join('')}
            />
          ))}
        {kind === 'line' && hover !== null && (
          <g>
            <line x1={pad.l + band * (hover + 0.5)} x2={pad.l + band * (hover + 0.5)} y1={pad.t} y2={pad.t + ih} stroke="var(--border-strong)" />
            {series.map((s, k) => (
              <circle
                key={s.key}
                cx={pad.l + band * (hover + 0.5)}
                cy={y(Number(data[hover][s.key] ?? 0))}
                r={4}
                fill={SERIES[k]}
                stroke="var(--surface)"
                strokeWidth={2}
              />
            ))}
          </g>
        )}
        {data.map((_, i) => (
          <rect key={i} x={pad.l + band * i} y={pad.t} width={band} height={ih} fill="transparent" onMouseEnter={() => setHover(i)} />
        ))}
      </svg>
      {hover !== null && (
        <Tip x={tipX} y={tipY}>
          <div className="fw-semibold" style={{ marginBottom: 2 }}>
            {shortDay(String(data[hover][x]))}
          </div>
          {series.map((s, k) => (
            <div key={s.key}>
              <span
                style={{
                  display: 'inline-block',
                  width: 8,
                  height: 8,
                  borderRadius: 2,
                  background: SERIES[k],
                  marginRight: 6,
                }}
              />
              <span className="k">{s.label}</span> {format(Number(data[hover][s.key] ?? 0))}
            </div>
          ))}
        </Tip>
      )}
    </div>
  );
}

function roundedTop(x, y, w, h, r) {
  if (h <= 0) return '';
  const rr = Math.min(r, h);
  return `M${x},${y + h}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h}Z`;
}

/** Horizontal magnitude list (breakdowns, funnels). One hue unless `colorBy`. */
export function HBars({ rows, format = (v) => fmtNum(v), color = SERIES[0], max, onClick }) {
  const m = max ?? Math.max(1, ...rows.map((r) => r.value));
  return (
    <div className="stack" style={{ gap: 6 }}>
      {rows.map((r, i) => (
        <div key={i} className="hbar" title={r.hint ?? `${format(r.value)}`} onClick={() => onClick?.(i)} style={onClick ? { cursor: 'pointer' } : undefined}>
          <span
            style={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {r.label}
          </span>
          <span className="track">
            <span style={{ width: `${(r.value / m) * 100}%`, background: color }} />
          </span>
          <span className="mono" style={{ textAlign: 'right' }}>
            {format(r.value)}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Hour × weekday heat map on the sequential blue ramp. */
export function Heatmap({ cells, value = 'calls', format = (v) => fmtNum(v) }) {
  const [hover, setHover] = useState(null);
  const grid = useMemo(() => {
    const g = Array.from({ length: 7 }, () => Array(24).fill(0));
    cells.forEach((c) => (g[c.weekday][c.hour] = Number(c[value] ?? 0)));
    return g;
  }, [cells, value]);
  const max = Math.max(1e-9, ...grid.flat());
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  return (
    <div>
      <div className="heat">
        <span />
        {Array.from({ length: 24 }, (_, h) => (
          <span key={h} style={{ textAlign: 'center' }}>
            {h % 3 === 0 ? h : ''}
          </span>
        ))}
        {grid.map((row, d) => [
          <span key={`l${d}`}>{days[d]}</span>,
          ...row.map((v, h) => (
            <span
              key={`${d}-${h}`}
              className="cell"
              style={{
                background: v ? SEQ[Math.min(SEQ.length - 1, Math.ceil((v / max) * (SEQ.length - 1)))] : 'var(--divider)',
                outline: hover?.d === d && hover.h === h ? '2px solid var(--ink)' : undefined,
              }}
              onMouseEnter={() => setHover({ d, h, v })}
              onMouseLeave={() => setHover(null)}
            />
          )),
        ])}
      </div>
      <div className="row between small muted" style={{ marginTop: 10 }}>
        <span>{hover ? `${days[hover.d]} ${String(hover.h).padStart(2, '0')}:00 — ${format(hover.v)}` : 'Hover a cell for details'}</span>
        <span className="row" style={{ gap: 4 }}>
          Less
          {SEQ.slice(1).map((c) => (
            <i
              key={c}
              style={{
                width: 12,
                height: 12,
                borderRadius: 2,
                background: c,
                display: 'inline-block',
              }}
            />
          ))}
          More
        </span>
      </div>
    </div>
  );
}

/** 100% stacked bar for a share split (e.g. sentiment). */
export function ShareBar({ parts }) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1;
  return (
    <div>
      <div
        style={{
          display: 'flex',
          gap: 2,
          height: 12,
          borderRadius: 4,
          overflow: 'hidden',
        }}
      >
        {parts.map((p) => (
          <span
            key={p.label}
            title={`${p.label}: ${fmtNum(p.value)} (${Math.round((p.value / total) * 100)}%)`}
            style={{
              width: `${(p.value / total) * 100}%`,
              background: p.color,
            }}
          />
        ))}
      </div>
      <div className="legend" style={{ marginTop: 10 }}>
        {parts.map((p) => (
          <span key={p.label}>
            <i style={{ background: p.color }} />
            {p.label} · {Math.round((p.value / total) * 100)}%
          </span>
        ))}
      </div>
    </div>
  );
}

export function Stat({ label, value, hint, onClick }) {
  return (
    <div className="card stat" onClick={onClick} style={onClick ? { cursor: 'pointer' } : undefined}>
      <div className="label">{label}</div>
      <div className="value">{value}</div>
      {hint && <div className="hint">{hint}</div>}
    </div>
  );
}

export function delta(cur, prev) {
  if (prev === undefined || prev === 0) return undefined;
  const d = ((cur - prev) / prev) * 100;
  return `${d >= 0 ? '▲' : '▼'} ${Math.abs(d).toFixed(0)}% vs previous period`;
}

/** Smooth monotone-ish cubic path through points. */
function smoothPath(pts) {
  if (pts.length < 2) return pts.length ? `M${pts[0][0]},${pts[0][1]}` : '';
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const cx = (x0 + x1) / 2;
    d += `C${cx},${y0} ${cx},${y1} ${x1},${y1}`;
  }
  return d;
}

/**
 * Futuristic area chart: smooth glowing lines over soft gradient fills, with a
 * crosshair + tooltip. Series 0 is the "total", series 1 the "good" subset.
 */
export function AreaChart({ data, x, series, height = 240, format = (v) => fmtNum(v), label = 'Chart' }) {
  const ref = useRef(null);
  const [hover, setHover] = useState(null);
  const [W, setW] = useState(640);
  const uid = useRef(`ac${Math.random().toString(36).slice(2, 8)}`).current;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(Math.max(280, el.clientWidth)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const pad = { l: 34, r: 12, t: 12, b: 26 };
  const iw = W - pad.l - pad.r;
  const ih = height - pad.t - pad.b;
  const max = niceMax(Math.max(0, ...data.flatMap((d) => series.map((s) => Number(d[s.key] ?? 0)))));
  const step = data.length > 1 ? iw / (data.length - 1) : 0;
  const px = (i) => pad.l + (data.length > 1 ? step * i : iw / 2);
  const y = (v) => pad.t + ih - (v / max) * ih;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);
  const labelEvery = Math.ceil(data.length / Math.max(2, Math.floor(iw / 72)));
  const colors = ['var(--series-1)', 'var(--series-3)', 'var(--series-2)', 'var(--series-4)'];

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const rel = e.clientX - r.left - pad.l;
    setHover(Math.max(0, Math.min(data.length - 1, Math.round(rel / (step || 1)))));
  };

  const tipLeft = hover !== null ? Math.min(Math.max(px(hover), 70), W - 70) : 0;
  const tipTop = hover !== null ? y(Math.max(...series.map((s) => Number(data[hover][s.key] ?? 0)))) : 0;

  return (
    <div className="chart area-chart" ref={ref}>
      <svg width={W} height={height} viewBox={`0 0 ${W} ${height}`} role="img" aria-label={label} onMouseMove={onMove} onMouseLeave={() => setHover(null)}>
        <defs>
          {series.map((s, k) => (
            <linearGradient key={s.key} id={`${uid}-g${k}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={colors[k]} stopOpacity={k === 0 ? 0.32 : 0.22} />
              <stop offset="100%" stopColor={colors[k]} stopOpacity="0" />
            </linearGradient>
          ))}
          <filter id={`${uid}-glow`} x="-10%" y="-30%" width="120%" height="160%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g className="grid">
          {ticks.map((t) => (
            <line key={t} x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} strokeDasharray={t === 0 ? undefined : '3 5'} />
          ))}
        </g>
        <g className="axis">
          {ticks.map((t) => (
            <text key={t} x={pad.l - 8} y={y(t) + 4} textAnchor="end">
              {format(Math.round(t))}
            </text>
          ))}
          {data.map((d, i) =>
            i % labelEvery === 0 ? (
              <text key={i} x={px(i)} y={height - 6} textAnchor={i === 0 ? 'start' : 'middle'}>
                {shortDay(String(d[x]))}
              </text>
            ) : null,
          )}
        </g>
        {[...series].reverse().map((s, ri) => {
          const k = series.length - 1 - ri;
          const pts = data.map((d, i) => [px(i), y(Number(d[s.key] ?? 0))]);
          const line = smoothPath(pts);
          const area = pts.length > 1 ? `${line}L${pts[pts.length - 1][0]},${y(0)}L${pts[0][0]},${y(0)}Z` : '';
          return (
            <g key={s.key}>
              {area && <path d={area} fill={`url(#${uid}-g${k})`} />}
              <path d={line} fill="none" stroke={colors[k]} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" filter={`url(#${uid}-glow)`} />
            </g>
          );
        })}
        {hover !== null && (
          <g>
            <line x1={px(hover)} x2={px(hover)} y1={pad.t} y2={pad.t + ih} stroke="var(--border-strong)" strokeDasharray="4 4" />
            {series.map((s, k) => (
              <g key={s.key}>
                <circle cx={px(hover)} cy={y(Number(data[hover][s.key] ?? 0))} r={9} fill={colors[k]} opacity={0.18} />
                <circle cx={px(hover)} cy={y(Number(data[hover][s.key] ?? 0))} r={4.5} fill={colors[k]} stroke="var(--surface)" strokeWidth={2} />
              </g>
            ))}
          </g>
        )}
        <rect x={pad.l} y={pad.t} width={iw} height={ih} fill="transparent" />
      </svg>
      {hover !== null && (
        <div className="chart-tip" style={{ left: tipLeft, top: tipTop }}>
          <div className="fw-semibold" style={{ marginBottom: 4 }}>
            {shortDay(String(data[hover][x]))}
          </div>
          {series.map((s, k) => (
            <div key={s.key}>
              <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: 99, background: colors[k], marginRight: 6 }} />
              <span className="k">{s.label}</span> {format(Number(data[hover][s.key] ?? 0))}
            </div>
          ))}
          {series.length > 1 && Number(data[hover][series[0].key]) > 0 && (
            <div style={{ marginTop: 4 }}>
              <span className="k">Success rate</span> {Math.round((Number(data[hover][series[1].key] ?? 0) / Number(data[hover][series[0].key])) * 100)}%
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** Tiny trend line for KPI tiles. */
export function Sparkline({ values, color = 'var(--series-1)', width = 96, height = 32 }) {
  const id = useRef(`sp${Math.random().toString(36).slice(2, 8)}`).current;
  if (!values || values.length < 2) return null;
  const max = Math.max(1, ...values);
  const pts = values.map((v, i) => [(i / (values.length - 1)) * width, height - 3 - (v / max) * (height - 8)]);
  const line = smoothPath(pts);
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${line}L${width},${height}L0,${height}Z`} fill={`url(#${id})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
