import {
  coreColors,
  stateColors,
  type StateColorKey,
} from "@/lib/design-tokens";
import type { PlotFrame, PlotMeta } from "@/lib/plot";
import type { HashFrame } from "@/lib/hash";
import { rampColor, rampT, type FieldFrame, type FieldMeta } from "@/lib/field";
import {
  lowbit,
  type ArrayTreeFrame,
  type ArrayTreeMeta,
} from "@/lib/arraytree";

/**
 * カタログのライブプレビュー(小さな舞台)で、新しい図の型(plot・hash・field・arraytree)を描く。
 * 詳細ページの SVG を縮めるのではなく、小さくても形が分かるよう、線・マス・丸だけで描き直す(文字は描かない)。
 */
export type FigurePreview =
  | { kind: "plot"; frames: PlotFrame[]; meta: PlotMeta }
  | { kind: "hash"; frames: HashFrame[] }
  | { kind: "field"; frames: FieldFrame[]; meta: FieldMeta }
  | { kind: "arraytree"; frames: ArrayTreeFrame[]; meta: ArrayTreeMeta };

/** 種類ごとに別チャンクで読み込む。対応する id でなければ null。 */
export async function loadFigurePreview(
  id: string,
  thin: <T>(frames: T[]) => T[],
): Promise<FigurePreview | null> {
  const plot = await import("@/lib/plot-visualizers");
  if (id in plot.PLOT_VISUALIZERS)
    return {
      kind: "plot",
      frames: thin(plot.PLOT_VISUALIZERS[id]()),
      meta: plot.PLOT_META[id],
    };
  const hash = await import("@/lib/hash-visualizers");
  if (id in hash.HASH_VISUALIZERS)
    return { kind: "hash", frames: thin(hash.HASH_VISUALIZERS[id]()) };
  const field = await import("@/lib/field-visualizers");
  if (id in field.FIELD_VISUALIZERS)
    return {
      kind: "field",
      frames: thin(field.FIELD_VISUALIZERS[id]()),
      meta: field.FIELD_META[id],
    };
  const tree = await import("@/lib/arraytree-visualizers");
  if (id in tree.ARRAYTREE_VISUALIZERS)
    return {
      kind: "arraytree",
      frames: thin(tree.ARRAYTREE_VISUALIZERS[id]()),
      meta: tree.ARRAYTREE_META[id],
    };
  return null;
}

/** 値の入ったマス(状態なし)の塗り。空きのマス(bgSurface)より一段明るい。 */
const FILLED = "#2c313d";

/** 状態のあるマスの塗り。なければ、値の有無で FILLED か空き。 */
const cellFill = (state: StateColorKey | undefined, filled: boolean) =>
  state && state !== "idle" ? stateColors[state] : filled ? FILLED : coreColors.bgSurface;

const ink = (state: StateColorKey) =>
  state === "idle" ? coreColors.textMuted : stateColors[state];

function dot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

