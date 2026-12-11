import type {
  GeometryDataset,
  GeometryFrame,
  GeometryMeta,
  GeometryOverlay,
  GeometryOverlayState,
  GeometryPoint,
  GeometryPointState,
  GeometrySegment,
  GeometrySegmentState,
  GeometryShape,
} from "./geometry-visualizers.ts";

/**
 * 幾何kind追加バッチ geometry-3(25件)。
 * 点は静的データセットなので、移動する対象は「時刻ごとのスナップショット点」
 * (id は <接頭辞><個体番号>t<時刻>、未来・過去は idle + hideIdle で隠す)で、
 * 境界線・円・分割矩形・現在の多角形は overlay の座標図形で表す。
 * 乱数はすべて固定シードの線形合同法。計算は各関数内で実際に行う。
 */

const f2 = (v: number): string => v.toFixed(2);
const f3 = (v: number): string => v.toFixed(3);
const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

type XY = { x: number; y: number };
const dxy = (a: XY, b: XY): number => Math.hypot(a.x - b.x, a.y - b.y);
const norm = (a: XY): number => Math.hypot(a.x, a.y);
const unit = (a: XY): XY => {
  const n = norm(a) || 1;
  return { x: a.x / n, y: a.y / n };
};
const mean = (vs: number[]): number => vs.reduce((s, v) => s + v, 0) / Math.max(1, vs.length);
const centroid = (ps: XY[]): XY => ({ x: mean(ps.map((p) => p.x)), y: mean(ps.map((p) => p.y)) });
const wrapAngle = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

function frame(
  points: GeometryPoint[],
  states: Record<string, GeometryPointState>,
  segments: GeometrySegment[],
  description: string,
  overlays: GeometryOverlay[] = [],
): GeometryFrame {
  const pointStates: Record<string, GeometryPointState> = {};
  for (const p of points) pointStates[p.id] = states[p.id] ?? "idle";
  return { pointStates, segments: segments.map((s) => ({ ...s })), overlays, description };
}

const seg = (from: string, to: string, state: GeometrySegmentState = "active"): GeometrySegment => ({ from, to, state });
const lineOv = (a: XY, b: XY, state: GeometryOverlayState = "guide", label?: string): GeometryOverlay => ({
  kind: "line", x1: a.x, y1: a.y, x2: b.x, y2: b.y, state, label,
});
const rectOv = (x1: number, y1: number, x2: number, y2: number, state: GeometryOverlayState = "guide", label?: string): GeometryOverlay => ({
  kind: "rect", x1, y1, x2, y2, state, label,
});
const arcOv = (c: XY, r: number, state: GeometryOverlayState = "active", label?: string): GeometryOverlay => ({
  kind: "arc", cx: c.x, cy: c.y, r, from: 0, to: Math.PI * 2, state, label,
});
function polyOv(vs: XY[], state: GeometryOverlayState, label?: string): GeometryOverlay[] {
  return vs.map((v, i) => lineOv(v, vs[(i + 1) % vs.length], state, label));
}
function mkPts(coords: [number, number][], prefix: string, shape?: GeometryShape): GeometryPoint[] {
  return coords.map(([x, y], i) => ({ id: `${prefix}${i}`, x, y, shape }));
}
/** 時刻ごとの位置列 snapshots[t][i] をスナップショット点群にする。 */
function snapPts(prefix: string, snapshots: XY[][], shapes?: (GeometryShape | undefined)[]): GeometryPoint[] {
  const out: GeometryPoint[] = [];
  snapshots.forEach((snap, t) => {
    snap.forEach((p, i) => out.push({ id: `${prefix}${i}t${t}`, x: p.x, y: p.y, shape: shapes?.[i] }));
  });
  return out;
}
const snapId = (prefix: string, i: number, t: number): string => `${prefix}${i}t${t}`;
/** 現在時刻 t の個体だけ cur、過去は past(既定 idle=hideIdle で非表示)。 */
function snapStates(
  prefix: string, n: number, t: number, cur: GeometryPointState,
  past: GeometryPointState = "idle", overrides: Record<number, GeometryPointState> = {},
): Record<string, GeometryPointState> {
  const st: Record<string, GeometryPointState> = {};
  for (let tt = 0; tt < t; tt++) for (let i = 0; i < n; i++) st[snapId(prefix, i, tt)] = past;
  for (let i = 0; i < n; i++) st[snapId(prefix, i, t)] = overrides[i] ?? cur;
  return st;
}
function polygonArea(vs: XY[]): number {
  let s = 0;
  vs.forEach((v, i) => {
    const w = vs[(i + 1) % vs.length];
    s += v.x * w.y - w.x * v.y;
  });
  return Math.abs(s) / 2;
}
const bounds10 = { minX: -0.6, maxX: 10.6, minY: -0.6, maxY: 10.6 };

// ===========================================================================
// サザーランド・ホッジマン法: 凸なクリップ矩形の各辺の半平面で多角形を切り詰める
// ===========================================================================
export const SH_SUBJECT: [number, number][] = [[1, 3], [4, 9], [7, 8], [10, 5], [8, 1], [3, 0.5]];
export const SH_CLIP = { minX: 2.5, maxX: 8, minY: 2, maxY: 7 };
const SH_POINTS: GeometryPoint[] = [
  ...mkPts(SH_SUBJECT, "P"),
  ...mkPts([[SH_CLIP.minX, SH_CLIP.minY], [SH_CLIP.maxX, SH_CLIP.minY], [SH_CLIP.maxX, SH_CLIP.maxY], [SH_CLIP.minX, SH_CLIP.maxY]], "C", "square"),
];

function shSteps(): GeometryFrame[] {
  const edges: { name: string; inside: (p: XY) => boolean; cross: (a: XY, b: XY) => XY }[] = [
    { name: `左辺 x≥${SH_CLIP.minX}`, inside: (p) => p.x >= SH_CLIP.minX, cross: (a, b) => ({ x: SH_CLIP.minX, y: a.y + ((SH_CLIP.minX - a.x) / (b.x - a.x)) * (b.y - a.y) }) },
    { name: `右辺 x≤${SH_CLIP.maxX}`, inside: (p) => p.x <= SH_CLIP.maxX, cross: (a, b) => ({ x: SH_CLIP.maxX, y: a.y + ((SH_CLIP.maxX - a.x) / (b.x - a.x)) * (b.y - a.y) }) },
    { name: `下辺 y≥${SH_CLIP.minY}`, inside: (p) => p.y >= SH_CLIP.minY, cross: (a, b) => ({ x: a.x + ((SH_CLIP.minY - a.y) / (b.y - a.y)) * (b.x - a.x), y: SH_CLIP.minY }) },
    { name: `上辺 y≤${SH_CLIP.maxY}`, inside: (p) => p.y <= SH_CLIP.maxY, cross: (a, b) => ({ x: a.x + ((SH_CLIP.maxY - a.y) / (b.y - a.y)) * (b.x - a.x), y: SH_CLIP.maxY }) },
  ];
  let poly: XY[] = SH_SUBJECT.map(([x, y]) => ({ x, y }));
  const frames: GeometryFrame[] = [];
  const clipRect = rectOv(SH_CLIP.minX, SH_CLIP.minY, SH_CLIP.maxX, SH_CLIP.maxY, "guide", "clip");
  const subjectSegs = SH_SUBJECT.map((_, i) => seg(`P${i}`, `P${(i + 1) % SH_SUBJECT.length}`, "rejected"));
  frames.push(frame(SH_POINTS, { C0: "candidate", C1: "candidate", C2: "candidate", C3: "candidate" }, subjectSegs,
    `初期状態: 6頂点の被クリップ多角形(面積 ${f2(polygonArea(poly))})を、クリップ矩形 x∈[${SH_CLIP.minX}, ${SH_CLIP.maxX}]・y∈[${SH_CLIP.minY}, ${SH_CLIP.maxY}](■の4隅)の4辺で順に切り詰める`, [clipRect]));
  edges.forEach((edge, ei) => {
    const out: XY[] = [];
    let added = 0;
    poly.forEach((cur, i) => {
      const next = poly[(i + 1) % poly.length];
      const ci = edge.inside(cur);
      const ni = edge.inside(next);
      if (ci && ni) out.push(next);
      else if (ci && !ni) { out.push(edge.cross(cur, next)); added++; }
      else if (!ci && ni) { out.push(edge.cross(cur, next), next); added++; }
    });
    poly = out;
    frames.push(frame(SH_POINTS, { C0: "candidate", C1: "candidate", C2: "candidate", C3: "candidate" }, subjectSegs,
      `クリップ辺 ${ei + 1}/4「${edge.name}」の半平面で切り詰め: 交点を ${added} 個追加し、頂点列は ${poly.length} 頂点・面積 ${f2(polygonArea(poly))} になった(${poly.map((p) => `(${f2(p.x)},${f2(p.y)})`).join(" ")})`,
      [clipRect, ...polyOv(poly, ei === edges.length - 1 ? "final" : "active", "poly")]));
  });
  frames.push(frame(SH_POINTS, Object.fromEntries(SH_POINTS.map((p) => [p.id, p.id.startsWith("C") ? "hull" : "rejected"])), [],
    `結論: 交差領域は ${poly.length} 頂点・面積 ${f2(polygonArea(poly))}。全頂点がクリップ矩形の内側にあり、元の6頂点のうち矩形外の部分は4回の半平面クリップで除かれた`,
    [clipRect, ...polyOv(poly, "final", "poly")]));
  return frames;
}

// ===========================================================================
// パワー図: pow(x,p_i)=|x-p_i|²-w_i が最小の母点のセルを半平面クリップで求める
// ===========================================================================
export const POWER_SITES: { id: string; x: number; y: number; w: number }[] = [
  { id: "A", x: 2.5, y: 7, w: 3.2 },
  { id: "B", x: 7.5, y: 7.5, w: 0.8 },
  { id: "C", x: 5, y: 4, w: 1.8 },
  { id: "D", x: 2, y: 2, w: 0.4 },
  { id: "E", x: 8, y: 2.5, w: 2.6 },
];
export const POWER_DOMAIN = { minX: 0, maxX: 10, minY: 0, maxY: 10 };
const POWER_POINTS: GeometryPoint[] = POWER_SITES.map((s) => ({ id: s.id, x: s.x, y: s.y, shape: "diamond" }));

function clipHalfPlane(poly: XY[], a: number, b: number, c: number): XY[] {
  // a*x + b*y <= c で切り詰める
  const out: XY[] = [];
  poly.forEach((cur, i) => {
    const next = poly[(i + 1) % poly.length];
    const vc = a * cur.x + b * cur.y - c;
    const vn = a * next.x + b * next.y - c;
    if (vc <= 0 && vn <= 0) out.push(next);
    else if (vc <= 0 && vn > 0) { const t = vc / (vc - vn); out.push({ x: cur.x + t * (next.x - cur.x), y: cur.y + t * (next.y - cur.y) }); }
    else if (vc > 0 && vn <= 0) { const t = vc / (vc - vn); out.push({ x: cur.x + t * (next.x - cur.x), y: cur.y + t * (next.y - cur.y) }, next); }
  });
  return out;
}

function powerSteps(): GeometryFrame[] {
  const domain: XY[] = [
    { x: POWER_DOMAIN.minX, y: POWER_DOMAIN.minY }, { x: POWER_DOMAIN.maxX, y: POWER_DOMAIN.minY },
    { x: POWER_DOMAIN.maxX, y: POWER_DOMAIN.maxY }, { x: POWER_DOMAIN.minX, y: POWER_DOMAIN.maxY },
  ];
  const cells: XY[][] = POWER_SITES.map((si) => {
    let poly = domain;
    for (const sj of POWER_SITES) {
      if (sj.id === si.id) continue;
      // |x-pi|²-wi <= |x-pj|²-wj  ⇔  2(pj-pi)·x <= |pj|²-|pi|²-wj+wi
      poly = clipHalfPlane(poly, 2 * (sj.x - si.x), 2 * (sj.y - si.y),
        sj.x * sj.x + sj.y * sj.y - si.x * si.x - si.y * si.y - sj.w + si.w);
    }
    return poly;
  });
  const frames: GeometryFrame[] = [];
  const circles = POWER_SITES.map((s) => arcOv(s, Math.sqrt(s.w), "guide", `w${s.id}`));
  frames.push(frame(POWER_POINTS, {}, [],
    `初期状態: 母点5個(◆)に重み w=[${POWER_SITES.map((s) => s.w).join(", ")}]。円は半径 √w。点 x はパワー距離 |x-p_i|²−w_i が最小の母点のセルに入る(重い母点ほど遠くまで勢力が伸びる)`, circles));
  const done: GeometryOverlay[] = [];
  POWER_SITES.forEach((s, i) => {
    const cell = cells[i];
    done.push(...polyOv(cell, "active", s.id));
    const states: Record<string, GeometryPointState> = { [s.id]: "current" };
    POWER_SITES.slice(0, i).forEach((p) => { states[p.id] = "hull"; });
    frames.push(frame(POWER_POINTS, states, [],
      `母点 ${s.id}(${s.x}, ${s.y})・w=${s.w} のセル: 領域 [0,10]² を他の4母点とのパワー二等分線(直線になる)で切り詰め、${cell.length} 頂点・面積 ${f2(polygonArea(cell))} を得た`,
      [...circles, ...done]));
  });
  const areas = cells.map(polygonArea);
  frames.push(frame(POWER_POINTS, Object.fromEntries(POWER_SITES.map((s) => [s.id, "hull"])), [],
    `結論: 5セルの面積は ${POWER_SITES.map((s, i) => `${s.id}=${f2(areas[i])}`).join("・")}、合計 ${f2(areas.reduce((a, b) => a + b, 0))} で領域面積 100 と一致。最重の A(w=3.2)が通常のボロノイより広いセルを持つ`,
    [...circles, ...POWER_SITES.flatMap((s, i) => polyOv(cells[i], "final", s.id))]));
  return frames;
}

