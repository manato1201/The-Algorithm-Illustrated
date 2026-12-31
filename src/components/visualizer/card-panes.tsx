"use client";

import type { ReactNode } from "react";
import shell from "./FigureShell.module.css";
import styles from "./CardVisualizer.module.css";
import { CellGlyph, cellStyle, glowFilter, inkVar, StateMark, stateVar, textWidth } from "./figure-svg";
import type { Mark, Pane, Shape } from "@/cards/kit";
import type { StateColorKey } from "@/lib/design-tokens";

/** カードの印と、サイト共通の状態色の対応。 */
export const MARK_TONE: Record<Mark | "i", StateColorKey> = { c: "comparing", s: "swapping", p: "pivot", d: "settled", i: "idle" };

// ---------------------------------------------------------------- 大きさ(全コマの最大)

export type Extent = { title: string; k: Pane["k"]; count: number; cols: number; text: number; deep: number; ptr: boolean; top: number; low: number; sub: boolean };
export function measure(panes: readonly Pane[]): Map<string, Extent> {
  const out = new Map<string, Extent>();
  const w = (v: unknown) => textWidth(v === null ? "" : String(v), 13);
  for (const p of panes) {
    const e = out.get(p.t) ?? { title: p.t, k: p.k, count: 0, cols: 0, text: 0, deep: 1, ptr: false, top: 0, low: 0, sub: false };
    if (p.k === "cells" || p.k === "bars") {
      e.count = Math.max(e.count, p.v.length); e.text = Math.max(e.text, ...p.v.map(w)); e.ptr ||= !!p.p;
      e.top = Math.max(e.top, ...p.v.map((v) => Number(v) || 0)); e.low = Math.min(e.low, ...p.v.map((v) => Number(v) || 0));
    } else if (p.k === "table" || p.k === "heat") {
      e.count = Math.max(e.count, p.v.length); e.cols = Math.max(e.cols, ...p.v.map((r) => r.length));
      e.text = Math.max(e.text, ...p.v.flat().map(w), ...(p.k === "table" ? (p.ch ?? []).map(w) : []));
      if (p.k === "table") e.top = Math.max(e.top, ...(p.rh ?? []).map(w));
    } else if (p.k === "graph") {
      e.count = Math.max(e.count, p.n.length); e.deep = Math.max(e.deep, new Set(p.n.map((n) => Math.round(n[2] * 50))).size); e.sub ||= !!p.sub;
      e.text = Math.max(e.text, ...p.n.map((n) => w(n[0])));
    } else if (p.k === "lanes") { e.count = Math.max(e.count, p.rows.length); e.top = Math.max(e.top, ...p.rows.map((r) => w(r[0]))); }
    else if (p.k === "seq") { e.count = Math.max(e.count, p.msg.length); }
    out.set(p.t, e);
  }
  return out;
}

// ---------------------------------------------------------------- 図の種類ごとの描画

const PAD = 10, HEAD = 20;
type ViewProps<K extends Pane["k"]> = { pane: Extract<Pane, { k: K }> | undefined; e: Extent; width: number; maxHeight: number; idPrefix: string };

export function PaneView(props: { pane: Pane | undefined; e: Extent; width: number; maxHeight: number; idPrefix: string }) {
  switch (props.e.k) {
    case "cells": return <CellsView {...(props as ViewProps<"cells">)} />;
    case "bars": return <BarsView {...(props as ViewProps<"bars">)} />;
    case "table": return <TableView {...(props as ViewProps<"table">)} />;
    case "heat": return <HeatView {...(props as ViewProps<"heat">)} />;
    case "graph": return <GraphView {...(props as ViewProps<"graph">)} />;
    case "plane": return <PlaneView {...(props as ViewProps<"plane">)} />;
    case "plot": return <PlaneView {...(props as unknown as ViewProps<"plane">)} />;
    case "lanes": return <LanesView {...(props as ViewProps<"lanes">)} />;
    case "seq": return <SeqView {...(props as ViewProps<"seq">)} />;
  }
}

