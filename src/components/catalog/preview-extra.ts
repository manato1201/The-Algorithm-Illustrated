import { coreColors, stateColors, type StateColorKey } from "@/lib/design-tokens";
import type { DPFrame } from "@/lib/dp-visualizers";
import type { GraphDataset, GraphEdgeState, GraphFrame, GraphNodeState } from "@/lib/graph-visualizers";
import type {
  GeometryDataset,
  GeometryFrame,
  GeometryPointState,
  GeometrySegmentState,
} from "@/lib/geometry-visualizers";
import type { SignalFrame } from "@/lib/signal-math";
import type { StringMatchFrame, CharState } from "@/lib/string-visualizers";
import type { TreeFrame, TreeNodeState } from "@/lib/tree-visualizers";

/**
 * カタログのライブプレビュー(小さな舞台)で、動的計画法・グラフ・幾何・信号・木・文字列の図を描く。
 * 詳細ページの描画を縮めるのではなく、小さくても形が分かるよう、線・マス・丸だけで描き直す(文字は描かない)。
 * 種類ごとに別チャンクで読み込む(カタログのバンドルに可視化ロジックを抱え込まない)。
 */
export type ExtraPreview =
  | { kind: "dp"; frames: DPFrame[] }
  | { kind: "graph"; frames: GraphFrame[]; data: GraphDataset }
  | { kind: "geometry"; frames: GeometryFrame[]; data: GeometryDataset }
  | { kind: "signal"; frames: SignalFrame[] }
  | { kind: "tree"; frames: TreeFrame[] }
  | { kind: "string"; frames: StringMatchFrame[] };

export async function loadExtraPreview(
  id: string,
  thin: <T>(frames: T[]) => T[],
): Promise<ExtraPreview | null> {
  const dp = await import("@/lib/dp-visualizers");
  if (id in dp.DP_VISUALIZERS) return { kind: "dp", frames: thin(dp.DP_VISUALIZERS[id]()) };
  const graph = await import("@/lib/graph-visualizers");
  if (id in graph.GRAPH_VISUALIZERS && graph.GRAPH_DATASETS[id])
    return { kind: "graph", frames: thin(graph.GRAPH_VISUALIZERS[id]()), data: graph.GRAPH_DATASETS[id] };
  const geometry = await import("@/lib/geometry-visualizers");
  if (id in geometry.GEOMETRY_VISUALIZERS && geometry.GEOMETRY_DATASETS[id])
    return {
      kind: "geometry",
      frames: thin(geometry.GEOMETRY_VISUALIZERS[id]()),
      data: geometry.GEOMETRY_DATASETS[id],
    };
  const signal = await import("@/lib/signal-visualizers");
  if (id in signal.SIGNAL_VISUALIZERS) return { kind: "signal", frames: thin(signal.SIGNAL_VISUALIZERS[id]()) };
  const tree = await import("@/lib/tree-visualizers");
  if (id in tree.TREE_VISUALIZERS) return { kind: "tree", frames: thin(tree.TREE_VISUALIZERS[id]()) };
  const str = await import("@/lib/string-visualizers");
  if (id in str.STRING_VISUALIZERS) return { kind: "string", frames: thin(str.STRING_VISUALIZERS[id]()) };
  return null;
}

const FILLED = "#2c313d";