// ===========================================================================
// 捕食者・被食者群れ: Boids 3規則 + 捕食者回避、捕食者は最寄りの被食者を追う
// ===========================================================================
export const PRED_PREY_COUNT = 12;
export const PRED_SEED = 7;
function predatorRun(): { snapshots: XY[][]; stats: { minD: number; meanD: number; spread: number }[] } {
  const rng = makeRng(PRED_SEED);
  const n = PRED_PREY_COUNT;
  let prey: XY[] = Array.from({ length: n }, () => ({ x: 3 + rng() * 3, y: 4 + rng() * 3 }));
  let vel: XY[] = prey.map(() => { const a = rng() * Math.PI * 2; return { x: Math.cos(a) * 0.35, y: Math.sin(a) * 0.35 }; });
  let pred: XY = { x: 0.8, y: 5.5 };
  const snapshots: XY[][] = [[...prey.map((p) => ({ ...p })), { ...pred }]];
  const stats: { minD: number; meanD: number; spread: number }[] = [];
  const record = () => {
    const ds = prey.map((p) => dxy(p, pred));
    const c = centroid(prey);
    stats.push({ minD: Math.min(...ds), meanD: mean(ds), spread: mean(prey.map((p) => dxy(p, c))) });
  };
  record();
  for (let step = 0; step < 30; step++) {
    const nextVel = vel.map((v, i) => {
      const p = prey[i];
      let sep: XY = { x: 0, y: 0 };
      let ali: XY = { x: 0, y: 0 };
      let coh: XY = { x: 0, y: 0 };
      let cnt = 0;
      prey.forEach((q, j) => {
        if (i === j) return;
        const d = dxy(p, q);
        if (d < 2.2) {
          cnt++;
          ali = { x: ali.x + vel[j].x, y: ali.y + vel[j].y };
          coh = { x: coh.x + q.x, y: coh.y + q.y };
          if (d < 0.8 && d > 1e-6) sep = { x: sep.x + (p.x - q.x) / d, y: sep.y + (p.y - q.y) / d };
        }
      });
      let ax = sep.x * 0.25;
      let ay = sep.y * 0.25;
      if (cnt > 0) {
        ax += (ali.x / cnt - v.x) * 0.18 + (coh.x / cnt - p.x) * 0.03;
        ay += (ali.y / cnt - v.y) * 0.18 + (coh.y / cnt - p.y) * 0.03;
      }
      const dp = dxy(p, pred);
      if (dp < 3) { // 回避は3規則より強い重み
        const w = 0.55 * (1 - dp / 3) + 0.08;
        ax += ((p.x - pred.x) / (dp || 1)) * w;
        ay += ((p.y - pred.y) / (dp || 1)) * w;
      }
      ax += (5 - p.x) * 0.012;
      ay += (5 - p.y) * 0.012;
      const nv = { x: v.x + ax, y: v.y + ay };
      const sp = clamp(norm(nv), 0.22, 0.5);
      const u = unit(nv);
      return { x: u.x * sp, y: u.y * sp };
    });
    vel = nextVel;
    prey = prey.map((p, i) => ({ x: clamp(p.x + vel[i].x, 0.3, 9.7), y: clamp(p.y + vel[i].y, 0.3, 9.7) }));
    const nearest = prey.reduce((best, p) => (dxy(p, pred) < dxy(best, pred) ? p : best), prey[0]);
    const dir = unit({ x: nearest.x - pred.x, y: nearest.y - pred.y });
    pred = { x: clamp(pred.x + dir.x * 0.34, 0.3, 9.7), y: clamp(pred.y + dir.y * 0.34, 0.3, 9.7) };
    if ((step + 1) % 3 === 0) {
      snapshots.push([...prey.map((p) => ({ ...p })), { ...pred }]);
      record();
    }
  }
  return { snapshots, stats };
}
const PRED_RUN = predatorRun();
const PRED_POINTS = snapPts("A", PRED_RUN.snapshots, [...Array<GeometryShape>(PRED_PREY_COUNT).fill("circle"), "triangle"]);
function predatorSteps(): GeometryFrame[] {
  const { snapshots, stats } = PRED_RUN;
  const n = PRED_PREY_COUNT;
  const points = PRED_POINTS;
  const frames = snapshots.map((_, t) => {
    const s = stats[t];
    const desc = t === 0
      ? `初期状態: 被食者 ${n} 匹(●)が中央に群れ、捕食者(▲)が左端 (${f2(snapshots[0][n].x)}, ${f2(snapshots[0][n].y)}) から接近する。最寄りの被食者までの距離 ${f2(s.minD)}、群れの広がり(重心からの平均距離) ${f2(s.spread)}`
      : t === snapshots.length - 1
        ? `結論: 30ステップ後も捕食者は被食者を捕らえられず、最寄り距離 ${f2(s.minD)}・平均距離 ${f2(s.meanD)} を保った。回避力で群れは広がり ${f2(s.spread)} まで分裂・再結合しながら逃げ続ける`
        : `ステップ ${t * 3}: 分離・整列・結合に警戒半径3以内の回避力を加えて更新。捕食者との最寄り距離 ${f2(s.minD)}、平均距離 ${f2(s.meanD)}、群れの広がり ${f2(s.spread)}`;
    return frame(points, snapStates("A", n + 1, t, "candidate", "idle", { [n]: "current" }), [], desc);
  });
  return frames;
}
// ===========================================================================
// Pure Pursuit: 先読み点を通る円弧の曲率 κ=2sinα/Ld から操舵角を決める
// ===========================================================================
export const PP_PATH: XY[] = Array.from({ length: 21 }, (_, i) => ({ x: i * 0.5, y: 5 + 2.2 * Math.sin(i * 0.32) }));
export const PP_LOOKAHEAD = 1.6;
export const PP_WHEELBASE = 0.9;
type TrailRun = { trail: XY[]; info: { target: number; alpha: number; kappa: number; delta: number; cte: number }[] };
function purePursuitRun(): TrailRun {
  let pos: XY = { x: 0, y: 3.7 };
  let heading = 0.5;
  const trail: XY[] = [{ ...pos }];
  const info: TrailRun["info"] = [];
  const speed = 0.42;
  for (let step = 0; step < 90; step++) {
    let nearest = 0;
    PP_PATH.forEach((p, i) => { if (dxy(p, pos) < dxy(PP_PATH[nearest], pos)) nearest = i; });
    let target = PP_PATH.length - 1;
    for (let i = nearest; i < PP_PATH.length; i++) {
      if (dxy(PP_PATH[i], pos) >= PP_LOOKAHEAD) { target = i; break; }
    }
    const tp = PP_PATH[target];
    const alpha = wrapAngle(Math.atan2(tp.y - pos.y, tp.x - pos.x) - heading);
    const ld = Math.max(0.3, dxy(tp, pos));
    const kappa = (2 * Math.sin(alpha)) / ld;
    const delta = Math.atan(kappa * PP_WHEELBASE);
    if (step % 3 === 0) info.push({ target, alpha, kappa, delta, cte: dxy(PP_PATH[nearest], pos) });
    heading += (speed / PP_WHEELBASE) * Math.tan(delta);
    pos = { x: pos.x + Math.cos(heading) * speed, y: pos.y + Math.sin(heading) * speed };
    if (step % 3 === 2) trail.push({ ...pos });
    if (pos.x > 9.9) break;
  }
  while (info.length > trail.length) info.pop();
  return { trail, info };
}
const PP_RUN = purePursuitRun();
const PP_POINTS: GeometryPoint[] = [
  ...PP_PATH.map((p, i) => ({ id: `R${i}`, x: p.x, y: p.y })),
  ...PP_RUN.trail.map((p, i) => ({ id: `V${i}`, x: p.x, y: p.y, shape: "diamond" as GeometryShape })),
];
function purePursuitSteps(): GeometryFrame[] {
  const pathSegs = PP_PATH.slice(1).map((_, i) => seg(`R${i}`, `R${i + 1}`, "final"));
  return PP_RUN.trail.map((pos, t) => {
    const inf = PP_RUN.info[Math.min(t, PP_RUN.info.length - 1)];
    const states: Record<string, GeometryPointState> = {};
    for (let i = 0; i < t; i++) states[`V${i}`] = "candidate";
    states[`V${t}`] = "current";
    states[`R${inf.target}`] = "hull";
    const last = t === PP_RUN.trail.length - 1;
    const desc = t === 0
      ? `初期状態: 車両(◆)は経路(正弦状の点列)から横に ${f2(inf.cte)} ずれた (${f2(pos.x)}, ${f2(pos.y)})。先読み距離 Ld=${PP_LOOKAHEAD} 先の目標点 R${inf.target} を追う`
      : last
        ? `結論: 車両は経路終端付近 (${f2(pos.x)}, ${f2(pos.y)}) に到達し、横偏差は ${f2(inf.cte)} まで縮んだ。先読み点を追い続けるだけで滑らかに追従できた`
        : `ステップ ${t * 3}: 目標点 R${inf.target} への角度差 α=${f2((inf.alpha * 180) / Math.PI)}°、曲率 κ=2sinα/Ld=${f3(inf.kappa)}、操舵角 δ=atan(κL)=${f2((inf.delta * 180) / Math.PI)}°、横偏差 ${f2(inf.cte)}`;
    return frame(PP_POINTS, states, [...pathSegs, seg(`V${t}`, `R${inf.target}`)], desc,
      [arcOv(pos, PP_LOOKAHEAD, "guide", "lookahead")]);
  });
}

// ===========================================================================
// 四分木: 容量3を超えたら4分割。範囲クエリは重なる子だけをたどる
// ===========================================================================
export const QT_POINTS_RAW: [number, number][] = [
  [1.2, 8.6], [2.0, 7.8], [1.6, 6.9], [2.6, 8.9], [3.1, 7.2], [8.4, 8.8], [9.1, 7.6],
  [4.4, 4.6], [5.6, 5.4], [6.2, 3.8], [3.8, 2.2], [2.2, 1.4], [7.8, 1.8], [8.9, 2.9],
  [6.8, 6.4], [5.1, 8.2], [1.0, 3.4], [9.4, 5.2],
];
export const QT_CAPACITY = 3;
export const QT_QUERY = { minX: 0.5, maxX: 3.4, minY: 6.4, maxY: 9.4 };
type QTNode = { x1: number; y1: number; x2: number; y2: number; pts: number[]; children: QTNode[] | null; depth: number };
function qtInsert(node: QTNode, idx: number): void {
  if (node.children) {
    const p = QT_POINTS_RAW[idx];
    const child = node.children.find((c) => p[0] >= c.x1 && p[0] <= c.x2 && p[1] >= c.y1 && p[1] <= c.y2) ?? node.children[0];
    qtInsert(child, idx);
    return;
  }
  node.pts.push(idx);
  if (node.pts.length > QT_CAPACITY && node.depth < 3) {
    const mx = (node.x1 + node.x2) / 2;
    const my = (node.y1 + node.y2) / 2;
    node.children = [
      { x1: node.x1, y1: my, x2: mx, y2: node.y2, pts: [], children: null, depth: node.depth + 1 },
      { x1: mx, y1: my, x2: node.x2, y2: node.y2, pts: [], children: null, depth: node.depth + 1 },
      { x1: node.x1, y1: node.y1, x2: mx, y2: my, pts: [], children: null, depth: node.depth + 1 },
      { x1: mx, y1: node.y1, x2: node.x2, y2: my, pts: [], children: null, depth: node.depth + 1 },
    ];
    const old = node.pts;
    node.pts = [];
    old.forEach((i) => qtInsert(node, i));
  }
}
function qtNodes(node: QTNode, out: QTNode[] = []): QTNode[] {
  out.push(node);
  node.children?.forEach((c) => qtNodes(c, out));
  return out;
}
const QT_POINTS = mkPts(QT_POINTS_RAW, "P");
function quadTreeSteps(): GeometryFrame[] {
  const root: QTNode = { x1: 0, y1: 0, x2: 10, y2: 10, pts: [], children: null, depth: 0 };
  const frames: GeometryFrame[] = [];
  frames.push(frame(QT_POINTS, {}, [],
    `初期状態: 領域 [0,10]² に ${QT_POINTS_RAW.length} 点を1つずつ挿入する。葉の容量は ${QT_CAPACITY} 点で、超えたら領域を4分割する`, [rectOv(0, 0, 10, 10)]));
  QT_POINTS_RAW.forEach((p, i) => {
    const before = qtNodes(root).length;
    qtInsert(root, i);
    const nodes = qtNodes(root);
    const states: Record<string, GeometryPointState> = {};
    for (let j = 0; j < i; j++) states[`P${j}`] = "candidate";
    states[`P${i}`] = "current";
    frames.push(frame(QT_POINTS, states, [],
      `挿入 ${i + 1}/${QT_POINTS_RAW.length}: P${i}(${p[0]}, ${p[1]}) を入れた。${nodes.length > before ? `容量 ${QT_CAPACITY} を超えた葉が4分割され、ノード数は ${before}→${nodes.length}` : `分割は起きず、ノード数は ${nodes.length} のまま`}`,
      nodes.map((nd) => rectOv(nd.x1, nd.y1, nd.x2, nd.y2, nd.children ? "guide" : "active"))));
  });
  const nodes = qtNodes(root);
  const leaves = nodes.filter((nd) => !nd.children);
  const overlaps = (nd: QTNode) => nd.x1 <= QT_QUERY.maxX && nd.x2 >= QT_QUERY.minX && nd.y1 <= QT_QUERY.maxY && nd.y2 >= QT_QUERY.minY;
  const visitedLeaves = leaves.filter(overlaps);
  const found = visitedLeaves.flatMap((nd) => nd.pts).filter((i) => {
    const [x, y] = QT_POINTS_RAW[i];
    return x >= QT_QUERY.minX && x <= QT_QUERY.maxX && y >= QT_QUERY.minY && y <= QT_QUERY.maxY;
  });
  const qRect = rectOv(QT_QUERY.minX, QT_QUERY.minY, QT_QUERY.maxX, QT_QUERY.maxY, "final", "query");
  const allStates: Record<string, GeometryPointState> = {};
  QT_POINTS_RAW.forEach((_, i) => { allStates[`P${i}`] = "candidate"; });
  frames.push(frame(QT_POINTS, allStates, [],
    `構築完了: 葉 ${leaves.length} 個・総ノード ${nodes.length} 個。密集した左上に細かい分割が集まった。次にクエリ矩形 x∈[${QT_QUERY.minX}, ${QT_QUERY.maxX}]・y∈[${QT_QUERY.minY}, ${QT_QUERY.maxY}] を探索する`,
    [...nodes.map((nd) => rectOv(nd.x1, nd.y1, nd.x2, nd.y2, "guide")), qRect]));
  const visitStates = { ...allStates };
  visitedLeaves.forEach((nd) => nd.pts.forEach((i) => { visitStates[`P${i}`] = "current"; }));
  frames.push(frame(QT_POINTS, visitStates, [],
    `クエリと重なる葉 ${visitedLeaves.length}/${leaves.length} 個だけをたどり、候補 ${visitedLeaves.reduce((s, nd) => s + nd.pts.length, 0)} 点を調べる。重ならない葉 ${leaves.length - visitedLeaves.length} 個は丸ごと省略できる`,
    [...nodes.map((nd) => rectOv(nd.x1, nd.y1, nd.x2, nd.y2, overlaps(nd) && !nd.children ? "active" : "guide")), qRect]));
  const finalStates: Record<string, GeometryPointState> = {};
  QT_POINTS_RAW.forEach((_, i) => { finalStates[`P${i}`] = found.includes(i) ? "hull" : "rejected"; });
  frames.push(frame(QT_POINTS, finalStates, [],
    `結論: クエリ範囲内の点は ${found.length} 個(${found.map((i) => `P${i}`).join("・")})。全 ${QT_POINTS_RAW.length} 点を走査せず、重なる葉の候補だけを調べれば済んだ`,
    [...nodes.map((nd) => rectOv(nd.x1, nd.y1, nd.x2, nd.y2, "guide")), qRect]));
  return frames;
}

// ===========================================================================
// 蜂群クオーラム: 質に比例した支持の持続と乗り換えで、定足数に達した候補地に合意
// ===========================================================================
export const BEE_SITES = [
  { id: "A", x: 2, y: 8.5, quality: 0.55 },
  { id: "B", x: 8.5, y: 8, quality: 0.92 },
  { id: "C", x: 5, y: 1.8, quality: 0.7 },
];
export const BEE_COUNT = 15;
export const BEE_QUORUM = 8;
export const BEE_SEED = 11;
function beeRun(): { snapshots: XY[][]; counts: number[][] } {
  const rng = makeRng(BEE_SEED);
  const hive: XY = { x: 5, y: 5 };
  // support: -1=未支持, 0..2=候補地
  let support: number[] = Array.from({ length: BEE_COUNT }, () => (rng() < 0.55 ? Math.floor(rng() * 3) : -1));
  const snapshots: XY[][] = [];
  const counts: number[][] = [];
  const snap = () => {
    counts.push([0, 1, 2].map((s) => support.filter((v) => v === s).length));
    snapshots.push(support.map((s, i) => {
      const base = s < 0 ? hive : BEE_SITES[s];
      const a = (i / BEE_COUNT) * Math.PI * 2;
      const r = s < 0 ? 0.55 : 0.75;
      return { x: base.x + Math.cos(a) * r, y: base.y + Math.sin(a) * r };
    }));
  };
  snap();
  for (let round = 0; round < 14; round++) {
    if (Math.max(...counts[counts.length - 1]) >= BEE_QUORUM) break;
    const dancers = support.filter((s) => s >= 0);
    support = support.map((s) => {
      if (s >= 0) {
        // 質が高いほど支持をやめにくい(ダンスの持続)
        if (rng() < 0.42 * (1 - BEE_SITES[s].quality)) return -1;
        return s;
      }
      if (dancers.length > 0 && rng() < 0.75) {
        const observed = dancers[Math.floor(rng() * dancers.length)];
        // 観察した候補地の質に比例して乗り換える
        if (rng() < BEE_SITES[observed].quality) return observed;
      }
      if (rng() < 0.18) return Math.floor(rng() * 3); // 自分で発見
      return -1;
    });
    snap();
  }
  return { snapshots, counts };
}
const BEE_RUN = beeRun();
const BEE_POINTS: GeometryPoint[] = [
  ...BEE_SITES.map((s) => ({ id: s.id, x: s.x, y: s.y, shape: "diamond" as GeometryShape })),
  { id: "H", x: 5, y: 5, shape: "square" },
  ...snapPts("B", BEE_RUN.snapshots),
];
function beeSteps(): GeometryFrame[] {
  return BEE_RUN.snapshots.map((_, t) => {
    const c = BEE_RUN.counts[t];
    const uncommitted = BEE_COUNT - c[0] - c[1] - c[2];
    const best = c.indexOf(Math.max(...c));
    const states: Record<string, GeometryPointState> = {
      ...snapStates("B", BEE_COUNT, t, "candidate"),
      A: "hull", B: "hull", C: "hull", H: "sweep",
    };
    const last = t === BEE_RUN.snapshots.length - 1;
    const desc = t === 0
      ? `初期状態: 偵察バチ ${BEE_COUNT} 匹が候補地 A(質0.55)・B(質0.92)・C(質0.70)を発見し始めた。支持者は A=${c[0]}・B=${c[1]}・C=${c[2]}、未支持 ${uncommitted} 匹(巣■の周り)。定足数は ${BEE_QUORUM} 匹`
      : last
        ? `結論: ラウンド ${t} で候補地 ${BEE_SITES[best].id} の支持者が ${c[best]} 匹に達し定足数 ${BEE_QUORUM} を超えたため、群れ全体が ${BEE_SITES[best].id} に合意した(最終分布 A=${c[0]}・B=${c[1]}・C=${c[2]}・未支持 ${uncommitted})。中央の指揮者なしに、質の高い候補地が勝った`
        : `ラウンド ${t}: 質の高い候補地の支持は長続きし、未支持のバチはダンスを観察して質に比例した確率で乗り換える。支持者は A=${c[0]}・B=${c[1]}・C=${c[2]}、未支持 ${uncommitted} 匹(定足数 ${BEE_QUORUM} には未達)`;
    return frame(BEE_POINTS, states, [], desc);
  });
}

