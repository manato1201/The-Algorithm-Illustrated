import type {
  GeometryDataset,
  GeometryFrame,
  GeometryMeta,
  GeometryOverlay,
  GeometryPoint,
  GeometryPointState,
  GeometrySegment,
} from "./geometry-visualizers.ts";

/**
 * zukan4 バッチ b07(geometry型、20件)。
 * 点は画面いっぱい(おおむね 0〜10 × 0〜10)に広げ、中央に小さく集めない。
 * 動く点・増える点は「全ステップ分の位置を点として持ち、現在分だけ表示」
 * (meta の hideIdle + dense)。計算はすべてここで実際に行い、乱数は固定シード。
 * 状態: candidate=検討中 / current=いま注目 / hull=確定・答え /
 * rejected=除外・対象外 / sweep=走査位置。
 */

type V = [number, number];
type Run = { points: GeometryPoint[]; frames: GeometryFrame[] };

const f2 = (v: number) => v.toFixed(2);
const f3 = (v: number) => v.toFixed(3);
const add = (a: V, b: V): V => [a[0] + b[0], a[1] + b[1]];
const sub = (a: V, b: V): V => [a[0] - b[0], a[1] - b[1]];
const scale = (a: V, s: number): V => [a[0] * s, a[1] * s];
const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1];
const norm = (a: V) => Math.hypot(a[0], a[1]);
const dist = (a: V, b: V) => norm(sub(a, b));
const cross = (o: V, a: V, b: V) =>
  (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);

function makeRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fr(
  points: GeometryPoint[],
  partial: Record<string, GeometryPointState>,
  segments: GeometrySegment[],
  description: string,
  overlays?: GeometryOverlay[],
): GeometryFrame {
  const pointStates: Record<string, GeometryPointState> = {};
  for (const p of points) pointStates[p.id] = partial[p.id] ?? "idle";
  return { pointStates, segments, overlays, description };
}
const allState = (
  points: GeometryPoint[],
  state: GeometryPointState,
): Record<string, GeometryPointState> =>
  Object.fromEntries(points.map((p) => [p.id, state]));
const seg = (
  from: string,
  to: string,
  state: GeometrySegment["state"] = "active",
): GeometrySegment => ({ from, to, state });
const lineOv = (
  a: V,
  b: V,
  state: GeometryOverlay["state"] = "guide",
  label?: string,
): GeometryOverlay => ({
  kind: "line",
  x1: a[0],
  y1: a[1],
  x2: b[0],
  y2: b[1],
  state,
  label,
});
const circleOv = (
  c: V,
  r: number,
  state: GeometryOverlay["state"] = "guide",
  label?: string,
): GeometryOverlay => ({
  kind: "arc",
  cx: c[0],
  cy: c[1],
  r,
  from: 0,
  to: Math.PI * 2,
  state,
  label,
});
const rectOv = (
  a: V,
  b: V,
  state: GeometryOverlay["state"] = "guide",
  label?: string,
): GeometryOverlay => ({
  kind: "rect",
  x1: a[0],
  y1: a[1],
  x2: b[0],
  y2: b[1],
  state,
  label,
});
const pt = (id: string, p: V, shape?: GeometryPoint["shape"]): GeometryPoint =>
  shape ? { id, x: p[0], y: p[1], shape } : { id, x: p[0], y: p[1] };
const BOUNDS = { minX: -0.4, maxX: 10.4, minY: -0.4, maxY: 10.4 };

// ===========================================================================
// 1. ハムサンドイッチカット: 2つの点集合を同時に二等分する直線を探す
// ===========================================================================
export const B07_HAM_A: V[] = Array.from({ length: 8 }, (_, i) => {
  const t = (i / 8) * Math.PI * 2 + 0.2;
  return [5 + 4.3 * Math.cos(t), 5 + 4.3 * Math.sin(t)] as V;
});
export const B07_HAM_B: V[] = Array.from({ length: 8 }, (_, i) => {
  const t = (i / 8) * Math.PI * 2 + 0.65;
  return [5 + 2.7 * Math.cos(t), 5 + 2.7 * Math.sin(t)] as V;
});

function hamRun(): Run {
  const points = [
    ...B07_HAM_A.map((p, i) => pt(`A${i}`, p, "circle")),
    ...B07_HAM_B.map((p, i) => pt(`B${i}`, p, "square")),
  ];
  // 法線方向 θ を 1°刻みで走査し、A の中央値で切って B の偏りを測る
  const evaluate = (deg: number) => {
    const t = (deg * Math.PI) / 180;
    const n: V = [Math.cos(t), Math.sin(t)];
    const projA = B07_HAM_A.map((p) => dot(p, n)).sort((a, b) => a - b);
    const offset = (projA[3] + projA[4]) / 2;
    const count = (pts: V[]) => pts.filter((p) => dot(p, n) < offset).length;
    return { n, offset, aLeft: count(B07_HAM_A), bLeft: count(B07_HAM_B) };
  };
  let bestDeg = 0;
  let bestImbalance = Infinity;
  for (let deg = 0; deg < 180; deg++) {
    const e = evaluate(deg);
    const imbalance = Math.abs(e.bLeft - 4);
    if (imbalance < bestImbalance) {
      bestImbalance = imbalance;
      bestDeg = deg;
    }
  }
  const frames: GeometryFrame[] = [
    fr(points, allState(points, "candidate"), [],
      "初期状態: ●の集合A 8点(半径4.3の円周上)と■の集合B 8点(半径2.7)。1本の直線で両方を同時に4点・4点に二等分したい"),
  ];
  const showDegs = [35, 70, 105, 140, 165];
  for (const deg of [...showDegs, bestDeg]) {
    const e = evaluate(deg);
    const dir: V = [-e.n[1], e.n[0]];
    const center = scale(e.n, e.offset);
    const partial: Record<string, GeometryPointState> = {};
    points.forEach((p) => {
      partial[p.id] = dot([p.x, p.y], e.n) < e.offset ? "hull" : "candidate";
    });
    const isBest = deg === bestDeg;
    frames.push(fr(points, partial, [],
      isBest
        ? `答え: 法線角 ${bestDeg}° の直線で A は ${e.aLeft}点/${8 - e.aLeft}点、B は ${e.bLeft}点/${8 - e.bLeft}点に分かれる(180方向を走査して偏り0を発見)`
        : `法線角 ${deg}°: A の中央値で切ると A は ${e.aLeft}/${8 - e.aLeft}、B は ${e.bLeft}/${8 - e.bLeft}(この入力は中心対称なのでどの向きでも二等分できる)`,
      [lineOv(add(center, scale(dir, -5.4)), add(center, scale(dir, 5.4)),
        isBest ? "final" : "active", `${deg}°`)]));
  }
  return { points, frames };
}

// ===========================================================================
// 2. Tukey深さ: どの半平面にも何点入るかで「中心らしさ」を測る
// ===========================================================================
export const B07_TUKEY_POINTS: V[] = [
  [0.8, 8.8], [2.6, 9.4], [5.2, 9.0], [8.0, 9.3], [9.4, 7.6],
  [1.0, 5.6], [9.2, 4.6], [1.6, 2.2], [4.2, 1.0], [7.4, 1.4],
  [9.0, 2.4], [3.4, 3.4],
];
export const B07_TUKEY_CANDIDATES: V[] = [
  [2.5, 7.5], [5, 7.5], [7.5, 7.5],
  [2.5, 5], [5, 5], [7.5, 5],
  [2.5, 2.5], [5, 2.5], [7.5, 2.5],
];

function tukeyDepth(q: V, pts: V[]): number {
  let base = 0;
  const angs: number[] = [];
  for (const p of pts) {
    const d = sub(p, q);
    if (d[0] === 0 && d[1] === 0) base++;
    else angs.push(Math.atan2(d[1], d[0]));
  }
  let best = pts.length;
  for (const a of angs) {
    let c = base;
    for (const b of angs) {
      const diff = ((b - a) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI);
      if (diff > 0 && diff <= Math.PI + 1e-12) c++;
    }
    best = Math.min(best, c);
  }
  return angs.length ? best : base;
}

function tukeyRun(): Run {
  const dataPts = B07_TUKEY_POINTS.map((p, i) => pt(`D${i}`, p));
  const candPts = B07_TUKEY_CANDIDATES.map((p, i) => pt(`C${i}`, p, "diamond"));
  const points = [...dataPts, ...candPts];
  const depths = B07_TUKEY_CANDIDATES.map((q) => tukeyDepth(q, B07_TUKEY_POINTS));
  const bestIdx = depths.indexOf(Math.max(...depths));
  const frames: GeometryFrame[] = [
    fr(points, {
      ...allState(dataPts, "candidate"),
      ...allState(candPts, "sweep"),
    }, [],
      `初期状態: データ12点と候補9点(◆)。候補を通る任意の閉半平面に入る点数の最小値=Tukey深さを候補ごとに比べる`),
  ];
  B07_TUKEY_CANDIDATES.forEach((q, i) => {
    // 最も点が少ない半平面の向きを細かく探して線で示す
    let worstU: V = [1, 0];
    let worstCount = Infinity;
    for (let k = 0; k < 720; k++) {
      const t = (k / 720) * Math.PI * 2;
      const u: V = [Math.cos(t), Math.sin(t)];
      const c = B07_TUKEY_POINTS.filter((p) => dot(sub(p, q), u) >= -1e-9).length;
      if (c < worstCount) {
        worstCount = c;
        worstU = u;
      }
    }
    const dir: V = [-worstU[1], worstU[0]];
    frames.push(fr(points, {
      ...allState(dataPts, "candidate"),
      ...allState(candPts, "rejected"),
      [`C${i}`]: "current",
    }, [],
      `候補 C${i}(${f2(q[0])}, ${f2(q[1])}): 最も薄い向きの半平面には ${worstCount}点しか入らないので深さは ${depths[i]}`,
      [lineOv(add(q, scale(dir, -5.5)), add(q, scale(dir, 5.5)), "active", `深さ${depths[i]}`)]));
  });
  const q = B07_TUKEY_CANDIDATES[bestIdx];
  frames.push(fr(points, {
    ...allState(dataPts, "candidate"),
    ...allState(candPts, "rejected"),
    [`C${bestIdx}`]: "hull",
  }, [],
    `答え: 最も深い候補は C${bestIdx}(${f2(q[0])}, ${f2(q[1])})で深さ ${depths[bestIdx]}。9候補の深さは [${depths.join(", ")}]`,
    [circleOv(q, 1.1, "final", `深さ${depths[bestIdx]}`)]));
  return { points, frames };
}

// ===========================================================================
// 3. Chebyshev中心: 凸多角形に入る最大の円(内接円の最大化)
// ===========================================================================
// 反時計回りの凸7角形
export const B07_CHEB_POLYGON: V[] = [
  [0.6, 3.2], [3.0, 0.6], [7.2, 0.8], [9.6, 4.4],
  [8.8, 8.2], [5.4, 9.6], [2.2, 8.6],
];