/** 図 1 枚の枠。中身が枠より広いときは、縮めて収める。 */
function Frame({ title, width, inner = width, height, children }: { title: string; width: number; inner?: number; height: number; children: ReactNode }) {
  const scale = Math.min(1, width / inner);
  return (
    <svg className={shell.svg} width={width} height={height * scale} viewBox={`0 0 ${width / scale} ${height}`} aria-hidden="true">
      <text className={shell.svgCaption} x={PAD} y={14}>{title}</text>
      {children}
    </svg>
  );
}

const ptrLabels = (p: Record<string, number> | undefined) => {
  const at = new Map<number, string[]>();
  for (const [name, i] of Object.entries(p ?? {})) at.set(i, [...(at.get(i) ?? []), name]);
  return [...at];
};

function CellsView({ pane, e, width }: ViewProps<"cells">) {
  const cw = Math.min(width - PAD * 2, Math.max(28, e.text + 14));
  const per = Math.max(1, Math.floor((width - PAD * 2) / cw)), rows = Math.max(1, Math.ceil(e.count / per)), rowH = e.ptr ? 60 : 48;
  return (
    <Frame title={e.title} width={width} height={HEAD + rows * rowH + 4}>
      {pane?.v.length === 0 ? <text className={styles.none} x={PAD} y={HEAD + 28}>(空)</text> : null}
      {pane?.v.map((v, i) => {
        const x = PAD + (i % per) * cw, y = HEAD + 12 + Math.floor(i / per) * rowH, state = pane.m?.[i] ? MARK_TONE[pane.m[i]] : undefined, look = cellStyle(state, v === null, 22);
        return (
          <g key={i}>
            <text className={styles.tiny} x={x + cw / 2} y={y - 3} textAnchor="middle">{i}</text>
            <rect className={shell.fade} x={x + 1.5} y={y} width={cw - 3} height={30} strokeDasharray={look.dash} style={look.style} />
            {state ? <CellGlyph x={x} top={y} width={cw} state={state} /> : null}
            <text className={styles.value} x={x + cw / 2} y={y + 20} textAnchor="middle">{v ?? ""}</text>
          </g>
        );
      })}
      {ptrLabels(pane?.p).map(([i, names]) => (
        <text key={i} className={styles.ptr} x={PAD + (i % per) * cw + cw / 2} y={HEAD + 54 + Math.floor(i / per) * rowH} textAnchor="middle">↑{names.join("・")}</text>
      ))}
    </Frame>
  );
}

function BarsView({ pane, e, width }: ViewProps<"bars">) {
  const bw = Math.min(64, (width - PAD * 2) / Math.max(1, e.count)), H = 130, x0 = (width - bw * e.count) / 2, unit = H / (e.top - e.low || 1);
  // 負の値は、0 の線から下へ伸ばす
  const zero = HEAD + 22 + e.top * unit, base = HEAD + 22 + H + (e.low < 0 ? 16 : 0);
  return (
    <Frame title={e.title} width={width} height={base + (e.ptr ? 34 : 18)}>
      <line x1={PAD} x2={width - PAD} y1={zero} y2={zero} className={styles.axis} />
      {pane?.v.map((v, i) => {
        const n = Number(v) || 0, h = Math.max(2, Math.abs(n) * unit), tip = n < 0 ? zero : zero - h, x = x0 + i * bw, state = pane.m?.[i] ? MARK_TONE[pane.m[i]] : undefined, look = cellStyle(state, false, 45);
        return (
          <g key={i}>
            <rect className={shell.fade} x={x + bw * 0.12} y={tip} width={bw * 0.76} height={h} style={look.style} />
            {state && bw > 16 ? <StateMark x={x + bw / 2} y={tip - (bw > 20 && n >= 0 ? 19 : 7)} state={state} r={3} /> : null}
            {bw > 20 ? <text className={styles.value} x={x + bw / 2} y={n < 0 ? zero + h + 13 : tip - 4} textAnchor="middle" style={{ fontSize: Math.min(13, bw * 0.42) }}>{v}</text> : null}
            {bw > 14 ? <text className={styles.tiny} x={x + bw / 2} y={base + 12} textAnchor="middle">{i}</text> : null}
          </g>
        );
      })}
      {ptrLabels(pane?.p).map(([i, names]) => (
        <text key={i} className={styles.ptr} x={x0 + i * bw + bw / 2} y={base + 27} textAnchor="middle">↑{names.join("・")}</text>
      ))}
    </Frame>
  );
}

