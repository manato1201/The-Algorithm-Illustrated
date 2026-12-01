"use client";

import { useId, useMemo } from "react";
import shell from "./FigureShell.module.css";
import styles from "./FieldVisualizer.module.css";
import { FigureShell } from "./FigureShell";
import { ArrowDefs, glowFilter, inkVar, StateMark, stateVar, useStageSize } from "./figure-svg";
import { buildStepKinds, fieldEntities } from "./step-timeline";
import { useStepPlayer } from "./useStepPlayer";
import { useWorkerFrames } from "./useWorkerFrames";
import { readableTextColor } from "@/lib/design-tokens";
import { FIELD_RAMP, rampColor, rampT } from "@/lib/field";
import { FIELD_META, type FieldFrame, type FieldMeta } from "@/lib/field-visualizers";
import type { WorkerRequest } from "@/workers/algorithm-worker";

type FieldVisualizerProps = { algorithmId: string };

/** マスに書く数値。小数の先頭の 0 を省いて短くする(−0.32 → −.32)。 */
function cellText(value: number, decimals: number): string {
  const s = value.toFixed(decimals);
  const trimmed = s.replace(/^(-?)0\./, "$1.");
  return trimmed === "-.00" || trimmed === "-.0" ? trimmed.slice(1) : trimmed.replace("-", "−");
}

/**
 * 画像のマスの型(field)。連続値の格子を濃淡のマスで描き(範囲はアルゴリズムごとに固定)、大きいマスには数値も書く。
 * その上に勾配の矢印・特徴点・選ばれたマスの枠・線を重ねる。計算は src/lib/field-visualizers.ts で行い、ここは描くだけ。
 */