function chebFeasible(poly: V[], r: number): V[] {
  // 各辺から内側へ r 以上離れた領域 = 半平面の共通部分をクリッピング
  let region = [...poly];
  for (let i = 0; i < poly.length && region.length > 0; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const edge = sub(b, a);
    const len = norm(edge);
    const value = (p: V) => cross(a, b, p) / len; // 内側で正(CCW多角形)
    const next: V[] = [];
    for (let j = 0; j < region.length; j++) {
      const cur = region[j];
      const prev = region[(j + region.length - 1) % region.length];
      const vc = value(cur) - r;
      const vp = value(prev) - r;
      if (vc >= 0) {
        if (vp < 0) next.push(add(prev, scale(sub(cur, prev), vp / (vp - vc))));
        next.push(cur);
      } else if (vp >= 0) {
        next.push(add(prev, scale(sub(cur, prev), vp / (vp - vc))));
      }
    }
    region = next;
  }
  return region;
}

function chebRun(): Run {
  const poly = B07_CHEB_POLYGON;
  let lo = 0;
  let hi = 5;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (chebFeasible(poly, mid).length > 0) lo = mid;
    else hi = mid;
  }
  const rStar = lo;
  const regionStar = chebFeasible(poly, rStar);
  const centerStar = scale(
    regionStar.reduce((s, p) => add(s, p), [0, 0] as V),
    1 / regionStar.length,
  );
  const steps = [0, 1.2, 2.4, 3.2, rStar];
  const points: GeometryPoint[] = poly.map((p, i) => pt(`P${i}`, p));
  steps.forEach((r, s) => {
    const region = chebFeasible(poly, r);
    for (let i = 0; i < 8; i++) {
      const p = region.length ? region[i % region.length] : centerStar;
      points.push(pt(`F${s}_${i}`, p, "square"));
    }
    const c = region.length
      ? scale(region.reduce((sum, p) => add(sum, p), [0, 0] as V), 1 / region.length)
      : centerStar;
    points.push(pt(`C${s}`, c, "diamond"));
  });
  const polySegs = poly.map((_, i) => seg(`P${i}`, `P${(i + 1) % poly.length}`, "final"));
  const frames: GeometryFrame[] = [
    fr(points, allState(poly.map((_, i) => points[i]), "hull"), polySegs,
      `初期状態: 凸7角形の中に入る最大の円を探す。半径 r を二分探索し、各辺から r 以上離れた領域が残るかで判定する`),
  ];
  steps.forEach((r, s) => {
    const region = chebFeasible(poly, r);
    const partial: Record<string, GeometryPointState> = {
      ...Object.fromEntries(poly.map((_, i) => [`P${i}`, "candidate" as const])),
      [`C${s}`]: s === steps.length - 1 ? "hull" : "current",
    };
    const segs = [...polySegs];
    for (let i = 0; i < region.length; i++) {
      partial[`F${s}_${i}`] = "sweep";
      segs.push(seg(`F${s}_${i}`, `F${s}_${(i + 1) % region.length}`, "active"));
    }
    const c = points.find((p) => p.id === `C${s}`)!;
    frames.push(fr(points, partial, segs,
      s === steps.length - 1
        ? `答え: 最大半径 r=${f3(rStar)}、中心 (${f2(centerStar[0])}, ${f2(centerStar[1])})。これ以上大きくすると実行可能領域が消える`
        : `r=${f2(r)}: 各辺から ${f2(r)} 以上離れた領域(■の${region.length}角形)がまだ残るので円は置ける`,
      [circleOv([c.x, c.y], r, s === steps.length - 1 ? "final" : "active", `r=${f2(r)}`)]));
  });
  return { points, frames };
}

// ===========================================================================
// 4. Ritterのバウンディング球(ここでは2Dの円): 近似で速く包む
// ===========================================================================
export const B07_RITTER_POINTS: V[] = [
  [0.7, 5.2], [2.0, 8.8], [4.6, 9.5], [7.8, 8.9], [9.5, 6.4],
  [8.8, 2.6], [6.0, 0.8], [2.8, 1.2], [1.4, 3.0], [5.2, 5.6],
  [3.6, 6.8], [7.0, 4.0],
];

function ritterRun(): Run {
  const pts = B07_RITTER_POINTS;
  const farthest = (from: V) =>
    pts.reduce((bi, p, i) => (dist(p, from) > dist(pts[bi], from) ? i : bi), 0);
  const i1 = farthest(pts[0]);
  const i2 = farthest(pts[i1]);
  let center = scale(add(pts[i1], pts[i2]), 0.5);
  let radius = dist(pts[i1], pts[i2]) / 2;
  type Step = { center: V; radius: number; note: string; focus: number };
  const steps: Step[] = [{
    center, radius, focus: i2,
    note: `最も離れた2点 P${i1}–P${i2}(距離 ${f2(radius * 2)})を直径とする円から始める`,
  }];
  pts.forEach((p, i) => {
    const d = dist(center, p);
    if (d > radius) {
      const newRadius = (radius + d) / 2;
      center = add(center, scale(sub(p, center), (newRadius - radius) / d));
      steps.push({
        center, radius: newRadius, focus: i,
        note: `P${i} が円の外(中心から ${f2(d)} > r=${f2(radius)})。中心を P${i} へ寄せ、r を ${f2(newRadius)} に広げて取り込む`,
      });
      radius = newRadius;
    }
  });
  const points = [
    ...pts.map((p, i) => pt(`P${i}`, p)),
    ...steps.map((s, i) => pt(`C${i}`, s.center, "diamond")),
  ];
  const frames: GeometryFrame[] = [
    fr(points, allState(points.slice(0, pts.length), "candidate"), [],
      `初期状態: 12点を包む円を Ritter法で近似する。まず任意の点 P0 から最も遠い点、次にそこから最も遠い点を探す(2回走査)`),
  ];
  steps.forEach((s, si) => {
    const partial: Record<string, GeometryPointState> = {
      ...allState(points.slice(0, pts.length), "candidate"),
      [`P${s.focus}`]: "current",
      [`C${si}`]: si === steps.length - 1 ? "hull" : "current",
    };
    const segs = si === 0 ? [seg(`P${i1}`, `P${i2}`, "active")] : [];
    frames.push(fr(points, partial, segs,
      si === steps.length - 1
        ? `答え: 中心 (${f2(s.center[0])}, ${f2(s.center[1])})、半径 r=${f3(s.radius)} で12点すべてを包む(最小円ではないが、直径探索2回+拡大走査1回で得られる近似)`
        : s.note,
      [circleOv(s.center, s.radius, si === steps.length - 1 ? "final" : "active", `r=${f2(s.radius)}`)]));
  });
  return { points, frames };
}

// ===========================================================================
// 5. 有向バウンディングボックス(OBB): 凸包の辺の向きで最小面積の箱を探す
// ===========================================================================
export const B07_OBB_POINTS: V[] = [
  [1.2, 2.4], [2.4, 4.6], [3.8, 6.4], [5.6, 8.2], [7.6, 9.2],
  [9.0, 7.8], [8.2, 5.6], [6.6, 3.8], [4.8, 2.0], [3.0, 1.0],
  [5.0, 5.4], [6.8, 6.6], [4.0, 4.2], [7.4, 4.6],
];