function TableView({ pane, e, width }: ViewProps<"table">) {
  const left = PAD + (e.top ? e.top + 10 : 0), cw = Math.max(26, e.text + 10, Math.min(64, (width - left - PAD) / Math.max(1, e.cols))), ch = 27, head = HEAD + 18;
  return (
    <Frame title={e.title} width={width} inner={left + cw * e.cols + PAD} height={head + ch * e.count + 8}>
      {pane?.ch?.map((h, c) => <text key={c} className={styles.header} x={left + cw * (c + 0.5)} y={head - 5} textAnchor="middle">{h}</text>)}
      {pane?.v.map((row, r) => (
        <g key={r}>
          {pane.rh?.[r] !== undefined ? <text className={styles.header} x={left - 7} y={head + ch * r + 18} textAnchor="end">{pane.rh[r]}</text> : null}
          {row.map((v, c) => {
            const m = pane.m?.[`${r},${c}`], state = m ? MARK_TONE[m] : undefined, look = cellStyle(state, v === null, 24);
            return (
              <g key={c}>
                <rect className={shell.fade} x={left + cw * c + 1} y={head + ch * r + 1} width={cw - 2} height={ch - 2} strokeDasharray={look.dash} style={look.style} />
                {state ? <CellGlyph x={left + cw * c - 1} top={head + ch * r - 1} width={cw} state={state} /> : null}
                <text className={styles.value} x={left + cw * (c + 0.5)} y={head + ch * r + 18.5} textAnchor="middle">{v ?? ""}</text>
              </g>
            );
          })}
        </g>
      ))}
    </Frame>
  );
}

function HeatView({ pane, e, width, maxHeight }: ViewProps<"heat">) {
  const s = Math.max(6, Math.min(44, (width - PAD * 2) / e.cols, Math.max(160, maxHeight - HEAD - 8) / e.count)), x0 = (width - s * e.cols) / 2, y0 = HEAD + 4;
  const span = pane && pane.hi > pane.lo ? pane.hi - pane.lo : 1;
  return (
    <Frame title={e.title} width={width} height={y0 + s * e.count + 8}>
      {pane?.v.map((row, r) => row.map((v, c) => {
        const m = pane.m?.[`${r},${c}`], t = Math.round(Math.max(0, Math.min(1, (v - pane.lo) / span)) * 88), x = x0 + c * s, y = y0 + r * s;
        return (
          <g key={`${r},${c}`}>
            <rect className={shell.fade} x={x + 0.5} y={y + 0.5} width={s - 1} height={s - 1} style={{ fill: `color-mix(in srgb, var(--color-text) ${t}%, var(--color-bg-surface-2))` }} />
            {m ? <rect x={x + 1.5} y={y + 1.5} width={s - 3} height={s - 3} fill="none" style={{ stroke: stateVar(MARK_TONE[m]), strokeWidth: 2 }} /> : null}
            {m && s >= 20 ? <StateMark x={x + s * 0.24} y={y + s * 0.24} state={MARK_TONE[m]} r={Math.min(3.5, s * 0.12)} /> : null}
            {s >= 25 ? <text x={x + s / 2} y={y + s / 2 + 4} textAnchor="middle" className={styles.tiny} style={{ fill: t > 50 ? "#06070a" : "var(--color-text)", fontSize: Math.min(12, s * 0.34) }}>{s < 36 ? Math.round(v * 10) / 10 : v}</text> : null}
          </g>
        );
      }))}
    </Frame>
  );
}