export function FieldVisualizer({ algorithmId }: FieldVisualizerProps) {
  const meta = FIELD_META[algorithmId];
  const request = useMemo<WorkerRequest>(() => ({ kind: "field", algorithmId }), [algorithmId]);
  const { frames, isComputing } = useWorkerFrames<FieldFrame>(request);
  const player = useStepPlayer(frames.length);
  const stepKinds = useMemo(() => buildStepKinds(frames, fieldEntities), [frames]);
  const readoutRows = useMemo(() => Math.max(0, ...frames.map((f) => f.readout.length)), [frames]);
  const { ref: stageRef, probeRef, width: stageWidth, maxHeight: stageMaxHeight } = useStageSize();
  const markerPrefix = `field${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  if (!meta) return null;
  const frame = frames[player.stepIndex];
  const gradient = `linear-gradient(90deg, ${(meta.range.reverse ? [...FIELD_RAMP].reverse() : FIELD_RAMP).join(", ")})`;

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
      legendExtra={
        <div className={styles.ramp}>
          <span className={styles.rampLabel}>{meta.range.label}</span>
          <span className={styles.rampScale}>
            <span className={styles.rampEnd}>{Number(meta.range.min.toFixed(2))}</span>
            <span className={styles.rampBar} style={{ background: gradient }} aria-hidden="true" />
            <span className={styles.rampEnd}>{Number(meta.range.max.toFixed(2))}</span>
          </span>
          <span className={styles.rampNote}>点線のマス = まだ計算していない</span>
        </div>
      }
    >
      <div ref={stageRef} className={shell.stage}>
        <div ref={probeRef} className={shell.probe} aria-hidden="true" />
        {frame ? <FieldSvg frame={frame} meta={meta} width={stageWidth} maxHeight={stageMaxHeight} markerPrefix={markerPrefix} /> : <div style={{ height: 240 }} />}
      </div>
    </FigureShell>
  );
}

function FieldSvg({ frame, meta, width, maxHeight, markerPrefix }: { frame: FieldFrame; meta: FieldMeta; width: number; maxHeight: number; markerPrefix: string }) {
  const rows = frame.values.length;
  const cols = frame.values[0]?.length ?? 0;
  const hasNotes = !!frame.columnNotes;
  // 矢印が格子の外へはみ出す分(マスの単位)。その分だけ周りを空ける
  const spill = frame.arrows.reduce(
    (m, a) => Math.max(m, -(a.x + a.dx), a.x + a.dx - cols, -(a.y + a.dy), a.y + a.dy - rows, -a.x, -a.y),
    0,
  );
  const margin = spill > 0 ? spill + 0.3 : 0;
  const left = meta.yLabels ? 22 : 8;
  const top = 6;
  const xAxisH = meta.xLabels ? 16 : 0;
  const notesH = hasNotes ? 18 : 0;
  const bottomExtra = xAxisH + notesH + 6;
  const fitW = (width - left - 8) / (cols + margin * 2);
  const fitH = (maxHeight - 40 - bottomExtra) / (rows + margin * 2);
  const cell = Math.floor(Math.max(14, Math.min(48, fitW, Math.max(fitH, 22))));
  const gridW = cell * cols;
  const pad = Math.ceil(margin * cell);
  const svgW = Math.max(width, left + gridW + pad * 2 + 8);
  const ox = left + pad + Math.max(0, Math.floor((svgW - left - 8 - gridW - pad * 2) / 2));
  const height = top + pad * 2 + cell * rows + bottomExtra;
  const showValues = cell >= 30;
  const valueSize = cell >= 40 ? 11 : 9.5;
  const px = (x: number) => ox + x * cell;
  const py = (y: number) => top + pad + y * cell;
  const label = `${frame.description}。${rows}行×${cols}列のマス。`;
  // 枠: 同じ状態のマスがつながった領域の外周だけを描く(区画全体を囲むときも、マスごとの枠で埋まらない)。
  // 外側を状態色、内側を地の色で縁取り、どの濃淡の上でも見えるようにする。状態の印は領域ごとに左上の 1 つだけ
  const outlineKey = new Map(frame.outlines.map((o) => [`${o.r},${o.c}`, o.state]));
  const inset = 1.5;
  const outlineEdges = frame.outlines.flatMap((o) => {
    const same = (r: number, c: number) => outlineKey.get(`${r},${c}`) === o.state;
    const x0 = px(o.c);
    const y0 = py(o.r);
    const x1 = x0 + cell;
    const y1 = y0 + cell;
    const edges: { x1: number; y1: number; x2: number; y2: number; state: typeof o.state }[] = [];
    if (!same(o.r - 1, o.c)) edges.push({ x1: x0, y1: y0 + inset, x2: x1, y2: y0 + inset, state: o.state });
    if (!same(o.r + 1, o.c)) edges.push({ x1: x0, y1: y1 - inset, x2: x1, y2: y1 - inset, state: o.state });
    if (!same(o.r, o.c - 1)) edges.push({ x1: x0 + inset, y1: y0, x2: x0 + inset, y2: y1, state: o.state });
    if (!same(o.r, o.c + 1)) edges.push({ x1: x1 - inset, y1: y0, x2: x1 - inset, y2: y1, state: o.state });
    return edges;
  });
  const outlineMarks = frame.outlines.filter((o) => outlineKey.get(`${o.r - 1},${o.c}`) !== o.state && outlineKey.get(`${o.r},${o.c - 1}`) !== o.state);

  return (
    <svg className={shell.svg} width={svgW} height={height} viewBox={`0 0 ${svgW} ${height}`} role="img" aria-label={label}>
      <title>{label}</title>
      <ArrowDefs prefix={markerPrefix} />

      {/* 濃淡のマス */}
      {frame.values.map((row, r) =>
        row.map((v, c) => {
          const x = px(c);
          const y = py(r);
          if (v === null) {
            return <rect key={`${r},${c}`} className={styles.emptyCell} x={x + 0.5} y={y + 0.5} width={cell - 1} height={cell - 1} />;
          }
          const fill = rampColor(rampT(v, meta.range));
          return (
            <g key={`${r},${c}`}>
              <rect className={shell.fade} x={x} y={y} width={cell} height={cell} style={{ fill }} />
              {showValues ? (
                <text x={x + cell / 2} y={y + cell / 2 + valueSize * 0.36} textAnchor="middle" className={styles.cellValue} style={{ fontSize: valueSize, fill: readableTextColor(fill) }}>
                  {cellText(v, meta.decimals)}
                </text>
              ) : null}
            </g>
          );
        }),
      )}

      {/* 線(理想の線・隅からの差分など) */}
      {frame.lines.map((l, i) => (
        <line
          key={`ln${i}`}
          x1={px(l.x1)}
          y1={py(l.y1)}
          x2={px(l.x2)}
          y2={py(l.y2)}
          strokeDasharray={l.dashed ? "5 4" : undefined}
          className={styles.line}
          style={{ stroke: l.state === "idle" ? "var(--color-text)" : stateVar(l.state) }}
        />
      ))}

      {/* 選ばれたマスの枠: 外側を状態色、内側を地の色で縁取り、どの濃淡の上でも見えるようにする */}
      {outlineEdges.map((e, i) => (
        <g key={`o${i}`} style={{ filter: glowFilter(e.state, 2) }}>
          <line x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} className={styles.outlineInner} />
          <line x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} className={styles.outline} style={{ stroke: stateVar(e.state) }} />
        </g>
      ))}
      {cell >= 22
        ? outlineMarks.map((o) => <StateMark key={`om${o.r},${o.c}`} x={px(o.c) + 6} y={py(o.r) + 6} state={o.state} r={2.5} />)
        : null}

      {/* 矢印(勾配ベクトルなど) */}
      {frame.arrows.map((a, i) => (
        <g key={`ar${i}`} style={{ filter: glowFilter(a.state, 2) }}>
          <line x1={px(a.x)} y1={py(a.y)} x2={px(a.x + a.dx)} y2={py(a.y + a.dy)} className={styles.arrowHalo} />
          <line
            x1={px(a.x)}
            y1={py(a.y)}
            x2={px(a.x + a.dx)}
            y2={py(a.y + a.dy)}
            markerEnd={`url(#${markerPrefix}-${a.state})`}
            className={styles.arrow}
            style={{ stroke: inkVar(a.state) }}
          />
          <circle cx={px(a.x)} cy={py(a.y)} r={3} className={styles.arrowBase} style={{ stroke: inkVar(a.state) }} />
        </g>
      ))}

      {/* 点 */}
      {frame.points.map((p, i) => (
        <g key={`p${i}`}>
          <StateMark x={px(p.x)} y={py(p.y)} state={p.state} r={4.5} />
          {p.label ? (
            <text
              x={px(p.x)}
              y={py(p.y) - 9}
              textAnchor={p.x > cols / 2 ? "end" : "start"}
              className={styles.pointLabel}
              style={{ fill: inkVar(p.state) }}
            >
              {p.label}
            </text>
          ) : null}
        </g>
      ))}

      {/* 目盛り */}
      {meta.yLabels?.map((t, r) => (
        <text key={`yl${r}`} x={ox - 5} y={py(r) + cell / 2 + 3.5} textAnchor="end" className={styles.tick}>
          {t}
        </text>
      ))}
      {meta.xLabels?.map((t, c) => (
        <text key={`xl${c}`} x={px(c) + cell / 2} y={py(rows) + 12} textAnchor="middle" className={styles.tick}>
          {t}
        </text>
      ))}
      {hasNotes ? (
        <g>
          {meta.columnNotesLabel ? (
            <text x={ox - 5} y={py(rows) + xAxisH + 13} textAnchor="end" className={styles.noteLabel}>
              {meta.columnNotesLabel}
            </text>
          ) : null}
          {frame.columnNotes?.map((n, c) =>
            n === null ? null : (
              <text
                key={`n${c}`}
                x={px(c) + cell / 2}
                y={py(rows) + xAxisH + 13}
                textAnchor="middle"
                className={styles.note}
                textLength={n.length * 6 > cell - 2 ? cell - 2 : undefined}
                lengthAdjust="spacingAndGlyphs"
              >
                {n}
              </text>
            ),
          )}
        </g>
      ) : null}
    </svg>
  );
}