function convexHull(pts: V[]): number[] {
  const idx = pts.map((_, i) => i)
    .sort((a, b) => pts[a][0] - pts[b][0] || pts[a][1] - pts[b][1]);
  const build = (seq: number[]) => {
    const hull: number[] = [];
    for (const i of seq) {
      while (hull.length >= 2 &&
        cross(pts[hull[hull.length - 2]], pts[hull[hull.length - 1]], pts[i]) <= 0) {
        hull.pop();
      }
      hull.push(i);
    }
    return hull;
  };
  const lower = build(idx);
  const upper = build([...idx].reverse());
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

function obbForAngle(pts: V[], angle: number): { corners: V[]; area: number } {
  const u: V = [Math.cos(angle), Math.sin(angle)];
  const v: V = [-u[1], u[0]];
  const us = pts.map((p) => dot(p, u));
  const vs = pts.map((p) => dot(p, v));
  const [u0, u1] = [Math.min(...us), Math.max(...us)];
  const [v0, v1] = [Math.min(...vs), Math.max(...vs)];
  const corner = (uu: number, vv: number): V => add(scale(u, uu), scale(v, vv));
  return {
    corners: [corner(u0, v0), corner(u1, v0), corner(u1, v1), corner(u0, v1)],
    area: (u1 - u0) * (v1 - v0),
  };
}

function obbRun(): Run {
  const pts = B07_OBB_POINTS;
  const hull = convexHull(pts);
  const points = pts.map((p, i) => pt(`P${i}`, p));
  const candidates = hull.map((h, i) => {
    const a = pts[h];
    const b = pts[hull[(i + 1) % hull.length]];
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
    return { edge: i, angle, ...obbForAngle(pts, angle) };
  });
  const best = candidates.reduce((m, c) => (c.area < m.area ? c : m));
  const boxOvs = (corners: V[], state: GeometryOverlay["state"], label: string) =>
    corners.map((c, i) => lineOv(c, corners[(i + 1) % 4], state, i === 0 ? label : undefined));
  const frames: GeometryFrame[] = [
    fr(points, {
      ...allState(points, "candidate"),
      ...Object.fromEntries(hull.map((h) => [`P${h}`, "hull" as const])),
    }, hull.map((h, i) => seg(`P${h}`, `P${hull[(i + 1) % hull.length]}`, "active")),
      `初期状態: 斜めに伸びる14点。最小面積の有向箱は凸包(${hull.length}頂点)のどれかの辺に接するので、辺の向きだけ試せばよい`),
  ];
  for (const c of candidates) {
    const deg = ((c.angle * 180) / Math.PI).toFixed(0);
    frames.push(fr(points, allState(points, "candidate"),
      [seg(`P${hull[c.edge]}`, `P${hull[(c.edge + 1) % hull.length]}`, "active")],
      `凸包の辺${c.edge}(向き ${deg}°)に合わせた箱: 面積 ${f2(c.area)}${c === best ? "(最小)" : ""}`,
      boxOvs(c.corners, c === best ? "final" : "active", `面積${f2(c.area)}`)));
  }
  const aabb = obbForAngle(pts, 0);
  frames.push(fr(points, {
    ...allState(points, "candidate"),
    ...Object.fromEntries(hull.map((h) => [`P${h}`, "hull" as const])),
  }, [],
    `答え: 向き ${((best.angle * 180) / Math.PI).toFixed(1)}° の箱で面積 ${f2(best.area)}。軸平行な箱(面積 ${f2(aabb.area)})より ${f2((1 - best.area / aabb.area) * 100)}% 小さい`,
    boxOvs(best.corners, "final", `面積${f2(best.area)}`)));
  return { points, frames };
}

// ===========================================================================
// 6. BVH構築(SAH): 表面積ヒューリスティックで分割位置を選ぶ
// ===========================================================================
export const B07_BVH_POINTS: V[] = [
  [1.0, 8.6], [2.2, 9.3], [1.6, 7.4], [2.8, 8.2],
  [7.4, 9.0], [8.8, 8.4], [8.0, 7.2], [9.3, 9.4],
  [1.2, 2.0], [2.6, 1.2], [2.0, 3.2], [3.2, 2.4],
  [7.0, 1.6], [8.6, 2.8], [9.2, 1.0], [7.8, 3.4],
];
export const B07_BVH_MAX_DEPTH = 3;

type BvhNode = {
  indices: number[];
  min: V;
  max: V;
  depth: number;
  cost: number;
  children: BvhNode[];
};
const boundsOf = (pts: V[], indices: number[]): { min: V; max: V } => ({
  min: [
    Math.min(...indices.map((i) => pts[i][0])) - 0.35,
    Math.min(...indices.map((i) => pts[i][1])) - 0.35,
  ],
  max: [
    Math.max(...indices.map((i) => pts[i][0])) + 0.35,
    Math.max(...indices.map((i) => pts[i][1])) + 0.35,
  ],
});
const perimeter = (b: { min: V; max: V }) =>
  2 * (b.max[0] - b.min[0] + b.max[1] - b.min[1]);

function buildBvh(pts: V[], indices: number[], depth: number): BvhNode {
  const bounds = boundsOf(pts, indices);
  const node: BvhNode = { indices, ...bounds, depth, cost: 0, children: [] };
  if (indices.length <= 2 || depth >= B07_BVH_MAX_DEPTH) return node;
  let best: { cost: number; left: number[]; right: number[] } | null = null;
  for (const axis of [0, 1] as const) {
    const sorted = [...indices].sort((a, b) => pts[a][axis] - pts[b][axis]);
    for (let k = 1; k < sorted.length; k++) {
      const left = sorted.slice(0, k);
      const right = sorted.slice(k);
      const cost =
        perimeter(boundsOf(pts, left)) * left.length +
        perimeter(boundsOf(pts, right)) * right.length;
      if (!best || cost < best.cost) best = { cost, left, right };
    }
  }
  if (!best || best.cost >= perimeter(bounds) * indices.length) return node;
  node.cost = best.cost;
  node.children = [
    buildBvh(pts, best.left, depth + 1),
    buildBvh(pts, best.right, depth + 1),
  ];
  return node;
}

function bvhRun(): Run {
  const pts = B07_BVH_POINTS;
  const root = buildBvh(pts, pts.map((_, i) => i), 0);
  const byDepth: BvhNode[][] = [];
  const walk = (n: BvhNode) => {
    (byDepth[n.depth] ??= []).push(n);
    n.children.forEach(walk);
  };
  walk(root);
  const leaves: BvhNode[] = [];
  const collect = (n: BvhNode) => {
    if (n.children.length === 0) leaves.push(n);
    else n.children.forEach(collect);
  };
  collect(root);
  const totalCost = leaves.reduce(
    (s, n) => s + perimeter(n) * n.indices.length, 0);
  const points = pts.map((p, i) => pt(`P${i}`, p));
  const frames: GeometryFrame[] = [
    fr(points, allState(points, "candidate"), [],
      `初期状態: 4か所に集まる16個の物体(重心で代表)。レイが当たる確率∝箱の表面積、という見積もりで分割コストを評価する`),
  ];
  byDepth.forEach((nodes, depth) => {
    frames.push(fr(points, allState(points, depth === byDepth.length - 1 ? "hull" : "candidate"), [],
      depth === 0
        ? `深さ0: 全体を1つの箱(周長 ${f2(perimeter(root))})で包む。分割候補は軸×位置の全通りで SAHコスト=周長L×個数L+周長R×個数R を比べる`
        : `深さ${depth}: ${nodes.length}個の箱に分割済み(各箱 ${nodes.map((n) => n.indices.length).join("/")}個)。空き空間を大きく切り離す分割ほどコストが下がる`,
      nodes.map((n) => rectOv(n.min, n.max,
        depth === byDepth.length - 1 ? "final" : "active", `${n.indices.length}個`))));
  });
  frames.push(fr(points, allState(points, "hull"), [],
    `答え: 葉${leaves.length}個のBVHが完成。葉のコスト合計(周長×個数の和)は ${f2(totalCost)} で、分割しない場合の ${f2(perimeter(root) * 16)} より小さい`,
    leaves.map((n) => rectOv(n.min, n.max, "final", `${n.indices.length}個`))));
  return { points, frames };
}

// ===========================================================================
// 7. Sweep and Prune: x区間の重なりを走査し、yで絞る衝突候補検出
// ===========================================================================
export const B07_SAP_BOXES: { min: V; max: V }[] = [
  { min: [0.4, 7.6], max: [3.0, 9.6] },
  { min: [2.2, 8.2], max: [4.8, 9.9] },
  { min: [5.6, 7.8], max: [8.2, 9.7] },
  { min: [7.4, 6.4], max: [9.7, 8.6] },
  { min: [0.6, 3.8], max: [3.2, 6.0] },
  { min: [2.6, 4.6], max: [5.4, 6.8] },
  { min: [6.2, 3.4], max: [9.4, 5.6] },
  { min: [1.0, 0.5], max: [4.0, 2.6] },
  { min: [5.8, 0.7], max: [9.0, 2.9] },
];

function sapRun(): Run {
  const boxes = B07_SAP_BOXES;
  const centers = boxes.map((b) => scale(add(b.min, b.max), 0.5));
  const points = centers.map((p, i) => pt(`B${i}`, p, "square"));
  type Event = { x: number; kind: "start" | "end"; i: number };
  const events: Event[] = boxes.flatMap((b, i) => [
    { x: b.min[0], kind: "start" as const, i },
    { x: b.max[0], kind: "end" as const, i },
  ]).sort((a, b) => a.x - b.x || (a.kind === "end" ? -1 : 1));
  const active = new Set<number>();
  const pairs: [number, number][] = [];
  const frames: GeometryFrame[] = [
    fr(points, allState(points, "candidate"), [],
      `初期状態: 9個の軸平行な箱。左端・右端のイベントを x 順に走査し、x区間が重なる相手とだけ y区間を比べる`),
  ];
  for (const ev of events) {
    let note = "";
    if (ev.kind === "start") {
      const hits: number[] = [];
      for (const j of active) {
        if (boxes[ev.i].min[1] < boxes[j].max[1] &&
            boxes[j].min[1] < boxes[ev.i].max[1]) {
          pairs.push([Math.min(ev.i, j), Math.max(ev.i, j)]);
          hits.push(j);
        }
      }
      active.add(ev.i);
      note = `x=${f2(ev.x)}: B${ev.i} が開始。アクティブ集合 {${[...active].map((a) => `B${a}`).join(",")}} のうち y も重なるのは ${hits.length ? hits.map((h) => `B${h}`).join(",") : "なし"}`;
    } else {
      active.delete(ev.i);
      note = `x=${f2(ev.x)}: B${ev.i} が終了しアクティブ集合から外れる(残り ${active.size}個)。これより右の箱とは x が重ならない`;
    }
    const partial: Record<string, GeometryPointState> = {};
    points.forEach((p, i) => {
      partial[p.id] = i === ev.i ? "current" : active.has(i) ? "sweep" : "candidate";
    });
    frames.push(fr(points, partial,
      pairs.map(([a, b]) => seg(`B${a}`, `B${b}`, "final")),
      note,
      [
        ...boxes.map((b, i) => rectOv(b.min, b.max,
          i === ev.i ? "active" : active.has(i) ? "guide" : "rejected", `B${i}`)),
        lineOv([ev.x, -0.3], [ev.x, 10.3], "active", `x=${f2(ev.x)}`),
      ]));
  }
  frames.push(fr(points, allState(points, "hull"),
    pairs.map(([a, b]) => seg(`B${a}`, `B${b}`, "final")),
    `答え: 衝突候補は ${pairs.length}組 [${pairs.map(([a, b]) => `B${a}-B${b}`).join(", ")}]。全 ${9 * 8 / 2}組を比べずに済んだ`,
    boxes.map((b, i) => rectOv(b.min, b.max, "guide", `B${i}`))));
  return { points, frames };
}

// ===========================================================================
// 8. 空間ハッシュ: 格子セルへのハッシュで近傍探索を局所化する
// ===========================================================================
export const B07_HASH_POINTS: V[] = [
  [0.8, 9.2], [2.4, 8.4], [4.4, 9.4], [6.8, 8.8], [9.2, 9.4],
  [1.2, 6.6], [2.6, 7.4], [5.6, 6.8], [8.4, 6.4],
  [0.9, 3.8], [3.2, 4.4], [4.8, 3.6], [6.4, 4.2], [9.0, 3.6],
  [2.0, 1.2], [4.6, 1.6], [7.2, 1.0], [9.4, 1.8],
];
export const B07_HASH_CELL = 2;
export const B07_HASH_QUERY: V = [5, 5];
export const B07_HASH_RADIUS = 2.6;

function hashRun(): Run {
  const pts = B07_HASH_POINTS;
  const cell = B07_HASH_CELL;
  const q = B07_HASH_QUERY;
  const radius = B07_HASH_RADIUS;
  const cellOf = (p: V): [number, number] =>
    [Math.floor(p[0] / cell), Math.floor(p[1] / cell)];
  const table = new Map<string, number[]>();
  pts.forEach((p, i) => {
    const key = cellOf(p).join(",");
    (table.get(key) ?? table.set(key, []).get(key)!).push(i);
  });
  const [qx, qy] = cellOf(q);
  const candidateIdx: number[] = [];
  for (let dx = -1; dx <= 1; dx++)
    for (let dy = -1; dy <= 1; dy++)
      candidateIdx.push(...(table.get(`${qx + dx},${qy + dy}`) ?? []));
  const hits = candidateIdx.filter((i) => dist(pts[i], q) <= radius);
  const points = [...pts.map((p, i) => pt(`P${i}`, p)), pt("Q", q, "diamond")];
  const gridOvs: GeometryOverlay[] = [];
  for (let i = 0; i <= 5; i++) {
    gridOvs.push(lineOv([i * cell, 0], [i * cell, 10], "guide"));
    gridOvs.push(lineOv([0, i * cell], [10, i * cell], "guide"));
  }
  const frames: GeometryFrame[] = [
    fr(points, { ...allState(points, "candidate"), Q: "current" }, [],
      `初期状態: 18点をセル幅 ${cell} の格子(5×5)へハッシュ登録する。クエリ点 Q(5, 5)から半径 ${radius} 以内の点を探す`,
      gridOvs),
    fr(points, { ...allState(points, "sweep"), Q: "current" }, [],
      `登録完了: ${table.size}個のセルに分散。セル番号 (⌊x/${cell}⌋, ⌊y/${cell}⌋) がそのままハッシュキーになる`,
      gridOvs),
    fr(points, {
      ...allState(points, "rejected"),
      ...Object.fromEntries(candidateIdx.map((i) => [`P${i}`, "current" as const])),
      Q: "current",
    }, [],
      `Q のセル (${qx}, ${qy}) と周囲8セルだけを見る: 候補は ${candidateIdx.length}点(全18点のうち)。この例はセル幅2<半径2.6だが、Qがセル中央付近にあり半径の届く範囲が3×3に収まる。一般にはセル幅≧半径でないと3×3では漏れる`,
      [
        ...gridOvs,
        rectOv([(qx - 1) * cell, (qy - 1) * cell], [(qx + 2) * cell, (qy + 2) * cell], "active", "3×3セル"),
        circleOv(q, radius, "active", `r=${radius}`),
      ]),
    fr(points, {
      ...allState(points, "rejected"),
      ...Object.fromEntries(candidateIdx.map((i) => [`P${i}`, "candidate" as const])),
      ...Object.fromEntries(hits.map((i) => [`P${i}`, "hull" as const])),
      Q: "current",
    }, hits.map((i) => seg("Q", `P${i}`, "final")),
      `答え: 候補 ${candidateIdx.length}点に正確な距離計算を行い、半径 ${radius} 以内は ${hits.length}点 [${hits.map((i) => `P${i}`).join(", ")}]`,
      [...gridOvs, circleOv(q, radius, "final", `r=${radius}`)]),
  ];
  // フレーム数を5以上にするため、登録を2段階に分ける
  frames.splice(1, 0,
    fr(points, {
      ...allState(points, "rejected"),
      ...Object.fromEntries(pts.map((p, i) => [i, p] as const)
        .filter(([, p]) => cellOf(p)[1] >= 3)
        .map(([i]) => [`P${i}`, "sweep" as const])),
      Q: "current",
    }, [],
      `上半分(y≧6)の点を先に登録: ${pts.filter((p) => cellOf(p)[1] >= 3).length}点が入った`,
      gridOvs));
  return { points, frames };
}

// ===========================================================================
// 9. Hilbert曲線: 2次元を1次元へ、近さを保って写す
// ===========================================================================
export const B07_HILBERT_ORDER = 3;

function hilbertD2XY(order: number, d: number): [number, number] {
  let x = 0;
  let y = 0;
  let t = d;
  for (let s = 1; s < 2 ** order; s *= 2) {
    const rx = 1 & (t >> 1);
    const ry = 1 & (t ^ rx);
    if (ry === 0) {
      if (rx === 1) {
        x = s - 1 - x;
        y = s - 1 - y;
      }
      [x, y] = [y, x];
    }
    x += s * rx;
    y += s * ry;
    t >>= 2;
  }
  return [x, y];
}

function hilbertRun(): Run {
  const n = 2 ** B07_HILBERT_ORDER;
  const coords = Array.from({ length: n * n }, (_, d) => hilbertD2XY(B07_HILBERT_ORDER, d));
  const toXY = (c: [number, number]): V =>
    [0.6 + (c[0] / (n - 1)) * 8.8, 0.6 + (c[1] / (n - 1)) * 8.8];
  const points = coords.map((c, d) => pt(`H${d}`, toXY(c)));
  const frames: GeometryFrame[] = [
    fr(points, { H0: "current" }, [],
      `初期状態: ${n}×${n}=64セルを1本の曲線で埋める(次数${B07_HILBERT_ORDER})。始点は左下 H0`),
  ];
  for (let shown = 8; shown <= 64; shown += 8) {
    const partial: Record<string, GeometryPointState> = {};
    for (let d = 0; d < shown; d++) partial[`H${d}`] = d === shown - 1 ? "current" : "candidate";
    const segs = Array.from({ length: shown - 1 }, (_, d) =>
      seg(`H${d}`, `H${d + 1}`, shown === 64 ? "final" : "active"));
    frames.push(fr(points, partial, segs,
      shown === 64
        ? `答え: 64セルすべてを隣接移動だけで辿り終えた(63区間、跳躍0回)。連続する番号のセルは必ず隣接する(ただし平面で近いセル同士の番号が近いとは限らない)`
        : `${shown}セルまで描画。連続番号のセルは必ず辺で隣り合う(マンハッタン距離1)ので、区間クエリが空間的にまとまる`));
  }
  const last = frames[frames.length - 1];
  for (let d = 0; d < 64; d++) last.pointStates[`H${d}`] = "hull";
  return { points, frames };
}

// ===========================================================================
// 10. Morton順序(Z曲線): ビット交互配置で空間を1次元化する
// ===========================================================================
export const B07_MORTON_SIZE = 8;

function mortonEncode(x: number, y: number): number {
  let code = 0;
  for (let i = 0; i < 3; i++) {
    code |= ((x >> i) & 1) << (2 * i);
    code |= ((y >> i) & 1) << (2 * i + 1);
  }
  return code;
}

function mortonRun(): Run {
  const size = B07_MORTON_SIZE;
  const cells: { x: number; y: number; code: number }[] = [];
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) cells.push({ x, y, code: mortonEncode(x, y) });
  cells.sort((a, b) => a.code - b.code);
  const toXY = (c: { x: number; y: number }): V =>
    [0.6 + (c.x / (size - 1)) * 8.8, 0.6 + (c.y / (size - 1)) * 8.8];
  const points = cells.map((c, i) => pt(`M${i}`, toXY(c)));
  const jumps = cells.slice(1).filter((c, i) =>
    Math.abs(c.x - cells[i].x) + Math.abs(c.y - cells[i].y) > 1).length;
  const frames: GeometryFrame[] = [
    fr(points, { M0: "current" }, [],
      `初期状態: ${size}×${size}=64セルの x・y のビットを交互に並べた Morton符号の順に辿る。始点は符号0の左下`),
  ];
  for (let shown = 8; shown <= 64; shown += 8) {
    const partial: Record<string, GeometryPointState> = {};
    for (let d = 0; d < shown; d++) partial[`M${d}`] = d === shown - 1 ? "current" : "candidate";
    const segs = Array.from({ length: shown - 1 }, (_, d) => {
      const jump = Math.abs(cells[d + 1].x - cells[d].x) +
        Math.abs(cells[d + 1].y - cells[d].y) > 1;
      return seg(`M${d}`, `M${d + 1}`, jump ? "rejected" : shown === 64 ? "final" : "active");
    });
    frames.push(fr(points, partial, segs,
      shown === 64
        ? `答え: 64セルを符号順に辿ると跳躍(隣接でない移動)が ${jumps}回ある。計算はビット演算だけで Hilbert曲線より速いが、近さの保存は粗い`
        : `${shown}セルまで描画(符号 ${cells[shown - 1].code} まで)。2×2ブロック内では Z字に進み、ブロック境界で跳ぶ`));
  }
  const last = frames[frames.length - 1];
  for (let d = 0; d < 64; d++) last.pointStates[`M${d}`] = "hull";
  return { points, frames };
}