function GraphView({ pane, e, width, maxHeight }: ViewProps<"graph">) {
  const r = Math.max(e.count > 24 ? 9 : 14, Math.min(22, e.text / 2 + 5)), side = r + 26, H = Math.max(120, Math.min(e.deep <= 6 ? Math.max(e.deep * 64, e.count > 5 ? 200 : 150) : 300, Math.max(200, maxHeight - HEAD)));
  const W = Math.min(width - side * 2, H * 2.4), x0 = (width - W) / 2, y0 = HEAD + r + 6, foot = e.sub ? 16 : 0;
  const at = (i: number) => ({ x: x0 + pane!.n[i][1] * W, y: y0 + pane!.n[i][2] * H });
  const pair = new Set(pane?.e.map(([u, v]) => `${u},${v}`));
  return (
    <Frame title={e.title} width={width} height={y0 + H + r + 12 + foot}>
      {pane?.e.map(([u, v, label], i) => {
        const a = at(u), b = at(v), m = pane.em?.[i], ink = m ? stateVar(MARK_TONE[m]) : "var(--color-text-muted)", style = { stroke: ink, strokeWidth: m ? 2.75 : 1.25, filter: m ? glowFilter(MARK_TONE[m], 3) : undefined };
        if (u === v) return <g key={i}><circle cx={a.x} cy={a.y - r - 6} r={9} fill="none" style={style} />{label ? <text className={styles.edge} x={a.x + 14} y={a.y - r - 8}>{label}</text> : null}</g>;
        const len = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / len, uy = (b.y - a.y) / len, bend = pane.dir && pair.has(`${v},${u}`) ? 9 : 0, ox = -uy * bend, oy = ux * bend;
        const p1 = [a.x + ux * r + ox, a.y + uy * r + oy], tip = [b.x - ux * (r + 1) + ox, b.y - uy * (r + 1) + oy], mx = a.x + (b.x - a.x) * 0.5 + ox * 1.6, my = a.y + (b.y - a.y) * 0.5 + oy * 1.6, w = textWidth(label, 11) + 6;
        return (
          <g key={i}>
            <line className={shell.fade} x1={p1[0]} y1={p1[1]} x2={tip[0] - (pane.dir ? ux * 6 : 0)} y2={tip[1] - (pane.dir ? uy * 6 : 0)} style={style} />
            {pane.dir ? <path d={`M${tip[0]} ${tip[1]}L${tip[0] - ux * 9 - uy * 4.5} ${tip[1] - uy * 9 + ux * 4.5}L${tip[0] - ux * 9 + uy * 4.5} ${tip[1] - uy * 9 - ux * 4.5}Z`} style={{ fill: ink }} /> : null}
            {label ? <><rect x={mx - w / 2} y={my - 8} width={w} height={16} className={styles.edgeBack} /><text className={styles.edge} x={mx} y={my + 4} textAnchor="middle" style={m ? { fill: ink } : undefined}>{label}</text></> : null}
          </g>
        );
      })}
      {pane?.n.map(([name], i) => {
        const { x, y } = at(i), m = pane.nm?.[i], state = m ? MARK_TONE[m] : undefined, look = cellStyle(state, false, 28);
        return (
          <g key={i}>
            <circle className={shell.fade} cx={x} cy={y} r={r} style={look.style} />
            {state ? <StateMark x={x - r * 0.85} y={y - r * 0.85} state={state} r={3} /> : null}
            <text className={styles.value} x={x} y={y + 4.5} textAnchor="middle" style={{ fontSize: Math.min(13, (r * 2.1) / Math.max(1, textWidth(name, 1))) }}>{name}</text>
            {pane.sub?.[i] ? <text className={styles.sub} x={x} y={y + r + 13} textAnchor="middle">{pane.sub[i]}</text> : null}
          </g>
        );
      })}
    </Frame>
  );
}