// ===========================================================================
// R木: 矩形を MBR で束ね、挿入は拡張が最小の葉へ、溢れたら分割。範囲検索
// ===========================================================================
export const RT_RECTS: { id: string; x1: number; y1: number; x2: number; y2: number }[] = [
  { id: "a", x1: 0.8, y1: 7.6, x2: 2.4, y2: 9.2 },
  { id: "b", x1: 2.8, y1: 8.0, x2: 4.2, y2: 9.4 },
  { id: "c", x1: 1.4, y1: 5.8, x2: 3.0, y2: 7.2 },
  { id: "d", x1: 6.2, y1: 7.8, x2: 8.0, y2: 9.3 },
  { id: "e", x1: 8.3, y1: 6.4, x2: 9.6, y2: 8.2 },
  { id: "f", x1: 4.6, y1: 4.4, x2: 6.4, y2: 6.0 },
  { id: "g", x1: 1.0, y1: 1.2, x2: 2.8, y2: 3.0 },
  { id: "h", x1: 3.4, y1: 0.8, x2: 5.0, y2: 2.6 },
  { id: "i", x1: 7.2, y1: 1.4, x2: 9.2, y2: 3.2 },
];
export const RT_CAPACITY = 3;
export const RT_QUERY = { x1: 0.5, y1: 5.4, x2: 4.6, y2: 9.7 };
type Rect = { x1: number; y1: number; x2: number; y2: number };
const rectArea = (r: Rect): number => (r.x2 - r.x1) * (r.y2 - r.y1);
const mbrOf = (rs: Rect[]): Rect => ({
  x1: Math.min(...rs.map((r) => r.x1)), y1: Math.min(...rs.map((r) => r.y1)),
  x2: Math.max(...rs.map((r) => r.x2)), y2: Math.max(...rs.map((r) => r.y2)),
});
const RT_POINTS: GeometryPoint[] = RT_RECTS.map((r) => ({ id: r.id, x: (r.x1 + r.x2) / 2, y: (r.y1 + r.y2) / 2 }));
function rTreeSteps(): GeometryFrame[] {
  const leaves: string[][] = [];
  const frames: GeometryFrame[] = [];
  const leafOv = (activeLeaf: number): GeometryOverlay[] =>
    leaves.map((leaf, li) => {
      const m = mbrOf(leaf.map((id) => RT_RECTS.find((r) => r.id === id) as Rect));
      return rectOv(m.x1, m.y1, m.x2, m.y2, li === activeLeaf ? "active" : "guide", `L${li}`);
    });
  frames.push(frame(RT_POINTS, {}, [],
    `初期状態: 矩形オブジェクト ${RT_RECTS.length} 個(点は中心)を1つずつ挿入する。葉の容量は ${RT_CAPACITY} 個で、各葉は中身全体を囲む MBR(最小外接矩形)を持つ`));
  RT_RECTS.forEach((r, idx) => {
    let chosen = -1;
    let bestEnlargement = Infinity;
    leaves.forEach((leaf, li) => {
      const m = mbrOf(leaf.map((id) => RT_RECTS.find((q) => q.id === id) as Rect));
      const enlarged = rectArea(mbrOf([m, r])) - rectArea(m);
      if (enlarged < bestEnlargement) { bestEnlargement = enlarged; chosen = li; }
    });
    let note: string;
    if (chosen < 0) {
      leaves.push([r.id]);
      chosen = 0;
      note = "最初の葉を作った";
    } else {
      leaves[chosen].push(r.id);
      note = `MBR の拡張が最小(${f2(bestEnlargement)})の葉 L${chosen} に入れた`;
      if (leaves[chosen].length > RT_CAPACITY) {
        // 線形分割: 中心間距離が最大の2つを種にして、残りを拡張の小さい側へ
        const ids = leaves[chosen];
        let seedA = ids[0];
        let seedB = ids[1];
        let bestD = -1;
        ids.forEach((a) => ids.forEach((b) => {
          const pa = RT_POINTS.find((p) => p.id === a) as GeometryPoint;
          const pb = RT_POINTS.find((p) => p.id === b) as GeometryPoint;
          if (dxy(pa, pb) > bestD) { bestD = dxy(pa, pb); seedA = a; seedB = b; }
        }));
        const groupA = [seedA];
        const groupB = [seedB];
        ids.filter((id) => id !== seedA && id !== seedB).forEach((id) => {
          const rect = RT_RECTS.find((q) => q.id === id) as Rect;
          const enl = (g: string[]) => {
            const m = mbrOf(g.map((x) => RT_RECTS.find((q) => q.id === x) as Rect));
            return rectArea(mbrOf([m, rect])) - rectArea(m);
          };
          (enl(groupA) <= enl(groupB) ? groupA : groupB).push(id);
        });
        leaves.splice(chosen, 1, groupA, groupB);
        note += `が容量 ${RT_CAPACITY} を超えたので、最も離れた ${seedA}・${seedB} を種に2つの葉へ分割した`;
        chosen = leaves.length - 1;
      }
    }
    const states: Record<string, GeometryPointState> = {};
    RT_RECTS.slice(0, idx).forEach((q) => { states[q.id] = "candidate"; });
    states[r.id] = "current";
    frames.push(frame(RT_POINTS, states, [],
      `挿入 ${idx + 1}/${RT_RECTS.length}: 矩形 ${r.id} を${note}。葉は ${leaves.length} 個(${leaves.map((l, li) => `L${li}=[${l.join(",")}]`).join(" ")})`,
      [...RT_RECTS.slice(0, idx + 1).map((q) => rectOv(q.x1, q.y1, q.x2, q.y2, q.id === r.id ? "active" : "guide", q.id)), ...leafOv(chosen)]));
  });
  const overlaps = (r: Rect, q: Rect) => r.x1 <= q.x2 && r.x2 >= q.x1 && r.y1 <= q.y2 && r.y2 >= q.y1;
  const visited = leaves.map((leaf, li) => ({ leaf, li })).filter(({ leaf }) =>
    overlaps(mbrOf(leaf.map((id) => RT_RECTS.find((r) => r.id === id) as Rect)), RT_QUERY));
  const found = visited.flatMap(({ leaf }) => leaf).filter((id) => overlaps(RT_RECTS.find((r) => r.id === id) as Rect, RT_QUERY));
  const qOv = rectOv(RT_QUERY.x1, RT_QUERY.y1, RT_QUERY.x2, RT_QUERY.y2, "final", "query");
  const allObj = RT_RECTS.map((r) => rectOv(r.x1, r.y1, r.x2, r.y2, "guide", r.id));
  frames.push(frame(RT_POINTS, Object.fromEntries(RT_RECTS.map((r) => [r.id, "candidate"])), [],
    `構築完了: 葉 ${leaves.length} 個。クエリ矩形 (${RT_QUERY.x1}, ${RT_QUERY.y1})-(${RT_QUERY.x2}, ${RT_QUERY.y2}) と重なる MBR の葉だけをたどる`,
    [...allObj, ...leafOv(-1), qOv]));
  const visitStates: Record<string, GeometryPointState> = {};
  RT_RECTS.forEach((r) => { visitStates[r.id] = visited.some(({ leaf }) => leaf.includes(r.id)) ? "current" : "rejected"; });
  frames.push(frame(RT_POINTS, visitStates, [],
    `MBR がクエリと重なる葉は ${visited.length}/${leaves.length} 個(${visited.map(({ li }) => `L${li}`).join("・")})。残りの葉の中身はクエリと重なり得ないので丸ごと省略し、候補 ${visited.reduce((s, v) => s + v.leaf.length, 0)} 個だけを調べる`,
    [...allObj, ...leafOv(-1), qOv]));
  const finalStates: Record<string, GeometryPointState> = {};
  RT_RECTS.forEach((r) => { finalStates[r.id] = found.includes(r.id) ? "hull" : "rejected"; });
  frames.push(frame(RT_POINTS, finalStates, [],
    `結論: クエリと重なる矩形は ${found.length} 個(${found.join("・")})。全 ${RT_RECTS.length} 個を調べずに、MBR の階層で枝刈りできた`,
    [...allObj, ...leafOv(-1), qOv]));
  return frames;
}

// ===========================================================================
// ランダムフォレスト: ブートストラップ+特徴のランダム選択で育てた木の多数決
// ===========================================================================
export const RF_DATA: { x: number; y: number; label: 0 | 1 }[] = [
  [1.2, 7.8, 0], [2.0, 8.6, 0], [2.8, 7.2, 0], [1.6, 6.4, 0], [3.4, 8.8, 0], [2.4, 5.8, 0],
  [3.8, 6.8, 0], [1.0, 5.2, 0], [4.2, 5.6, 0], [3.0, 4.6, 0], [4.8, 7.4, 0], [2.2, 9.2, 0],
  [6.0, 3.4, 1], [7.0, 2.6, 1], [7.8, 4.2, 1], [6.6, 1.8, 1], [8.6, 3.0, 1], [5.6, 2.2, 1],
  [8.2, 5.0, 1], [6.2, 4.8, 1], [9.0, 1.6, 1], [5.2, 3.8, 1], [7.4, 5.8, 1], [8.8, 6.2, 1],
].map(([x, y, label]) => ({ x, y, label: label as 0 | 1 }));
export const RF_QUERY = { x: 5.4, y: 5.2 };
export const RF_TREES_COUNT = 5;
export const RF_SEED = 23;
type RFNode = { leaf?: 0 | 1; feature?: 0 | 1; threshold?: number; left?: RFNode; right?: RFNode; region: Rect };
function gini(labels: number[]): number {
  if (labels.length === 0) return 0;
  const p1 = labels.filter((l) => l === 1).length / labels.length;
  return 2 * p1 * (1 - p1);
}
function rfBuild(indices: number[], region: Rect, depth: number, rng: () => number): RFNode {
  const labels = indices.map((i) => RF_DATA[i].label);
  const majority = (labels.filter((l) => l === 1).length * 2 >= labels.length ? 1 : 0) as 0 | 1;
  if (depth >= 2 || indices.length <= 3 || labels.every((l) => l === labels[0])) {
    return { leaf: majority, region };
  }
  // 特徴のランダムな部分選択: 2特徴から1つだけを候補にする
  const feature = (rng() < 0.5 ? 0 : 1) as 0 | 1;
  const values = [...new Set(indices.map((i) => (feature === 0 ? RF_DATA[i].x : RF_DATA[i].y)))].sort((a, b) => a - b);
  let best: { threshold: number; score: number } | null = null;
  for (let k = 0; k + 1 < values.length; k++) {
    const threshold = (values[k] + values[k + 1]) / 2;
    const left = indices.filter((i) => (feature === 0 ? RF_DATA[i].x : RF_DATA[i].y) <= threshold);
    const right = indices.filter((i) => !left.includes(i));
    if (left.length === 0 || right.length === 0) continue;
    const score = (left.length * gini(left.map((i) => RF_DATA[i].label)) + right.length * gini(right.map((i) => RF_DATA[i].label))) / indices.length;
    if (!best || score < best.score) best = { threshold, score };
  }
  if (!best) return { leaf: majority, region };
  const { threshold } = best;
  const leftIdx = indices.filter((i) => (feature === 0 ? RF_DATA[i].x : RF_DATA[i].y) <= threshold);
  const rightIdx = indices.filter((i) => !leftIdx.includes(i));
  const leftRegion: Rect = feature === 0 ? { ...region, x2: threshold } : { ...region, y2: threshold };
  const rightRegion: Rect = feature === 0 ? { ...region, x1: threshold } : { ...region, y1: threshold };
  return {
    feature, threshold, region,
    left: rfBuild(leftIdx, leftRegion, depth + 1, rng),
    right: rfBuild(rightIdx, rightRegion, depth + 1, rng),
  };
}
function rfPredict(node: RFNode, p: XY): 0 | 1 {
  if (node.leaf !== undefined) return node.leaf;
  const v = node.feature === 0 ? p.x : p.y;
  return rfPredict(v <= (node.threshold as number) ? (node.left as RFNode) : (node.right as RFNode), p);
}
function rfLeaves(node: RFNode, out: RFNode[] = []): RFNode[] {
  if (node.leaf !== undefined) out.push(node);
  else { rfLeaves(node.left as RFNode, out); rfLeaves(node.right as RFNode, out); }
  return out;
}
export type RFTreeInfo = { bootstrap: number[]; vote: 0 | 1; rootFeature: number; rootThreshold: number };
function rfRun(): { trees: RFNode[]; infos: RFTreeInfo[] } {
  const rng = makeRng(RF_SEED);
  const trees: RFNode[] = [];
  const infos: RFTreeInfo[] = [];
  for (let t = 0; t < RF_TREES_COUNT; t++) {
    const bootstrap = Array.from({ length: RF_DATA.length }, () => Math.floor(rng() * RF_DATA.length));
    const tree = rfBuild(bootstrap, { x1: 0, y1: 0, x2: 10, y2: 10 }, 0, rng);
    trees.push(tree);
    infos.push({ bootstrap, vote: rfPredict(tree, RF_QUERY), rootFeature: tree.feature ?? -1, rootThreshold: tree.threshold ?? -1 });
  }
  return { trees, infos };
}
const RF_RUN = rfRun();
export const RF_TREE_INFOS: RFTreeInfo[] = RF_RUN.infos;
const RF_POINTS: GeometryPoint[] = [
  ...RF_DATA.map((d, i) => ({ id: `P${i}`, x: d.x, y: d.y, shape: (d.label === 0 ? "circle" : "square") as GeometryShape })),
  { id: "Q", x: RF_QUERY.x, y: RF_QUERY.y, shape: "diamond" },
];
function randomForestSteps(): GeometryFrame[] {
  const frames: GeometryFrame[] = [];
  frames.push(frame(RF_POINTS, { Q: "current" }, [],
    `初期状態: クラス0(●)12点・クラス1(■)12点と問い合わせ点 Q(${RF_QUERY.x}, ${RF_QUERY.y})(◆)。${RF_TREES_COUNT} 本の決定木を、ブートストラップ標本と特徴のランダム選択で別々に育てて多数決する(固定シード ${RF_SEED})`));
  const votes: number[] = [];
  RF_RUN.trees.forEach((tree, t) => {
    const info = RF_RUN.infos[t];
    votes.push(info.vote);
    const unique = new Set(info.bootstrap).size;
    const states: Record<string, GeometryPointState> = { Q: "current" };
    RF_DATA.forEach((_, i) => { states[`P${i}`] = info.bootstrap.includes(i) ? "candidate" : "idle"; });
    const leafOv = rfLeaves(tree).map((leaf) =>
      rectOv(leaf.region.x1, leaf.region.y1, leaf.region.x2, leaf.region.y2, leaf.leaf === 1 ? "active" : "guide", `class${leaf.leaf}`));
    frames.push(frame(RF_POINTS, states, [],
      `木 ${t + 1}/${RF_TREES_COUNT}: ブートストラップで ${RF_DATA.length} 点を重複あり抽出(異なる点は ${unique} 個、残り ${RF_DATA.length - unique} 個は袋の外)。根の分割は ${info.rootFeature === 0 ? "x" : "y"}≤${f2(info.rootThreshold)} で、深さ2までの葉領域(濃い矩形=クラス1)が Q をクラス ${info.vote} と判定。ここまでの票は 0:${votes.filter((v) => v === 0).length}・1:${votes.filter((v) => v === 1).length}`,
      leafOv));
  });
  const v1 = votes.filter((v) => v === 1).length;
  const v0 = votes.length - v1;
  const states: Record<string, GeometryPointState> = { Q: "hull" };
  RF_DATA.forEach((_, i) => { states[`P${i}`] = "candidate"; });
  frames.push(frame(RF_POINTS, states, [],
    `結論: 多数決はクラス0が ${v0} 票・クラス1が ${v1} 票で、Q はクラス ${v1 > v0 ? 1 : 0} と判定された。個々の木は標本と特徴のランダム性で食い違うが、集約すると判定が安定する`));
  return frames;
}

// ===========================================================================
// ランダム射影 LSH: ランダム超平面の符号ビット列のハミング距離で近似検索
// ===========================================================================
export const LSH_VECTORS: { id: string; x: number; y: number }[] = [
  { id: "Q", x: 4.6, y: 3.2 },
  { id: "A", x: 4.9, y: 2.7 },
  { id: "B", x: 3.8, y: 3.9 },
  { id: "C", x: -3.4, y: 4.2 },
  { id: "D", x: -4.4, y: -2.6 },
  { id: "E", x: 1.2, y: -4.8 },
  { id: "F", x: 5.2, y: 0.6 },
  { id: "G", x: -1.4, y: -4.6 },
];
export const LSH_SEED = 31;
export const LSH_BITS = 6;
export const LSH_NORMAL_ANGLES: number[] = (() => {
  const rng = makeRng(LSH_SEED);
  return Array.from({ length: LSH_BITS }, () => rng() * Math.PI * 2);
})();
const LSH_POINTS: GeometryPoint[] = [
  { id: "O", x: 0, y: 0, shape: "square" },
  ...LSH_VECTORS.map((v) => ({ id: v.id, x: v.x, y: v.y, shape: (v.id === "Q" ? "diamond" : "circle") as GeometryShape })),
];
function lshSteps(): GeometryFrame[] {
  const bits: Record<string, number[]> = {};
  LSH_VECTORS.forEach((v) => { bits[v.id] = []; });
  const frames: GeometryFrame[] = [];
  const allSegs = LSH_VECTORS.map((v) => seg("O", v.id, v.id === "Q" ? "active" : "rejected"));
  frames.push(frame(LSH_POINTS, { Q: "current", O: "sweep" }, allSegs,
    `初期状態: 2次元ベクトル8本(問い合わせ Q◆と候補7本)。ランダムな法線を持つ超平面(2次元では原点を通る直線)を ${LSH_BITS} 本用意し、各ベクトルがどちら側にあるかを1ビットずつ記録する(固定シード ${LSH_SEED})`));
  LSH_NORMAL_ANGLES.forEach((angle, k) => {
    const normal = { x: Math.cos(angle), y: Math.sin(angle) };
    LSH_VECTORS.forEach((v) => bits[v.id].push(v.x * normal.x + v.y * normal.y >= 0 ? 1 : 0));
    const dir = { x: -normal.y, y: normal.x };
    const states: Record<string, GeometryPointState> = { Q: "current", O: "sweep" };
    LSH_VECTORS.slice(1).forEach((v) => { states[v.id] = bits[v.id][k] === bits.Q[k] ? "candidate" : "rejected"; });
    frames.push(frame(LSH_POINTS, states, allSegs,
      `超平面 ${k + 1}/${LSH_BITS}: 法線角 ${f2((angle * 180) / Math.PI)}°。内積の符号で Q はビット ${bits.Q[k]}、Q と同じ側の候補は ${LSH_VECTORS.slice(1).filter((v) => bits[v.id][k] === bits.Q[k]).map((v) => v.id).join("・") || "なし"}。角度の小さいベクトルほど同じ側に入りやすい(分断確率=θ/π)`,
      [lineOv({ x: -dir.x * 6, y: -dir.y * 6 }, { x: dir.x * 6, y: dir.y * 6 }, "active", `h${k}`),
       lineOv({ x: 0, y: 0 }, { x: normal.x * 2, y: normal.y * 2 }, "guide", "normal")]));
  });
  const q = LSH_VECTORS[0];
  const ranked = LSH_VECTORS.slice(1).map((v) => ({
    id: v.id,
    hamming: bits[v.id].filter((b, k) => b !== bits.Q[k]).length,
    cosine: (v.x * q.x + v.y * q.y) / (norm(v) * norm(q)),
    code: bits[v.id].join(""),
  })).sort((a, b) => a.hamming - b.hamming || b.cosine - a.cosine);
  const trueBest = [...ranked].sort((a, b) => b.cosine - a.cosine)[0];
  const states: Record<string, GeometryPointState> = { Q: "hull", O: "sweep" };
  ranked.forEach((r, i) => { states[r.id] = i === 0 ? "hull" : "rejected"; });
  frames.push(frame(LSH_POINTS, states, [seg("O", "Q", "final"), seg("O", ranked[0].id, "final")],
    `結論: Q のハッシュ ${bits.Q.join("")} とのハミング距離順は ${ranked.map((r) => `${r.id}(距離${r.hamming}, cos=${f2(r.cosine)})`).join(" → ")}。最寄り候補は ${ranked[0].id} で、真のコサイン類似度が最大の ${trueBest.id}(cos=${f2(trueBest.cosine)})と${ranked[0].id === trueBest.id ? "一致した" : "は一致しなかった(近似検索の誤差)"}`));
  return frames;
}

