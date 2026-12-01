"use client";

import { useId, useMemo } from "react";
import shell from "./FigureShell.module.css";
import styles from "./PlotVisualizer.module.css";
import { FigureShell } from "./FigureShell";
import { ArrowDefs, glowFilter, inkVar, niceTicks, overlaps, StateMark, stateVar, textWidth, tickText, useStageSize, type Box } from "./figure-svg";
import { buildStepKinds, plotEntities } from "./step-timeline";
import { useStepPlayer } from "./useStepPlayer";
import { useWorkerFrames } from "./useWorkerFrames";
import { PLOT_META, type PlotFrame, type PlotMeta } from "@/lib/plot-visualizers";
import type { PlotAxis, PlotPanelMeta, PlotPanelFrame, PlotXY } from "@/lib/plot";
import type { StateColorKey } from "@/lib/design-tokens";
import type { WorkerRequest } from "@/workers/algorithm-worker";

const PAD = { left: 46, right: 14, top: 14, bottom: 34 };
/** 状態の優先順(ラベルが重なったとき、先に置くもの)。 */
const LABEL_PRIORITY: Record<StateColorKey, number> = { settled: 0, swapping: 1, pivot: 2, comparing: 3, idle: 4 };

type Scale = (v: number) => number;

function linearScale(axis: PlotAxis, from: number, to: number): Scale {
  if (axis.scale === "log") {
    const a = Math.log10(axis.min);
    const b = Math.log10(axis.max);
    return (v) => from + ((Math.log10(Math.max(v, axis.min)) - a) / (b - a)) * (to - from);
  }
  return (v) => from + ((v - axis.min) / (axis.max - axis.min)) * (to - from);
}

/** 直線 (p, q) を、表示範囲の四角形で切った線分(Liang–Barsky)。extend なら両方向に伸ばす。 */
function clipLine(p: PlotXY, q: PlotXY, extend: boolean, x: PlotAxis, y: PlotAxis): [PlotXY, PlotXY] | null {
  const dx = q[0] - p[0];
  const dy = q[1] - p[1];
  let t0 = extend ? -Infinity : 0;
  let t1 = extend ? Infinity : 1;
  const edges: [number, number][] = [
    [-dx, p[0] - x.min],
    [dx, x.max - p[0]],
    [-dy, p[1] - y.min],
    [dy, y.max - p[1]],
  ];
  for (const [pp, qq] of edges) {
    if (pp === 0) {
      if (qq < 0) return null;
      continue;
    }
    const r = qq / pp;
    if (pp < 0) t0 = Math.max(t0, r);
    else t1 = Math.min(t1, r);
  }
  if (!Number.isFinite(t0) || !Number.isFinite(t1) || t0 > t1) return null;
  return [
    [p[0] + t0 * dx, p[1] + t0 * dy],
    [p[0] + t1 * dx, p[1] + t1 * dy],
  ];
}