const ticks = (lo: number, hi: number) => { const raw = (hi - lo) / 5 || 1, p = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 5, 10].map((k) => k * p).find((s) => s >= raw) ?? raw; const out: number[] = []; for (let k = Math.ceil(lo / step - 1e-9); k * step <= hi + 1e-9 * step; k++) out.push(Number((k * step).toPrecision(6))); return out; };

function PlaneView({ pane: got, e, width, maxHeight, idPrefix }: ViewProps<"plane">) {
  const pane = got as Extract<Pane, { k: "plane" | "plot" }> | undefined, plot = e.k === "plot";
  const [bx0, by0, bx1, by1] = pane?.box ?? [0, 0, 1, 1], bw = bx1 - bx0 || 1, bh = by1 - by0 || 1, L = plot ? 46 : 16, B = plot ? 22 : 14;
  const iw = width - L - 16, limit = Math.max(200, Math.min(380, maxHeight - HEAD - B));
  const sx = plot ? iw / bw : Math.min(iw / bw, limit / bh), ih = plot ? Math.min(220, limit) : Math.max(120, bh * sx), sy = plot ? ih / bh : sx;
  const ox = plot ? L : L + (iw - bw * sx) / 2, oy = HEAD + 8 + (plot ? ih : (ih + bh * sy) / 2);
  const X = (x: number) => ox + (x - bx0) * sx, Y = (y: number) => oy - (y - by0) * sy;
  const path = (p: number[][]) => p.map((q, i) => `${i ? "L" : "M"}${X(q[0]).toFixed(1)} ${Y(q[1]).toFixed(1)}`).join("");
  const draw = (g: Shape, i: number) => {
    const state = MARK_TONE[g.c], ink = inkVar(state), glow = glowFilter(state, 3);
    if (g.s === "poly") return <path key={i} d={`${path(g.p)}Z`} style={{ stroke: ink, strokeWidth: g.c === "i" ? 1.25 : 2, fill: `color-mix(in srgb, ${ink} ${g.c === "i" ? 8 : 18}%, transparent)`, filter: glow }} />;
    if (g.s === "line") return <path key={i} d={path(g.p)} fill="none" style={{ stroke: ink, strokeWidth: g.c === "i" ? 1.5 : 2.25, strokeLinejoin: "round", filter: g.p.length < 40 ? glow : undefined }} />;
    if (g.s === "circ") return <g key={i}>{g.p.map((q, k) => <circle key={k} cx={X(q[0])} cy={Y(q[1])} r={Math.max(1, q[2] * sx)} style={{ stroke: ink, strokeWidth: g.c === "i" ? 1.25 : 2, fill: `color-mix(in srgb, ${ink} 10%, transparent)` }} />)}</g>;
    if (g.s === "dot") return <g key={i}>{g.p.map((q, k) => <StateMark key={k} x={X(q[0])} y={Y(q[1])} state={state} r={g.p.length > 80 ? 2.5 : 4.5} />)}</g>;
    return <g key={i}>{g.p.map((q, k) => <text key={k} className={styles.label} x={X(q[0]) + 7} y={Y(q[1]) - 7}>{q[2]}</text>)}</g>;
  };
  return (
    <Frame title={e.title} width={width} height={HEAD + 8 + ih + B}>
      <clipPath id={`${idPrefix}-${e.title}`}><rect x={X(bx0) - 8} y={HEAD} width={bw * sx + 16} height={ih + 16} /></clipPath>
      {plot && pane ? (
        <g>
          {ticks(bx0, bx1).map((v) => <g key={`x${v}`}><line className={styles.grid} x1={X(v)} x2={X(v)} y1={Y(by1)} y2={Y(by0)} /><text className={styles.tiny} x={X(v)} y={Y(by0) + 13} textAnchor="middle">{v}</text></g>)}
          {ticks(by0, by1).map((v) => <g key={`y${v}`}><line className={styles.grid} x1={X(bx0)} x2={X(bx1)} y1={Y(v)} y2={Y(v)} /><text className={styles.tiny} x={X(bx0) - 6} y={Y(v) + 3} textAnchor="end">{v}</text></g>)}
        </g>
      ) : null}
      <g clipPath={`url(#${idPrefix}-${e.title})`}>{pane?.g.filter((g) => g.s !== "text").map(draw)}</g>
      {pane?.g.filter((g) => g.s === "text").map(draw)}
    </Frame>
  );
}