// ===========================================================================
// 11. ドラゴン曲線: 紙を折り続けた折り目の左右列から描く
// ===========================================================================
export const B07_DRAGON_ITERATIONS = 8;

function dragonTurns(iterations: number): number[] {
  // 1=左折, -1=右折。列 s → s + [左] + reverse(反転した s)
  let s: number[] = [];
  for (let i = 0; i < iterations; i++) {
    s = [...s, 1, ...[...s].reverse().map((t) => -t)];
  }
  return s;
}

function dragonRun(): Run {
  const turns = dragonTurns(B07_DRAGON_ITERATIONS);
  const raw: V[] = [[0, 0]];
  let heading = 0;
  let pos: V = [0, 0];
  for (const turn of turns) {
    pos = add(pos, [Math.cos(heading), Math.sin(heading)]);
    raw.push(pos);
    heading += turn * (Math.PI / 2);
  }
  pos = add(pos, [Math.cos(heading), Math.sin(heading)]);
  raw.push(pos);
  // 画面いっぱいに見せるため全体を27°回転してから写す(形は不変)
  const rot = (27 * Math.PI) / 180;
  const rotated = raw.map((p): V => [
    p[0] * Math.cos(rot) - p[1] * Math.sin(rot),
    p[0] * Math.sin(rot) + p[1] * Math.cos(rot),
  ]);
  const minX = Math.min(...rotated.map((p) => p[0]));
  const maxX = Math.max(...rotated.map((p) => p[0]));
  const minY = Math.min(...rotated.map((p) => p[1]));
  const maxY = Math.max(...rotated.map((p) => p[1]));
  const s = Math.min(9.2 / (maxX - minX), 9.2 / (maxY - minY));
  const scaled = rotated.map((p): V => [
    5 + (p[0] - (minX + maxX) / 2) * s,
    5 + (p[1] - (minY + maxY) / 2) * s,
  ]);
  const points = scaled.map((p, i) => pt(`D${i}`, p));
  const total = scaled.length - 1;
  const frames: GeometryFrame[] = [
    fr(points, { D0: "current" }, [],
      `初期状態: 紙を${B07_DRAGON_ITERATIONS}回同じ向きに折って開いた折り目を辿る。区間は ${total}本、折り目は左折${turns.filter((t) => t > 0).length}回・右折${turns.filter((t) => t < 0).length}回`),
  ];
  for (let shown = 32; shown <= total; shown += 32) {
    const partial: Record<string, GeometryPointState> = {};
    for (let i = 0; i <= shown; i++) partial[`D${i}`] = i === shown ? "current" : "candidate";
    const segs = Array.from({ length: shown }, (_, i) =>
      seg(`D${i}`, `D${i + 1}`, shown === total ? "final" : "active"));
    frames.push(fr(points, partial, segs,
      shown === total
        ? `答え: ${total}区間すべて描画。自分自身とは交差せず(接するだけ)、折る回数を増やすほど細部が現れる自己相似図形`
        : `${shown}/${total}区間まで描画。90°の折れ曲がりだけの列が、面を埋めるような形を作る`));
  }
  return { points, frames };
}

// ===========================================================================
// 12. Barnsleyのシダ(IFS): 4つのアフィン変換の確率的反復
// ===========================================================================
export const B07_FERN_SEED = 7;
export const B07_FERN_COUNT = 700;
// [a,b,c,d,e,f,確率]  x' = a x + b y + e, y' = c x + d y + f
export const B07_FERN_TRANSFORMS: number[][] = [
  [0, 0, 0, 0.16, 0, 0, 0.01],
  [0.85, 0.04, -0.04, 0.85, 0, 1.6, 0.85],
  [0.2, -0.26, 0.23, 0.22, 0, 1.6, 0.07],
  [-0.15, 0.28, 0.26, 0.24, 0, 0.44, 0.07],
];