// ===========================================================================
// 再帰シャドウキャスティング: 八分円ごとにスロープ範囲を狭めながら可視セルを列挙
// ===========================================================================
export const SC_SIZE = 11;
export const SC_VIEWER = { x: 5, y: 5 };
export const SC_RADIUS = 5;
export const SC_WALLS: [number, number][] = [
  [7, 3], [7, 4], [7, 5], [7, 6], [3, 7], [4, 7], [5, 7], [2, 2], [8, 8], [8, 2],
];
const SC_POINTS: GeometryPoint[] = Array.from({ length: SC_SIZE * SC_SIZE }, (_, i) => {
  const x = i % SC_SIZE;
  const y = Math.floor(i / SC_SIZE);
  const isWall = SC_WALLS.some(([wx, wy]) => wx === x && wy === y);
  const isViewer = x === SC_VIEWER.x && y === SC_VIEWER.y;
  return { id: `c${x}_${y}`, x, y, shape: (isViewer ? "diamond" : isWall ? "square" : "circle") as GeometryShape };
});
function shadowcastOctant(octant: number, visible: Set<string>): void {
  // 八分円変換行列 (xx, xy, yx, yy)。各八分円で同じ再帰処理を使い回す
  const mult: [number, number, number, number][] = [
    [1, 0, 0, 1], [0, 1, 1, 0], [0, -1, 1, 0], [-1, 0, 0, 1],
    [-1, 0, 0, -1], [0, -1, -1, 0], [0, 1, -1, 0], [1, 0, 0, -1],
  ];
  const [xx, xy, yx, yy] = mult[octant];
  const isWall = (x: number, y: number) => SC_WALLS.some(([wx, wy]) => wx === x && wy === y);
  const cast = (row: number, startSlope: number, endSlope: number): void => {
    if (startSlope < endSlope) return;
    let newStart = 0;
    for (let distance = row; distance <= SC_RADIUS; distance++) {
      const dy = -distance;
      let blocked = false;
      for (let dx = -distance; dx <= 0; dx++) {
        const x = SC_VIEWER.x + dx * xx + dy * xy;
        const y = SC_VIEWER.y + dx * yx + dy * yy;
        const lSlope = (dx - 0.5) / (dy + 0.5);
        const rSlope = (dx + 0.5) / (dy - 0.5);
        if (startSlope < rSlope) continue;
        if (endSlope > lSlope) break;
        if (x >= 0 && y >= 0 && x < SC_SIZE && y < SC_SIZE
          && dx * dx + dy * dy <= SC_RADIUS * SC_RADIUS) {
          visible.add(`c${x}_${y}`);
        }
        if (blocked) {
          if (isWall(x, y)) {
            newStart = rSlope;
          } else {
            blocked = false;
            startSlope = newStart;
          }
        } else if (isWall(x, y) && distance < SC_RADIUS) {
          blocked = true;
          cast(distance + 1, startSlope, lSlope);
          newStart = rSlope;
        }
      }
      if (blocked) break;
    }
  };
  cast(1, 1, 0);
}
function shadowcastSteps(): GeometryFrame[] {
  const visible = new Set<string>([`c${SC_VIEWER.x}_${SC_VIEWER.y}`]);
  const frames: GeometryFrame[] = [];
  const statesFor = (): Record<string, GeometryPointState> => {
    const st: Record<string, GeometryPointState> = {};
    SC_POINTS.forEach((p) => {
      const [x, y] = p.id.slice(1).split("_").map(Number);
      if (x === SC_VIEWER.x && y === SC_VIEWER.y) st[p.id] = "current";
      else if (SC_WALLS.some(([wx, wy]) => wx === x && wy === y)) st[p.id] = visible.has(p.id) ? "sweep" : "rejected";
      else if (visible.has(p.id)) st[p.id] = "hull";
      else st[p.id] = "idle";
    });
    return st;
  };
  frames.push(frame(SC_POINTS, statesFor(), [],
    `初期状態: ${SC_SIZE}×${SC_SIZE} グリッド、視点◆(${SC_VIEWER.x}, ${SC_VIEWER.y})、壁■ ${SC_WALLS.length} 個、視界半径 ${SC_RADIUS}。平面を8つの八分円に分け、スロープ範囲 [start, end] を壁で狭めながら再帰する`,
    [arcOv(SC_VIEWER, SC_RADIUS, "guide", "radius")]));
  for (let oct = 0; oct < 8; oct++) {
    const before = visible.size;
    shadowcastOctant(oct, visible);
    frames.push(frame(SC_POINTS, statesFor(), [],
      `八分円 ${oct + 1}/8: 行 row=1..${SC_RADIUS} を走査し、壁に当たるたびにその先のスロープ範囲を再帰で処理した。可視セルは ${before}→${visible.size} 個(壁の真後ろのセルは影に入って見えない)`,
      [arcOv(SC_VIEWER, SC_RADIUS, "guide", "radius")]));
  }
  const wallVisible = SC_WALLS.filter(([x, y]) => visible.has(`c${x}_${y}`)).length;
  frames.push(frame(SC_POINTS, statesFor(), [],
    `結論: 可視セルは視点を含め ${visible.size} 個(うち壁 ${wallVisible} 個が見えている)。半径 ${SC_RADIUS} の円内のセルでも、壁の影に入ったものは可視集合に含まれない`,
    [arcOv(SC_VIEWER, SC_RADIUS, "final", "radius")]));
  return frames;
}

// ===========================================================================
// Ridge / Lasso: λを増やすと Lasso の傾きは厳密に0になり、Ridge は0に近づくだけ
// ===========================================================================
export const RL_DATA: [number, number][] = [
  [0.5, 1.4], [1.5, 2.1], [2.5, 3.3], [3.5, 3.8], [4.5, 5.2], [5.5, 5.6],
  [6.5, 6.9], [7.5, 7.4], [8.5, 8.8], [9.5, 9.3],
];
export const RL_LAMBDAS = [0, 1, 5, 20, 60, 200];
const RL_POINTS = mkPts(RL_DATA, "P");
function ridgeLassoSteps(): GeometryFrame[] {
  const xs = RL_DATA.map(([x]) => x);
  const ys = RL_DATA.map(([, y]) => y);
  const mx = mean(xs);
  const my = mean(ys);
  const sxx = xs.reduce((s, x) => s + (x - mx) ** 2, 0);
  const sxy = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0);
  const frames: GeometryFrame[] = [];
  const lineFor = (w: number): GeometryOverlay =>
    lineOv({ x: 0, y: my + w * (0 - mx) }, { x: 10, y: my + w * (10 - mx) }, "active");
  frames.push(frame(RL_POINTS, {}, [],
    `初期状態: ${RL_DATA.length} 点に直線 y=a+wx を当てはめる。中心化すると Sxx=Σ(x−x̄)²=${f2(sxx)}、Sxy=Σ(x−x̄)(y−ȳ)=${f2(sxy)}。正則化なしの傾きは Sxy/Sxx=${f3(sxy / sxx)}`));
  RL_LAMBDAS.forEach((lambda) => {
    // Ridge: min Σresid² + λw² → w = Sxy/(Sxx+λ)
    const wRidge = sxy / (sxx + lambda);
    // Lasso: min Σresid² + λ|w| → 軟閾値 w = sign(Sxy)·max(|Sxy|−λ/2, 0)/Sxx
    const wLasso = (Math.sign(sxy) * Math.max(Math.abs(sxy) - lambda / 2, 0)) / sxx;
    const rss = (w: number) => RL_DATA.reduce((s, [x, y]) => s + (y - (my + w * (x - mx))) ** 2, 0);
    const states: Record<string, GeometryPointState> = {};
    RL_POINTS.forEach((p) => { states[p.id] = "candidate"; });
    frames.push(frame(RL_POINTS, states, [],
      `λ=${lambda}: Ridge の傾き w=Sxy/(Sxx+λ)=${f3(wRidge)}(残差二乗和 ${f2(rss(wRidge))})、Lasso の傾き w=sign(Sxy)·max(|Sxy|−λ/2,0)/Sxx=${f3(wLasso)}(残差二乗和 ${f2(rss(wLasso))})。${wLasso === 0 ? "Lasso は傾きが厳密に0になった(特徴量の除外)" : "どちらも傾きが0へ縮小している"}`,
      [{ ...lineFor(wRidge), label: "ridge" }, { ...lineFor(wLasso), state: "final", label: "lasso" }]));
  });
  const lambda = RL_LAMBDAS[RL_LAMBDAS.length - 1];
  const wRidge = sxy / (sxx + lambda);
  frames.push(frame(RL_POINTS, Object.fromEntries(RL_POINTS.map((p) => [p.id, "candidate"])), [],
    `結論: λ=${lambda} では Lasso の傾きはちょうど 0.000(水平線)になる一方、Ridge の傾きは ${f3(wRidge)} と0に近づくだけで厳密には0にならない。L1ペナルティの尖りがスパースなモデルを作る`,
    [{ ...lineFor(wRidge), label: "ridge" }, { ...lineFor(0), state: "final", label: "lasso" }]));
  return frames;
}

// ===========================================================================
// 回転キャリパー: 凸多角形の各辺で対蹠点を単調に進め、幅と直径を求める
// ===========================================================================
export const RC_POLYGON: [number, number][] = [
  [1.5, 4.5], [3, 8], [6, 9.2], [8.8, 7], [9.4, 3.8], [7, 1.2], [3.8, 0.8],
];
const RC_POINTS = mkPts(RC_POLYGON, "P");
function rotatingCalipersSteps(): GeometryFrame[] {
  const pts: XY[] = RC_POLYGON.map(([x, y]) => ({ x, y }));
  const n = pts.length;
  const frames: GeometryFrame[] = [];
  const polySegs = pts.map((_, i) => seg(`P${i}`, `P${(i + 1) % n}`, "final"));
  frames.push(frame(RC_POINTS, {}, polySegs,
    `初期状態: 凸 ${n} 角形。2本の平行な支持線(キャリパー)で挟み、各辺の向きに合わせて回転させながら、反対側で最も遠い対蹠点を後戻りせずに進める`));
  let j = 1;
  let minWidth = Infinity;
  let minEdge = 0;
  let diameter = 0;
  let diameterPair: [number, number] = [0, 0];
  for (let i = 0; i < n; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    const edge = { x: b.x - a.x, y: b.y - a.y };
    const edgeLen = norm(edge);
    const area2 = (p: XY) => Math.abs(edge.x * (p.y - a.y) - edge.y * (p.x - a.x));
    // 対蹠点: 辺からの距離(面積)が最大になるまで j を進める(単調)
    while (area2(pts[(j + 1) % n]) > area2(pts[j])) j = (j + 1) % n;
    const width = area2(pts[j]) / edgeLen;
    if (width < minWidth) { minWidth = width; minEdge = i; }
    [i, (i + 1) % n].forEach((endpoint) => {
      const d = dxy(pts[endpoint], pts[j]);
      if (d > diameter) { diameter = d; diameterPair = [endpoint, j]; }
    });
    const dir = unit(edge);
    const supportA = lineOv({ x: a.x - dir.x * 1.2, y: a.y - dir.y * 1.2 }, { x: b.x + dir.x * 1.2, y: b.y + dir.y * 1.2 }, "active", "caliper1");
    const supportB = lineOv(
      { x: pts[j].x - dir.x * 1.6, y: pts[j].y - dir.y * 1.6 },
      { x: pts[j].x + dir.x * 1.6, y: pts[j].y + dir.y * 1.6 }, "active", "caliper2");
    const states: Record<string, GeometryPointState> = { [`P${i}`]: "current", [`P${(i + 1) % n}`]: "current", [`P${j}`]: "hull" };
    frames.push(frame(RC_POINTS, states,
      [...polySegs, seg(`P${i}`, `P${j}`), seg(`P${(i + 1) % n}`, `P${j}`)],
      `辺 P${i}→P${(i + 1) % n} にキャリパーを合わせる: 対蹠点は P${j}、2本の支持線の間隔(幅)=${f2(width)}。ここまでの最小幅 ${f2(minWidth)}、直径候補の最大 ${f2(diameter)}(P${diameterPair[0]}-P${diameterPair[1]})`,
      [supportA, supportB]));
  }
  const states: Record<string, GeometryPointState> = {
    [`P${diameterPair[0]}`]: "hull", [`P${diameterPair[1]}`]: "hull",
    [`P${minEdge}`]: "current", [`P${(minEdge + 1) % n}`]: "current",
  };
  frames.push(frame(RC_POINTS, states, [...polySegs, seg(`P${diameterPair[0]}`, `P${diameterPair[1]}`)],
    `結論: 1周の走査で最小幅 ${f2(minWidth)}(辺 P${minEdge}→P${(minEdge + 1) % n} の向き)と直径 ${f2(diameter)}(P${diameterPair[0]}-P${diameterPair[1]} 間)が得られた。全ペアを調べず、対蹠点を単調に進めるだけで済む`));
  return frames;
}

// ===========================================================================
// SOM: 勝者ユニットと格子近傍を入力へ引き寄せ、2次元格子がデータ分布に沿う
// ===========================================================================
export const SOM_DATA: [number, number][] = (() => {
  const rng = makeRng(41);
  const centers: [number, number][] = [[2.2, 7.6], [7.8, 7.2], [5, 2.4]];
  const out: [number, number][] = [];
  centers.forEach(([cx, cy]) => {
    for (let i = 0; i < 8; i++) out.push([cx + (rng() - 0.5) * 2.6, cy + (rng() - 0.5) * 2.6]);
  });
  return out;
})();
export const SOM_GRID = { w: 4, h: 3 };
export const SOM_SEED = 43;
const SOM_POINTS = mkPts(SOM_DATA, "P");
function somRun(): { snapshots: XY[][]; errors: number[]; alphas: number[] } {
  const rng = makeRng(SOM_SEED);
  const { w, h } = SOM_GRID;
  let units: XY[] = Array.from({ length: w * h }, () => ({ x: 1 + rng() * 8, y: 1 + rng() * 8 }));
  const data: XY[] = SOM_DATA.map(([x, y]) => ({ x, y }));
  const totalSteps = 360;
  const snapshots: XY[][] = [units.map((u) => ({ ...u }))];
  const errors: number[] = [];
  const alphas: number[] = [];
  const quantError = () => mean(data.map((p) => Math.min(...units.map((u) => dxy(p, u)))));
  errors.push(quantError());
  alphas.push(0.5);
  for (let step = 1; step <= totalSteps; step++) {
    const t = step / totalSteps;
    const alpha = 0.5 * (1 - t) + 0.03;
    const sigma = 1.8 * (1 - t) + 0.35;
    const input = data[Math.floor(rng() * data.length)];
    let winner = 0;
    units.forEach((u, i) => { if (dxy(u, input) < dxy(units[winner], input)) winner = i; });
    const wx = winner % w;
    const wy = Math.floor(winner / w);
    units = units.map((u, i) => {
      const gx = i % w;
      const gy = Math.floor(i / w);
      const gridDist2 = (gx - wx) ** 2 + (gy - wy) ** 2;
      const influence = alpha * Math.exp(-gridDist2 / (2 * sigma * sigma));
      return { x: u.x + influence * (input.x - u.x), y: u.y + influence * (input.y - u.y) };
    });
    if (step % 45 === 0) {
      snapshots.push(units.map((u) => ({ ...u })));
      errors.push(quantError());
      alphas.push(alpha);
    }
  }
  return { snapshots, errors, alphas };
}
const SOM_RUN = somRun();
function somSteps(): GeometryFrame[] {
  const { w, h } = SOM_GRID;
  return SOM_RUN.snapshots.map((units, t) => {
    const gridLines: GeometryOverlay[] = [];
    units.forEach((u, i) => {
      const gx = i % w;
      const gy = Math.floor(i / w);
      if (gx + 1 < w) gridLines.push(lineOv(u, units[i + 1], t === SOM_RUN.snapshots.length - 1 ? "final" : "active", `u${i}-u${i + 1}`));
      if (gy + 1 < h) gridLines.push(lineOv(u, units[i + w], t === SOM_RUN.snapshots.length - 1 ? "final" : "active", `u${i}-u${i + w}`));
    });
    const states: Record<string, GeometryPointState> = {};
    SOM_POINTS.forEach((p) => { states[p.id] = "candidate"; });
    const err = SOM_RUN.errors[t];
    const desc = t === 0
      ? `初期状態: 3クラスタのデータ ${SOM_DATA.length} 点と、ランダムに置かれた ${w}×${h} 格子のユニット(格子線の交点)。量子化誤差(各データから最寄りユニットまでの平均距離)は ${f2(err)}`
      : t === SOM_RUN.snapshots.length - 1
        ? `結論: 360回の提示で量子化誤差は ${f2(SOM_RUN.errors[0])}→${f2(err)} に下がり、格子は3クラスタを覆うように広がった。格子上で隣り合うユニットが似た入力を担当する地図になった`
        : `提示 ${t * 45} 回目: 学習率 α=${f3(SOM_RUN.alphas[t])}、近傍半径 σ も縮小中。勝者ユニットと格子近傍が入力へ引き寄せられ、量子化誤差は ${f2(err)}`;
    return frame(SOM_POINTS, states, [], desc, gridLines);
  });
}

