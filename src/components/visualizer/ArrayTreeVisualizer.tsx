"use client";

import { useId, useMemo } from "react";
import shell from "./FigureShell.module.css";
import styles from "./ArrayTreeVisualizer.module.css";
import { FigureShell } from "./FigureShell";
import {
  ArrowDefs,
  glowFilter,
  inkVar,
  StateMark,
  stateVar,
  useStageSize,
} from "./figure-svg";
import { arrayTreeEntities, buildStepKinds } from "./step-timeline";
import { useStepPlayer } from "./useStepPlayer";
import { useWorkerFrames } from "./useWorkerFrames";
import { lowbit, type ArrayTreeRow } from "@/lib/arraytree";
import {
  ARRAYTREE_META,
  type ArrayTreeFrame,
  type ArrayTreeMeta,
} from "@/lib/arraytree-visualizers";
import type { StateColorKey } from "@/lib/design-tokens";
import type { WorkerRequest } from "@/workers/algorithm-worker";

type ArrayTreeVisualizerProps = { algorithmId: string };

/**
 * 配列と暗黙の木の型(arraytree)。下に配列(添字+値)、上に配列の添字が決める木を描く。
 * 二分ヒープは親子の線でつないだ木、Fenwick 木は各添字の受け持ち区間を帯で描く。
 * 計算は src/lib/arraytree-visualizers.ts で行い、ここは描くだけ。
 */