function fernRun(): Run {
  const rng = makeRng(B07_FERN_SEED);
  const raw: V[] = [];
  const usage = [0, 0, 0, 0];
  let p: V = [0, 0];
  for (let i = 0; i < B07_FERN_COUNT; i++) {
    const r = rng();
    let acc = 0;
    let chosen = 1;
    for (let k = 0; k < 4; k++) {
      acc += B07_FERN_TRANSFORMS[k][6];
      if (r < acc) {
        chosen = k;
        break;
      }
    }
    usage[chosen]++;
    const [a, b, c, d, e, f] = B07_FERN_TRANSFORMS[chosen];
    p = [a * p[0] + b * p[1] + e, c * p[0] + d * p[1] + f];
    raw.push(p);
  }
  // 細長いシダを画面いっぱいに見せるため横へ引き伸ばして写す
  const points = raw.map((q, i) =>
    pt(`F${i}`, [0.5 + ((q[0] + 2.4) / 5.2) * 9, 0.3 + (q[1] / 10) * 9.4]));
  const frames: GeometryFrame[] = [
    fr(points, {}, [],
      `初期状態: 原点から出発し、4つのアフィン変換を確率(1%/85%/7%/7%)で選んで${B07_FERN_COUNT}回反復する(固定シード ${B07_FERN_SEED}、横方向は表示用に引き伸ばし)`),
  ];
  for (let shown = 100; shown <= B07_FERN_COUNT; shown += 100) {
    const partial: Record<string, GeometryPointState> = {};
    for (let i = 0; i < shown; i++) partial[`F${i}`] = i === shown - 1 ? "current" : "candidate";
    frames.push(fr(points, partial, [],
      shown === B07_FERN_COUNT
        ? `答え: ${B07_FERN_COUNT}点でシダの形が現れた。変換の使用回数は [${usage.join(", ")}] で、85%の変換が葉全体を自己相似に繰り返し、1%の変換が茎を、7%ずつの変換が左右の小葉を作る`
        : `${shown}点まで打った。点は決まった領域(アトラクタ)にしか現れず、輪郭が少しずつ浮かぶ`));
  }
  return { points, frames };
}

// ===========================================================================
// 13. カオスゲーム: 頂点へ半分進む反復でシェルピンスキーの三角形
// ===========================================================================
export const B07_CHAOS_VERTICES: V[] = [[5, 9.6], [0.4, 0.5], [9.6, 0.5]];
export const B07_CHAOS_SEED = 11;
export const B07_CHAOS_COUNT = 600;
export const B07_CHAOS_RATIO = 0.5;

function chaosRun(): Run {
  const rng = makeRng(B07_CHAOS_SEED);
  const verts = B07_CHAOS_VERTICES;
  let p: V = scale(add(add(verts[0], verts[1]), verts[2]), 1 / 3);
  const raw: V[] = [];
  const usage = [0, 0, 0];
  for (let i = 0; i < B07_CHAOS_COUNT; i++) {
    const k = Math.floor(rng() * 3);
    usage[k]++;
    p = add(p, scale(sub(verts[k], p), B07_CHAOS_RATIO));
    raw.push(p);
  }
  const points = [
    ...verts.map((v, i) => pt(`V${i}`, v, "diamond")),
    ...raw.map((q, i) => pt(`C${i}`, q)),
  ];
  const vertexSegs = [seg("V0", "V1", "final"), seg("V1", "V2", "final"), seg("V2", "V0", "final")];
  const frames: GeometryFrame[] = [
    fr(points, { V0: "hull", V1: "hull", V2: "hull" }, vertexSegs,
      `初期状態: 三角形の重心から出発し、3頂点のどれかをランダムに選んで半分だけ近づく反復を${B07_CHAOS_COUNT}回行う(固定シード ${B07_CHAOS_SEED})`),
  ];
  for (let shown = 100; shown <= B07_CHAOS_COUNT; shown += 100) {
    const partial: Record<string, GeometryPointState> = { V0: "hull", V1: "hull", V2: "hull" };
    for (let i = 0; i < shown; i++) partial[`C${i}`] = i === shown - 1 ? "current" : "candidate";
    frames.push(fr(points, partial, vertexSegs,
      shown === B07_CHAOS_COUNT
        ? `答え: ${B07_CHAOS_COUNT}点でシェルピンスキーの三角形が現れた(頂点の選択回数 [${usage.join(", ")}])。中央の逆三角形には決して点が入らない`
        : `${shown}点まで打った。ランダムなのに、点が避ける領域(穴)がはっきりしてくる`));
  }
  return { points, frames };
}

// ===========================================================================
// 14. ペンローズタイル: Robinson三角形の細分化による非周期タイリング
// ===========================================================================
export const B07_PENROSE_ITERATIONS = 4;

type PenTri = { color: 0 | 1; a: V; b: V; c: V };
function penroseSubdivide(tris: PenTri[]): PenTri[] {
  const phi = (1 + Math.sqrt(5)) / 2;
  const out: PenTri[] = [];
  for (const { color, a, b, c } of tris) {
    if (color === 0) {
      const p = add(a, scale(sub(b, a), 1 / phi));
      out.push({ color: 0, a: c, b: p, c: b });
      out.push({ color: 1, a: p, b: c, c: a });
    } else {
      const q = add(b, scale(sub(a, b), 1 / phi));
      const r = add(b, scale(sub(c, b), 1 / phi));
      out.push({ color: 1, a: r, b: c, c: a });
      out.push({ color: 1, a: q, b: r, c: b });
      out.push({ color: 0, a: r, b: q, c: a });
    }
  }
  return out;
}

function penroseRun(): Run {
  let tris: PenTri[] = [];
  for (let i = 0; i < 10; i++) {
    let b: V = [Math.cos((i * Math.PI) / 5), Math.sin((i * Math.PI) / 5)];
    let c: V = [Math.cos(((i + 1) * Math.PI) / 5), Math.sin(((i + 1) * Math.PI) / 5)];
    if (i % 2 === 0) [b, c] = [c, b];
    tris.push({ color: 0, a: [0, 0], b, c });
  }
  const levels: PenTri[][] = [tris];
  for (let i = 0; i < B07_PENROSE_ITERATIONS; i++) {
    tris = penroseSubdivide(tris);
    levels.push(tris);
  }
  const toXY = (p: V): V => [5 + p[0] * 4.7, 5 + p[1] * 4.7];
  const pointIds = new Map<string, string>();
  const points: GeometryPoint[] = [];
  const idOf = (p: V): string => {
    const key = `${p[0].toFixed(6)},${p[1].toFixed(6)}`;
    let id = pointIds.get(key);
    if (!id) {
      id = `T${points.length}`;
      pointIds.set(key, id);
      points.push(pt(id, toXY(p)));
    }
    return id;
  };
  const levelSegs = levels.map((level) => {
    const seen = new Set<string>();
    const segs: GeometrySegment[] = [];
    for (const t of level) {
      const ids = [idOf(t.a), idOf(t.b), idOf(t.c)];
      for (let i = 0; i < 3; i++) {
        const key = [ids[i], ids[(i + 1) % 3]].sort().join("|");
        if (!seen.has(key)) {
          seen.add(key);
          segs.push(seg(ids[i], ids[(i + 1) % 3], "active"));
        }
      }
    }
    return segs;
  });
  const frames = levels.map((level, i) => {
    const segs = levelSegs[i].map((s) => ({
      ...s,
      state: (i === levels.length - 1 ? "final" : "active") as GeometrySegment["state"],
    }));
    const partial: Record<string, GeometryPointState> = {};
    for (const s of segs) {
      partial[s.from] = i === levels.length - 1 ? "hull" : "candidate";
      partial[s.to] = i === levels.length - 1 ? "hull" : "candidate";
    }
    const type0 = level.filter((t) => t.color === 0).length;
    return fr(points, partial, segs,
      i === 0
        ? `初期状態: 正十角形を10個の細い三角形(Robinson三角形)で埋める。黄金比 φ≈1.618 で辺を割って細分化していく`
        : i === levels.length - 1
          ? `答え: ${i}回の細分化で三角形は ${level.length}個(細い型 ${type0}個・太い型 ${level.length - type0}個)。この有限パッチ自体は回転対称に保たれるが、細分化を続けた先の無限タイリングには並進対称性がない`
          : `細分化 ${i}回目: 三角形は ${level.length}個(細い型 ${type0}個・太い型 ${level.length - type0}個)。面積の合計は変わらない`);
  });
  return { points, frames };
}

// ===========================================================================
// 15. マーチングスクエア: 格子上のスカラー場から等高線を引く
// ===========================================================================
export const B07_MS_GRID = 9;
export const B07_MS_ISO = 0.45;
export const B07_MS_BLOBS: { center: V; amp: number; sigma: number }[] = [
  { center: [3.2, 6.6], amp: 1.0, sigma: 1.9 },
  { center: [7.2, 3.4], amp: 0.92, sigma: 1.6 },
];
export const B07_MS_BASE = -0.12;

function msField(p: V): number {
  let v = B07_MS_BASE;
  for (const blob of B07_MS_BLOBS) {
    const d = dist(p, blob.center);
    v += blob.amp * Math.exp(-(d * d) / (2 * blob.sigma * blob.sigma));
  }
  return v;
}

function marchingRun(): Run {
  const n = B07_MS_GRID;
  const coord = (i: number) => 0.5 + (i / (n - 1)) * 9;
  const values: number[][] = [];
  for (let j = 0; j < n; j++) {
    values.push([]);
    for (let i = 0; i < n; i++) values[j].push(msField([coord(i), coord(j)]));
  }
  const points: GeometryPoint[] = [];
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++)
      points.push(pt(`G${j}_${i}`, [coord(i), coord(j)],
        values[j][i] >= B07_MS_ISO ? "square" : "circle"));
  // 辺上の交点を補間で求め、セルごとに結ぶ
  const crossingId = new Map<string, string>();
  const crossing = (key: string, a: V, va: number, b: V, vb: number): string => {
    let id = crossingId.get(key);
    if (!id) {
      const t = (B07_MS_ISO - va) / (vb - va);
      id = `X${crossingId.size}`;
      crossingId.set(key, id);
      points.push(pt(id, add(a, scale(sub(b, a), t)), "diamond"));
    }
    return id;
  };
  const rowSegs: GeometrySegment[][] = [];
  for (let j = 0; j < n - 1; j++) {
    const segs: GeometrySegment[] = [];
    for (let i = 0; i < n - 1; i++) {
      const corners: { p: V; v: number }[] = [
        { p: [coord(i), coord(j)], v: values[j][i] },
        { p: [coord(i + 1), coord(j)], v: values[j][i + 1] },
        { p: [coord(i + 1), coord(j + 1)], v: values[j + 1][i + 1] },
        { p: [coord(i), coord(j + 1)], v: values[j + 1][i] },
      ];
      const edgeKeys = [`h${j}_${i}`, `v${j}_${i + 1}`, `h${j + 1}_${i}`, `v${j}_${i}`];
      const hits: string[] = [];
      for (let e = 0; e < 4; e++) {
        const a = corners[e];
        const b = corners[(e + 1) % 4];
        if ((a.v >= B07_MS_ISO) !== (b.v >= B07_MS_ISO)) {
          hits.push(crossing(edgeKeys[e], a.p, a.v, b.p, b.v));
        }
      }
      if (hits.length === 2) segs.push(seg(hits[0], hits[1], "active"));
      else if (hits.length === 4) {
        segs.push(seg(hits[0], hits[1], "active"));
        segs.push(seg(hits[2], hits[3], "active"));
      }
    }
    rowSegs.push(segs);
  }
  const gridPartial: Record<string, GeometryPointState> = {};
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++)
      gridPartial[`G${j}_${i}`] = values[j][i] >= B07_MS_ISO ? "hull" : "candidate";
  const totalSegs = rowSegs.reduce((s, r) => s + r.length, 0);
  const frames: GeometryFrame[] = [
    fr(points, gridPartial, [],
      `初期状態: ${n}×${n}格子でスカラー場(2つの山)を評価。■=等値 ${B07_MS_ISO} 以上、●=未満。境界を等高線として引く`),
  ];
  let done: GeometrySegment[] = [];
  rowSegs.forEach((segs, j) => {
    done = [...done, ...segs];
    const partial = { ...gridPartial };
    for (const s of done) {
      partial[s.from] = "current";
      partial[s.to] = "current";
    }
    frames.push(fr(points, partial, done.map((s) => ({ ...s })),
      j === rowSegs.length - 1
        ? `答え: 等高線は ${totalSegs}区間で完成。交点は辺の両端の値を線形補間して位置を決めるので、格子より滑らかに見える`
        : `下から ${j + 1}行目のセルを処理: 等高線は累計 ${done.length}区間。各セルは4隅の符号パターン(16通り)だけで線の引き方が決まる`));
  });
  return { points, frames };
}

