"use client";

import shell from "./FigureShell.module.css";
import styles from "./HashVisualizer.module.css";
import { FigureShell, useFigureFrames } from "./FigureShell";
import { ArrowDefs, CellGlyph, cellStyle, glowFilter, inkVar, StateMark, stateVar, textWidth } from "./figure-svg";
import { hashEntities } from "./step-timeline";
import { HASH_META, type HashFrame, type HashMeta } from "@/lib/hash-visualizers";

type HashVisualizerProps = { algorithmId: string };

/**
 * ハッシュ表・ビット列の型(hash)。左にキーの一覧、右に表の行(表 1/2・ハッシュ関数 i)を並べ、
 * いま扱っているキーから、ハッシュ値が指すマスへ矢印を引く。追い出しの連鎖はマスからマスへの番号付きの矢印で示す。
 * 計算は src/lib/hash-visualizers.ts で行い、ここは描くだけ。
 */
export function HashVisualizer({ algorithmId }: HashVisualizerProps) {
  const meta = HASH_META[algorithmId];
  const figure = useFigureFrames<HashFrame>("hash", algorithmId, hashEntities);
  if (!meta) return null;
  return (
    <FigureShell figure={figure} chips={meta.chips} legend={meta.legend} placeholderHeight={220}>
      {({ frame, width, idPrefix }) => <HashSvg frame={frame} meta={meta} width={width} markerPrefix={idPrefix} />}
    </FigureShell>
  );
}

const KEY_GAP = 6;
/** 同じ行のマス同士をつなぐ弧の、マスの上辺からの高さ(行の見出しと重ならない範囲)。 */
const ARC_LIFT = 18;