/** step 番目のフレームを (0, top)〜(width, height) に描く。 */
export function drawFigurePreview(
  ctx: CanvasRenderingContext2D,
  preview: FigurePreview,
  step: number,
  width: number,
  height: number,
  top: number,
) {
  const pad = 6;
  const w = width - pad * 2;
  const h = height - top - pad * 2;
  const y0 = top + pad;
  if (preview.kind === "plot") {
    const frame = preview.frames[step];
    const { x, y } = preview.meta;
    const sx = (v: number) => pad + ((v - x.min) / (x.max - x.min)) * w;
    const sy = (v: number) => y0 + h - ((v - y.min) / (y.max - y.min)) * h;
    ctx.save();
    ctx.beginPath();
    ctx.rect(pad, y0, w, h);
    ctx.clip();
    if (y.min < 0 && y.max > 0) {
      ctx.strokeStyle = stateColors.idle;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad, sy(0));
      ctx.lineTo(pad + w, sy(0));
      ctx.stroke();
    }
    for (const r of frame.ribbons) {
      if (r.points.length < 2) continue;
      ctx.fillStyle = ink(r.state);
      ctx.globalAlpha = 0.25;
      ctx.beginPath();
      r.points.forEach(([px, , hi], i) => (i === 0 ? ctx.moveTo(sx(px), sy(hi)) : ctx.lineTo(sx(px), sy(hi))));
      [...r.points].reverse().forEach(([px, lo]) => ctx.lineTo(sx(px), sy(lo)));
      ctx.closePath();
      ctx.fill();
    }
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 1.5;
    for (const c of frame.curves) {
      ctx.strokeStyle = c.state ? ink(c.state) : coreColors.text;
      ctx.beginPath();
      c.points.forEach(([px, py], i) =>
        i === 0 ? ctx.moveTo(sx(px), sy(py)) : ctx.lineTo(sx(px), sy(py)),
      );
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    for (const s of frame.segments) {
      const dx = s.to[0] - s.from[0];
      const dy = s.to[1] - s.from[1];
      const k = s.extend ? 50 : 0;
      ctx.strokeStyle = ink(s.state);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx(s.from[0] - dx * k), sy(s.from[1] - dy * k));
      ctx.lineTo(sx(s.to[0] + dx * k), sy(s.to[1] + dy * k));
      ctx.stroke();
    }
    for (const p of frame.points)
      dot(ctx, sx(p.x), sy(p.y), p.state === "idle" ? 2 : 3.5, ink(p.state));
    ctx.restore();
    return;
  }
  if (preview.kind === "hash") {
    const frame = preview.frames[step];
    const rows = frame.rows.length;
    const cols = Math.max(...frame.rows.map((r) => r.slots.length));
    const gap = 3;
    const cw = (w - gap * (cols - 1)) / cols;
    const ch = Math.min(cw * 1.4, (h - gap * (rows - 1)) / rows);
    const oy = y0 + (h - (ch * rows + gap * (rows - 1))) / 2;
    frame.rows.forEach((row, r) => {
      row.slots.forEach((slot, c) => {
        const x = pad + c * (cw + gap);
        const y = oy + r * (ch + gap);
        ctx.fillStyle = cellFill(slot.state, slot.value !== null && slot.value !== 0);
        ctx.fillRect(x, y, cw, ch);
      });
    });
    return;
  }
  if (preview.kind === "field") {
    const frame = preview.frames[step];
    const rows = frame.values.length;
    const cols = frame.values[0]?.length ?? 1;
    const margin = frame.arrows.length > 0 ? 1.3 : 0; // 格子点の矢印が外へはみ出す分
    const cell = Math.min(w / (cols + margin * 2), h / (rows + margin * 2));
    const ox = pad + (w - cell * cols) / 2;
    const oy = y0 + (h - cell * rows) / 2;
    frame.values.forEach((row, r) =>
      row.forEach((v, c) => {
        ctx.fillStyle =
          v === null
            ? coreColors.bgSurface
            : rampColor(rampT(v, preview.meta.range));
        ctx.fillRect(
          ox + c * cell + 0.5,
          oy + r * cell + 0.5,
          cell - 1,
          cell - 1,
        );
      }),
    );
    ctx.lineWidth = 1.5;
    for (const o of frame.outlines) {
      ctx.strokeStyle = stateColors[o.state];
      ctx.strokeRect(
        ox + o.c * cell + 1,
        oy + o.r * cell + 1,
        cell - 2,
        cell - 2,
      );
    }
    for (const a of frame.arrows) {
      ctx.strokeStyle = ink(a.state);
      ctx.beginPath();
      ctx.moveTo(ox + a.x * cell, oy + a.y * cell);
      ctx.lineTo(ox + (a.x + a.dx) * cell, oy + (a.y + a.dy) * cell);
      ctx.stroke();
    }
    return;
  }
  const frame = preview.frames[step];
  const n = frame.values.length;
  const cw = w / n;
  const ch = Math.min(18, h * 0.22);
  const arrayY = y0 + h - ch;
  frame.values.forEach((v, i) => {
    ctx.fillStyle = cellFill(frame.states[i], v !== null);
    ctx.fillRect(pad + i * cw + 1, arrayY, cw - 2, ch);
  });
  // 添えた行(取り出した順など)は、配列のすぐ上に細く並べる
  const extra = frame.rows[0];
  const extraH = extra ? Math.min(10, ch * 0.6) : 0;
  if (extra) {
    extra.values.forEach((v, i) => {
      ctx.fillStyle = cellFill(extra.states?.[i], v !== null);
      ctx.fillRect(pad + i * cw + 1, arrayY - extraH - 4, cw - 2, extraH);
    });
  }
  const treeH = arrayY - y0 - 8 - (extra ? extraH + 4 : 0);
  if (preview.meta.layout === "heap") {
    const size = frame.heapSize ?? n;
    const depth = Math.floor(Math.log2(n)) + 1;
    const at = (i: number) => {
      const d = Math.floor(Math.log2(i + 1));
      const k = i - (2 ** d - 1);
      return {
        x: pad + ((k + 0.5) / 2 ** d) * w,
        y: y0 + 6 + (d / Math.max(depth - 1, 1)) * (treeH - 12),
      };
    };
    ctx.strokeStyle = stateColors.idle;
    ctx.lineWidth = 1.25;
    for (let i = 1; i < size; i++) {
      const a = at((i - 1) >> 1);
      const b = at(i);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    for (let i = 0; i < size; i++) {
      const st = frame.states[i];
      const { x, y } = at(i);
      dot(
        ctx,
        x,
        y,
        Math.min(7, cw * 0.25),
        st && st !== "idle" ? stateColors[st] : coreColors.textMuted,
      );
    }
    return;
  }
  const levels = Math.floor(Math.log2(n)) + 1;
  const bh = Math.max(3, treeH / levels - 3);
  for (let i = 1; i <= n; i++) {
    const lb = lowbit(i);
    const lvl = Math.log2(lb);
    const st = frame.states[i - 1];
    ctx.fillStyle = cellFill(st, true);
    ctx.fillRect(
      pad + (i - lb) * cw + 2,
      y0 + (levels - 1 - lvl) * (bh + 3),
      lb * cw - 4,
      bh,
    );
  }
}