function dot(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

const NODE_COLOR: Record<GraphNodeState, string> = {
  idle: coreColors.textMuted,
  visited: stateColors.comparing,
  settled: stateColors.settled,
};
const EDGE_COLOR: Record<GraphEdgeState, string> = {
  idle: stateColors.idle,
  checking: stateColors.pivot,
  relaxed: stateColors.comparing,
  tree: stateColors.settled,
  rejected: stateColors.swapping,
};
const POINT_COLOR: Record<GeometryPointState, string> = {
  idle: coreColors.textMuted,
  candidate: stateColors.pivot,
  hull: stateColors.settled,
  current: stateColors.comparing,
  rejected: stateColors.swapping,
  sweep: stateColors.pivot,
};
const SEGMENT_COLOR: Record<GeometrySegmentState, string> = {
  active: stateColors.comparing,
  final: stateColors.settled,
  rejected: stateColors.swapping,
};
const TREE_COLOR: Record<TreeNodeState, string> = {
  idle: coreColors.textMuted,
  visiting: stateColors.comparing,
  inserted: stateColors.settled,
  rotating: stateColors.swapping,
};
const CHAR_COLOR: Record<CharState, string> = {
  idle: FILLED,
  matching: stateColors.comparing,
  mismatch: stateColors.swapping,
  matched: stateColors.settled,
};

/** step 番目のフレームを (0, top)〜(width, height) に描く。 */
export function drawExtraPreview(
  ctx: CanvasRenderingContext2D,
  preview: ExtraPreview,
  step: number,
  width: number,
  height: number,
  top: number,
) {
  const pad = 8;
  const w = width - pad * 2;
  const h = height - top - pad * 2;
  const y0 = top + pad;
  const i = Math.min(step, preview.frames.length - 1);

  if (preview.kind === "dp") {
    const table = preview.frames[i].table;
    const rows = table.length;
    const cols = table[0]?.length ?? 0;
    if (!rows || !cols) return;
    const gap = Math.max(1, Math.min(3, Math.floor(Math.min(w / cols, h / rows) / 6)));
    const cw = (w - gap * (cols - 1)) / cols;
    const ch = (h - gap * (rows - 1)) / rows;
    table.forEach((row, r) =>
      row.forEach((cell, c) => {
        ctx.fillStyle =
          cell.state !== "idle"
            ? stateColors[cell.state as StateColorKey]
            : cell.value !== null
              ? FILLED
              : coreColors.bgSurface;
        ctx.fillRect(pad + c * (cw + gap), y0 + r * (ch + gap), cw, ch);
      }),
    );
    return;
  }

  if (preview.kind === "graph") {
    const frame = preview.frames[i];
    const { nodes, edges } = preview.data;
    const px = (x: number) => pad + 6 + x * (w - 12);
    const py = (y: number) => y0 + 6 + y * (h - 12);
    const at = new Map(nodes.map((n) => [n.id, n]));
    ctx.lineWidth = 1.5;
    for (const e of edges) {
      const a = at.get(e.from);
      const b = at.get(e.to);
      if (!a || !b) continue;
      const st = frame.edgeStates[e.id] ?? "idle";
      ctx.strokeStyle = EDGE_COLOR[st];
      ctx.globalAlpha = st === "idle" ? 0.7 : 1;
      ctx.beginPath();
      ctx.moveTo(px(a.x), py(a.y));
      ctx.lineTo(px(b.x), py(b.y));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const r = Math.max(3, Math.min(8, 90 / Math.max(nodes.length, 6)));
    for (const n of nodes) dot(ctx, px(n.x), py(n.y), r, NODE_COLOR[frame.nodeStates[n.id] ?? "idle"]);
    return;
  }

  if (preview.kind === "geometry") {
    const frame = preview.frames[i];
    const pts = preview.data.points;
    if (!pts.length) return;
    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const sx = (v: number) => pad + 6 + ((v - minX) / Math.max(maxX - minX, 1e-9)) * (w - 12);
    const sy = (v: number) => y0 + h - 6 - ((v - minY) / Math.max(maxY - minY, 1e-9)) * (h - 12);
    const at = new Map(pts.map((p) => [p.id, p]));
    ctx.lineWidth = 1.5;
    for (const s of frame.segments) {
      const a = at.get(s.from);
      const b = at.get(s.to);
      if (!a || !b) continue;
      ctx.strokeStyle = SEGMENT_COLOR[s.state];
      ctx.globalAlpha = s.state === "rejected" ? 0.5 : 1;
      ctx.beginPath();
      ctx.moveTo(sx(a.x), sy(a.y));
      ctx.lineTo(sx(b.x), sy(b.y));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    const r = pts.length > 40 ? 2 : 3.5;
    for (const p of pts) dot(ctx, sx(p.x), sy(p.y), r, POINT_COLOR[frame.pointStates[p.id] ?? "idle"]);
    return;
  }

  if (preview.kind === "signal") {
    const panels = preview.frames[i].panels.slice(0, 2);
    if (!panels.length) return;
    const ph = (h - 6 * (panels.length - 1)) / panels.length;
    panels.forEach((p, k) => {
      const top2 = y0 + k * (ph + 6);
      const n = p.values.length;
      if (n < 2) return;
      const sx = (j: number) => pad + (j / (n - 1)) * w;
      const sy = (v: number) => top2 + ph - ((v - p.yMin) / Math.max(p.yMax - p.yMin, 1e-9)) * ph;
      ctx.strokeStyle = stateColors.idle;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad, top2 + ph);
      ctx.lineTo(pad + w, top2 + ph);
      ctx.stroke();
      if (p.reference) {
        ctx.strokeStyle = coreColors.textMuted;
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        let started = false;
        p.reference.forEach((v, j) => {
          if (!Number.isFinite(v)) return;
          if (!started) { ctx.moveTo(sx(j), sy(v)); started = true; } else ctx.lineTo(sx(j), sy(v));
        });
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      if (p.style === "stem") {
        const base = sy(Math.max(p.yMin, Math.min(0, p.yMax)));
        ctx.lineWidth = Math.max(1, Math.min(4, w / n - 1));
        p.values.forEach((v, j) => {
          if (!Number.isFinite(v)) return;
          const hl = p.highlight[j];
          ctx.strokeStyle = hl && hl !== "idle" ? stateColors[hl] : coreColors.text;
          ctx.beginPath();
          ctx.moveTo(sx(j), base);
          ctx.lineTo(sx(j), sy(v));
          ctx.stroke();
        });
      } else {
        ctx.strokeStyle = stateColors.pivot;
        ctx.lineWidth = 1.75;
        ctx.beginPath();
        let started = false;
        p.values.forEach((v, j) => {
          if (!Number.isFinite(v)) return;
          if (!started) { ctx.moveTo(sx(j), sy(v)); started = true; } else ctx.lineTo(sx(j), sy(v));
        });
        ctx.stroke();
      }
    });
    return;
  }

  if (preview.kind === "tree") {
    const frame = preview.frames[i];
    const root = frame.rootId;
    if (!root || !frame.nodes[root]) return;
    const pos = new Map<string, { k: number; d: number }>();
    let counter = 0;
    let maxD = 0;
    const walk = (id: string | null, d: number) => {
      if (!id || pos.has(id) || !frame.nodes[id] || d > 40) return;
      walk(frame.nodes[id].left, d + 1);
      pos.set(id, { k: counter++, d });
      maxD = Math.max(maxD, d);
      walk(frame.nodes[id].right, d + 1);
    };
    walk(root, 0);
    const total = Math.max(counter, 1);
    const X = (k: number) => pad + 6 + ((k + 0.5) / total) * (w - 12);
    const Y = (d: number) => y0 + 6 + (d / Math.max(maxD, 1)) * (h - 12);
    ctx.strokeStyle = stateColors.idle;
    ctx.lineWidth = 1.5;
    for (const [id, p] of pos) {
      for (const child of [frame.nodes[id].left, frame.nodes[id].right]) {
        const c = child ? pos.get(child) : undefined;
        if (!c) continue;
        ctx.beginPath();
        ctx.moveTo(X(p.k), Y(p.d));
        ctx.lineTo(X(c.k), Y(c.d));
        ctx.stroke();
      }
    }
    const r = Math.max(3, Math.min(7, (w / total) * 0.4));
    for (const [id, p] of pos) {
      const node = frame.nodes[id];
      const color =
        node.color === "red" ? stateColors.swapping : node.color === "black" ? "#161a22" : TREE_COLOR[frame.nodeStates[id] ?? "idle"];
      dot(ctx, X(p.k), Y(p.d), r, color);
      if (node.color === "black") {
        ctx.strokeStyle = coreColors.textMuted;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(X(p.k), Y(p.d), r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    return;
  }

  // string: 文字を並べた帯(上がテキスト、下が整列させたパターン)
  const f = preview.frames[i];
  const n = f.text.length;
  if (!n) return;
  const gap = 2;
  const cw = (w - gap * (n - 1)) / n;
  const ch = Math.min(cw, h / 3);
  const rowY = y0 + h / 2 - ch - 4;
  for (let j = 0; j < n; j++) {
    ctx.fillStyle = CHAR_COLOR[f.textHighlight[j] ?? "idle"];
    ctx.fillRect(pad + j * (cw + gap), rowY, cw, ch);
  }
  for (let j = 0; j < f.pattern.length; j++) {
    const col = f.patternOffset + j;
    if (col < 0 || col >= n) continue;
    ctx.fillStyle = CHAR_COLOR[f.patternHighlight[j] ?? "idle"];
    ctx.fillRect(pad + col * (cw + gap), rowY + ch + 8, cw, ch);
  }
}