// ===========================================================================
// 16. Bentley–Ottmann法: 走査線と隣接チェックで全交点を見つける
// ===========================================================================
export const B07_BO_SEGMENTS: [V, V][] = [
  [[0.5, 9.0], [6.0, 6.2]],
  [[0.8, 6.8], [9.5, 9.2]],
  [[3.0, 9.6], [9.8, 5.6]],
  [[0.6, 4.6], [5.6, 1.2]],
  [[1.4, 1.0], [8.8, 4.4]],
  [[5.2, 5.8], [9.6, 1.4]],
  [[2.2, 5.4], [7.4, 8.6]],
  [[6.8, 0.7], [9.4, 6.6]],
];

function segmentIntersection(s: [V, V], t: [V, V]): V | null {
  const d1 = sub(s[1], s[0]);
  const d2 = sub(t[1], t[0]);
  const denom = d1[0] * d2[1] - d1[1] * d2[0];
  if (Math.abs(denom) < 1e-12) return null;
  const w = sub(t[0], s[0]);
  const u = (w[0] * d2[1] - w[1] * d2[0]) / denom;
  const v = (w[0] * d1[1] - w[1] * d1[0]) / denom;
  if (u <= 0 || u >= 1 || v <= 0 || v >= 1) return null;
  return add(s[0], scale(d1, u));
}

function bentleyRun(): Run {
  const segs = B07_BO_SEGMENTS.map(([a, b]): [V, V] => (a[0] < b[0] ? [a, b] : [b, a]));
  type Event = { x: number; kind: 0 | 1 | 2; i: number; j: number; p: V };
  const events: Event[] = [];
  segs.forEach(([a, b], i) => {
    events.push({ x: a[0], kind: 0, i, j: -1, p: a });
    events.push({ x: b[0], kind: 2, i, j: -1, p: b });
  });
  const yAt = (i: number, x: number) => {
    const [a, b] = segs[i];
    return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
  };
  const active: number[] = [];
  const found: { i: number; j: number; p: V }[] = [];
  const seen = new Set<string>();
  let checks = 0;
  const checkPair = (i: number, j: number, x: number) => {
    const key = `${Math.min(i, j)}|${Math.max(i, j)}`;
    if (i === j || seen.has(key)) return;
    checks++;
    const p = segmentIntersection(segs[i], segs[j]);
    if (p && p[0] > x + 1e-9) {
      seen.add(key);
      events.push({ x: p[0], kind: 1, i, j, p });
    }
  };
  const insertActive = (i: number, x: number) => {
    const pos = active.filter((a) => yAt(a, x + 1e-7) < yAt(i, x + 1e-7)).length;
    active.splice(pos, 0, i);
    return pos;
  };
  type Snapshot = {
    x: number; active: number[]; foundCount: number; note: string;
  };
  const snapshots: Snapshot[] = [];
  while (events.length > 0) {
    events.sort((a, b) => a.x - b.x || a.kind - b.kind);
    const ev = events.shift()!;
    let note = "";
    if (ev.kind === 0) {
      const pos = insertActive(ev.i, ev.x);
      if (pos > 0) checkPair(active[pos - 1], ev.i, ev.x);
      if (pos + 1 < active.length) checkPair(ev.i, active[pos + 1], ev.x);
      note = `x=${f2(ev.x)}: 線分 S${ev.i} が開始。走査線上の上下の隣とだけ交差を調べる(アクティブ ${active.length}本)`;
    } else if (ev.kind === 2) {
      const pos = active.indexOf(ev.i);
      if (pos > 0 && pos + 1 < active.length) {
        checkPair(active[pos - 1], active[pos + 1], ev.x);
      }
      if (pos >= 0) active.splice(pos, 1);
      note = `x=${f2(ev.x)}: 線分 S${ev.i} が終了。新たに隣同士になった2本を調べる(アクティブ ${active.length}本)`;
    } else {
      found.push({ i: ev.i, j: ev.j, p: ev.p });
      for (const s of [ev.i, ev.j]) {
        const pos = active.indexOf(s);
        if (pos >= 0) active.splice(pos, 1);
      }
      for (const s of [ev.i, ev.j]) insertActive(s, ev.x);
      for (const s of [ev.i, ev.j]) {
        const pos = active.indexOf(s);
        if (pos > 0) checkPair(active[pos - 1], s, ev.x);
        if (pos + 1 < active.length) checkPair(s, active[pos + 1], ev.x);
      }
      note = `x=${f2(ev.x)}: 交点${found.length}個目を発見 S${ev.i}×S${ev.j} (${f2(ev.p[0])}, ${f2(ev.p[1])})。2本の上下順序が入れ替わる`;
    }
    snapshots.push({ x: ev.x, active: [...active], foundCount: found.length, note });
  }
  const points: GeometryPoint[] = [];
  segs.forEach(([a, b], i) => {
    points.push(pt(`S${i}a`, a));
    points.push(pt(`S${i}b`, b));
  });
  found.forEach((f, k) => points.push(pt(`X${k}`, f.p, "diamond")));
  const allSegOvs = segs.map(([a, b]) => lineOv(a, b, "guide"));
  const frames: GeometryFrame[] = [
    fr(points, {}, [], 
      `初期状態: 8本の線分。走査線を左から右へ動かし、走査線上で隣り合う線分の組だけ交差を調べる(全 ${8 * 7 / 2}組は調べない)`,
      allSegOvs),
  ];
  snapshots.forEach((snap, si) => {
    const partial: Record<string, GeometryPointState> = {};
    for (const i of snap.active) {
      partial[`S${i}a`] = "sweep";
      partial[`S${i}b`] = "sweep";
    }
    for (let k = 0; k < snap.foundCount; k++) partial[`X${k}`] = "hull";
    const activeSegs = snap.active.map((i) => seg(`S${i}a`, `S${i}b`, "active"));
    frames.push(fr(points, partial, activeSegs,
      si === snapshots.length - 1
        ? `答え: 交点は ${found.length}個。隣接チェックは合計 ${checks}回で、全組 ${8 * 7 / 2}回より少なく済んだ`
        : snap.note,
      [...allSegOvs, lineOv([snap.x, -0.3], [snap.x, 10.3], "active", `x=${f2(snap.x)}`)]));
  });
  return { points, frames };
}

// ===========================================================================
// 17. 巻き数による内外判定: 自己交差する星型でも数えられる
// ===========================================================================
export const B07_WIND_POLYGON: V[] = Array.from({ length: 5 }, (_, i) => {
  const t = Math.PI / 2 + (i * 4 * Math.PI) / 5;
  return [5 + 4.6 * Math.cos(t), 5 + 4.6 * Math.sin(t)] as V;
});
export const B07_WIND_QUERIES: V[] = [
  [5, 5], [5, 8.2], [0.7, 0.7], [8.9, 8.6], [3.0, 2.2],
];

function windingNumber(q: V, poly: V[]): number {
  let wn = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    if (a[1] <= q[1]) {
      if (b[1] > q[1] && cross(a, b, q) > 0) wn++;
    } else if (b[1] <= q[1] && cross(a, b, q) < 0) {
      wn--;
    }
  }
  return wn;
}

function windingRun(): Run {
  const poly = B07_WIND_POLYGON;
  const queries = B07_WIND_QUERIES;
  const values = queries.map((q) => windingNumber(q, poly));
  const points = [
    ...poly.map((p, i) => pt(`P${i}`, p)),
    ...queries.map((p, i) => pt(`Q${i}`, p, "diamond")),
  ];
  const polySegs = (highlight: number): GeometrySegment[] =>
    poly.map((_, i) => seg(`P${i}`, `P${(i + 1) % poly.length}`,
      i === highlight ? "active" : "final"));
  const frames: GeometryFrame[] = [
    fr(points, {
      ...Object.fromEntries(poly.map((_, i) => [`P${i}`, "candidate" as const])),
      ...Object.fromEntries(queries.map((_, i) => [`Q${i}`, "current" as const])),
    }, polySegs(-1),
      `初期状態: 一筆書きの五芒星(自己交差する多角形)と判定点5個◆。辺が点の周りを何回巻くか=巻き数を数える`),
  ];
  poly.forEach((_, i) => {
    const partial: Record<string, GeometryPointState> = {
      ...Object.fromEntries(poly.map((_, k) => [`P${k}`, "candidate" as const])),
      ...Object.fromEntries(queries.map((_, k) => [`Q${k}`, "current" as const])),
      [`P${i}`]: "current",
      [`P${(i + 1) % poly.length}`]: "current",
    };
    frames.push(fr(points, partial, polySegs(i),
      `辺 P${i}→P${(i + 1) % poly.length} を処理: 点の高さを上向きに横切り点が左側なら +1、下向きで右側なら −1 を加える(${i + 1}/5辺)`));
  });
  frames.push(fr(points, {
    ...Object.fromEntries(poly.map((_, i) => [`P${i}`, "candidate" as const])),
    ...Object.fromEntries(queries.map((_, i) =>
      [`Q${i}`, (values[i] !== 0 ? "hull" : "rejected") as GeometryPointState])),
  }, polySegs(-1),
    `答え: 巻き数は Q0=${values[0]}(中心は2重に巻かれる)、Q1=${values[1]}、Q2=${values[2]}、Q3=${values[3]}、Q4=${values[4]}。0でなければ内側と判定する`));
  return { points, frames };
}

// ===========================================================================
// 18. 中心軸変換(MAT): 細線化した骨格+各点の半径
// ===========================================================================
export const B07_MEDIAL_GRID: string[] = (() => {
  const rows: string[] = [];
  for (let j = 20; j >= 0; j--) {
    let row = "";
    for (let i = 0; i <= 20; i++) {
      const x = i * 0.5;
      const y = j * 0.5;
      // 斜めに置いたダンベル型(画面の縦横いっぱいに広がる)
      const ax = 2.8;
      const ay = 3.0;
      const bx = 7.4;
      const by = 7.0;
      const t = Math.max(0, Math.min(1,
        ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) /
          ((bx - ax) ** 2 + (by - ay) ** 2)));
      const barDist = Math.hypot(x - (ax + (bx - ax) * t), y - (ay + (by - ay) * t));
      const inside =
        Math.hypot(x - ax, y - ay) <= 2.5 ||
        Math.hypot(x - bx, y - by) <= 2.7 ||
        barDist <= 0.95;
      row += inside ? "#" : ".";
    }
    rows.push(row);
  }
  return rows;
})();