function LanesView({ pane, e, width }: ViewProps<"lanes">) {
  const left = PAD + Math.min(140, e.top + 10), W = width - left - PAD - 6, rh = 30, end = pane?.end ?? 1, X = (t: number) => left + (t / end) * W, base = HEAD + 4 + rh * e.count;
  return (
    <Frame title={e.title} width={width} height={base + 20}>
      {ticks(0, end).map((t) => <g key={t}><line className={styles.grid} x1={X(t)} x2={X(t)} y1={HEAD + 2} y2={base} /><text className={styles.tiny} x={X(t)} y={base + 12} textAnchor="middle">{t}</text></g>)}
      {pane?.rows.map(([name, segs], r) => (
        <g key={r}>
          <text className={styles.header} x={left - 8} y={HEAD + 4 + rh * r + 19} textAnchor="end">{name}</text>
          {segs.map(([a, b, label, c], i) => {
            const w = X(b) - X(a), look = cellStyle(MARK_TONE[c], false, 30);
            return (
              <g key={i}>
                <rect className={shell.fade} x={X(a) + 0.75} y={HEAD + 4 + rh * r + 3} width={Math.max(2, w - 1.5)} height={rh - 7} style={look.style} />
                {c !== "i" && w > 14 ? <CellGlyph x={X(a)} top={HEAD + 4 + rh * r + 3} width={w} state={MARK_TONE[c]} /> : null}
                {textWidth(label, 11) < w - 2 ? <text className={styles.seg} x={(X(a) + X(b)) / 2} y={HEAD + 4 + rh * r + 19} textAnchor="middle">{label}</text> : null}
              </g>
            );
          })}
        </g>
      ))}
      {pane?.now !== undefined ? <line className={styles.now} x1={X(pane.now)} x2={X(pane.now)} y1={HEAD} y2={base + 2} /> : null}
    </Frame>
  );
}

function SeqView({ pane, e, width }: ViewProps<"seq">) {
  const rh = 25, top = HEAD + 30, n = pane?.who.length ?? 1, X = (i: number) => PAD + ((i + 0.5) / n) * (width - PAD * 2), H = top + rh * e.count + 10;
  return (
    <Frame title={e.title} width={width} height={H}>
      {pane?.who.map((name, i) => <g key={i}><line className={styles.life} x1={X(i)} x2={X(i)} y1={top - 6} y2={H - 4} /><text className={styles.who} x={X(i)} y={top - 12} textAnchor="middle">{name}</text></g>)}
      {pane?.msg.map(([a, b, label, c], i) => {
        const y = top + rh * i + 14, ink = inkVar(MARK_TONE[c]), w = textWidth(label, 11) + 8;
        if (a === b) { const x = Math.max(w / 2 + 2, Math.min(width - w / 2 - 2, X(a))); return <g key={i}><rect x={x - w / 2} y={y - 11} width={w} height={17} style={{ ...cellStyle(MARK_TONE[c], false, 22).style }} /><text className={styles.seg} x={x} y={y + 2} textAnchor="middle">{label}</text></g>; }
        const s = Math.sign(X(b) - X(a)), mid = (X(a) + X(b)) / 2;
        return (
          <g key={i}>
            <line x1={X(a)} x2={X(b) - s * 7} y1={y} y2={y} style={{ stroke: ink, strokeWidth: c === "i" ? 1.25 : 2 }} />
            <path d={`M${X(b)} ${y}l${-s * 9} -4.500v9Z`} style={{ fill: ink }} />
            <rect className={styles.edgeBack} x={mid - w / 2} y={y - 14} width={w} height={13} />
            <text className={styles.seg} x={mid} y={y - 4} textAnchor="middle">{label}</text>
          </g>
        );
      })}
    </Frame>
  );
}