// ===========================================================================
// Shamos-Hoey: 走査線のアクティブ集合で隣接する線分だけを交差判定し早期終了
// ===========================================================================
export const SH_SEGMENTS: { id: string; a: [number, number]; b: [number, number] }[] = [
  { id: "s0", a: [0.8, 8.6], b: [5.2, 8.0] },
  { id: "s1", a: [1.2, 6.4], b: [6.0, 6.8] },
  { id: "s2", a: [2.0, 4.2], b: [7.4, 5.4] },
  { id: "s3", a: [3.2, 7.6], b: [8.6, 3.4] },
  { id: "s4", a: [4.4, 1.4], b: [9.2, 2.2] },
  { id: "s5", a: [0.6, 2.8], b: [3.8, 1.0] },
];
const SH2_POINTS: GeometryPoint[] = SH_SEGMENTS.flatMap((s) => [
  { id: `${s.id}a`, x: s.a[0], y: s.a[1] },
  { id: `${s.id}b`, x: s.b[0], y: s.b[1] },
]);
function segmentsIntersect(p1: XY, p2: XY, p3: XY, p4: XY): boolean {
  const cross = (o: XY, a: XY, b: XY) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const d1 = cross(p3, p4, p1);
  const d2 = cross(p3, p4, p2);
  const d3 = cross(p1, p2, p3);
  const d4 = cross(p1, p2, p4);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
}
function shamosHoeySteps(): GeometryFrame[] {
  type Event = { x: number; kind: "start" | "end"; id: string };
  const events: Event[] = SH_SEGMENTS.flatMap((s) => [
    { x: Math.min(s.a[0], s.b[0]), kind: "start" as const, id: s.id },
    { x: Math.max(s.a[0], s.b[0]), kind: "end" as const, id: s.id },
  ]).sort((a, b) => a.x - b.x || (a.kind === "start" ? -1 : 1));
  const yAt = (id: string, x: number): number => {
    const s = SH_SEGMENTS.find((q) => q.id === id) as (typeof SH_SEGMENTS)[number];
    const t = (x - s.a[0]) / (s.b[0] - s.a[0]);
    return s.a[1] + t * (s.b[1] - s.a[1]);
  };
  const intersects = (idA: string, idB: string): boolean => {
    const sa = SH_SEGMENTS.find((q) => q.id === idA) as (typeof SH_SEGMENTS)[number];
    const sb = SH_SEGMENTS.find((q) => q.id === idB) as (typeof SH_SEGMENTS)[number];
    return segmentsIntersect(
      { x: sa.a[0], y: sa.a[1] }, { x: sa.b[0], y: sa.b[1] },
      { x: sb.a[0], y: sb.a[1] }, { x: sb.b[0], y: sb.b[1] });
  };
  const frames: GeometryFrame[] = [];
  const allSegs = (active: string[], hot: string[]): GeometrySegment[] =>
    SH_SEGMENTS.map((s) => seg(`${s.id}a`, `${s.id}b`, hot.includes(s.id) ? "active" : active.includes(s.id) ? "final" : "rejected"));
  frames.push(frame(SH2_POINTS, {}, allSegs([], []),
    `初期状態: 線分 ${SH_SEGMENTS.length} 本。交差する組が1つでもあるかだけを判定する。縦の走査線を左から右へ動かし、アクティブ集合の中で上下に隣接する線分だけを判定する(全ペアは調べない)`));
  let active: string[] = [];
  let found: [string, string] | null = null;
  let checks = 0;
  for (const ev of events) {
    if (found) break;
    const neighbors: string[] = [];
    if (ev.kind === "start") {
      active.push(ev.id);
      active.sort((a, b) => yAt(a, ev.x + 0.01) - yAt(b, ev.x + 0.01));
      const idx = active.indexOf(ev.id);
      if (idx > 0) neighbors.push(active[idx - 1]);
      if (idx + 1 < active.length) neighbors.push(active[idx + 1]);
    } else {
      const idx = active.indexOf(ev.id);
      if (idx > 0 && idx + 1 < active.length) neighbors.push(active[idx - 1], active[idx + 1]);
      active = active.filter((id) => id !== ev.id);
    }
    let note = "";
    if (ev.kind === "start") {
      for (const nb of neighbors) {
        checks++;
        if (intersects(ev.id, nb)) { found = [ev.id, nb]; break; }
      }
      note = neighbors.length > 0
        ? `上下の隣接線分 ${neighbors.join("・")} とだけ交差判定した(累計 ${checks} 回)`
        : "隣接線分がないので判定なし";
    } else if (neighbors.length === 2) {
      checks++;
      if (intersects(neighbors[0], neighbors[1])) found = [neighbors[0], neighbors[1]];
      note = `削除で新たに隣接した ${neighbors[0]} と ${neighbors[1]} を判定した(累計 ${checks} 回)`;
    } else {
      note = "新たに隣接する組はない";
    }
    const states: Record<string, GeometryPointState> = {};
    active.forEach((id) => { states[`${id}a`] = "candidate"; states[`${id}b`] = "candidate"; });
    states[`${ev.id}a`] = "current";
    states[`${ev.id}b`] = "current";
    if (found) found.forEach((id) => { states[`${id}a`] = "hull"; states[`${id}b`] = "hull"; });
    frames.push(frame(SH2_POINTS, states, allSegs(active, found ?? [ev.id]),
      found
        ? `走査線 x=${f2(ev.x)} で線分 ${found[0]} と ${found[1]} の交差を検出した。判定は累計 ${checks} 回で済み、全ペア ${SH_SEGMENTS.length * (SH_SEGMENTS.length - 1) / 2} 通りを調べる前に打ち切れる`
        : `イベント x=${f2(ev.x)}: 線分 ${ev.id} の${ev.kind === "start" ? "始点に到達しアクティブ集合へ挿入" : "終点に到達しアクティブ集合から削除"}。${note}。アクティブ集合(下から)は [${active.join(", ")}]`,
      [lineOv({ x: ev.x, y: 0 }, { x: ev.x, y: 10 }, "active", "sweep")]));
  }
  const finalStates: Record<string, GeometryPointState> = {};
  if (found) found.forEach((id) => { finalStates[`${id}a`] = "hull"; finalStates[`${id}b`] = "hull"; });
  frames.push(frame(SH2_POINTS, finalStates, allSegs([], found ?? []),
    found
      ? `結論: 交差あり。線分 ${found[0]} と ${found[1]} が交差する。隣接判定 ${checks} 回で判定でき、交点を列挙せずに済んだ`
      : `結論: 交差なし。隣接判定 ${checks} 回で全イベントを処理した`));
  return frames;
}

// ===========================================================================
// 粘菌アルゴリズム(SMA): 順位に応じた重みと振動で最良解へ収束する
// ===========================================================================
export const SMA_OPTIMUM = { x: 6.5, y: 6 };
export const SMA_AGENTS = 12;
export const SMA_SEED = 53;
export const smaObjective = (p: XY): number =>
  (p.x - SMA_OPTIMUM.x) ** 2 + (p.y - SMA_OPTIMUM.y) ** 2
  + 1.5 * (2 - Math.cos(2 * Math.PI * (p.x - SMA_OPTIMUM.x)) - Math.cos(2 * Math.PI * (p.y - SMA_OPTIMUM.y)));
function slimeRun(): { snapshots: XY[][]; bests: number[] } {
  const rng = makeRng(SMA_SEED);
  let agents: XY[] = Array.from({ length: SMA_AGENTS }, () => ({ x: rng() * 4.5, y: rng() * 4.5 }));
  let best = agents.reduce((a, b) => (smaObjective(a) < smaObjective(b) ? a : b));
  const snapshots: XY[][] = [agents.map((a) => ({ ...a }))];
  const bests: number[] = [smaObjective(best)];
  const iterations = 24;
  for (let iter = 1; iter <= iterations; iter++) {
    const sorted = [...agents].sort((a, b) => smaObjective(a) - smaObjective(b));
    const worst = smaObjective(sorted[sorted.length - 1]);
    const bestVal = smaObjective(sorted[0]);
    if (bestVal < smaObjective(best)) best = { ...sorted[0] };
    const aParam = Math.atanh(clamp(1 - iter / iterations, 0.01, 0.99)); // arctanh(1-t/T)
    agents = agents.map((agent) => {
      const rank = sorted.indexOf(agent);
      // 順位に応じた重み(対数スケール、ランダムな符号で振動)
      const ratio = (worst - smaObjective(agent)) / (worst - bestVal + 1e-9);
      const rankFactor = (SMA_AGENTS - rank) / SMA_AGENTS;
      const weight = 1 + (rng() < 0.5 ? 1 : -1) * rng() * Math.log10(ratio + 1) * rankFactor;
      const p = Math.tanh(Math.abs(smaObjective(agent) - bestVal));
      const r = rng();
      if (r < 0.03) return { x: rng() * 10, y: rng() * 10 }; // ランダム再配置
      const vb = (rng() * 2 - 1) * aParam;
      const vc = 1 - iter / iterations;
      if (r < p) {
        const other = agents[Math.floor(rng() * agents.length)];
        return {
          x: clamp(best.x + vb * (weight * other.x - agent.x), 0, 10),
          y: clamp(best.y + vb * (weight * other.y - agent.y), 0, 10),
        };
      }
      return { x: clamp(vc * agent.x, 0, 10), y: clamp(vc * agent.y, 0, 10) };
    });
    const curBest = agents.reduce((a2, b2) => (smaObjective(a2) < smaObjective(b2) ? a2 : b2));
    if (smaObjective(curBest) < smaObjective(best)) best = { ...curBest };
    if (iter % 2 === 0) {
      snapshots.push(agents.map((a) => ({ ...a })));
      bests.push(smaObjective(best));
    }
  }
  return { snapshots, bests };
}
const SMA_RUN = slimeRun();
const SMA_POINTS: GeometryPoint[] = [
  { id: "OPT", x: SMA_OPTIMUM.x, y: SMA_OPTIMUM.y, shape: "diamond" },
  ...snapPts("A", SMA_RUN.snapshots),
];
function slimeSteps(): GeometryFrame[] {
  return SMA_RUN.snapshots.map((snap, t) => {
    const bestIdx = snap.reduce((bi, a, i) => (smaObjective(a) < smaObjective(snap[bi]) ? i : bi), 0);
    const states: Record<string, GeometryPointState> = {
      ...snapStates("A", SMA_AGENTS, t, "candidate", "idle", { [bestIdx]: "current" }),
      OPT: "hull",
    };
    const last = t === SMA_RUN.snapshots.length - 1;
    const desc = t === 0
      ? `初期状態: 粘菌の個体 ${SMA_AGENTS} 個を左下にランダム配置(固定シード ${SMA_SEED})。目的関数は最適点◆(${SMA_OPTIMUM.x}, ${SMA_OPTIMUM.y}) までの距離の2乗+波打ち(Rastrigin型)で、初期の最良値は ${f2(SMA_RUN.bests[0])}`
      : last
        ? `結論: 24反復で最良値は ${f2(SMA_RUN.bests[0])}→${f3(SMA_RUN.bests[t])} まで下がり、個体群は最適点の近くに集まった。順位に応じた重みと振動が探索と活用を切り替えた`
        : `反復 ${t * 2}: 順位に応じた重み W(対数スケール+ランダムな符号)と p=tanh|f−f_best| で更新方法を切り替える。これまでの最良値は ${f3(SMA_RUN.bests[t])}`;
    return frame(SMA_POINTS, states, [seg(snapId("A", bestIdx, t), "OPT")], desc);
  });
}

// ===========================================================================
// Stanleyコントローラ: δ = θe + atan2(k·e, v)(e は右側を正とする横偏差)
// ===========================================================================
export const ST_PATH: XY[] = Array.from({ length: 21 }, (_, i) => ({ x: i * 0.5, y: 5 + 1.8 * Math.sin(i * 0.3 + 0.4) }));
export const ST_GAIN = 1.2;
export const ST_SPEED = 0.45;
function stanleyRun(): { trail: XY[]; info: { nearest: number; e: number; thetaE: number; delta: number }[] } {
  let pos: XY = { x: 0, y: 7.6 };
  let heading = -0.2;
  const trail: XY[] = [{ ...pos }];
  const info: { nearest: number; e: number; thetaE: number; delta: number }[] = [];
  const wheelbase = 0.9;
  for (let step = 0; step < 90; step++) {
    let nearest = 0;
    ST_PATH.forEach((p, i) => { if (dxy(p, pos) < dxy(ST_PATH[nearest], pos)) nearest = i; });
    const np = ST_PATH[nearest];
    const next = ST_PATH[Math.min(nearest + 1, ST_PATH.length - 1)];
    const prev = ST_PATH[Math.max(nearest - 1, 0)];
    const tangent = Math.atan2(next.y - prev.y, next.x - prev.x);
    // 横偏差 e: 経路の右側にいるとき正(左側が正の外積の符号を反転)
    const cross = Math.cos(tangent) * (pos.y - np.y) - Math.sin(tangent) * (pos.x - np.x);
    const e = -cross;
    const thetaE = wrapAngle(tangent - heading);
    const delta = clamp(thetaE + Math.atan2(ST_GAIN * e, ST_SPEED), -0.7, 0.7);
    if (step % 3 === 0) info.push({ nearest, e, thetaE, delta });
    heading += (ST_SPEED / wheelbase) * Math.tan(delta);
    pos = { x: pos.x + Math.cos(heading) * ST_SPEED, y: pos.y + Math.sin(heading) * ST_SPEED };
    if (step % 3 === 2) trail.push({ ...pos });
    if (pos.x > 9.9) break;
  }
  while (info.length > trail.length) info.pop();
  return { trail, info };
}
const ST_RUN = stanleyRun();
const ST_POINTS: GeometryPoint[] = [
  ...ST_PATH.map((p, i) => ({ id: `R${i}`, x: p.x, y: p.y })),
  ...ST_RUN.trail.map((p, i) => ({ id: `V${i}`, x: p.x, y: p.y, shape: "diamond" as GeometryShape })),
];
function stanleySteps(): GeometryFrame[] {
  const pathSegs = ST_PATH.slice(1).map((_, i) => seg(`R${i}`, `R${i + 1}`, "final"));
  return ST_RUN.trail.map((pos, t) => {
    const inf = ST_RUN.info[Math.min(t, ST_RUN.info.length - 1)];
    const states: Record<string, GeometryPointState> = {};
    for (let i = 0; i < t; i++) states[`V${i}`] = "candidate";
    states[`V${t}`] = "current";
    states[`R${inf.nearest}`] = "hull";
    const last = t === ST_RUN.trail.length - 1;
    const desc = t === 0
      ? `初期状態: 車両(◆)は経路の左側に横偏差 |e|=${f2(Math.abs(inf.e))} だけずれた (${f2(pos.x)}, ${f2(pos.y)})。最近傍点 R${inf.nearest} への横偏差と方位誤差から操舵角を直接決める(先読み点は使わない)`
      : last
        ? `結論: 車両は経路終端付近 (${f2(pos.x)}, ${f2(pos.y)}) に到達し、横偏差は e=${f3(inf.e)} まで縮んだ。方位誤差と横偏差の両方をフィードバックすることで経路に吸着した`
        : `ステップ ${t * 3}: 最近傍点 R${inf.nearest}、横偏差 e=${f3(inf.e)}(右が正)、方位誤差 θe=${f2((inf.thetaE * 180) / Math.PI)}°、操舵角 δ=θe+atan2(k·e, v)=${f2((inf.delta * 180) / Math.PI)}°(k=${ST_GAIN})`;
    return frame(ST_POINTS, states, [...pathSegs, seg(`V${t}`, `R${inf.nearest}`)], desc);
  });
}