export function ArrayTreeVisualizer({ algorithmId }: ArrayTreeVisualizerProps) {
  const meta = ARRAYTREE_META[algorithmId];
  const request = useMemo<WorkerRequest>(
    () => ({ kind: "arraytree", algorithmId }),
    [algorithmId],
  );
  const { frames, isComputing } = useWorkerFrames<ArrayTreeFrame>(request);
  const player = useStepPlayer(frames.length);
  const stepKinds = useMemo(
    () => buildStepKinds(frames, arrayTreeEntities),
    [frames],
  );
  const readoutRows = useMemo(
    () => Math.max(0, ...frames.map((f) => f.readout.length)),
    [frames],
  );
  const { ref: stageRef, probeRef, width: stageWidth } = useStageSize();
  const markerPrefix = `atree${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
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
        {frame ? (
          <ArrayTreeSvg
            frame={frame}
            meta={meta}
            width={stageWidth}
            markerPrefix={markerPrefix}
          />
        ) : (
          <div style={{ height: 260 }} />
        )}
      </div>
    </FigureShell>
  );
}

const SIDE = 10;

type Cell = { value: number | string | null; state: StateColorKey | undefined };

/** 配列の 1 行(見出し・添字・マス)。 */
function ArrayRow({
  label,
  cells,
  x0,
  cw,
  top,
  ch,
  indexBase,
  showIndex,
  binary,
}: {
  label: string;
  cells: Cell[];
  x0: number;
  cw: number;
  top: number;
  ch: number;
  indexBase: number;
  showIndex: boolean;
  binary?: boolean;
}) {
  return (
    <g>
      <text className={styles.rowLabel} x={x0} y={top - (showIndex ? 16 : 5)}>
        {label}
      </text>
      {cells.map((cell, i) => {
        const x = x0 + i * cw;
        const state = cell.state;
        const tinted = !!state && state !== "idle";
        const empty = cell.value === null;
        return (
          <g key={i}>
            {showIndex ? (
              <text
                className={styles.index}
                x={x + cw / 2}
                y={top - 4}
                textAnchor="middle"
              >
                {binary && cw >= 48
                  ? `${i + indexBase}:${(i + indexBase).toString(2).padStart(4, "0")}`
                  : `[${i + indexBase}]`}
              </text>
            ) : null}
            <rect
              className={shell.fade}
              x={x + 1.5}
              y={top}
              width={cw - 3}
              height={ch}
              strokeDasharray={empty && !tinted ? "3 3" : undefined}
              style={{
                stroke: tinted
                  ? stateVar(state)
                  : empty
                    ? "var(--color-line)"
                    : "var(--color-text-muted)",
                strokeWidth: tinted ? 1.75 : 1,
                fill: tinted
                  ? `color-mix(in srgb, ${stateVar(state)} 22%, var(--color-bg-void))`
                  : empty
                    ? "transparent"
                    : "var(--color-bg-surface-2)",
                filter: tinted ? glowFilter(state, 3) : undefined,
              }}
            />
            {tinted && cw >= 30 ? (
              <StateMark x={x + 7} y={top + 6.5} state={state} r={2.5} />
            ) : null}
            <text
              className={styles.cellValue}
              x={x + cw / 2}
              y={top + ch / 2 + 4.5}
              textAnchor="middle"
            >
              {empty ? "" : String(cell.value)}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function extraRows(
  rows: readonly ArrayTreeRow[],
  x0: number,
  cw: number,
  startTop: number,
  ch: number,
) {
  return rows.map((row, k) => (
    <ArrayRow
      key={row.id}
      label={row.label}
      cells={row.values.map((v, i) => ({ value: v, state: row.states?.[i] }))}
      x0={x0}
      cw={cw}
      top={startTop + k * (ch + 24)}
      ch={ch}
      indexBase={0}
      showIndex={false}
    />
  ));
}

function ArrayTreeSvg({
  frame,
  meta,
  width,
  markerPrefix,
}: {
  frame: ArrayTreeFrame;
  meta: ArrayTreeMeta;
  width: number;
  markerPrefix: string;
}) {
  const n = frame.values.length;
  const cw = Math.max(26, Math.min(60, Math.floor((width - SIDE * 2) / n)));
  const svgW = Math.max(width, cw * n + SIDE * 2);
  const x0 = Math.floor((svgW - cw * n) / 2);
  const ch = 34;
  const label = `${frame.description}。配列: ${frame.values.map((v) => (v === null ? "空" : v)).join(", ")}`;
  const cells: Cell[] = frame.values.map((v, i) => ({
    value: v,
    state: frame.states[i],
  }));
  const extraH = frame.rows.length * (ch + 24);

  if (meta.layout === "heap") {
    const size = frame.heapSize ?? n;
    const depth = Math.floor(Math.log2(n)) + 1;
    const levelH = 58;
    const r = Math.max(13, Math.min(19, cw * 0.36));
    const treeTop = 8 + r;
    const nodeAt = (i: number) => {
      const d = Math.floor(Math.log2(i + 1));
      const k = i - (2 ** d - 1);
      return { x: x0 + ((k + 0.5) / 2 ** d) * cw * n, y: treeTop + d * levelH };
    };
    const arrayTop = treeTop + (depth - 1) * levelH + r + 42;
    const height = arrayTop + ch + 30 + extraH;
    const edgeState = new Map(
      frame.edges.map((e) => [`${e.parent}-${e.child}`, e.state]),
    );
    return (
      <svg
        className={shell.svg}
        width={svgW}
        height={height}
        viewBox={`0 0 ${svgW} ${height}`}
        role="img"
        aria-label={label}
      >
        <title>{label}</title>
        {/* 親子の線 */}
        {Array.from({ length: n }, (_, i) => i)
          .filter((i) => i > 0)
          .map((i) => {
            const p = (i - 1) >> 1;
            const a = nodeAt(p);
            const b = nodeAt(i);
            const st = edgeState.get(`${p}-${i}`);
            const live = i < size;
            return (
              <line
                key={`e${i}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                className={shell.fade}
                strokeDasharray={live ? undefined : "2 4"}
                style={{
                  stroke: st
                    ? stateVar(st)
                    : live
                      ? "var(--color-text-muted)"
                      : "var(--color-line)",
                  strokeWidth: st ? 3 : 1.25,
                  opacity: live || st ? 1 : 0.7,
                  filter: st ? glowFilter(st, 3) : undefined,
                }}
              />
            );
          })}
        {/* 節点(木の中の要素。空きは点線の丸) */}
        {Array.from({ length: n }, (_, i) => {
          const { x, y } = nodeAt(i);
          const st = frame.states[i];
          const tinted = !!st && st !== "idle";
          const live = i < size && frame.values[i] !== null;
          return (
            <g key={`n${i}`}>
              <circle
                cx={x}
                cy={y}
                r={r}
                className={shell.fade}
                strokeDasharray={live ? undefined : "3 3"}
                style={{
                  stroke: tinted
                    ? stateVar(st)
                    : live
                      ? "var(--color-text-muted)"
                      : "var(--color-line)",
                  strokeWidth: tinted ? 2 : 1.25,
                  fill: tinted
                    ? `color-mix(in srgb, ${stateVar(st)} 24%, var(--color-bg-void))`
                    : live
                      ? "var(--color-bg-surface-2)"
                      : "transparent",
                  filter: tinted ? glowFilter(st, 4) : undefined,
                }}
              />
              {live ? (
                <text
                  className={styles.nodeValue}
                  x={x}
                  y={y + 4.5}
                  textAnchor="middle"
                >
                  {frame.values[i]}
                </text>
              ) : null}
              <text
                className={styles.nodeIndex}
                x={x + r + 3}
                y={y - r + 6}
                textAnchor="start"
              >
                [{i}]
              </text>
              {tinted ? (
                <StateMark x={x - r - 2} y={y - r + 2} state={st} r={3} />
              ) : null}
            </g>
          );
        })}
        <ArrayRow
          label={meta.arrayLabel}
          cells={cells}
          x0={x0}
          cw={cw}
          top={arrayTop}
          ch={ch}
          indexBase={meta.indexBase}
          showIndex
        />
        {/* 木の中にある範囲(heapSize)の右端に区切り */}
        {size < n ? (
          <line
            className={styles.sizeBar}
            x1={x0 + size * cw}
            x2={x0 + size * cw}
            y1={arrayTop - 6}
            y2={arrayTop + ch + 6}
          />
        ) : null}
        {extraRows(frame.rows, x0, cw, arrayTop + ch + 34, ch)}
      </svg>
    );
  }

  // ---- Fenwick: 受け持ち区間の帯(上ほど広い) → 辿る矢印の通り道 → T[i] → 元の a[i] ----
  const levels = Math.floor(Math.log2(n)) + 1;
  const bandH = 22;
  const bandGap = 5;
  const bandsTop = 6;
  const laneTop = bandsTop + levels * (bandH + bandGap);
  const laneH = 30;
  const arrayTop = laneTop + laneH + 26;
  const height = arrayTop + ch + 30 + extraH;
  const pathSet = new Set(frame.path);
  const pathColor: StateColorKey =
    frame.path.length > 0
      ? (frame.states[frame.path[frame.path.length - 1]] ?? "pivot")
      : "pivot";
  return (
    <svg
      className={shell.svg}
      width={svgW}
      height={height}
      viewBox={`0 0 ${svgW} ${height}`}
      role="img"
      aria-label={label}
    >
      <title>{label}</title>
      <ArrowDefs prefix={markerPrefix} />
      {Array.from({ length: n }, (_, p) => {
        const i = p + 1;
        const lb = lowbit(i);
        const lvl = Math.log2(lb);
        const y = bandsTop + (levels - 1 - lvl) * (bandH + bandGap);
        const x = x0 + (i - lb) * cw;
        const w = lb * cw;
        const st = frame.states[p];
        const tinted = !!st && st !== "idle";
        const text =
          w >= 110
            ? `T[${i}] = a(${i - lb}, ${i}]`
            : w >= 44
              ? `T[${i}]`
              : `${i}`;
        return (
          <g key={`b${i}`}>
            <rect
              className={shell.fade}
              x={x + 2}
              y={y}
              width={w - 4}
              height={bandH}
              style={{
                stroke: tinted ? stateVar(st) : "var(--ascii-frame)",
                strokeWidth: tinted ? 1.75 : 1,
                strokeDasharray: tinted ? undefined : "3 3",
                fill: tinted
                  ? `color-mix(in srgb, ${stateVar(st)} ${pathSet.has(p) ? 26 : 18}%, var(--color-bg-void))`
                  : "transparent",
                filter: tinted ? glowFilter(st, 3) : undefined,
              }}
            />
            <text
              className={styles.bandText}
              x={x + 7}
              y={y + bandH / 2 + 3.5}
              style={{
                fill: tinted ? "var(--color-text)" : "var(--color-text-muted)",
              }}
            >
              {text}
            </text>
            {/* 帯の右端(=添字 i)から配列のマスへ下ろす細い線 */}
            <line
              className={styles.bandDrop}
              x1={x + w - 2.5}
              x2={x + w - 2.5}
              y1={y + bandH}
              y2={laneTop}
            />
          </g>
        );
      })}
      {/* 辿った添字の順の矢印(更新は右へ、問い合わせは左へ) */}
      {frame.path.slice(1).map((to, k) => {
        const from = frame.path[k];
        const ax = x0 + from * cw + cw / 2;
        const bx = x0 + to * cw + cw / 2;
        const y = laneTop + laneH - 4;
        const lift = Math.min(laneH - 6, 8 + Math.abs(to - from) * 3);
        return (
          <path
            key={`p${k}`}
            d={`M${ax} ${y}C${ax} ${y - lift} ${bx} ${y - lift} ${bx} ${y}`}
            fill="none"
            markerEnd={`url(#${markerPrefix}-${pathColor})`}
            style={{ stroke: inkVar(pathColor), strokeWidth: 1.75 }}
          />
        );
      })}
      <ArrayRow
        label={meta.arrayLabel}
        cells={cells}
        x0={x0}
        cw={cw}
        top={arrayTop}
        ch={ch}
        indexBase={meta.indexBase}
        showIndex
        binary
      />
      {extraRows(frame.rows, x0, cw, arrayTop + ch + 34, ch)}
    </svg>
  );
}