function zhangSuen(grid: boolean[][]): { skeleton: boolean[][]; removedPerIter: number[] } {
  const h = grid.length;
  const w = grid[0].length;
  const img = grid.map((row) => [...row]);
  const removedPerIter: number[] = [];
  const neighbors = (x: number, y: number) => [
    img[y - 1][x], img[y - 1][x + 1], img[y][x + 1], img[y + 1][x + 1],
    img[y + 1][x], img[y + 1][x - 1], img[y][x - 1], img[y - 1][x - 1],
  ];
  for (let iter = 0; iter < 100; iter++) {
    let removed = 0;
    for (let step = 0; step < 2; step++) {
      const toRemove: [number, number][] = [];
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          if (!img[y][x]) continue;
          const p = neighbors(x, y);
          const count = p.filter(Boolean).length;
          if (count < 2 || count > 6) continue;
          let transitions = 0;
          for (let k = 0; k < 8; k++) {
            if (!p[k] && p[(k + 1) % 8]) transitions++;
          }
          if (transitions !== 1) continue;
          const cond1 = step === 0
            ? !(p[0] && p[2] && p[4])
            : !(p[0] && p[2] && p[6]);
          const cond2 = step === 0
            ? !(p[2] && p[4] && p[6])
            : !(p[0] && p[4] && p[6]);
          if (cond1 && cond2) toRemove.push([x, y]);
        }
      }
      for (const [x, y] of toRemove) img[y][x] = false;
      removed += toRemove.length;
    }
    removedPerIter.push(removed);
    if (removed === 0) break;
  }
  return { skeleton: img, removedPerIter };
}

function medialRun(): Run {
  const grid = B07_MEDIAL_GRID.map((row) => [...row].map((c) => c === "#"));
  const h = grid.length;
  const w = grid[0].length;
  // 背景までの距離(BFS、セル単位)
  const distGrid: number[][] = grid.map((row) => row.map(() => -1));
  const queue: [number, number][] = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (!grid[y][x]) {
        distGrid[y][x] = 0;
        queue.push([x, y]);
      }
  for (let head = 0; head < queue.length; head++) {
    const [x, y] = queue[head];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      if (distGrid[ny][nx] === -1) {
        distGrid[ny][nx] = distGrid[y][x] + 1;
        queue.push([nx, ny]);
      }
    }
  }
  const { skeleton, removedPerIter } = zhangSuen(grid);
  const points: GeometryPoint[] = [];
  const idAt = new Map<string, string>();
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (grid[y][x]) {
        const id = `G${points.length}`;
        idAt.set(`${x},${y}`, id);
        points.push(pt(id, [x * 0.5, (h - 1 - y) * 0.5]));
      }
  const skeletonCells: [number, number][] = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (skeleton[y][x]) skeletonCells.push([x, y]);
  const stateByDist = (minDist: number): Record<string, GeometryPointState> => {
    const partial: Record<string, GeometryPointState> = {};
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const id = idAt.get(`${x},${y}`);
        if (id) partial[id] = distGrid[y][x] >= minDist ? "hull" : "candidate";
      }
    return partial;
  };
  const maxDist = Math.max(...distGrid.flat());
  const frames: GeometryFrame[] = [
    fr(points, allState(points, "candidate"), [],
      `初期状態: ダンベル型の図形(${points.length}セル、格子間隔0.5)。中心軸=図形に内接する最大円の中心の軌跡を求める`),
    fr(points, stateByDist(3), [],
      `境界までの距離が3セル(1.5)以上のセルを強調。距離の山の稜線が中心軸の候補になる(最大距離は ${maxDist}セル=${maxDist * 0.5})`),
    fr(points, stateByDist(5), [],
      `距離5セル(2.5)以上は太い右側の円盤の中心付近だけ。細線化(Zhang–Suen法)で形を1セル幅の骨格まで痩せさせる`),
  ];
  const partial: Record<string, GeometryPointState> = allState(points, "rejected");
  for (const [x, y] of skeletonCells) partial[idAt.get(`${x},${y}`)!] = "hull";
  const sampleCircles = skeletonCells
    .filter((_, i) => i % Math.max(1, Math.floor(skeletonCells.length / 5)) === 0)
    .slice(0, 5)
    .map(([x, y]) => circleOv([x * 0.5, (h - 1 - y) * 0.5],
      distGrid[y][x] * 0.5, "guide"));
  frames.push(fr(points, partial, [],
    `細線化完了: ${removedPerIter.length}反復で骨格 ${skeletonCells.length}セルが残った。各骨格点に半径(境界までの距離)を持たせたものが中心軸変換`,
    sampleCircles));
  const radii = skeletonCells.map(([x, y]) => distGrid[y][x] * 0.5);
  frames.push(fr(points, partial, [],
    `答え: 骨格 ${skeletonCells.length}点、半径は最小 ${f2(Math.min(...radii))}〜最大 ${f2(Math.max(...radii))}。骨格と半径から元の図形を円の和集合としてほぼ復元できる(細線化の骨格は真の中心軸の近似)`,
    sampleCircles));
  return { points, frames };
}

// ===========================================================================
// 19. Lloyd緩和: サイトを自分のボロノイ領域の重心へ動かし続ける
// ===========================================================================
export const B07_LLOYD_SITES: V[] = [
  [1.6, 8.6], [5.2, 9.0], [8.8, 8.2], [2.2, 3.4], [5.8, 4.6], [8.6, 2.0],
];
export const B07_LLOYD_ITERATIONS = 7;

function lloydRun(): Run {
  const gridPts: V[] = [];
  for (let j = 0; j <= 10; j++)
    for (let i = 0; i <= 10; i++) gridPts.push([i, j]);
  let sites = B07_LLOYD_SITES.map((p) => [...p] as V);
  const history: V[][] = [sites.map((p) => [...p] as V)];
  const energies: number[] = [];
  for (let iter = 0; iter < B07_LLOYD_ITERATIONS; iter++) {
    const sums = sites.map((): V => [0, 0]);
    const counts = sites.map(() => 0);
    let energy = 0;
    for (const g of gridPts) {
      let best = 0;
      let bestD = Infinity;
      sites.forEach((s, i) => {
        const d = dist(g, s) ** 2;
        if (d < bestD) {
          bestD = d;
          best = i;
        }
      });
      energy += bestD;
      sums[best] = add(sums[best], g);
      counts[best]++;
    }
    energies.push(energy / gridPts.length);
    sites = sites.map((s, i) => (counts[i] ? scale(sums[i], 1 / counts[i]) : s));
    history.push(sites.map((p) => [...p] as V));
  }
  // 最終エネルギーを1回分追加で計算
  {
    let energy = 0;
    for (const g of gridPts) {
      energy += Math.min(...sites.map((s) => dist(g, s) ** 2));
    }
    energies.push(energy / gridPts.length);
  }
  const points: GeometryPoint[] = gridPts.map((p, i) => pt(`G${i}`, p));
  history.forEach((step, s) =>
    step.forEach((p, i) => points.push(pt(`S${s}_${i}`, p, "diamond"))));
  // ボロノイ領域(半平面クリッピング)で境界線を描く
  const cellOvs = (step: V[]): GeometryOverlay[] => {
    const ovs: GeometryOverlay[] = [];
    step.forEach((site, i) => {
      let poly: V[] = [[0, 0], [10, 0], [10, 10], [0, 10]];
      step.forEach((other, j) => {
        if (i === j) return;
        const mid = scale(add(site, other), 0.5);
        const dir = sub(other, site);
        const value = (p: V) => dot(sub(p, mid), dir);
        const next: V[] = [];
        for (let k = 0; k < poly.length; k++) {
          const cur = poly[k];
          const prev = poly[(k + poly.length - 1) % poly.length];
          const vc = value(cur);
          const vp = value(prev);
          if (vc <= 0) {
            if (vp > 0) next.push(add(prev, scale(sub(cur, prev), vp / (vp - vc))));
            next.push(cur);
          } else if (vp <= 0) {
            next.push(add(prev, scale(sub(cur, prev), vp / (vp - vc))));
          }
        }
        poly = next;
      });
      for (let k = 0; k < poly.length; k++) {
        ovs.push(lineOv(poly[k], poly[(k + 1) % poly.length], "guide"));
      }
    });
    return ovs;
  };
  const frames = history.map((step, s) => {
    const partial: Record<string, GeometryPointState> = {};
    gridPts.forEach((_, i) => (partial[`G${i}`] = "candidate"));
    step.forEach((_, i) => (partial[`S${s}_${i}`] =
      s === history.length - 1 ? "hull" : "current"));
    const segs = s > 0
      ? step.map((_, i) => seg(`S${s - 1}_${i}`, `S${s}_${i}`, "rejected"))
      : [];
    return fr(points, partial, segs,
      s === 0
        ? `初期状態: サイト6個◆を偏って配置。格子121点を最寄りサイトへ割り当て、各サイトを担当領域の重心へ動かす反復を${B07_LLOYD_ITERATIONS}回行う(平均二乗距離 ${f3(energies[0])})`
        : s === history.length - 1
          ? `答え: ${B07_LLOYD_ITERATIONS}回の緩和で平均二乗距離は ${f3(energies[0])} → ${f3(energies[s])} に下がり、サイトが均等に散らばった(重心ボロノイ配置へ接近)`
          : `反復 ${s}: 平均二乗距離 ${f3(energies[s])}。各サイトが自分の領域の重心に一致するほど動きが小さくなる`,
      cellOvs(step));
  });
  return { points, frames };
}

// ===========================================================================
// 20. 二次誤差メトリクス(QEM): 平面への距離の二乗和で辺を潰す順を決める
// ===========================================================================
export const B07_QEM_COLS = 5;
export const B07_QEM_ROWS = 4;
export const B07_QEM_HEIGHTS: number[] = [
  0.2, 0.9, 1.5, 1.0, 0.3,
  0.8, 1.9, 2.6, 2.0, 0.9,
  1.1, 2.4, 3.1, 2.3, 1.2,
  0.4, 1.2, 1.8, 1.1, 0.5,
];
export const B07_QEM_COLLAPSES = 6;