// ===========================================================================
// ステアリング行動: seek / arrive / flee を同時に走らせて比較する
// ===========================================================================
export const SB_TARGET = { x: 8.6, y: 8.2 };
export const SB_THREAT = { x: 5.2, y: 2.2 };
export const SB_SLOWING_RADIUS = 2.4;
function steeringRun(): { trails: XY[][]; speeds: number[][] } {
  // agent0=seek, agent1=arrive, agent2=flee
  let pos: XY[] = [{ x: 1, y: 1.4 }, { x: 1, y: 5.4 }, { x: 4.4, y: 3.2 }];
  let vel: XY[] = [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0.2, y: 0 }];
  const maxSpeed = 0.42;
  const maxForce = 0.09;
  const trails: XY[][] = [pos.map((p) => ({ ...p }))];
  const speeds: number[][] = [vel.map(norm)];
  for (let step = 0; step < 36; step++) {
    vel = vel.map((v, i) => {
      let desired: XY;
      if (i === 0) {
        const u = unit({ x: SB_TARGET.x - pos[i].x, y: SB_TARGET.y - pos[i].y });
        desired = { x: u.x * maxSpeed, y: u.y * maxSpeed };
      } else if (i === 1) {
        const to = { x: SB_TARGET.x - pos[i].x, y: SB_TARGET.y - pos[i].y };
        const d = norm(to);
        const speed = maxSpeed * clamp(d / SB_SLOWING_RADIUS, 0, 1);
        const u = unit(to);
        desired = { x: u.x * speed, y: u.y * speed };
      } else {
        const u = unit({ x: pos[i].x - SB_THREAT.x, y: pos[i].y - SB_THREAT.y });
        desired = { x: u.x * maxSpeed, y: u.y * maxSpeed };
      }
      let steering = { x: desired.x - v.x, y: desired.y - v.y };
      if (norm(steering) > maxForce) {
        const u = unit(steering);
        steering = { x: u.x * maxForce, y: u.y * maxForce };
      }
      let nv = { x: v.x + steering.x, y: v.y + steering.y };
      if (norm(nv) > maxSpeed) {
        const u = unit(nv);
        nv = { x: u.x * maxSpeed, y: u.y * maxSpeed };
      }
      return nv;
    });
    pos = pos.map((p, i) => ({ x: clamp(p.x + vel[i].x, 0.2, 9.8), y: clamp(p.y + vel[i].y, 0.2, 9.8) }));
    if ((step + 1) % 3 === 0) {
      trails.push(pos.map((p) => ({ ...p })));
      speeds.push(vel.map(norm));
    }
  }
  return { trails, speeds };
}
const SB_RUN = steeringRun();
const SB_POINTS: GeometryPoint[] = [
  { id: "T", x: SB_TARGET.x, y: SB_TARGET.y, shape: "diamond" },
  { id: "X", x: SB_THREAT.x, y: SB_THREAT.y, shape: "triangle" },
  ...snapPts("A", SB_RUN.trails, ["circle", "square", "circle"]),
];
function steeringSteps(): GeometryFrame[] {
  return SB_RUN.trails.map((snap, t) => {
    const [seek, arrive, flee] = snap;
    const speeds = SB_RUN.speeds[t];
    const states: Record<string, GeometryPointState> = {
      ...snapStates("A", 3, t, "current", "candidate"),
      T: "hull", X: "rejected",
    };
    const last = t === SB_RUN.trails.length - 1;
    const desc = t === 0
      ? `初期状態: 3つのエージェントが同じ計算パターン steering=desired−current で動く。seek(●左下)と arrive(■左)は目標◆(${SB_TARGET.x}, ${SB_TARGET.y}) へ、flee(●中央)は脅威▲(${SB_THREAT.x}, ${SB_THREAT.y}) から逃げる。最大速度 0.42・最大操舵力 0.09`
      : last
        ? `結論: seek は目標まで距離 ${f2(dxy(seek, SB_TARGET))} まで近づいたが速度 ${f2(speeds[0])} のまま通り過ぎようとし、arrive は距離 ${f2(dxy(arrive, SB_TARGET))}・速度 ${f3(speeds[1])} まで減速して止まった。flee は脅威から距離 ${f2(dxy(flee, SB_THREAT))} まで離れた`
        : `ステップ ${t * 3}: seek は目標まで ${f2(dxy(seek, SB_TARGET))}(速度 ${f2(speeds[0])})、arrive は ${f2(dxy(arrive, SB_TARGET))}(減速半径 ${SB_SLOWING_RADIUS} 内では距離に比例して減速、速度 ${f2(speeds[1])})、flee は脅威から ${f2(dxy(flee, SB_THREAT))}`;
    return frame(SB_POINTS, states, [seg(snapId("A", 0, t), "T"), seg(snapId("A", 1, t), "T"), seg(snapId("A", 2, t), "X", "rejected")], desc,
      [arcOv(SB_TARGET, SB_SLOWING_RADIUS, "guide", "slowing")]);
  });
}

// ===========================================================================
// SVM: 劣勾配法(Pegasos風)でマージン最大化の境界を求める
// ===========================================================================
export const SVM_DATA: { x: number; y: number; label: 1 | -1 }[] = [
  [1.4, 7.6, 1], [2.2, 8.6, 1], [2.8, 6.8, 1], [1.8, 5.8, 1], [3.6, 8.0, 1], [3.2, 5.4, 1], [4.4, 7.0, 1], [2.6, 9.2, 1],
  [6.2, 3.2, -1], [7.2, 2.4, -1], [7.8, 4.0, -1], [6.6, 1.6, -1], [8.6, 2.8, -1], [5.8, 4.4, -1], [8.2, 5.2, -1], [6.0, 5.6, -1],
].map(([x, y, label]) => ({ x, y, label: label as 1 | -1 }));
const SVM_POINTS: GeometryPoint[] = SVM_DATA.map((d, i) => ({
  id: `P${i}`, x: d.x, y: d.y, shape: (d.label === 1 ? "circle" : "square") as GeometryShape,
}));
function svmRun(): { snapshots: { w: XY; b: number; margin: number; errors: number }[] } {
  // 特徴を中心化して Pegasos: min (λ/2)||w||² + mean hinge(1 - y(w·x+b))
  const cx = 5;
  const cy = 5;
  const lambda = 0.02;
  let w: XY = { x: 0.01, y: 0.01 };
  let b = 0;
  const snapshots: { w: XY; b: number; margin: number; errors: number }[] = [];
  const record = () => {
    const margins = SVM_DATA.map((d) => d.label * (w.x * (d.x - cx) + w.y * (d.y - cy) + b));
    snapshots.push({
      w: { ...w }, b,
      margin: 2 / Math.max(1e-9, norm(w)),
      errors: margins.filter((m) => m < 0).length,
    });
  };
  record();
  for (let iter = 1; iter <= 2400; iter++) {
    const eta = 1 / (lambda * iter);
    const d = SVM_DATA[(iter - 1) % SVM_DATA.length];
    const x = { x: d.x - cx, y: d.y - cy };
    const shrink = 1 - eta * lambda;
    w = { x: w.x * shrink, y: w.y * shrink };
    if (d.label * (w.x * x.x + w.y * x.y + b) < 1) {
      w = { x: w.x + (eta * d.label * x.x) / 4, y: w.y + (eta * d.label * x.y) / 4 };
      b += (eta * d.label) / 4;
    }
    const maxNorm = 1 / Math.sqrt(lambda);
    if (norm(w) > maxNorm) {
      const u = unit(w);
      w = { x: u.x * maxNorm, y: u.y * maxNorm };
    }
    if (iter % 300 === 0) record();
  }
  return { snapshots };
}
const SVM_RUN = svmRun();
function svmSteps(): GeometryFrame[] {
  const cx = 5;
  const cy = 5;
  return SVM_RUN.snapshots.map((snap, t) => {
    const { w, b } = snap;
    // 境界線 w·(x-c)+b=0 とマージン線 =±1 を、法線方向の2点から描く
    const center: XY = { x: cx - (b * w.x) / (norm(w) ** 2 || 1), y: cy - (b * w.y) / (norm(w) ** 2 || 1) };
    const dir = unit({ x: -w.y, y: w.x });
    const normal = unit(w);
    const halfMargin = 1 / Math.max(1e-9, norm(w));
    const mkLine = (offset: number, state: GeometryOverlayState, label: string): GeometryOverlay => lineOv(
      { x: center.x + normal.x * offset - dir.x * 7, y: center.y + normal.y * offset - dir.y * 7 },
      { x: center.x + normal.x * offset + dir.x * 7, y: center.y + normal.y * offset + dir.y * 7 },
      state, label);
    const last = t === SVM_RUN.snapshots.length - 1;
    const states: Record<string, GeometryPointState> = {};
    SVM_DATA.forEach((d, i) => {
      const m = d.label * (w.x * (d.x - cx) + w.y * (d.y - cy) + b);
      states[`P${i}`] = last && m <= 1.15 ? "hull" : m < 0 ? "rejected" : "candidate";
    });
    const supportCount = SVM_DATA.filter((d) => d.label * (w.x * (d.x - cx) + w.y * (d.y - cy) + b) <= 1.15).length;
    const desc = t === 0
      ? `初期状態: クラス+1(●)8点とクラス−1(■)8点。境界の法線 w≈(0, 0) から始め、ヒンジ損失と ||w||² のペナルティを劣勾配法で最適化してマージン(境界から最も近い点までの距離×2)を最大化する`
      : last
        ? `結論: 誤分類 ${snap.errors} 点、マージン幅は ${f2(snap.margin)} まで広がった。境界を支えるサポートベクターは ${supportCount} 点(マージン線の内側)で、残りの点を動かしても境界は変わらない`
        : `反復 ${t * 300}: w=(${f3(w.x)}, ${f3(w.y)})、b=${f3(b)}。誤分類 ${snap.errors} 点、マージン幅 ${f2(snap.margin)}。マージン線(±1)の内側の点が境界を押し広げている`;
    return frame(SVM_POINTS, states, [], desc,
      [mkLine(0, last ? "final" : "active", "boundary"), mkLine(halfMargin, "guide", "margin+"), mkLine(-halfMargin, "guide", "margin-")]);
  });
}

// ===========================================================================
// t-SNE: 高次元の類似度分布 P と低次元の t 分布 Q の KL を勾配降下で最小化
// ===========================================================================
export const TSNE_HIGH: number[][] = (() => {
  const rng = makeRng(61);
  const centers = [[0, 0, 0, 0], [4, 4, 0, 0], [0, 4, 4, 4]];
  const out: number[][] = [];
  centers.forEach((c) => {
    for (let i = 0; i < 6; i++) out.push(c.map((v) => v + (rng() - 0.5) * 1.6));
  });
  return out;
})();
export const TSNE_PERPLEXITY = 5;
export const TSNE_SEED = 67;
function tsneProbabilities(): number[][] {
  const n = TSNE_HIGH.length;
  const dist2 = TSNE_HIGH.map((a) => TSNE_HIGH.map((b) => a.reduce((s, v, k) => s + (v - b[k]) ** 2, 0)));
  const cond: number[][] = [];
  for (let i = 0; i < n; i++) {
    // perplexity を満たす帯域 β=1/(2σ²) を二分探索
    let beta = 1;
    let lo = -Infinity;
    let hi = Infinity;
    let row: number[] = new Array(n).fill(0);
    for (let iter = 0; iter < 60; iter++) {
      row = dist2[i].map((d, j) => (i === j ? 0 : Math.exp(-beta * d)));
      const sum = row.reduce((s, v) => s + v, 0) || 1e-12;
      row = row.map((v) => v / sum);
      const entropy = -row.reduce((s, p) => s + (p > 1e-12 ? p * Math.log(p) : 0), 0);
      const perplexity = Math.exp(entropy);
      if (Math.abs(perplexity - TSNE_PERPLEXITY) < 1e-4) break;
      if (perplexity > TSNE_PERPLEXITY) {
        lo = beta;
        beta = hi === Infinity ? beta * 2 : (beta + hi) / 2;
      } else {
        hi = beta;
        beta = lo === -Infinity ? beta / 2 : (beta + lo) / 2;
      }
    }
    cond.push(row);
  }
  return cond.map((row, i) => row.map((p, j) => Math.max((p + cond[j][i]) / (2 * n), 1e-12)));
}
function tsneRun(): { snapshots: XY[][]; kls: number[] } {
  const P = tsneProbabilities();
  const n = TSNE_HIGH.length;
  const rng = makeRng(TSNE_SEED);
  let Y: XY[] = Array.from({ length: n }, () => ({ x: 5 + (rng() - 0.5) * 0.6, y: 5 + (rng() - 0.5) * 0.6 }));
  let velocity: XY[] = Y.map(() => ({ x: 0, y: 0 }));
  const snapshots: XY[][] = [];
  const kls: number[] = [];
  const computeQ = (): { Q: number[][]; num: number[][] } => {
    const num = Y.map((a, i) => Y.map((b, j) => (i === j ? 0 : 1 / (1 + (a.x - b.x) ** 2 + (a.y - b.y) ** 2))));
    const sum = num.flat().reduce((s, v) => s + v, 0) || 1e-12;
    return { Q: num.map((row) => row.map((v) => Math.max(v / sum, 1e-12))), num };
  };
  const kl = (): number => {
    const { Q } = computeQ();
    let s = 0;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j) s += P[i][j] * Math.log(P[i][j] / Q[i][j]);
    return s;
  };
  snapshots.push(Y.map((p) => ({ ...p })));
  kls.push(kl());
  const iterations = 300;
  for (let iter = 1; iter <= iterations; iter++) {
    const { Q, num } = computeQ();
    const exaggeration = iter <= 100 ? 4 : 1; // early exaggeration
    const grad: XY[] = Y.map((yi, i) => {
      let gx = 0;
      let gy = 0;
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        const coeff = 4 * (exaggeration * P[i][j] - Q[i][j]) * num[i][j];
        gx += coeff * (yi.x - Y[j].x);
        gy += coeff * (yi.y - Y[j].y);
      }
      return { x: gx, y: gy };
    });
    const momentum = iter <= 100 ? 0.5 : 0.8;
    velocity = velocity.map((v, i) => ({
      x: momentum * v.x - 1.4 * grad[i].x,
      y: momentum * v.y - 1.4 * grad[i].y,
    }));
    Y = Y.map((p, i) => ({ x: p.x + velocity[i].x, y: p.y + velocity[i].y }));
    const c = centroid(Y);
    Y = Y.map((p) => ({ x: p.x - c.x + 5, y: p.y - c.y + 5 }));
    if (iter % 50 === 0) {
      snapshots.push(Y.map((p) => ({ ...p })));
      kls.push(kl());
    }
  }
  return { snapshots, kls };
}
const TSNE_RUN = tsneRun();
const TSNE_SHAPES: GeometryShape[] = TSNE_HIGH.map((_, i) => (i < 6 ? "circle" : i < 12 ? "square" : "triangle"));
const TSNE_POINTS = snapPts("A", TSNE_RUN.snapshots, TSNE_SHAPES);
function tsneSteps(): GeometryFrame[] {
  const n = TSNE_HIGH.length;
  return TSNE_RUN.snapshots.map((snap, t) => {
    let within = 0;
    let withinCount = 0;
    let between = 0;
    let betweenCount = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      if (Math.floor(i / 6) === Math.floor(j / 6)) { within += dxy(snap[i], snap[j]); withinCount++; }
      else { between += dxy(snap[i], snap[j]); betweenCount++; }
    }
    const last = t === TSNE_RUN.snapshots.length - 1;
    const desc = t === 0
      ? `初期状態: 4次元で3クラスタ(●■▲各6点)の ${n} 点を、2次元の中央付近にランダム初期化(固定シード ${TSNE_SEED})。高次元の類似度 P は perplexity=${TSNE_PERPLEXITY} で帯域を調整して計算済み。KL(P||Q)=${f3(TSNE_RUN.kls[0])}`
      : last
        ? `結論: KL(P||Q) は ${f3(TSNE_RUN.kls[0])}→${f3(TSNE_RUN.kls[t])} まで下がり、2次元でも3クラスタが分離した(クラスタ内平均距離 ${f2(within / withinCount)} に対してクラスタ間 ${f2(between / betweenCount)})。裾の重い t 分布が混雑問題を避ける`
        : `反復 ${t * 50}: 低次元の類似度 Q(自由度1の t 分布)との KL(P||Q)=${f3(TSNE_RUN.kls[t])}。${t <= 1 ? "初期は P を4倍に強調(early exaggeration)してクラスタを固める" : "勾配降下で埋め込みを調整中"}。クラスタ内平均距離 ${f2(within / withinCount)}・クラスタ間 ${f2(between / betweenCount)}`;
    return frame(TSNE_POINTS, snapStates("A", n, t, "candidate"), [], desc);
  });
}

// ===========================================================================
// トポロジカル群れ: 半径ではなく「近い順に k 羽」の近傍と整列する
// ===========================================================================
export const TOPO_COUNT = 16;
export const TOPO_K = 6;
export const TOPO_SEED = 71;
function topoRun(): { snapshots: XY[][]; polarizations: number[]; kthDistances: number[]; neighborSets: number[][] } {
  const rng = makeRng(TOPO_SEED);
  let pos: XY[] = Array.from({ length: TOPO_COUNT }, () => ({ x: 3.5 + rng() * 3, y: 3.5 + rng() * 3 }));
  let headings: number[] = Array.from({ length: TOPO_COUNT }, () => rng() * Math.PI * 2);
  const snapshots: XY[][] = [pos.map((p) => ({ ...p }))];
  const polarizations: number[] = [];
  const kthDistances: number[] = [];
  const neighborSets: number[][] = [];
  const record = () => {
    const sx = mean(headings.map(Math.cos));
    const sy = mean(headings.map(Math.sin));
    polarizations.push(Math.hypot(sx, sy));
    const kth = pos.map((p, i) => {
      const ds = pos.map((q, j) => (i === j ? Infinity : dxy(p, q))).sort((a, b) => a - b);
      return ds[TOPO_K - 1];
    });
    kthDistances.push(mean(kth));
    const focal = 0;
    neighborSets.push(pos.map((q, j) => ({ j, d: dxy(pos[focal], q) }))
      .filter(({ j }) => j !== focal).sort((a, b) => a.d - b.d).slice(0, TOPO_K).map(({ j }) => j));
  };
  record();
  for (let step = 0; step < 24; step++) {
    headings = headings.map((heading, i) => {
      const neighbors = pos.map((q, j) => ({ j, d: dxy(pos[i], q) }))
        .filter(({ j }) => j !== i).sort((a, b) => a.d - b.d).slice(0, TOPO_K);
      const alignX = mean(neighbors.map(({ j }) => Math.cos(headings[j])));
      const alignY = mean(neighbors.map(({ j }) => Math.sin(headings[j])));
      let sepX = 0;
      let sepY = 0;
      neighbors.forEach(({ j, d }) => {
        if (d < 0.55 && d > 1e-6) {
          sepX += (pos[i].x - pos[j].x) / d;
          sepY += (pos[i].y - pos[j].y) / d;
        }
      });
      const desired = Math.atan2(alignY + sepY * 0.6 + (5 - pos[i].y) * 0.03, alignX + sepX * 0.6 + (5 - pos[i].x) * 0.03);
      return heading + wrapAngle(desired - heading) * 0.45 + (rng() - 0.5) * 0.06;
    });
    pos = pos.map((p, i) => ({
      x: clamp(p.x + Math.cos(headings[i]) * 0.24, 0.3, 9.7),
      y: clamp(p.y + Math.sin(headings[i]) * 0.24, 0.3, 9.7),
    }));
    if ((step + 1) % 4 === 0) {
      snapshots.push(pos.map((p) => ({ ...p })));
      record();
    }
  }
  return { snapshots, polarizations, kthDistances, neighborSets };
}
const TOPO_RUN = topoRun();
const TOPO_POINTS = snapPts("A", TOPO_RUN.snapshots);
function topoSteps(): GeometryFrame[] {
  return TOPO_RUN.snapshots.map((_, t) => {
    const neighbors = TOPO_RUN.neighborSets[t];
    const states = snapStates("A", TOPO_COUNT, t, "candidate", "idle", { 0: "current" });
    neighbors.forEach((j) => { states[snapId("A", j, t)] = "hull"; });
    const last = t === TOPO_RUN.snapshots.length - 1;
    const desc = t === 0
      ? `初期状態: ${TOPO_COUNT} 羽がランダムな向きで飛ぶ(固定シード ${TOPO_SEED})。各個体は固定半径ではなく、近い順に ${TOPO_K} 羽だけを近傍とする(注目個体◆から線で結んだ ${TOPO_K} 羽)。向きのそろい具合(秩序変数)は ${f2(TOPO_RUN.polarizations[0])}`
      : last
        ? `結論: 24ステップで秩序変数は ${f2(TOPO_RUN.polarizations[0])}→${f2(TOPO_RUN.polarizations[t])} まで上がり、群れの向きがそろった。${TOPO_K} 番目に近い個体までの平均距離は ${f2(TOPO_RUN.kthDistances[t])} で、密度が変わっても近傍数は常に ${TOPO_K} 羽に保たれる`
        : `ステップ ${t * 4}: 各個体が近い順 ${TOPO_K} 羽の平均方向へ向きを寄せる。秩序変数 ${f2(TOPO_RUN.polarizations[t])}、${TOPO_K} 番目の近傍までの平均距離 ${f2(TOPO_RUN.kthDistances[t])}`;
    return frame(TOPO_POINTS, states, neighbors.map((j) => seg(snapId("A", 0, t), snapId("A", j, t))), desc);
  });
}