function HashSvg({ frame, meta, width, markerPrefix }: { frame: HashFrame; meta: HashMeta; width: number; markerPrefix: string }) {
  // 幅に余裕があれば、キーと注記を 1 行に並べて縦を詰める(注記の長さで幅を変えると、再生中に図が揺れるので幅だけで決める)
  const oneLine = width >= 560;
  const keysW = oneLine ? Math.round(Math.min(190, Math.max(150, width * 0.26))) : Math.round(Math.min(150, Math.max(64, width * 0.18)));
  const KEY_H = oneLine ? 24 : 34;
  const ROUTE = width < 480 ? 18 : 26;
  const tableLeft = keysW + ROUTE;
  const maxSlots = Math.max(...frame.rows.map((r) => r.slots.length));
  const cw = Math.max(16, Math.min(48, Math.floor((width - tableLeft - 8) / maxSlots)));
  const svgW = Math.max(width, tableLeft + cw * maxSlots + 8);
  const ch = Math.round(Math.min(40, Math.max(26, cw)));
  const valueSize = cw >= 30 ? 12 : 10;

  // 行の縦の並び: 見出し | 矢印の通り道 | マス | 添字 | 注記 | 余白
  const LABEL_H = 18;
  const LANE_H = 14;
  const INDEX_H = 13;
  const NOTE_H = 14;
  const ROW_GAP = 14;
  const rowStep = LABEL_H + LANE_H + ch + INDEX_H + NOTE_H + ROW_GAP;
  const rowY = frame.rows.map((row, k) => {
    const label = 4 + k * rowStep;
    return { id: row.id, label, lane: label + LABEL_H + LANE_H / 2, cellTop: label + LABEL_H + LANE_H };
  });
  const rowsH = 4 + frame.rows.length * rowStep;
  const keysTop = 22;
  const keysH = keysTop + frame.keys.length * (KEY_H + KEY_GAP);
  const height = Math.max(rowsH, keysH) + 4;
  const rowById = new Map(rowY.map((r) => [r.id, r]));
  const slotX = (index: number) => tableLeft + index * cw;
  const keyY = (i: number) => keysTop + i * (KEY_H + KEY_GAP);

  const active = frame.keys.map((k, i) => ({ k, i })).filter(({ k }) => k.targets && k.targets.length > 0);
  const label = `${frame.description}。${frame.rows
    .map((r) => `${r.label}: ${r.slots.map((s) => (s.value === null ? "空" : String(s.value))).join(" ")}`)
    .join("。")}`;

  return (
    <svg className={shell.svg} width={svgW} height={height} viewBox={`0 0 ${svgW} ${height}`} role="img" aria-label={label}>
      <title>{label}</title>
      <ArrowDefs prefix={markerPrefix} />

      {/* キーの一覧 */}
      <text className={shell.svgCaption} x={0} y={14}>
        {meta.keysTitle}
      </text>
      {frame.keys.map((k, i) => {
        const ky = keyY(i);
        const fs = textWidth(k.key, 12) > keysW - 22 ? 10 : 12;
        return (
          <g key={k.id} className={shell.fade}>
            <rect
              className={styles.keyBox}
              x={0.5}
              y={ky + 0.5}
              width={keysW - 1}
              height={KEY_H}
              style={{ stroke: inkVar(k.state), fill: k.state === "idle" ? "transparent" : `color-mix(in srgb, ${stateVar(k.state)} 14%, transparent)`, filter: glowFilter(k.state, 3) }}
            />
            <StateMark x={9} y={ky + (oneLine ? KEY_H / 2 : 11)} state={k.state} r={3.5} />
            <text className={styles.keyText} x={18} y={ky + (oneLine ? KEY_H / 2 + 4.5 : 15)} style={{ fontSize: fs }}>
              {k.key}
            </text>
            {k.note ? (
              <text
                className={styles.keyNote}
                x={oneLine ? keysW - 6 : 6}
                y={ky + (oneLine ? KEY_H / 2 + 3.5 : 29)}
                textAnchor={oneLine ? "end" : "start"}
                textLength={(() => {
                  const room = oneLine ? keysW - 30 - textWidth(k.key, fs) : keysW - 10;
                  return textWidth(k.note, 9) > room ? Math.max(room, 20) : undefined;
                })()}
                lengthAdjust="spacingAndGlyphs"
              >
                {k.note}
              </text>
            ) : null}
          </g>
        );
      })}

      {/* 表の行 */}
      {frame.rows.map((row) => {
        const ry = rowById.get(row.id)!;
        return (
          <g key={row.id}>
            <text className={shell.svgCaption} x={tableLeft} y={ry.label + 12}>
              {row.label}
            </text>
            {row.slots.map((slot, i) => {
              const x = slotX(i);
              const empty = slot.value === null;
              const cell = cellStyle(slot.state, empty, 20);
              return (
                <g key={i}>
                  <rect
                    className={`${styles.slot} ${shell.fade}`}
                    x={x + 1.5}
                    y={ry.cellTop + 0.5}
                    width={cw - 3}
                    height={ch}
                    strokeDasharray={cell.dash}
                    style={cell.style}
                  />
                  {cell.tinted ? <CellGlyph x={x} top={ry.cellTop} width={cw} state={slot.state} /> : null}
                  <text
                    className={styles.slotValue}
                    x={x + cw / 2}
                    y={ry.cellTop + ch / 2 + valueSize * 0.36}
                    textAnchor="middle"
                    style={{ fontSize: valueSize, fill: slot.value === 0 && !cell.tinted ? "var(--color-text-muted)" : "var(--color-text)" }}
                  >
                    {empty ? "" : String(slot.value)}
                  </text>
                  <text className={styles.slotIndex} x={x + cw / 2} y={ry.cellTop + ch + 11} textAnchor="middle">
                    {i}
                  </text>
                  {slot.note ? (
                    <text className={styles.slotNote} x={x + cw / 2} y={ry.cellTop + ch + INDEX_H + 10} textAnchor="middle" style={{ fill: inkVar(slot.state) }}>
                      {slot.note}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </g>
        );
      })}

      {/* キー → マスの矢印(いま扱っているキーだけ)。表の行の上の通り道を通って、マスの上辺に刺す */}
      {active.flatMap(({ k, i }) =>
        (k.targets ?? []).map((t, ti) => {
          const ry = rowById.get(t.row);
          if (!ry) return null;
          const sx0 = keysW;
          const sy0 = keyY(i) + KEY_H / 2;
          const tx = slotX(t.index) + cw / 2;
          const lane = ry.lane + (ti - ((k.targets?.length ?? 1) - 1) / 2) * 2.5;
          const d = `M${sx0} ${sy0}C${sx0 + ROUTE * 0.7} ${sy0} ${tableLeft - ROUTE * 0.6} ${lane} ${tableLeft - 4} ${lane}L${tx - 4} ${lane}Q${tx} ${lane} ${tx} ${lane + 4}L${tx} ${ry.cellTop - 1}`;
          return (
            <path
              key={`a${k.id}-${ti}`}
              d={d}
              fill="none"
              markerEnd={`url(#${markerPrefix}-${t.state})`}
              style={{ stroke: inkVar(t.state), strokeWidth: 1.5, opacity: 0.9 }}
            />
          );
        }),
      )}

      {/* マス → マスの矢印(追い出しの連鎖) */}
      {frame.links.map((link, li) => {
        const a = rowById.get(link.from.row);
        const b = rowById.get(link.to.row);
        if (!a || !b) return null;
        const ax = slotX(link.from.index) + cw / 2;
        const bx = slotX(link.to.index) + cw / 2;
        // 同じ行のマス同士(ロビンフッドの押し出し・カッコウフィルタの同じスロットの行)は、行の上を弧でつなぐ
        const sameRow = b.cellTop === a.cellTop;
        const down = b.cellTop > a.cellTop;
        const ay = sameRow || !down ? a.cellTop : a.cellTop + ch;
        const by = sameRow ? b.cellTop - 1 : down ? b.cellTop - 1 : b.cellTop + ch + 1;
        const bend = sameRow ? -ARC_LIFT : down ? 26 : -26;
        const d = sameRow
          ? `M${ax} ${ay}C${ax} ${ay + bend} ${bx} ${ay + bend} ${bx} ${by}`
          : `M${ax} ${ay}C${ax} ${ay + bend} ${bx} ${by - bend} ${bx} ${by}`;
        const mx = (ax + bx) / 2;
        const my = sameRow ? ay - 12 : (ay + by) / 2;
        return (
          <g key={`l${li}`}>
            <path d={d} fill="none" markerEnd={`url(#${markerPrefix}-${link.state})`} style={{ stroke: inkVar(link.state), strokeWidth: 1.75 }} />
            {link.label ? (
              <g>
                <circle cx={mx} cy={my} r={sameRow ? 6 : 7} className={styles.linkBadge} style={{ stroke: inkVar(link.state) }} />
                <text x={mx} y={my + 3} textAnchor="middle" className={styles.linkText} style={{ fill: inkVar(link.state) }}>
                  {link.label}
                </text>
              </g>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
}