function path(points: readonly PlotXY[], sx: Scale, sy: Scale): string {
  return points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${sx(x).toFixed(1)} ${sy(y).toFixed(1)}`).join("");
}

type PlotVisualizerProps = { algorithmId: string };

/**
 * 関数のグラフの型(plot)。連続した x 軸の上に曲線・点・接線などを描き、下に反復ごとの推移のパネルを並べる。
 * 軸の範囲はアルゴリズムごとに固定(PLOT_META)。計算は src/lib/plot-visualizers.ts で行い、ここは描くだけ。
 */
export function PlotVisualizer({ algorithmId }: PlotVisualizerProps) {
  const meta = PLOT_META[algorithmId];
  const request = useMemo<WorkerRequest>(() => ({ kind: "plot", algorithmId }), [algorithmId]);
  const { frames, isComputing } = useWorkerFrames<PlotFrame>(request);
  const player = useStepPlayer(frames.length);
  const stepKinds = useMemo(() => buildStepKinds(frames, plotEntities), [frames]);
  const readoutRows = useMemo(() => Math.max(0, ...frames.map((f) => f.readout.length)), [frames]);
  const { ref: stageRef, probeRef, width: stageWidth, maxHeight: stageMaxHeight } = useStageSize();
  const markerPrefix = `plot${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  if (!meta) return null;
  const frame = frames[player.stepIndex];

  return (
    <FigureShell
      chips={meta.chips}
      stepKinds={stepKinds}
      frameCount={frames.length}
      player={player}
      isComputing={isComputing}
      description={frame?.description}
      readout={frame?.readout}
      readoutRows={readoutRows}
      legend={meta.legend}
    >
      <div ref={stageRef} className={shell.stage}>
        <div ref={probeRef} className={shell.probe} aria-hidden="true" />
        {frame ? <PlotSvg frame={frame} meta={meta} width={stageWidth} maxHeight={stageMaxHeight} markerPrefix={markerPrefix} /> : <div style={{ height: 260 }} />}
      </div>
    </FigureShell>
  );
}

function PlotSvg({ frame, meta, width, maxHeight, markerPrefix }: { frame: PlotFrame; meta: PlotMeta; width: number; maxHeight: number; markerPrefix: string }) {
  const narrow = width < 480;
  const panelH = narrow ? 92 : 104;
  // 系列の凡例が題名の行に入りきらないパネルは、凡例の行(14px)を足す
  const legendRows = meta.panels.map((pm) => {
    const series = frame.panels.find((p) => p.id === pm.id)?.series ?? [];
    return series.length > 1 && !legendInline(pm.title, series, width);
  });
  const panelTops = meta.panels.map((_, i) => legendRows.slice(0, i).reduce((sum, extra) => sum + panelH + (extra ? LEGEND_ROW : 0), 0));
  const panelsH = meta.panels.length * panelH + legendRows.filter(Boolean).length * LEGEND_ROW;
  const mainH = Math.round(Math.max(170, Math.min(narrow ? width * 0.72 : width * 0.5, 330, maxHeight - panelsH - 40)));
  const height = mainH + panelsH;
  const left = PAD.left;
  const right = width - PAD.right;
  const top = PAD.top;
  const bottom = mainH - PAD.bottom;
  const sx = linearScale(meta.x, left, right);
  const sy = linearScale(meta.y, bottom, top);
  const clipId = `${markerPrefix}-clip`;
  const xTicks = niceTicks(meta.x.min, meta.x.max, narrow ? 4 : 7);
  const yTicks = niceTicks(meta.y.min, meta.y.max, 5);
  const zeroInY = meta.y.min < 0 && meta.y.max > 0;
  const zeroInX = meta.x.min < 0 && meta.x.max > 0;

  // ラベルの重なりを避ける: 優先順の高いものから置き、重なるものは省く
  const placed: Box[] = [];
  const markerLabels = frame.markers.map((m, i) => {
    const mx = sx(m.x);
    const w = textWidth(m.label, 10) + 8;
    const onRight = mx + w + 4 < right;
    const l = onRight ? mx + 4 : mx - 4 - w;
    const y = top + 4 + i * 16;
    placed.push({ l, r: l + w, t: y, b: y + 14 });
    return { ...m, mx, l, w, y };
  });

  const pointLabels = [...frame.points]
    .filter((p) => p.label)
    .sort((a, b) => LABEL_PRIORITY[a.state] - LABEL_PRIORITY[b.state])
    .map((p) => {
      const px = sx(p.x);
      const py = sy(p.y);
      // 過去の反復の点(待機)は、ほかの点と近ければ名前を省く(収束すると点が重なるため)
      if (p.state === "idle" && frame.points.some((o) => o.id !== p.id && Math.abs(sx(o.x) - px) < 18 && Math.abs(sy(o.y) - py) < 18)) return null;
      const text = p.label as string;
      const w = textWidth(text, 11);
      const candidates = [
        { x: px + 8, y: py - 9, anchor: "start" as const },
        { x: px - 8, y: py - 9, anchor: "end" as const },
        { x: px + 8, y: py + 16, anchor: "start" as const },
        { x: px - 8, y: py + 16, anchor: "end" as const },
      ];
      for (const c of candidates) {
        const l = c.anchor === "start" ? c.x : c.x - w;
        const box = { l, r: l + w, t: c.y - 10, b: c.y + 2 };
        if (box.l < left + 2 || box.r > right - 2 || box.t < top || box.b > bottom) continue;
        if (overlaps(box, placed)) continue;
        placed.push(box);
        return { id: p.id, text, state: p.state, ...c };
      }
      return null;
    })
    .filter((v) => v !== null);
  const label = `${frame.description}。${frame.readout.map((r) => `${r.label} ${r.value}`).join("、")}`;

  return (
    <svg className={shell.svg} width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
      <title>{label}</title>
      <ArrowDefs prefix={markerPrefix} />
      <defs>
        <clipPath id={clipId}>
          <rect x={left} y={top} width={right - left} height={bottom - top} />
        </clipPath>
      </defs>

      {/* 目盛りと格子 */}
      <g className={styles.grid}>
        {xTicks.map((t) => (
          <line key={`gx${t}`} x1={sx(t)} x2={sx(t)} y1={top} y2={bottom} />
        ))}
        {yTicks.map((t) => (
          <line key={`gy${t}`} x1={left} x2={right} y1={sy(t)} y2={sy(t)} />
        ))}
      </g>
      <rect className={styles.frameRect} x={left} y={top} width={right - left} height={bottom - top} />
      {zeroInY ? <line className={styles.axis} x1={left} x2={right} y1={sy(0)} y2={sy(0)} /> : null}
      {zeroInX ? <line className={styles.axis} x1={sx(0)} x2={sx(0)} y1={top} y2={bottom} /> : null}
      <g className={styles.tickText}>
        {xTicks.map((t) => (
          <text key={`tx${t}`} x={sx(t)} y={bottom + 13} textAnchor="middle">
            {tickText(t)}
          </text>
        ))}
        {yTicks.map((t) => (
          <text key={`ty${t}`} x={left - 6} y={sy(t) + 3.5} textAnchor="end">
            {tickText(t)}
          </text>
        ))}
        <text className={styles.axisLabel} x={right} y={bottom + 27} textAnchor="end">
          {meta.x.label} →
        </text>
        <text className={styles.axisLabel} x={left + 4} y={top + 12} textAnchor="start">
          ↑ {meta.y.label}
        </text>
      </g>

      <g clipPath={`url(#${clipId})`}>
        {frame.bands.map((b) => (
          <g key={b.id}>
            <rect
              className={shell.fade}
              x={sx(Math.max(b.x0, meta.x.min))}
              y={top}
              width={Math.max(0, sx(Math.min(b.x1, meta.x.max)) - sx(Math.max(b.x0, meta.x.min)))}
              height={bottom - top}
              style={{ fill: stateVar(b.state), opacity: 0.14 }}
            />
            {b.label ? (
              <text className={styles.bandLabel} x={sx(Math.max(b.x0, meta.x.min)) + 4} y={bottom - 6} style={{ fill: inkVar(b.state) }}>
                {b.label}
              </text>
            ) : null}
          </g>
        ))}
        {frame.areas.map((a) => {
          const pts = a.points;
          if (pts.length < 2) return null;
          const d = `${path(pts, sx, sy)}L${sx(pts[pts.length - 1][0]).toFixed(1)} ${sy(0).toFixed(1)}L${sx(pts[0][0]).toFixed(1)} ${sy(0).toFixed(1)}Z`;
          return <path key={a.id} className={shell.fade} d={d} style={{ fill: stateVar(a.state), opacity: 0.22, stroke: inkVar(a.state), strokeOpacity: 0.6 }} />;
        })}
        {frame.curves.map((c) => (
          <path key={c.id} className={c.tone === "faint" ? styles.curveFaint : styles.curve} d={path(c.points, sx, sy)} />
        ))}
        {frame.segments.map((s) => {
          const clipped = clipLine(s.from, s.to, !!s.extend, meta.x, meta.y);
          if (!clipped) return null;
          const [p, q] = clipped;
          return (
            <line
              key={s.id}
              x1={sx(p[0])}
              y1={sy(p[1])}
              x2={sx(q[0])}
              y2={sy(q[1])}
              className={shell.fade}
              strokeDasharray={s.dashed ? "4 4" : undefined}
              style={{ stroke: inkVar(s.state), strokeWidth: s.extend ? 1.75 : 1.5, filter: glowFilter(s.state, 3) }}
            />
          );
        })}
        {markerLabels.map((m) => (
          <line key={m.id} x1={m.mx} x2={m.mx} y1={top} y2={bottom} strokeDasharray="2 4" style={{ stroke: inkVar(m.state), strokeWidth: 1.25 }} />
        ))}
      </g>

      {markerLabels.map((m) => (
        <g key={`ml${m.id}`}>
          <rect x={m.l} y={m.y} width={m.w} height={14} className={styles.labelBg} />
          <text x={m.l + 4} y={m.y + 10.5} className={styles.markerLabel} style={{ fill: inkVar(m.state) }}>
            {m.label}
          </text>
        </g>
      ))}

      {frame.points.map((p) => {
        const inside = p.x >= meta.x.min && p.x <= meta.x.max && p.y >= meta.y.min && p.y <= meta.y.max;
        if (!inside) return null;
        return (
          <g key={p.id} className={shell.move} style={{ transform: `translate(${sx(p.x)}px, ${sy(p.y)}px)` }}>
            <StateMark x={0} y={0} state={p.state} r={p.state === "idle" ? 4 : 5} />
          </g>
        );
      })}
      {pointLabels.map((l) => (
        <text key={`pl${l.id}`} x={l.x} y={l.y} textAnchor={l.anchor} className={styles.pointLabel} style={{ fill: inkVar(l.state) }}>
          {l.text}
        </text>
      ))}

      {meta.panels.map((pm, i) => {
        const pf = frame.panels.find((p) => p.id === pm.id);
        return pf ? <SeriesPanel key={pm.id} meta={pm} panel={pf} top={mainH + panelTops[i]} height={panelH + (legendRows[i] ? LEGEND_ROW : 0)} width={width} /> : null;
      })}
    </svg>
  );
}

const LEGEND_ROW = 14;
const legendWidth = (series: readonly { label: string }[]) => series.reduce((sum, s) => sum + textWidth(s.label, 10) + 22, 0);
function legendInline(title: string, series: readonly { label: string }[], width: number): boolean {
  return PAD.left + textWidth(title, 11) + 12 + legendWidth(series) <= width - PAD.right;
}

function SeriesPanel({ meta, panel, top, height, width }: { meta: PlotPanelMeta; panel: PlotPanelFrame; top: number; height: number; width: number }) {
  const left = PAD.left;
  const right = width - PAD.right;
  const inline = panel.series.length <= 1 || legendInline(meta.title, panel.series, width);
  const pTop = top + 22 + (inline ? 0 : LEGEND_ROW);
  const pBottom = top + height - 18;
  const n = Math.max(meta.count - 1, 1);
  const sx = (i: number) => left + (i / n) * (right - left);
  const sy = linearScale(meta.y, pBottom, pTop);
  const log = meta.y.scale === "log";
  const yTicks = log
    ? (() => {
        const a = Math.ceil(Math.log10(meta.y.min));
        const b = Math.floor(Math.log10(meta.y.max));
        const step = [1, 2, 4, 8, 16].find((st) => (b - a) / st <= 3) ?? 16;
        const out: number[] = [];
        for (let e = a; e <= b; e += step) out.push(10 ** e);
        return out;
      })()
    : [meta.y.min, meta.y.max];
  const xStep = Math.max(1, Math.ceil(meta.count / (width < 480 ? 6 : 12)));
  // 系列の凡例: 題名と同じ行の右寄せ。入りきらなければ、グラフの中の左上に置く
  const legendW = panel.series.length > 1 ? panel.series.reduce((sum, s) => sum + textWidth(s.label, 10) + 22, 0) : 0;
  const legendStart = inline ? right - legendW : left;
  const legendXs = panel.series.map((_, k) => legendStart + panel.series.slice(0, k).reduce((sum, s) => sum + textWidth(s.label, 10) + 22, 0));
  const legendY = inline ? top + 14 : top + 14 + LEGEND_ROW;
  return (
    <g>
      <text className={styles.panelTitle} x={left} y={top + 14}>
        {meta.title}
      </text>
      <rect className={styles.frameRect} x={left} y={pTop} width={right - left} height={pBottom - pTop} />
      {yTicks.map((t) => (
        <g key={t}>
          <line className={styles.gridLine} x1={left} x2={right} y1={sy(t)} y2={sy(t)} />
          <text className={styles.tickText} x={left - 6} y={sy(t) + 3.5} textAnchor="end">
            {log ? `1e${Math.round(Math.log10(t))}` : tickText(t)}
          </text>
        </g>
      ))}
      {Array.from({ length: meta.count }, (_, i) => i)
        .filter((i) => i % xStep === 0)
        .map((i) => (
          <text key={i} className={styles.tickText} x={sx(i)} y={pBottom + 12} textAnchor="middle">
            {i}
          </text>
        ))}
      <line className={styles.cursor} x1={sx(panel.current)} x2={sx(panel.current)} y1={pTop} y2={pBottom} />
      {panel.series.map((s) => {
        const pts = s.values.map((v, i) => (v === null ? null : ([sx(i), sy(v)] as const)));
        const d = pts.reduce((acc, p, i) => (p ? `${acc}${i === 0 || !pts[i - 1] ? "M" : "L"}${p[0].toFixed(1)} ${p[1].toFixed(1)}` : acc), "");
        const cur = pts[panel.current];
        return (
          <g key={s.id}>
            <path d={d} fill="none" style={{ stroke: inkVar(s.state), strokeWidth: 1.5, opacity: 0.9 }} />
            {pts.map((p, i) => (p && i !== panel.current ? <circle key={i} cx={p[0]} cy={p[1]} r={1.6} style={{ fill: inkVar(s.state) }} /> : null))}
            {cur ? <StateMark x={cur[0]} y={cur[1]} state={s.state} r={4} /> : null}
          </g>
        );
      })}
      {/* 系列の凡例(題名の行の右寄せ。入りきらなければ題名の下の行) */}
      {panel.series.length > 1
        ? panel.series.map((s, k) => {
            const x = legendXs[k];
            return (
              <g key={`lg${s.id}`}>
                <StateMark x={x + 4} y={legendY - 3.5} state={s.state} r={3.5} />
                <text className={styles.seriesLabel} x={x + 12} y={legendY}>
                  {s.label}
                </text>
              </g>
            );
          })
        : null}
    </g>
  );
}