// ===========================================================================
// Vicsekモデル: 半径内の平均方向+ノイズで向きを更新し、秩序が創発する
// ===========================================================================
export const VICSEK_COUNT = 20;
export const VICSEK_RADIUS = 1.6;
export const VICSEK_NOISE = 0.35;
export const VICSEK_SEED = 83;
export const VICSEK_BOX = 8;
function vicsekRun(): { snapshots: XY[][]; polarizations: number[]; neighborCounts: number[] } {
  const rng = makeRng(VICSEK_SEED);
  let pos: XY[] = Array.from({ length: VICSEK_COUNT }, () => ({ x: 1 + rng() * VICSEK_BOX, y: 1 + rng() * VICSEK_BOX }));
  let headings: number[] = Array.from({ length: VICSEK_COUNT }, () => rng() * Math.PI * 2);
  const snapshots: XY[][] = [pos.map((p) => ({ ...p }))];
  const polarizations: number[] = [];
  const neighborCounts: number[] = [];
  const record = () => {
    polarizations.push(Math.hypot(mean(headings.map(Math.cos)), mean(headings.map(Math.sin))));
    neighborCounts.push(mean(pos.map((p, i) => pos.filter((q, j) => i !== j && dxy(p, q) <= VICSEK_RADIUS).length)));
  };
  record();
  for (let step = 0; step < 45; step++) {
    headings = headings.map((heading, i) => {
      const neighbors = pos.map((_, j) => j).filter((j) => dxy(pos[i], pos[j]) <= VICSEK_RADIUS);
      const avg = Math.atan2(
        mean(neighbors.map((j) => Math.sin(headings[j]))),
        mean(neighbors.map((j) => Math.cos(headings[j]))));
      void heading;
      return avg + (rng() - 0.5) * VICSEK_NOISE;
    });
    pos = pos.map((p, i) => ({
      x: 1 + (((p.x - 1 + Math.cos(headings[i]) * 0.28) % VICSEK_BOX) + VICSEK_BOX) % VICSEK_BOX,
      y: 1 + (((p.y - 1 + Math.sin(headings[i]) * 0.28) % VICSEK_BOX) + VICSEK_BOX) % VICSEK_BOX,
    }));
    if ((step + 1) % 5 === 0) {
      snapshots.push(pos.map((p) => ({ ...p })));
      record();
    }
  }
  return { snapshots, polarizations, neighborCounts };
}
const VICSEK_RUN = vicsekRun();
const VICSEK_POINTS = snapPts("A", VICSEK_RUN.snapshots);
function vicsekSteps(): GeometryFrame[] {
  return VICSEK_RUN.snapshots.map((_, t) => {
    const last = t === VICSEK_RUN.snapshots.length - 1;
    const desc = t === 0
      ? `初期状態: ${VICSEK_COUNT} 粒子が一定速度でランダムな向きに動く(固定シード ${VICSEK_SEED}、周期境界の箱 ${VICSEK_BOX}×${VICSEK_BOX})。秩序変数 φ=|平均の向きベクトル| は ${f2(VICSEK_RUN.polarizations[0])} で、向きはばらばら`
      : last
        ? `結論: 45ステップで秩序変数は φ=${f2(VICSEK_RUN.polarizations[0])}→${f2(VICSEK_RUN.polarizations[t])} まで上がった。半径 ${VICSEK_RADIUS} 内の平均方向に従うだけの規則から、ノイズ η=${VICSEK_NOISE} があっても集団の向きがそろう相転移的な秩序が創発する`
        : `ステップ ${t * 5}: 各粒子は半径 ${VICSEK_RADIUS} 内(平均 ${f2(VICSEK_RUN.neighborCounts[t])} 個)の平均方向にノイズ ±${f2(VICSEK_NOISE / 2)} rad を加えて向きを更新。秩序変数 φ=${f2(VICSEK_RUN.polarizations[t])}`;
    return frame(VICSEK_POINTS, snapStates("A", VICSEK_COUNT, t, "candidate"), [], desc,
      [rectOv(1, 1, 1 + VICSEK_BOX, 1 + VICSEK_BOX, "guide", "box")]);
  });
}