type V3 = [number, number, number];
function qemRun(): Run {
  const cols = B07_QEM_COLS;
  const rows = B07_QEM_ROWS;
  const verts: V3[] = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++)
      verts.push([i * 2.2, j * 2.2, B07_QEM_HEIGHTS[j * cols + i]]);
  let faces: [number, number, number][] = [];
  for (let j = 0; j < rows - 1; j++)
    for (let i = 0; i < cols - 1; i++) {
      const a = j * cols + i;
      faces.push([a, a + 1, a + cols]);
      faces.push([a + 1, a + cols + 1, a + cols]);
    }
  // 頂点ごとの二次形式 Q(4×4対称行列を10成分で保持)
  const quadrics: number[][] = verts.map(() => new Array(10).fill(0));
  const addPlane = (q: number[], n: V3, d: number) => {
    const p = [n[0], n[1], n[2], d];
    let idx = 0;
    for (let r = 0; r < 4; r++)
      for (let c = r; c < 4; c++) q[idx++] += p[r] * p[c];
  };
  for (const [a, b, c] of faces) {
    const u: V3 = [verts[b][0] - verts[a][0], verts[b][1] - verts[a][1], verts[b][2] - verts[a][2]];
    const v: V3 = [verts[c][0] - verts[a][0], verts[c][1] - verts[a][1], verts[c][2] - verts[a][2]];
    let n: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const len = Math.hypot(...n) || 1;
    n = [n[0] / len, n[1] / len, n[2] / len];
    const d = -(n[0] * verts[a][0] + n[1] * verts[a][1] + n[2] * verts[a][2]);
    for (const idx of [a, b, c]) addPlane(quadrics[idx], n, d);
  }
  const evalQ = (q: number[], p: V3) => {
    const h = [p[0], p[1], p[2], 1];
    let sum = 0;
    let idx = 0;
    for (let r = 0; r < 4; r++)
      for (let c = r; c < 4; c++) {
        sum += (r === c ? 1 : 2) * q[idx++] * h[r] * h[c];
      }
    return sum;
  };
  const project = (p: V3): V => [0.6 + p[0], 0.7 + p[1] + p[2] * 0.55];
  const points: GeometryPoint[] = verts.map((p, i) => pt(`V${i}`, project(p)));
  // 現在の頂点 → 表示点id
  const repId = verts.map((_, i) => `V${i}`);
  const alive = new Set(verts.map((_, i) => i));
  const edgeSegs = (): GeometrySegment[] => {
    const seen = new Set<string>();
    const segs: GeometrySegment[] = [];
    for (const f of faces)
      for (let e = 0; e < 3; e++) {
        const a = repId[f[e]];
        const b = repId[f[(e + 1) % 3]];
        const key = [a, b].sort().join("|");
        if (a !== b && !seen.has(key)) {
          seen.add(key);
          segs.push(seg(a, b, "active"));
        }
      }
    return segs;
  };
  const frames: GeometryFrame[] = [
    fr(points, allState(points, "candidate"), edgeSegs(),
      `初期状態: ${cols}×${rows}=20頂点・${faces.length}三角形の地形メッシュ(高さを斜めに投影)。各頂点に、接する面の平面への距離二乗和=二次誤差を持たせる`),
  ];
  const removedIds: string[] = [];
  for (let step = 0; step < B07_QEM_COLLAPSES; step++) {
    const edgeSet = new Set<string>();
    let best: { a: number; b: number; cost: number; mid: V3 } | null = null;
    for (const f of faces)
      for (let e = 0; e < 3; e++) {
        const a = Math.min(f[e], f[(e + 1) % 3]);
        const b = Math.max(f[e], f[(e + 1) % 3]);
        const key = `${a}|${b}`;
        if (edgeSet.has(key)) continue;
        edgeSet.add(key);
        const mid: V3 = [
          (verts[a][0] + verts[b][0]) / 2,
          (verts[a][1] + verts[b][1]) / 2,
          (verts[a][2] + verts[b][2]) / 2,
        ];
        const qSum = quadrics[a].map((v, i) => v + quadrics[b][i]);
        const cost = evalQ(qSum, mid);
        if (!best || cost < best.cost) best = { a, b, cost, mid };
      }
    const { a, b, cost, mid } = best!;
    const newId = `M${step}`;
    points.push(pt(newId, project(mid), "diamond"));
    removedIds.push(repId[a], repId[b]);
    verts[a] = mid;
    quadrics[a] = quadrics[a].map((v, i) => v + quadrics[b][i]);
    repId[a] = newId;
    alive.delete(b);
    faces = faces
      .map((f) => f.map((idx) => (idx === b ? a : idx)) as [number, number, number])
      .filter((f) => new Set(f).size === 3);
    const partial: Record<string, GeometryPointState> = {};
    for (const i of alive) partial[repId[i]] = "candidate";
    for (const id of removedIds) partial[id] = "rejected";
    partial[newId] = "current";
    frames.push(fr(points, partial, edgeSegs(),
      `辺の縮約 ${step + 1}回目: 誤差最小の辺(コスト ${f3(cost)})を中点へ潰す。頂点は ${alive.size}個、面は ${faces.length}枚になった`));
  }
  const lastPartial: Record<string, GeometryPointState> = {};
  for (const i of alive) lastPartial[repId[i]] = "hull";
  for (const id of removedIds) lastPartial[id] = "rejected";
  frames.push(fr(points, lastPartial,
    edgeSegs().map((s) => ({ ...s, state: "final" as const })),
    `答え: ${B07_QEM_COLLAPSES}回の縮約で頂点 20個 → ${alive.size}個、面 ${faces.length}枚。平らな所から潰れるので、山の稜線は残りやすい`));
  // 後から追加した縮約頂点の分を初期フレームにも補う
  for (const frame of frames)
    for (const p of points) frame.pointStates[p.id] ??= "idle";
  return { points, frames };
}

// ===========================================================================
// レジストリ / データセット / メタ
// ===========================================================================
const RUNS: Record<string, () => Run> = {
  "ham-sandwich-cut": hamRun,
  "tukey-depth": tukeyRun,
  "chebyshev-center": chebRun,
  "ritter-bounding-sphere": ritterRun,
  "oriented-bounding-box": obbRun,
  "bvh-construction-sah": bvhRun,
  "sweep-and-prune-collision": sapRun,
  "spatial-hashing": hashRun,
  "hilbert-curve": hilbertRun,
  "morton-order-z-curve": mortonRun,
  "dragon-curve": dragonRun,
  "barnsley-fern-ifs": fernRun,
  "chaos-game": chaosRun,
  "penrose-tiling": penroseRun,
  "marching-squares": marchingRun,
  "bentley-ottmann-segment-intersection": bentleyRun,
  "winding-number-point-in-polygon": windingRun,
  "medial-axis-transform": medialRun,
  "lloyd-relaxation-centroidal-voronoi": lloydRun,
  "quadric-error-mesh-simplification": qemRun,
};

export const ZUKAN4_B07_VISUALIZERS: Record<string, () => GeometryFrame[]> =
  Object.fromEntries(Object.entries(RUNS).map(([id, run]) => [id, () => run().frames]));

export const ZUKAN4_B07_DATASETS: Record<string, GeometryDataset> =
  Object.fromEntries(
    Object.entries(RUNS).map(([id, run]) => [id, { points: run().points }]),
  );

const meta = (
  chips: string[],
  extra: Partial<GeometryMeta> = {},
): GeometryMeta => ({ chips, bounds: BOUNDS, equalAspect: true, ...extra });

export const ZUKAN4_B07_META: Record<string, GeometryMeta> = {
  "ham-sandwich-cut": meta(["集合A 8点●", "集合B 8点■", "法線角を1°刻みで走査"], {
    legend: [
      { glyph: "●", label: "集合A" },
      { glyph: "■", label: "集合B" },
      { glyph: "▬", label: "直線の片側", state: "hull" },
    ],
  }),
  "tukey-depth": meta(["データ12点", "候補9点◆", "深さ=最小の半平面内点数"], {
    legend: [{ glyph: "◆", label: "候補点" }],
  }),
  "chebyshev-center": meta(["凸7角形", "半径を二分探索", "実行可能領域をクリッピング"], {
    hideIdle: true,
    legend: [
      { glyph: "◆", label: "円の中心" },
      { glyph: "■", label: "実行可能領域の頂点" },
    ],
  }),
  "ritter-bounding-sphere": meta(["12点", "最遠点2回走査+拡大1回"], {
    hideIdle: true,
    legend: [{ glyph: "◆", label: "円の中心" }],
  }),
  "oriented-bounding-box": meta(["14点", "凸包の辺の向きだけ試す"]),
  "bvh-construction-sah": meta(["16個の物体", "SAH=周長×個数", "深さ最大3"]),
  "sweep-and-prune-collision": meta(["箱9個", "x区間のイベント走査"], {
    legend: [{ glyph: "▬", label: "アクティブ集合", state: "sweep" }],
  }),
  "spatial-hashing": meta(["18点", "セル幅2", "半径2.6の近傍探索"], {
    legend: [{ glyph: "◆", label: "クエリ点" }],
  }),
  "hilbert-curve": meta(["次数3", "8×8=64セル"], { dense: true, hideIdle: true, labelIds: ["H0", "H63"] }),
  "morton-order-z-curve": meta(["8×8=64セル", "ビット交互配置"], { dense: true, hideIdle: true, labelIds: ["M0", "M63"] }),
  "dragon-curve": meta([`${B07_DRAGON_ITERATIONS}回折る`, "256区間"], { dense: true, hideIdle: true, labelIds: ["D0"] }),
  "barnsley-fern-ifs": meta(["4変換", `${B07_FERN_COUNT}点`, `固定シード ${B07_FERN_SEED}`, "横に引き伸ばして表示"], {
    dense: true, hideIdle: true, equalAspect: false, labelIds: [],
  }),
  "chaos-game": meta(["頂点へ半分進む", `${B07_CHAOS_COUNT}点`, `固定シード ${B07_CHAOS_SEED}`], {
    dense: true, hideIdle: true, labelIds: ["V0", "V1", "V2"],
  }),
  "penrose-tiling": meta([`細分化${B07_PENROSE_ITERATIONS}回`, "黄金比で分割"], { dense: true, hideIdle: true, labelIds: [] }),
  "marching-squares": meta([`${B07_MS_GRID}×${B07_MS_GRID}格子`, `等値 ${B07_MS_ISO}`], {
    dense: true, hideIdle: true, labelIds: [],
    legend: [
      { glyph: "■", label: "等値以上" },
      { glyph: "●", label: "等値未満" },
      { glyph: "◆", label: "等高線の交点" },
    ],
  }),
  "bentley-ottmann-segment-intersection": meta(["線分8本", "隣接チェックのみ"], {
    hideIdle: true,
    legend: [{ glyph: "◆", label: "発見した交点" }],
  }),
  "winding-number-point-in-polygon": meta(["五芒星", "判定点5個◆"], {
    legend: [{ glyph: "◆", label: "判定点" }],
  }),
  "medial-axis-transform": meta(["21×21格子", "Zhang–Suen細線化", "骨格+半径"], {
    dense: true, labelIds: [],
  }),
  "lloyd-relaxation-centroidal-voronoi": meta(["サイト6個◆", `反復${B07_LLOYD_ITERATIONS}回`, "格子121点で重心近似"], {
    dense: true, hideIdle: true, labelIds: [],
  }),
  "quadric-error-mesh-simplification": meta(["20頂点・24面", `縮約${B07_QEM_COLLAPSES}回`, "中点配置"], {
    hideIdle: true,
    legend: [{ glyph: "◆", label: "縮約で生まれた頂点" }],
  }),
};