// ===========================================================================
// ウェルツル最小包含円: 点を1つずつ加え、外れたら周上の点を確定して作り直す
// ===========================================================================
export const WELZL_POINTS_RAW: [number, number][] = [
  [2, 3], [4.5, 8], [7.5, 7], [8.5, 3.5], [5.5, 1.5], [3, 5.5], [6, 4.5], [4, 2.5],
];
const WELZL_POINTS = mkPts(WELZL_POINTS_RAW, "P");
type Circle = { c: XY; r: number };
function circleFrom2(a: XY, b: XY): Circle {
  return { c: { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, r: dxy(a, b) / 2 };
}
function circleFrom3(a: XY, b: XY, c: XY): Circle {
  const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
  if (Math.abs(d) < 1e-9) {
    // 一直線: 最も離れた2点の直径円
    const pairs: [XY, XY][] = [[a, b], [b, c], [a, c]];
    return pairs.map(([p, q]) => circleFrom2(p, q)).reduce((m, cur) => (cur.r > m.r ? cur : m));
  }
  const ux = ((a.x ** 2 + a.y ** 2) * (b.y - c.y) + (b.x ** 2 + b.y ** 2) * (c.y - a.y) + (c.x ** 2 + c.y ** 2) * (a.y - b.y)) / d;
  const uy = ((a.x ** 2 + a.y ** 2) * (c.x - b.x) + (b.x ** 2 + b.y ** 2) * (a.x - c.x) + (c.x ** 2 + c.y ** 2) * (b.x - a.x)) / d;
  const center = { x: ux, y: uy };
  return { c: center, r: dxy(center, a) };
}
function welzlSteps(): GeometryFrame[] {
  const pts: XY[] = WELZL_POINTS_RAW.map(([x, y]) => ({ x, y }));
  const frames: GeometryFrame[] = [];
  let circle: Circle = { c: pts[0], r: 0 };
  let boundary: number[] = [0];
  frames.push(frame(WELZL_POINTS, { P0: "current" }, [],
    `初期状態: ${pts.length} 点を順に見て、最小包含円を更新していく。最初の点 P0 だけの円(半径 0)から始める`,
    [arcOv(circle.c, Math.max(circle.r, 0.05), "active", "circle")]));
  for (let i = 1; i < pts.length; i++) {
    const p = pts[i];
    if (dxy(p, circle.c) <= circle.r + 1e-9) {
      const states: Record<string, GeometryPointState> = { [`P${i}`]: "candidate" };
      boundary.forEach((b) => { states[`P${b}`] = "hull"; });
      frames.push(frame(WELZL_POINTS, states, [],
        `点 P${i}(${p.x}, ${p.y}) は現在の円(中心 (${f2(circle.c.x)}, ${f2(circle.c.y)})、半径 ${f2(circle.r)})の内側(中心からの距離 ${f2(dxy(p, circle.c))})なので何もしない`,
        [arcOv(circle.c, circle.r, "active", "circle")]));
      continue;
    }
    // p_i は周上にある。p_i だけの円から p_1..p_{i-1} を見直す
    circle = { c: p, r: 0 };
    boundary = [i];
    for (let j = 0; j < i; j++) {
      if (dxy(pts[j], circle.c) <= circle.r + 1e-9) continue;
      circle = circleFrom2(p, pts[j]);
      boundary = [i, j];
      for (let k = 0; k < j; k++) {
        if (dxy(pts[k], circle.c) <= circle.r + 1e-9) continue;
        circle = circleFrom3(p, pts[j], pts[k]);
        boundary = [i, j, k];
      }
    }
    const states: Record<string, GeometryPointState> = { [`P${i}`]: "current" };
    boundary.forEach((b) => { states[`P${b}`] = "hull"; });
    frames.push(frame(WELZL_POINTS, states, [],
      `点 P${i}(${p.x}, ${p.y}) が円の外側だったので、P${i} は周上にあると確定して円を作り直した。新しい円は中心 (${f2(circle.c.x)}, ${f2(circle.c.y)})、半径 ${f2(circle.r)}、周上の点は ${boundary.map((b) => `P${b}`).join("・")}`,
      [arcOv(circle.c, circle.r, "active", "circle")]));
  }
  const states: Record<string, GeometryPointState> = {};
  pts.forEach((_, i) => { states[`P${i}`] = boundary.includes(i) ? "hull" : "candidate"; });
  frames.push(frame(WELZL_POINTS, states, [],
    `結論: 最小包含円は中心 (${f2(circle.c.x)}, ${f2(circle.c.y)})、半径 ${f3(circle.r)}。全 ${pts.length} 点が円内にあり、周上の ${boundary.length} 点(${boundary.map((b) => `P${b}`).join("・")})が円を決定している`,
    [arcOv(circle.c, circle.r, "final", "circle")]));
  return frames;
}

// ===========================================================================
// クジラ最適化(WOA): 包囲・らせん・ランダム探索を確率的に切り替える
// ===========================================================================
export const WOA_OPTIMUM = { x: 3.2, y: 6.8 };
export const WOA_WHALES = 10;
export const WOA_SEED = 97;
export const woaObjective = (p: XY): number =>
  (p.x - WOA_OPTIMUM.x) ** 2 + (p.y - WOA_OPTIMUM.y) ** 2
  + 0.6 * (1 - Math.cos(2 * Math.PI * (p.x - WOA_OPTIMUM.x)) + 1 - Math.cos(2 * Math.PI * (p.y - WOA_OPTIMUM.y)));
function woaRun(): { snapshots: XY[][]; bests: number[]; behaviors: string[] } {
  const rng = makeRng(WOA_SEED);
  let whales: XY[] = Array.from({ length: WOA_WHALES }, () => ({ x: rng() * 10, y: rng() * 10 }));
  let best = whales.reduce((a, b) => (woaObjective(a) < woaObjective(b) ? a : b));
  const snapshots: XY[][] = [whales.map((w) => ({ ...w }))];
  const bests: number[] = [woaObjective(best)];
  const behaviors: string[] = [""];
  const iterations = 30;
  for (let iter = 1; iter <= iterations; iter++) {
    const a = 2 - (2 * iter) / iterations; // 2→0 に減衰
    let encircle = 0;
    let spiral = 0;
    let search = 0;
    whales = whales.map((whale) => {
      const p = rng();
      const A = 2 * a * rng() - a;
      const C = 2 * rng();
      if (p < 0.5) {
        if (Math.abs(A) < 1) {
          encircle++;
          const D = { x: Math.abs(C * best.x - whale.x), y: Math.abs(C * best.y - whale.y) };
          return { x: clamp(best.x - A * D.x, 0, 10), y: clamp(best.y - A * D.y, 0, 10) };
        }
        search++;
        const randomWhale = whales[Math.floor(rng() * whales.length)];
        const D = { x: Math.abs(C * randomWhale.x - whale.x), y: Math.abs(C * randomWhale.y - whale.y) };
        return { x: clamp(randomWhale.x - A * D.x, 0, 10), y: clamp(randomWhale.y - A * D.y, 0, 10) };
      }
      spiral++;
      const l = rng() * 2 - 1;
      const factor = Math.exp(0.6 * l) * Math.cos(2 * Math.PI * l);
      return {
        x: clamp(Math.abs(best.x - whale.x) * factor + best.x, 0, 10),
        y: clamp(Math.abs(best.y - whale.y) * factor + best.y, 0, 10),
      };
    });
    const curBest = whales.reduce((x, y) => (woaObjective(x) < woaObjective(y) ? x : y));
    if (woaObjective(curBest) < woaObjective(best)) best = { ...curBest };
    if (iter % 3 === 0) {
      snapshots.push(whales.map((w) => ({ ...w })));
      bests.push(woaObjective(best));
      behaviors.push(`包囲 ${encircle}・らせん ${spiral}・ランダム探索 ${search}`);
    }
  }
  return { snapshots, bests, behaviors };
}
const WOA_RUN = woaRun();
const WOA_POINTS: GeometryPoint[] = [
  { id: "OPT", x: WOA_OPTIMUM.x, y: WOA_OPTIMUM.y, shape: "diamond" },
  ...snapPts("A", WOA_RUN.snapshots),
];
function woaSteps(): GeometryFrame[] {
  return WOA_RUN.snapshots.map((snap, t) => {
    const bestIdx = snap.reduce((bi, w, i) => (woaObjective(w) < woaObjective(snap[bi]) ? i : bi), 0);
    const states: Record<string, GeometryPointState> = {
      ...snapStates("A", WOA_WHALES, t, "candidate", "idle", { [bestIdx]: "current" }),
      OPT: "hull",
    };
    const last = t === WOA_RUN.snapshots.length - 1;
    const desc = t === 0
      ? `初期状態: クジラ ${WOA_WHALES} 頭をランダム配置(固定シード ${WOA_SEED})。獲物=最良解の位置を追い、目的関数(最適点◆(${WOA_OPTIMUM.x}, ${WOA_OPTIMUM.y}) への距離+波打ち)の初期最良値は ${f2(WOA_RUN.bests[0])}`
      : last
        ? `結論: 30反復で最良値は ${f2(WOA_RUN.bests[0])}→${f3(WOA_RUN.bests[t])} まで下がり、クジラ群は最適点の周りに集まった。収束係数 a が 2→0 に減るにつれ探索から包囲へ移行した`
        : `反復 ${t * 3}: 収束係数 a=${f2(2 - (2 * t * 3) / 30)}。この反復の行動は ${WOA_RUN.behaviors[t]}。これまでの最良値は ${f3(WOA_RUN.bests[t])}`;
    return frame(WOA_POINTS, states, [seg(snapId("A", bestIdx, t), "OPT")], desc);
  });
}

// ===========================================================================
// Word2Vec CBOW / Skip-gram: 2次元埋め込みを softmax の勾配で学習する
// ===========================================================================
export const W2V_VOCAB = ["猫", "犬", "魚", "肉", "牛乳", "水", "食べる", "飲む"];
export const W2V_CORPUS: number[][] = [
  [0, 2, 6], // 猫 魚 食べる
  [1, 3, 6], // 犬 肉 食べる
  [0, 4, 7], // 猫 牛乳 飲む
  [1, 5, 7], // 犬 水 飲む
  [0, 3, 6],
  [1, 2, 6],
  [0, 5, 7],
  [1, 4, 7],
];
export const W2V_SEED = 103;
function word2vecRun(mode: "cbow" | "skipgram"): { snapshots: XY[][]; losses: number[]; probs: number[] } {
  const rng = makeRng(W2V_SEED + (mode === "cbow" ? 0 : 500));
  const V = W2V_VOCAB.length;
  // 入力ベクトル v と出力ベクトル v' (2次元)
  const input: XY[] = Array.from({ length: V }, () => ({ x: (rng() - 0.5) * 1.2, y: (rng() - 0.5) * 1.2 }));
  let output: XY[] = Array.from({ length: V }, () => ({ x: (rng() - 0.5) * 1.2, y: (rng() - 0.5) * 1.2 }));
  const lr = 0.35;
  const epochs = 240;
  const snapshots: XY[][] = [];
  const losses: number[] = [];
  const probs: number[] = [];
  const softmax = (h: XY): number[] => {
    const scores = output.map((o) => o.x * h.x + o.y * h.y);
    const max = Math.max(...scores);
    const exps = scores.map((s) => Math.exp(s - max));
    const sum = exps.reduce((s, v) => s + v, 0);
    return exps.map((e) => e / sum);
  };
  const evaluate = (): { loss: number; prob: number } => {
    let totalLoss = 0;
    let totalProb = 0;
    let count = 0;
    W2V_CORPUS.forEach(([a, b, c]) => {
      if (mode === "cbow") {
        const h = { x: (input[a].x + input[c].x) / 2, y: (input[a].y + input[c].y) / 2 };
        const p = softmax(h);
        totalLoss += -Math.log(Math.max(p[b], 1e-12));
        totalProb += p[b];
        count++;
      } else {
        [a, c].forEach((context) => {
          const p = softmax(input[b]);
          totalLoss += -Math.log(Math.max(p[context], 1e-12));
          totalProb += p[context];
          count++;
        });
      }
    });
    return { loss: totalLoss / count, prob: totalProb / count };
  };
  const record = () => {
    const center = centroid(input);
    snapshots.push(input.map((p) => ({ x: p.x - center.x + 5, y: p.y - center.y + 5 })));
    const { loss, prob } = evaluate();
    losses.push(loss);
    probs.push(prob);
  };
  record();
  for (let epoch = 1; epoch <= epochs; epoch++) {
    W2V_CORPUS.forEach(([a, b, c]) => {
      if (mode === "cbow") {
        // 文脈 (a, c) の平均 h から中心 b を予測
        const h = { x: (input[a].x + input[c].x) / 2, y: (input[a].y + input[c].y) / 2 };
        const p = softmax(h);
        const gradH = { x: 0, y: 0 };
        output = output.map((o, i) => {
          const coeff = p[i] - (i === b ? 1 : 0);
          gradH.x += coeff * o.x;
          gradH.y += coeff * o.y;
          return { x: o.x - lr * coeff * h.x, y: o.y - lr * coeff * h.y };
        });
        [a, c].forEach((ctx) => {
          input[ctx] = { x: input[ctx].x - (lr * gradH.x) / 2, y: input[ctx].y - (lr * gradH.y) / 2 };
        });
      } else {
        // 中心 b から文脈 a, c を1つずつ予測
        [a, c].forEach((context) => {
          const h = input[b];
          const p = softmax(h);
          const gradH = { x: 0, y: 0 };
          output = output.map((o, i) => {
            const coeff = p[i] - (i === context ? 1 : 0);
            gradH.x += coeff * o.x;
            gradH.y += coeff * o.y;
            return { x: o.x - lr * coeff * h.x, y: o.y - lr * coeff * h.y };
          });
          input[b] = { x: input[b].x - lr * gradH.x, y: input[b].y - lr * gradH.y };
        });
      }
    });
    if (epoch % 30 === 0) record();
  }
  return { snapshots, losses, probs };
}
const CBOW_RUN = word2vecRun("cbow");
const SKIP_RUN = word2vecRun("skipgram");
const CBOW_POINTS = snapPts("W", CBOW_RUN.snapshots);
const SKIP_POINTS = snapPts("W", SKIP_RUN.snapshots);
function word2vecSteps(mode: "cbow" | "skipgram"): GeometryFrame[] {
  const run = mode === "cbow" ? CBOW_RUN : SKIP_RUN;
  const points = mode === "cbow" ? CBOW_POINTS : SKIP_POINTS;
  const V = W2V_VOCAB.length;
  return run.snapshots.map((snap, t) => {
    // 「猫」の最近傍語(コサイン類似度)
    const cat = { x: snap[0].x - 5, y: snap[0].y - 5 };
    let nearest = 1;
    let bestCos = -Infinity;
    for (let i = 1; i < V; i++) {
      const v = { x: snap[i].x - 5, y: snap[i].y - 5 };
      const cos = (cat.x * v.x + cat.y * v.y) / ((norm(cat) * norm(v)) || 1);
      if (cos > bestCos) { bestCos = cos; nearest = i; }
    }
    const states = snapStates("W", V, t, "candidate", "idle", { 0: "current", [nearest]: "hull" });
    const last = t === run.snapshots.length - 1;
    const task = mode === "cbow"
      ? "文脈語の平均ベクトル h から中心語を予測する(例: 猫+食べる → 魚)"
      : "中心語から文脈語を1つずつ予測する(例: 魚 → 猫、魚 → 食べる)";
    const desc = t === 0
      ? `初期状態: 語彙 ${V} 語(${W2V_VOCAB.join("・")})の2次元埋め込みをランダム初期化(固定シード ${W2V_SEED})。${task}。平均損失 ${f3(run.losses[0])}、正解語の平均確率 ${f3(run.probs[0])}`
      : last
        ? `結論: 240エポックで平均損失は ${f3(run.losses[0])}→${f3(run.losses[t])}、正解語の平均確率は ${f3(run.probs[t])} まで上がった。「猫」の最近傍は「${W2V_VOCAB[nearest]}」(コサイン類似度 ${f2(bestCos)})で、似た文脈に現れる語が近くに集まった`
        : `エポック ${t * 30}: softmax の勾配で入力・出力ベクトルを更新。平均損失 ${f3(run.losses[t])}、正解語の平均確率 ${f3(run.probs[t])}、「猫」の最近傍は「${W2V_VOCAB[nearest]}」(cos=${f2(bestCos)})`;
    return frame(points, states, [seg(snapId("W", 0, t), snapId("W", nearest, t))], desc);
  });
}

// ===========================================================================
// レジストリ
// ===========================================================================
export const MORE_GEOMETRY_3_VISUALIZERS: Record<string, () => GeometryFrame[]> = {
  "polygon-clipping-sutherland-hodgman": shSteps,
  "power-diagram": powerSteps,
  "predator-prey-flocking": predatorSteps,
  "pure-pursuit-path-tracking": purePursuitSteps,
  "quad-tree": quadTreeSteps,
  "quorum-sensing-bee": beeSteps,
  "r-tree": rTreeSteps,
  "random-forest": randomForestSteps,
  "random-projection-lsh": lshSteps,
  "recursive-shadowcasting": shadowcastSteps,
  "ridge-lasso-regularization": ridgeLassoSteps,
  "rotating-calipers": rotatingCalipersSteps,
  "self-organizing-map": somSteps,
  "shamos-hoey-algorithm": shamosHoeySteps,
  "slime-mold-algorithm": slimeSteps,
  "stanley-controller": stanleySteps,
  "steering-behaviors": steeringSteps,
  svm: svmSteps,
  "t-sne-dimensionality-reduction": tsneSteps,
  "topological-interaction-flocking": topoSteps,
  "vicsek-model": vicsekSteps,
  "welzl-smallest-enclosing-circle": welzlSteps,
  "whale-optimization-algorithm": woaSteps,
  "word2vec-cbow": () => word2vecSteps("cbow"),
  "word2vec-skip-gram": () => word2vecSteps("skipgram"),
};

export const MORE_GEOMETRY_3_DATASETS: Record<string, GeometryDataset> = {
  "polygon-clipping-sutherland-hodgman": { points: SH_POINTS },
  "power-diagram": { points: POWER_POINTS },
  "predator-prey-flocking": { points: PRED_POINTS },
  "pure-pursuit-path-tracking": { points: PP_POINTS },
  "quad-tree": { points: QT_POINTS },
  "quorum-sensing-bee": { points: BEE_POINTS },
  "r-tree": { points: RT_POINTS },
  "random-forest": { points: RF_POINTS },
  "random-projection-lsh": { points: LSH_POINTS },
  "recursive-shadowcasting": { points: SC_POINTS },
  "ridge-lasso-regularization": { points: RL_POINTS },
  "rotating-calipers": { points: RC_POINTS },
  "self-organizing-map": { points: SOM_POINTS },
  "shamos-hoey-algorithm": { points: SH2_POINTS },
  "slime-mold-algorithm": { points: SMA_POINTS },
  "stanley-controller": { points: ST_POINTS },
  "steering-behaviors": { points: SB_POINTS },
  svm: { points: SVM_POINTS },
  "t-sne-dimensionality-reduction": { points: TSNE_POINTS },
  "topological-interaction-flocking": { points: TOPO_POINTS },
  "vicsek-model": { points: VICSEK_POINTS },
  "welzl-smallest-enclosing-circle": { points: WELZL_POINTS },
  "whale-optimization-algorithm": { points: WOA_POINTS },
  "word2vec-cbow": { points: CBOW_POINTS },
  "word2vec-skip-gram": { points: SKIP_POINTS },
};

const snapMeta = (chips: string[], bounds = bounds10): GeometryMeta => ({
  chips, bounds, equalAspect: true, dense: true, hideIdle: true, labelIds: [],
});

export const MORE_GEOMETRY_3_META: Record<string, GeometryMeta> = {
  "polygon-clipping-sutherland-hodgman": {
    chips: ["被クリップ多角形 6頂点", `クリップ矩形 x∈[${SH_CLIP.minX}, ${SH_CLIP.maxX}]・y∈[${SH_CLIP.minY}, ${SH_CLIP.maxY}]`, "4辺の半平面で順に切り詰め"],
    bounds: bounds10, equalAspect: true,
    legend: [{ glyph: "■", label: "クリップ矩形の隅" }, { glyph: "▬", label: "現在の多角形(太線)", state: "current" }],
  },
  "power-diagram": {
    chips: ["母点5個", "重み w=[3.2, 0.8, 1.8, 0.4, 2.6]", "パワー距離 |x−p|²−w", "領域 [0,10]²"],
    bounds: bounds10, equalAspect: true,
    legend: [{ glyph: "◆", label: "母点" }, { glyph: "○", label: "半径 √w の円(補助線)" }],
  },
  "predator-prey-flocking": snapMeta([`被食者 ${PRED_PREY_COUNT} 匹+捕食者1匹`, "分離・整列・結合+回避", `固定シード ${PRED_SEED}`, "30ステップ"]),
  "pure-pursuit-path-tracking": {
    chips: [`先読み距離 Ld=${PP_LOOKAHEAD}`, `ホイールベース L=${PP_WHEELBASE}`, "κ=2sinα/Ld", "δ=atan(κL)"],
    bounds: { minX: -0.6, maxX: 10.6, minY: 1.8, maxY: 8.6 }, equalAspect: true, labelIds: [],
    legend: [{ glyph: "◆", label: "車両(軌跡)" }, { glyph: "○", label: "先読み円(補助線)" }],
  },
  "quad-tree": {
    chips: [`${QT_POINTS_RAW.length}点`, `葉の容量 ${QT_CAPACITY}`, "領域 [0,10]²", `クエリ x∈[${QT_QUERY.minX}, ${QT_QUERY.maxX}]・y∈[${QT_QUERY.minY}, ${QT_QUERY.maxY}]`],
    bounds: bounds10, equalAspect: true, labelIds: [],
    legend: [{ glyph: "▭", label: "ノード領域" }, { glyph: "●", label: "クエリで見つかった点", state: "hull" }],
  },
  "quorum-sensing-bee": {
    ...snapMeta([`偵察バチ ${BEE_COUNT} 匹`, `定足数 ${BEE_QUORUM} 匹`, "候補地の質 A=0.55・B=0.92・C=0.70", `固定シード ${BEE_SEED}`]),
    labelIds: ["A", "B", "C", "H"],
    legend: [{ glyph: "◆", label: "候補地" }, { glyph: "■", label: "巣" }, { glyph: "●", label: "偵察バチ" }],
  },
  "r-tree": {
    chips: [`矩形 ${RT_RECTS.length} 個`, `葉の容量 ${RT_CAPACITY}`, "MBR で階層化", "範囲検索"],
    bounds: bounds10, equalAspect: true,
    legend: [{ glyph: "▭", label: "オブジェクト矩形と葉の MBR" }, { glyph: "●", label: "クエリと重なる矩形の中心", state: "hull" }],
  },
  "random-forest": {
    chips: ["24点(2クラス×12)", `${RF_TREES_COUNT} 本の木・深さ2`, "ブートストラップ+特徴のランダム選択", `固定シード ${RF_SEED}`],
    bounds: bounds10, equalAspect: true, labelIds: ["Q"],
    legend: [{ glyph: "●", label: "クラス0" }, { glyph: "■", label: "クラス1" }, { glyph: "◆", label: "問い合わせ点 Q" }],
  },
  "random-projection-lsh": {
    chips: ["ベクトル8本(2次元)", `超平面 ${LSH_BITS} 本`, `固定シード ${LSH_SEED}`, "ハミング距離で近似検索"],
    bounds: { minX: -6.4, maxX: 6.4, minY: -6.4, maxY: 6.4 }, equalAspect: true,
    legend: [{ glyph: "◆", label: "問い合わせ Q" }, { glyph: "■", label: "原点 O" }, { glyph: "▬", label: "超平面", state: "current" }],
  },
  "recursive-shadowcasting": {
    chips: [`${SC_SIZE}×${SC_SIZE} グリッド`, `壁 ${SC_WALLS.length} 個`, `視界半径 ${SC_RADIUS}`, "8八分円を再帰"],
    bounds: { minX: -0.6, maxX: SC_SIZE - 0.4, minY: -0.6, maxY: SC_SIZE - 0.4 },
    equalAspect: true, dense: true, labelIds: [],
    legend: [
      { glyph: "◆", label: "視点" }, { glyph: "■", label: "壁" },
      { glyph: "●", label: "見えるセル", state: "hull" }, { glyph: "●", label: "見えないセル", state: "idle" },
    ],
  },
  "ridge-lasso-regularization": {
    chips: [`${RL_DATA.length}点・1特徴量`, `λ=[${RL_LAMBDAS.join(", ")}]`, "Ridge=L2・Lasso=L1"],
    bounds: { minX: -0.6, maxX: 10.6, minY: -0.6, maxY: 11 }, equalAspect: true, labelIds: [],
    legend: [{ glyph: "▬", label: "Ridge の直線" }, { glyph: "▬", label: "Lasso の直線(確定色)", state: "hull" }],
  },
  "rotating-calipers": {
    chips: [`凸 ${RC_POLYGON.length} 角形`, "各辺で対蹠点を単調に進める", "最小幅と直径"],
    bounds: bounds10, equalAspect: true,
    legend: [{ glyph: "●", label: "対蹠点", state: "hull" }, { glyph: "▬", label: "平行な支持線(キャリパー)" }],
  },
  "self-organizing-map": {
    chips: [`データ ${SOM_DATA.length} 点(3クラスタ)`, `${SOM_GRID.w}×${SOM_GRID.h} 格子`, "360回提示", `固定シード ${SOM_SEED}`],
    bounds: bounds10, equalAspect: true, labelIds: [],
    legend: [{ glyph: "●", label: "データ点" }, { glyph: "▬", label: "ユニット格子(交点がユニット)" }],
  },
  "shamos-hoey-algorithm": {
    chips: [`線分 ${SH_SEGMENTS.length} 本`, "走査線+アクティブ集合", "隣接線分だけ判定・早期終了"],
    bounds: bounds10, equalAspect: true,
    legend: [{ glyph: "▬", label: "走査線" }, { glyph: "●", label: "交差する線分の端点", state: "hull" }],
  },
  "slime-mold-algorithm": {
    ...snapMeta([`個体 ${SMA_AGENTS} 個`, "目的関数=距離²+波打ち(Rastrigin型)", "24反復", `固定シード ${SMA_SEED}`]),
    labelIds: ["OPT"],
    legend: [{ glyph: "◆", label: "最適点" }, { glyph: "●", label: "現在の最良個体", state: "current" }],
  },
  "stanley-controller": {
    chips: [`ゲイン k=${ST_GAIN}`, `速度 v=${ST_SPEED}`, "δ=θe+atan2(k·e, v)", "e は右側を正"],
    bounds: { minX: -0.6, maxX: 10.6, minY: 2.2, maxY: 8.6 }, equalAspect: true, labelIds: [],
    legend: [{ glyph: "◆", label: "車両(軌跡)" }, { glyph: "▬", label: "最近傍点への横偏差" }],
  },
  "steering-behaviors": {
    ...snapMeta(["seek / arrive / flee の3体", `減速半径 ${SB_SLOWING_RADIUS}`, "最大速度 0.42・最大操舵力 0.09"]),
    labelIds: ["T", "X"],
    legend: [{ glyph: "◆", label: "目標" }, { glyph: "▲", label: "脅威" }, { glyph: "■", label: "arrive" }],
  },
  svm: {
    chips: ["16点(2クラス×8)", "劣勾配法2400反復", "λ=0.02", "マージン最大化"],
    bounds: bounds10, equalAspect: true, labelIds: [],
    legend: [
      { glyph: "●", label: "クラス+1" }, { glyph: "■", label: "クラス−1" },
      { glyph: "●", label: "サポートベクター", state: "hull" }, { glyph: "▬", label: "境界線とマージン線" },
    ],
  },
  "t-sne-dimensionality-reduction": snapMeta([`${TSNE_HIGH.length}点(4次元・3クラスタ)`, `perplexity=${TSNE_PERPLEXITY}`, "300反復", `固定シード ${TSNE_SEED}`],
    { minX: -1.5, maxX: 11.5, minY: -1.5, maxY: 11.5 }),
  "topological-interaction-flocking": snapMeta([`${TOPO_COUNT} 羽`, `近傍は近い順に ${TOPO_K} 羽`, "40ステップ", `固定シード ${TOPO_SEED}`]),
  "vicsek-model": snapMeta([`${VICSEK_COUNT} 粒子`, `相互作用半径 ${VICSEK_RADIUS}`, `ノイズ η=${VICSEK_NOISE}`, `固定シード ${VICSEK_SEED}`],
    { minX: 0.4, maxX: 9.6, minY: 0.4, maxY: 9.6 }),
  "welzl-smallest-enclosing-circle": {
    chips: [`${WELZL_POINTS_RAW.length}点`, "点を1つずつ追加", "周上の点は最大3個"],
    bounds: bounds10, equalAspect: true,
    legend: [{ glyph: "●", label: "周上の点", state: "hull" }, { glyph: "○", label: "現在の最小包含円" }],
  },
  "whale-optimization-algorithm": {
    ...snapMeta([`クジラ ${WOA_WHALES} 頭`, "包囲・らせん・ランダム探索", "30反復", `固定シード ${WOA_SEED}`]),
    labelIds: ["OPT"],
    legend: [{ glyph: "◆", label: "最適点" }, { glyph: "●", label: "現在の最良個体", state: "current" }],
  },
  "word2vec-cbow": snapMeta([`語彙 ${W2V_VOCAB.length} 語・2次元`, "文脈の平均→中心語", "240エポック", `固定シード ${W2V_SEED}`],
    { minX: 1.5, maxX: 8.5, minY: 1.5, maxY: 8.5 }),
  "word2vec-skip-gram": snapMeta([`語彙 ${W2V_VOCAB.length} 語・2次元`, "中心語→文脈語", "240エポック", `固定シード ${W2V_SEED}`],
    { minX: 1.5, maxX: 8.5, minY: 1.5, maxY: 8.5 }),
};
