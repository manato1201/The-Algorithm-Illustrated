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
 * 幾何kind追加バッチ geometry-2(27件)。
 * 点の座標はデータセットで固定されるため、反復で動く要素(狼・重心・粒子・関節など)は
 * 「時刻ごとの位置」を別々の点として持ち、現在時刻のものだけを目立たせて見せる
 * (過去は rejected、未来は idle + hideIdle)。線・円・境界は overlays で座標指定する。
 * 乱数はすべて固定シード。入力定数は verify の独立照合用に export する(計算は共有しない)。
 */

// ---------------------------------------------------------------------------
// 共通ヘルパー
// ---------------------------------------------------------------------------

type Pt = { x: number; y: number };
type Run = { points: GeometryPoint[]; frames: GeometryFrame[] };

const f2 = (v: number) => v.toFixed(2);
const f3 = (v: number) => v.toFixed(3);
const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);

/** 固定シードの乱数(mulberry32)。 */
function makeRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 全点分の pointStates を作る。指定のない点は idle。 */
function states(
  points: GeometryPoint[],
  assign: (p: GeometryPoint, i: number) => GeometryPointState,
): Record<string, GeometryPointState> {
  const out: Record<string, GeometryPointState> = {};
  points.forEach((p, i) => {
    out[p.id] = assign(p, i);
  });
  return out;
}

function frame(
  pointStates: Record<string, GeometryPointState>,
  segments: GeometrySegment[],
  description: string,
  overlays?: GeometryOverlay[],
): GeometryFrame {
  return {
    pointStates: { ...pointStates },
    segments: segments.map((s) => ({ ...s })),
    overlays,
    description,
  };
}

/** 頂点列を閉じた多角形の線分列にする。 */
function polySegs(ids: string[], state: GeometrySegment["state"]): GeometrySegment[] {
  return ids.map((id, i) => ({ from: id, to: ids[(i + 1) % ids.length], state }));
}

const cloneFrames = (frames: GeometryFrame[]): GeometryFrame[] =>
  JSON.parse(JSON.stringify(frames)) as GeometryFrame[];

// ===========================================================================
// 1. グレイウルフ最適化(GWO): α・β・δ の3頭を頼りに群れが最適点へ収束
// ===========================================================================

export const GWO_SEED = 12345;
export const GWO_WOLVES = 10;
export const GWO_ITERS = 16;
export const GWO_TARGET: Pt = { x: 7, y: 6 }; // 目的関数 f=(x-7)²+(y-6)² の最小点
const gwoF = (p: Pt) => (p.x - GWO_TARGET.x) ** 2 + (p.y - GWO_TARGET.y) ** 2;

function greyWolfRun(): Run {
  const rng = makeRng(GWO_SEED);
  let wolves: Pt[] = Array.from({ length: GWO_WOLVES }, () => ({
    x: rng() * 10,
    y: rng() * 10,
  }));
  const history: Pt[][] = [wolves.map((p) => ({ ...p }))];
  const leaders: number[][] = [];
  const rank = (ws: Pt[]) =>
    ws.map((_, i) => i).sort((a, b) => gwoF(ws[a]) - gwoF(ws[b]));
  leaders.push(rank(wolves).slice(0, 3));
  for (let t = 0; t < GWO_ITERS; t++) {
    const a = 2 - (2 * t) / GWO_ITERS; // 係数 a: 2 → 0 へ線形減少
    const [ia, ib, id] = leaders[t];
    const alpha = wolves[ia];
    const beta = wolves[ib];
    const delta = wolves[id];
    wolves = wolves.map((w) => {
      const encircle = (leader: Pt): Pt => {
        // 次元ごとに係数 A=2a·r1−a、C=2·r2 を引く(|A|>1 で探索、<1 で攻撃)
        const ax = 2 * a * rng() - a;
        const cx = 2 * rng();
        const ay = 2 * a * rng() - a;
        const cy = 2 * rng();
        return {
          x: leader.x - ax * Math.abs(cx * leader.x - w.x),
          y: leader.y - ay * Math.abs(cy * leader.y - w.y),
        };
      };
      const x1 = encircle(alpha);
      const x2 = encircle(beta);
      const x3 = encircle(delta);
      return {
        x: Math.min(10, Math.max(0, (x1.x + x2.x + x3.x) / 3)),
        y: Math.min(10, Math.max(0, (x1.y + x2.y + x3.y) / 3)),
      };
    });
    history.push(wolves.map((p) => ({ ...p })));
    leaders.push(rank(wolves).slice(0, 3));
  }
  const points: GeometryPoint[] = [{ id: "T", x: GWO_TARGET.x, y: GWO_TARGET.y, shape: "diamond" }];
  history.forEach((ws, t) =>
    ws.forEach((p, i) => points.push({ id: `W${i}_${t}`, x: p.x, y: p.y })),
  );
  const frames: GeometryFrame[] = [];
  history.forEach((ws, t) => {
    const [ia, ib, id] = leaders[t];
    const st = states(points, (p) => {
      if (p.id === "T") return "current";
      const m = /^W(\d+)_(\d+)$/.exec(p.id)!;
      const wi = Number(m[1]);
      const wt = Number(m[2]);
      if (wt < t) return "rejected";
      if (wt > t) return "idle";
      if (wi === ia) return "hull";
      if (wi === ib || wi === id) return "sweep";
      return "candidate";
    });
    const a = 2 - (2 * Math.min(t, GWO_ITERS)) / GWO_ITERS;
    const desc =
      t === 0
        ? `初期状態: ${GWO_WOLVES}頭の狼を固定シード ${GWO_SEED} で [0,10]² に配置。目的関数 f=(x−7)²+(y−6)²、獲物(最小点)は ◆T(7, 6)。最良の α=W${ia}(f=${f2(gwoF(ws[ia]))})、次点 β=W${ib}(f=${f2(gwoF(ws[ib]))})、3番手 δ=W${id}(f=${f2(gwoF(ws[id]))})`
        : t === history.length - 1
          ? `結論: ${GWO_ITERS}反復後、α=W${ia} は (${f2(ws[ia].x)}, ${f2(ws[ia].y)}) で f=${f3(gwoF(ws[ia]))}。初期の最良 f=${f2(gwoF(history[0][leaders[0][0]]))} から獲物 T(7, 6) の至近まで群れが収束した`
          : `反復 ${t}: 係数 a=${f2(a)}(2→0へ減少)。各狼は α=W${ia}(f=${f2(gwoF(ws[ia]))})・β=W${ib}(f=${f2(gwoF(ws[ib]))})・δ=W${id}(f=${f2(gwoF(ws[id]))}) の3方向へ包囲移動した平均位置へ移った。a が大きい序盤は大胆に、後半は細かく動く`;
    frames.push(
      frame(
        st,
        [
          { from: `W${ia}_${t}`, to: "T", state: t === history.length - 1 ? "final" : "active" },
          { from: `W${ib}_${t}`, to: `W${ia}_${t}`, state: "active" },
          { from: `W${id}_${t}`, to: `W${ia}_${t}`, state: "active" },
        ],
        desc,
      ),
    );
  });
  return { points, frames };
}

// ===========================================================================
// 2. 半平面交差: 半平面で凸多角形を順にクリッピング(Sutherland–Hodgman)
//    記事の分割統治でも、最後は同じ「凸多角形同士の交差=クリッピング」に帰着する
// ===========================================================================

/** 半平面 a·x + b·y <= c。 */
export const HPI_PLANES: { a: number; b: number; c: number; label: string }[] = [
  { a: -1, b: 0, c: -1.5, label: "x ≥ 1.5" },
  { a: 0, b: -1, c: -1, label: "y ≥ 1" },
  { a: 1, b: 1, c: 13, label: "x + y ≤ 13" },
  { a: -1, b: 1, c: 3, label: "−x + y ≤ 3" },
  { a: 1, b: -2, c: 2, label: "x − 2y ≤ 2" },
  { a: 1, b: 0, c: 8.5, label: "x ≤ 8.5" },
];
export const HPI_BOX = { minX: 0, maxX: 10, minY: 0, maxY: 10 };

function halfPlaneRun(): Run {
  let poly: Pt[] = [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 10, y: 10 },
    { x: 0, y: 10 },
  ];
  const stages: Pt[][] = [poly];
  for (const h of HPI_PLANES) {
    const next: Pt[] = [];
    const val = (p: Pt) => h.a * p.x + h.b * p.y - h.c;
    poly.forEach((cur, i) => {
      const prev = poly[(i + poly.length - 1) % poly.length];
      const vc = val(cur);
      const vp = val(prev);
      if (vc <= 0) {
        if (vp > 0) {
          const t = vp / (vp - vc);
          next.push({ x: prev.x + t * (cur.x - prev.x), y: prev.y + t * (cur.y - prev.y) });
        }
        next.push(cur);
      } else if (vp <= 0) {
        const t = vp / (vp - vc);
        next.push({ x: prev.x + t * (cur.x - prev.x), y: prev.y + t * (cur.y - prev.y) });
      }
    });
    poly = next;
    stages.push(poly);
  }
  const area = (ps: Pt[]) =>
    Math.abs(ps.reduce((s, p, i) => s + p.x * ps[(i + 1) % ps.length].y - ps[(i + 1) % ps.length].x * p.y, 0)) / 2;
  // 全ステージの頂点を点として登録(重複は座標で統合)
  const points: GeometryPoint[] = [];
  const idOf = new Map<string, string>();
  const pid = (p: Pt): string => {
    const key = `${p.x.toFixed(6)},${p.y.toFixed(6)}`;
    if (!idOf.has(key)) {
      const id = `V${points.length}`;
      idOf.set(key, id);
      points.push({ id, x: p.x, y: p.y });
    }
    return idOf.get(key)!;
  };
  const stageIds = stages.map((ps) => ps.map(pid));
  const frames: GeometryFrame[] = [];
  stages.forEach((ps, s) => {
    const ids = stageIds[s];
    const st = states(points, (p) => (ids.includes(p.id) ? (s === stages.length - 1 ? "hull" : "candidate") : "idle"));
    const overlays: GeometryOverlay[] = [];
    if (s > 0) {
      const h = HPI_PLANES[s - 1];
      // 境界直線 a x + b y = c を箱の中で描く
      const pts: Pt[] = [];
      if (h.b !== 0) {
        pts.push({ x: 0, y: h.c / h.b }, { x: 10, y: (h.c - 10 * h.a) / h.b });
      } else {
        pts.push({ x: h.c / h.a, y: 0 }, { x: h.c / h.a, y: 10 });
      }
      overlays.push({ kind: "line", x1: pts[0].x, y1: pts[0].y, x2: pts[1].x, y2: pts[1].y, state: "active", label: h.label });
    }
    const desc =
      s === 0
        ? `初期状態: 十分大きな箱 [0,10]×[0,10](面積 ${f2(area(ps))})から始め、${HPI_PLANES.length}個の半平面で順にクリッピングする。半平面を前半・後半に分ける分割統治でも、併合はこのクリッピングの繰り返しになる`
        : s === stages.length - 1
          ? `結論: 全${HPI_PLANES.length}半平面の共通部分は頂点 ${ps.map((p) => `(${f2(p.x)}, ${f2(p.y)})`).join(" → ")} の${ps.length}角形で、面積は ${f2(area(ps))}`
          : `半平面 ${s}/${HPI_PLANES.length}「${HPI_PLANES[s - 1].label}」でクリッピング: 頂点 ${stages[s - 1].length}個 → ${ps.length}個、面積 ${f2(area(stages[s - 1]))} → ${f2(area(ps))}。境界の外に出た頂点は交点に置き換わる`;
    frames.push(frame(st, polySegs(ids, s === stages.length - 1 ? "final" : "active"), desc, overlays));
  });
  return { points, frames };
}

// ===========================================================================
// 3. HNSW: 多層グラフを上層から貪欲に降りて近似最近傍を探す
// ===========================================================================

export const HNSW_SEED = 777;
export const HNSW_QUERY: Pt = { x: 7.6, y: 7.4 };
export const HNSW_M = 3;

function hnswRun(): Run {
  const rng = makeRng(HNSW_SEED);
  const n = 18;
  const coords: Pt[] = Array.from({ length: n }, () => ({ x: 0.5 + rng() * 9, y: 0.5 + rng() * 9 }));
  // 最大階層: 指数分布的に大半は0層、少数が上層へ
  const maxLayer = coords.map(() => {
    let l = 0;
    while (rng() < 0.35 && l < 2) l++;
    return l;
  });
  // 構築: 順に挿入し、各層で既存の近い M 点と接続
  const edges: [number, number, number][] = []; // [from, to, layer]
  for (let i = 0; i < n; i++) {
    for (let l = 0; l <= maxLayer[i]; l++) {
      const cand = coords
        .map((p, j) => ({ j, d: dist(coords[i], p) }))
        .filter(({ j }) => j < i && maxLayer[j] >= l)
        .sort((a, b) => a.d - b.d)
        .slice(0, HNSW_M);
      cand.forEach(({ j }) => edges.push([i, j, l]));
    }
  }
  const neighbors = (i: number, l: number): number[] => {
    const out = new Set<number>();
    edges.forEach(([a, b, el]) => {
      if (el !== l) return;
      if (a === i) out.add(b);
      if (b === i) out.add(a);
    });
    return [...out];
  };
  const points: GeometryPoint[] = coords.map((p, i) => ({
    id: `P${i}`,
    x: p.x,
    y: p.y,
    shape: maxLayer[i] === 2 ? "diamond" : maxLayer[i] === 1 ? "square" : "circle",
  }));
  points.push({ id: "Q", x: HNSW_QUERY.x, y: HNSW_QUERY.y, shape: "triangle" });
  const layerCount = [0, 1, 2].map((l) => maxLayer.filter((m) => m >= l).length);
  const frames: GeometryFrame[] = [];
  const baseSegs = (l: number): GeometrySegment[] =>
    edges.filter(([, , el]) => el === l).map(([a, b]) => ({ from: `P${a}`, to: `P${b}`, state: "rejected" as const }));
  frames.push(
    frame(
      states(points, (p) => (p.id === "Q" ? "current" : "idle")),
      baseSegs(0),
      `初期状態: ${n}点を多層グラフに構築済み。0層に${layerCount[0]}点(●)、1層に${layerCount[1]}点(■)、2層に${layerCount[2]}点(◆)。各点はその層で近い${HNSW_M}点と接続。▲Q(${HNSW_QUERY.x}, ${HNSW_QUERY.y})の最近傍を、上層の疎なグラフから降りて探す`,
    ),
  );
  // 検索: 最上層の入口から貪欲に近づき、層を降りる
  let entry = maxLayer.indexOf(Math.max(...maxLayer));
  let hops = 0;
  const visited = new Set<number>([entry]);
  for (let l = Math.max(...maxLayer); l >= 0; l--) {
    let cur = entry;
    frames.push(
      frame(
        states(points, (p) => (p.id === "Q" ? "current" : p.id === `P${cur}` ? "hull" : visited.has(Number(p.id.slice(1))) ? "candidate" : "idle")),
        [...baseSegs(l), { from: `P${cur}`, to: "Q", state: "active" }],
        `${l}層へ降りる: 入口 P${cur}(Qまで距離 ${f2(dist(coords[cur], HNSW_QUERY))})。この層の辺だけを使って、Qに近づける隣接点へ貪欲に移動する`,
      ),
    );
    for (;;) {
      const ns = neighbors(cur, l);
      const better = ns
        .map((j) => ({ j, d: dist(coords[j], HNSW_QUERY) }))
        .filter(({ d }) => d < dist(coords[cur], HNSW_QUERY))
        .sort((a, b) => a.d - b.d);
      if (better.length === 0) break;
      const nxt = better[0].j;
      hops++;
      visited.add(nxt);
      frames.push(
        frame(
          states(points, (p) => (p.id === "Q" ? "current" : p.id === `P${nxt}` ? "hull" : p.id === `P${cur}` ? "sweep" : visited.has(Number(p.id.slice(1))) ? "candidate" : "idle")),
          [...baseSegs(l), { from: `P${cur}`, to: `P${nxt}`, state: "active" }, { from: `P${nxt}`, to: "Q", state: "active" }],
          `${l}層: P${cur}(距離 ${f2(dist(coords[cur], HNSW_QUERY))})の隣接${ns.length}点のうち P${nxt}(距離 ${f2(better[0].d)})が最もQに近い → 移動(通算${hops}ホップ)`,
        ),
      );
      cur = nxt;
    }
    entry = cur;
  }
  const brute = coords.map((p, i) => ({ i, d: dist(p, HNSW_QUERY) })).sort((a, b) => a.d - b.d)[0];
  frames.push(
    frame(
      states(points, (p) => (p.id === "Q" ? "current" : p.id === `P${entry}` ? "hull" : visited.has(Number(p.id.slice(1))) ? "candidate" : "rejected")),
      [...baseSegs(0), { from: `P${entry}`, to: "Q", state: "final" }],
      `結論: ${hops}ホップ・訪問${visited.size}点で P${entry}(距離 ${f2(dist(coords[entry], HNSW_QUERY))})に到達。総当たりの真の最近傍は P${brute.i}(距離 ${f2(brute.d)})で、${entry === brute.i ? "一致した" : "近似として近い点で止まった"}。全${n}点との距離計算はしていない`,
    ),
  );
  return { points, frames };
}

// ===========================================================================
// 4. 内点法: 対数バリア + ニュートン法で領域の内側を通って最適頂点へ
// ===========================================================================

/** max 3x+2y s.t. x+y<=8, x<=5, y<=6, x,y>=0 */
export const IPM_OBJECTIVE = { cx: 3, cy: 2 };

function interiorPointRun(): Run {
  // バリア付き目的(最小化): -3x-2y - μ[log x + log y + log(8-x-y) + log(5-x) + log(6-y)]
  const slacks = (p: Pt) => [p.x, p.y, 8 - p.x - p.y, 5 - p.x, 6 - p.y];
  const grads: Pt[] = [
    { x: 1, y: 0 },
    { x: 0, y: 1 },
    { x: -1, y: -1 },
    { x: -1, y: 0 },
    { x: 0, y: -1 },
  ];
  let p: Pt = { x: 2, y: 2 };
  const path: { p: Pt; mu: number }[] = [{ p: { ...p }, mu: 1 }];
  for (const mu of [1, 0.3, 0.1, 0.03, 0.01, 0.003, 0.001]) {
    for (let it = 0; it < 30; it++) {
      const s = slacks(p);
      // 勾配 g = -c - μ Σ (∇s_i / s_i)、ヘッセ行列 H = μ Σ (∇s_i ∇s_i^T / s_i²)
      let gx = -IPM_OBJECTIVE.cx;
      let gy = -IPM_OBJECTIVE.cy;
      let hxx = 0;
      let hxy = 0;
      let hyy = 0;
      s.forEach((si, i) => {
        gx -= (mu * grads[i].x) / si;
        gy -= (mu * grads[i].y) / si;
        hxx += (mu * grads[i].x * grads[i].x) / (si * si);
        hxy += (mu * grads[i].x * grads[i].y) / (si * si);
        hyy += (mu * grads[i].y * grads[i].y) / (si * si);
      });
      const det = hxx * hyy - hxy * hxy;
      const dx = -(hyy * gx - hxy * gy) / det;
      const dy = -(-hxy * gx + hxx * gy) / det;
      // 実行可能性を保つステップ幅(境界の手前で止める)
      let step = 1;
      while (slacks({ x: p.x + step * dx, y: p.y + step * dy }).some((v) => v <= 0)) step *= 0.5;
      p = { x: p.x + step * dx, y: p.y + step * dy };
      if (Math.hypot(step * dx, step * dy) < 1e-10) break;
    }
    path.push({ p: { ...p }, mu });
  }
  const verts: Pt[] = [
    { x: 0, y: 0 },
    { x: 5, y: 0 },
    { x: 5, y: 3 },
    { x: 2, y: 6 },
    { x: 0, y: 6 },
  ];
  const points: GeometryPoint[] = verts.map((v, i) => ({ id: `V${i}`, x: v.x, y: v.y }));
  path.forEach((s, i) => points.push({ id: `I${i}`, x: s.p.x, y: s.p.y, shape: "diamond" }));
  const obj = (q: Pt) => IPM_OBJECTIVE.cx * q.x + IPM_OBJECTIVE.cy * q.y;
  const frames: GeometryFrame[] = path.map((s, i) => {
    const st = states(points, (pt) => {
      if (pt.id.startsWith("V")) return "candidate";
      const k = Number(pt.id.slice(1));
      return k === i ? "current" : k < i ? "sweep" : "idle";
    });
    const segs: GeometrySegment[] = polySegs(verts.map((_, j) => `V${j}`), "final");
    for (let k = 1; k <= i; k++) segs.push({ from: `I${k - 1}`, to: `I${k}`, state: "active" });
    const desc =
      i === 0
        ? `初期状態: 線形計画 max 3x+2y(制約 x+y≤8, x≤5, y≤6, x,y≥0)。頂点を辿るシンプレックス法と違い、内点法は領域の内側の点 I0(${f2(s.p.x)}, ${f2(s.p.y)}、目的値 ${f2(obj(s.p))})から出発する`
        : i === path.length - 1
          ? `結論: μ=${s.mu} で中心経路の点は (${f3(s.p.x)}, ${f3(s.p.y)})、目的値 ${f3(obj(s.p))}。最適頂点 (5, 3) の目的値 21 に内側から収束した(境界までの最小スラック ${f3(Math.min(...slacks(s.p)))})`
          : `μ=${s.mu}: バリア付き目的をニュートン法で最小化した中心点 (${f3(s.p.x)}, ${f3(s.p.y)})、目的値 ${f3(obj(s.p))}。μを下げるほど境界の反発が弱まり、最適頂点 (5, 3) へ近づく`;
    return frame(st, segs, desc);
  });
  return { points, frames };
}

// ===========================================================================
// 5. 逆運動学(2リンク): 余弦定理で肘の角度を解析的に求める
// ===========================================================================

export const IK2_L1 = 4;
export const IK2_L2 = 3;
export const IK2_TARGET: Pt = { x: 4.5, y: 2.5 };

function ik2Run(): Run {
  const { x, y } = IK2_TARGET;
  const d = Math.hypot(x, y);
  const cosT2 = (d * d - IK2_L1 ** 2 - IK2_L2 ** 2) / (2 * IK2_L1 * IK2_L2);
  const solutions = [1, -1].map((sign) => {
    const t2 = sign * Math.acos(cosT2);
    const t1 = Math.atan2(y, x) - Math.atan2(IK2_L2 * Math.sin(t2), IK2_L1 + IK2_L2 * Math.cos(t2));
    const elbow = { x: IK2_L1 * Math.cos(t1), y: IK2_L1 * Math.sin(t1) };
    const tip = {
      x: elbow.x + IK2_L2 * Math.cos(t1 + t2),
      y: elbow.y + IK2_L2 * Math.sin(t1 + t2),
    };
    return { t1, t2, elbow, tip };
  });
  const deg = (r: number) => ((r * 180) / Math.PI).toFixed(1);
  const points: GeometryPoint[] = [
    { id: "O", x: 0, y: 0, shape: "square" },
    { id: "T", x, y, shape: "diamond" },
    { id: "Eup", x: solutions[0].elbow.x, y: solutions[0].elbow.y },
    { id: "Edown", x: solutions[1].elbow.x, y: solutions[1].elbow.y },
  ];
  const st = (eup: GeometryPointState, edown: GeometryPointState) =>
    states(points, (p) => (p.id === "O" ? "hull" : p.id === "T" ? "current" : p.id === "Eup" ? eup : edown));
  const arm = (e: string, state: GeometrySegment["state"]): GeometrySegment[] => [
    { from: "O", to: e, state },
    { from: e, to: "T", state },
  ];
  const frames: GeometryFrame[] = [
    frame(
      st("idle", "idle"),
      [{ from: "O", to: "T", state: "active" }],
      `初期状態: 肩 O(0, 0)、リンク長 L1=${IK2_L1}・L2=${IK2_L2}、目標 ◆T(${x}, ${y})。肩から目標までの距離 d=√(${x}²+${y}²)=${f2(d)} で、|L1−L2|=${Math.abs(IK2_L1 - IK2_L2)} ≤ d ≤ L1+L2=${IK2_L1 + IK2_L2} なので到達可能`,
      [{ kind: "arc", cx: 0, cy: 0, r: IK2_L1 + IK2_L2, from: 0, to: Math.PI / 2, state: "guide", label: "到達範囲" }],
    ),
    frame(
      st("candidate", "candidate"),
      [],
      `余弦定理: cosθ2=(d²−L1²−L2²)/(2·L1·L2)=(${f2(d * d)}−16−9)/24=${f3(cosT2)} → θ2=±${deg(Math.acos(cosT2))}°。符号の2通りが「肘が上」と「肘が下」の2姿勢に対応する`,
    ),
    frame(
      st("current", "idle"),
      arm("Eup", "active"),
      `肘上(θ2=+${deg(solutions[0].t2)}°): θ1=atan2(${y}, ${x})−atan2(L2·sinθ2, L1+L2·cosθ2)=${deg(solutions[0].t1)}°。肘は (${f2(solutions[0].elbow.x)}, ${f2(solutions[0].elbow.y)})、順運動学で先端は (${f2(solutions[0].tip.x)}, ${f2(solutions[0].tip.y)}) と目標に一致`,
    ),
    frame(
      st("candidate", "current"),
      [...arm("Eup", "rejected"), ...arm("Edown", "active")],
      `肘下(θ2=${deg(solutions[1].t2)}°): θ1=${deg(solutions[1].t1)}°、肘は (${f2(solutions[1].elbow.x)}, ${f2(solutions[1].elbow.y)})。こちらも先端は (${f2(solutions[1].tip.x)}, ${f2(solutions[1].tip.y)}) で、同じ目標に2姿勢で届く`,
    ),
    frame(
      st("hull", "rejected"),
      arm("Eup", "final"),
      `結論: 肘上の姿勢 θ1=${deg(solutions[0].t1)}°・θ2=+${deg(solutions[0].t2)}° を採用。先端誤差は ${f3(dist(solutions[0].tip, IK2_TARGET))} で、反復なしに解析解が得られた`,
    ),
  ];
  return { points, frames };
}

// ===========================================================================
// 6. ヤコビアン逆運動学: 減衰最小二乗で関節角を反復修正(3リンク)
// ===========================================================================

export const IKJ_LENGTHS = [3, 2.5, 2];
export const IKJ_TARGET: Pt = { x: 4.2, y: 3.4 };
export const IKJ_INIT = [0.3, 0.5, -0.4]; // 初期関節角[rad]

function ikJacobianRun(): Run {
  const fk = (th: number[]): Pt[] => {
    const joints: Pt[] = [{ x: 0, y: 0 }];
    let ang = 0;
    th.forEach((t, i) => {
      ang += t;
      const prev = joints[i];
      joints.push({ x: prev.x + IKJ_LENGTHS[i] * Math.cos(ang), y: prev.y + IKJ_LENGTHS[i] * Math.sin(ang) });
    });
    return joints;
  };
  let th = [...IKJ_INIT];
  const history: { th: number[]; joints: Pt[]; err: number }[] = [];
  for (let it = 0; it <= 10; it++) {
    const joints = fk(th);
    const tip = joints[joints.length - 1];
    const err = dist(tip, IKJ_TARGET);
    history.push({ th: [...th], joints, err });
    if (err < 0.01) break;
    // ヤコビ行列 J(2×3): J[:,i] = Σ_{k>=i} L_k * [-sin(φ_k), cos(φ_k)]
    const phi: number[] = [];
    let acc = 0;
    th.forEach((t) => {
      acc += t;
      phi.push(acc);
    });
    const J: number[][] = [
      [0, 0, 0],
      [0, 0, 0],
    ];
    for (let i = 0; i < 3; i++)
      for (let k = i; k < 3; k++) {
        J[0][i] += -IKJ_LENGTHS[k] * Math.sin(phi[k]);
        J[1][i] += IKJ_LENGTHS[k] * Math.cos(phi[k]);
      }
    const e = [IKJ_TARGET.x - tip.x, IKJ_TARGET.y - tip.y];
    // 減衰最小二乗: Δθ = J^T (J J^T + λ²I)^{-1} e
    const lam2 = 0.01;
    const a00 = J[0].reduce((s, v) => s + v * v, 0) + lam2;
    const a01 = J[0].reduce((s, v, i) => s + v * J[1][i], 0);
    const a11 = J[1].reduce((s, v) => s + v * v, 0) + lam2;
    const det = a00 * a11 - a01 * a01;
    const u0 = (a11 * e[0] - a01 * e[1]) / det;
    const u1 = (-a01 * e[0] + a00 * e[1]) / det;
    const delta = th.map((_, i) => J[0][i] * u0 + J[1][i] * u1);
    // バックトラッキング: 誤差が減るまでステップを半分にする(行き過ぎ防止)
    let step = 0.5; // 1回の修正量に上限を設け、安定に近づける
    while (step > 1e-6) {
      const trial = th.map((t, i) => t + step * delta[i]);
      const trialTip = fk(trial)[3];
      if (dist(trialTip, IKJ_TARGET) < err) break;
      step *= 0.5;
    }
    th = th.map((t, i) => t + step * delta[i]);
  }
  const points: GeometryPoint[] = [{ id: "T", x: IKJ_TARGET.x, y: IKJ_TARGET.y, shape: "diamond" }];
  history.forEach((h, it) =>
    h.joints.forEach((j, k) => points.push({ id: `J${k}_${it}`, x: j.x, y: j.y, shape: k === 0 ? "square" : "circle" })),
  );
  const deg = (r: number) => ((r * 180) / Math.PI).toFixed(1);
  const frames = history.map((h, it) => {
    const st = states(points, (p) => {
      if (p.id === "T") return "current";
      const t = Number(p.id.split("_")[1]);
      return t === it ? "hull" : t < it ? "rejected" : "idle";
    });
    const segs: GeometrySegment[] = [0, 1, 2].map((k) => ({
      from: `J${k}_${it}`,
      to: `J${k + 1}_${it}`,
      state: it === history.length - 1 ? ("final" as const) : ("active" as const),
    }));
    segs.push({ from: `J3_${it}`, to: "T", state: "rejected" });
    const tip = h.joints[3];
    const desc =
      it === 0
        ? `初期状態: 3リンク(長さ ${IKJ_LENGTHS.join("・")})、初期角 θ=(${h.th.map(deg).join("°, ")}°)。順運動学の手先は (${f2(tip.x)}, ${f2(tip.y)})、目標 ◆T(${IKJ_TARGET.x}, ${IKJ_TARGET.y}) まで誤差 ${f3(h.err)}。解析解のない多自由度ではヤコビ行列で反復修正する`
        : it === history.length - 1
          ? `結論: ${it}回の反復で手先 (${f3(tip.x)}, ${f3(tip.y)})、誤差 ${f3(h.err)} まで収束。最終関節角 θ=(${h.th.map(deg).join("°, ")}°)`
          : `反復 ${it}: Δθ=Jᵀ(JJᵀ+λ²I)⁻¹e(λ²=0.01、誤差が減るまでステップを縮小)で関節角を θ=(${h.th.map(deg).join("°, ")}°) に修正。手先 (${f2(tip.x)}, ${f2(tip.y)})、誤差 ${f3(h.err)}`;
    return frame(st, segs, desc);
  });
  return { points, frames };
}

// ===========================================================================
// 7. IVF(転置ファイル): 近いクラスタだけを探索する近似最近傍
// ===========================================================================

export const IVF_SEED = 4242;
export const IVF_K = 4;
export const IVF_NPROBE = 2;
export const IVF_QUERY: Pt = { x: 7.8, y: 3.2 };

function ivfRun(): Run {
  const rng = makeRng(IVF_SEED);
  const centers: Pt[] = [
    { x: 2, y: 7.5 },
    { x: 7.5, y: 8 },
    { x: 2.5, y: 2.5 },
    { x: 8, y: 2.8 },
  ];
  const coords: Pt[] = [];
  centers.forEach((c) => {
    for (let i = 0; i < 6; i++) coords.push({ x: c.x + (rng() - 0.5) * 2.6, y: c.y + (rng() - 0.5) * 2.6 });
  });
  // 学習: k-means を数回回してセントロイド(粗量子化器)を決める
  let centroids = centers.map((c) => ({ x: c.x + 0.4, y: c.y - 0.3 }));
  let assign: number[] = coords.map(() => 0);
  for (let it = 0; it < 8; it++) {
    assign = coords.map((p) => {
      let best = 0;
      centroids.forEach((c, k) => {
        if (dist(p, c) < dist(p, centroids[best])) best = k;
      });
      return best;
    });
    centroids = centroids.map((c, k) => {
      const members = coords.filter((_, i) => assign[i] === k);
      return members.length
        ? { x: members.reduce((s, p) => s + p.x, 0) / members.length, y: members.reduce((s, p) => s + p.y, 0) / members.length }
        : c;
    });
  }
  const points: GeometryPoint[] = coords.map((p, i) => ({ id: `P${i}`, x: p.x, y: p.y }));
  centroids.forEach((c, k) => points.push({ id: `C${k}`, x: c.x, y: c.y, shape: "square" }));
  points.push({ id: "Q", x: IVF_QUERY.x, y: IVF_QUERY.y, shape: "diamond" });
  const bucketSizes = centroids.map((_, k) => assign.filter((a) => a === k).length);
  const frames: GeometryFrame[] = [];
  frames.push(
    frame(
      states(points, (p) => (p.id.startsWith("C") ? "hull" : p.id === "Q" ? "current" : "candidate")),
      coords.map((_, i) => ({ from: `P${i}`, to: `C${assign[i]}`, state: "rejected" as const })),
      `初期状態(学習済み): ${coords.length}点を k-means(k=${IVF_K})で分割し、各点を最も近いセントロイド ■C0〜C3 の転置リストへ登録。リストの大きさは ${bucketSizes.join("・")} 点。◆Q(${IVF_QUERY.x}, ${IVF_QUERY.y})の最近傍を探す`,
    ),
  );
  const centOrder = centroids
    .map((c, k) => ({ k, d: dist(c, IVF_QUERY) }))
    .sort((a, b) => a.d - b.d);
  const probed = centOrder.slice(0, IVF_NPROBE).map((c) => c.k);
  frames.push(
    frame(
      states(points, (p) =>
        p.id === "Q" ? "current" : p.id.startsWith("C") ? (probed.includes(Number(p.id.slice(1))) ? "hull" : "rejected") : probed.includes(assign[Number(p.id.slice(1))]) ? "candidate" : "rejected",
      ),
      centOrder.map(({ k }) => ({ from: "Q", to: `C${k}`, state: probed.includes(k) ? ("active" as const) : ("rejected" as const) })),
      `Qからセントロイドまでの距離: ${centOrder.map(({ k, d }) => `C${k}=${f2(d)}`).join("、")}。近い nprobe=${IVF_NPROBE} 個(C${probed.join("・C")})のリストだけを探索対象にし、残りは丸ごと捨てる`,
    ),
  );
  const firstBucket = coords
    .map((p, i) => ({ i, d: dist(p, IVF_QUERY) }))
    .filter(({ i }) => assign[i] === probed[0])
    .sort((a, b) => a.d - b.d);
  frames.push(
    frame(
      states(points, (p) =>
        p.id === "Q" ? "current" : p.id.startsWith("C") ? "idle" : assign[Number(p.id.slice(1))] === probed[0] ? "candidate" : "rejected",
      ),
      firstBucket.map(({ i }) => ({ from: "Q", to: `P${i}`, state: "active" as const })),
      `まず最も近いセントロイド C${probed[0]} のリスト ${firstBucket.length} 点を走査: 近い順に ${firstBucket.map(({ i, d }) => `P${i}=${f2(d)}`).join("、")}。次に C${probed[1]} のリストも同様に走査する`,
    ),
  );
  const searched = coords.map((p, i) => ({ i, d: dist(p, IVF_QUERY) })).filter(({ i }) => probed.includes(assign[i]));
  const found = [...searched].sort((a, b) => a.d - b.d)[0];
  const brute = coords.map((p, i) => ({ i, d: dist(p, IVF_QUERY) })).sort((a, b) => a.d - b.d)[0];
  frames.push(
    frame(
      states(points, (p) =>
        p.id === "Q" ? "current" : p.id === `P${found.i}` ? "hull" : p.id.startsWith("C") ? "idle" : probed.includes(assign[Number(p.id.slice(1))]) ? "candidate" : "rejected",
      ),
      searched.map(({ i }) => ({ from: "Q", to: `P${i}`, state: i === found.i ? ("final" as const) : ("active" as const) })),
      `探索対象 ${searched.length}点だけと距離を計算し、最も近いのは P${found.i}(距離 ${f2(found.d)})`,
    ),
  );
  frames.push(
    frame(
      states(points, (p) => (p.id === "Q" ? "current" : p.id === `P${found.i}` ? "hull" : "rejected")),
      [{ from: "Q", to: `P${found.i}`, state: "final" }],
      `結論: 距離計算 ${searched.length}回(総当たり ${coords.length}回)で P${found.i}(距離 ${f2(found.d)})を返した。真の最近傍は P${brute.i}(距離 ${f2(brute.d)})で${found.i === brute.i ? "一致" : "、捨てたリスト側にあったため近似になった"}。nprobe を増やすと精度は上がるが計算も増える`,
    ),
  );
  return { points, frames };
}

// ===========================================================================
// 8. k-means: 割り当てと重心更新を交互に繰り返す
// ===========================================================================

export const KMEANS_SEED = 1357;
export const KMEANS_K = 3;
export const KMEANS_INIT: Pt[] = [
  { x: 2, y: 8 },
  { x: 5, y: 5 },
  { x: 8, y: 2 },
];

function kmeansRun(): Run {
  const rng = makeRng(KMEANS_SEED);
  const blobs: Pt[] = [
    { x: 2.2, y: 7.6 },
    { x: 7.8, y: 7.4 },
    { x: 5, y: 2.2 },
  ];
  const coords: Pt[] = [];
  blobs.forEach((c) => {
    for (let i = 0; i < 6; i++) coords.push({ x: c.x + (rng() - 0.5) * 2.4, y: c.y + (rng() - 0.5) * 2.4 });
  });
  let centroids = KMEANS_INIT.map((c) => ({ ...c }));
  const history: { centroids: Pt[]; assign: number[]; inertia: number }[] = [];
  for (let it = 0; it < 8; it++) {
    const assign = coords.map((p) => {
      let best = 0;
      centroids.forEach((c, k) => {
        if (dist(p, c) < dist(p, centroids[best])) best = k;
      });
      return best;
    });
    const inertia = coords.reduce((s, p, i) => s + dist(p, centroids[assign[i]]) ** 2, 0);
    history.push({ centroids: centroids.map((c) => ({ ...c })), assign, inertia });
    const next = centroids.map((c, k) => {
      const members = coords.filter((_, i) => assign[i] === k);
      return members.length
        ? { x: members.reduce((s, p) => s + p.x, 0) / members.length, y: members.reduce((s, p) => s + p.y, 0) / members.length }
        : c;
    });
    const moved = Math.max(...next.map((c, k) => dist(c, centroids[k])));
    centroids = next;
    if (moved < 1e-9) break;
  }
  const points: GeometryPoint[] = coords.map((p, i) => ({ id: `P${i}`, x: p.x, y: p.y }));
  history.forEach((h, t) =>
    h.centroids.forEach((c, k) => points.push({ id: `C${k}_${t}`, x: c.x, y: c.y, shape: "diamond" })),
  );
  const clusterState: GeometryPointState[] = ["hull", "candidate", "sweep"];
  const frames: GeometryFrame[] = [];
  history.forEach((h, t) => {
    const sizes = [0, 1, 2].map((k) => h.assign.filter((a) => a === k).length);
    const stFor = (centroidT: number) =>
      states(points, (p) => {
        if (p.id.startsWith("C")) {
          const tt = Number(p.id.split("_")[1]);
          return tt === centroidT ? "current" : tt < centroidT ? "rejected" : "idle";
        }
        return clusterState[h.assign[Number(p.id.slice(1))]];
      });
    frames.push(
      frame(
        stFor(t),
        coords.map((_, i) => ({ from: `P${i}`, to: `C${h.assign[i]}_${t}`, state: "rejected" as const })),
        t === 0
          ? `初期状態: ${coords.length}点、k=${KMEANS_K}。重心 ◆C0(${f2(h.centroids[0].x)}, ${f2(h.centroids[0].y)})・C1(${f2(h.centroids[1].x)}, ${f2(h.centroids[1].y)})・C2(${f2(h.centroids[2].x)}, ${f2(h.centroids[2].y)}) を初期配置し、各点を最も近い重心へ割り当てた(大きさ ${sizes.join("・")})。クラスタ内二乗和=${f2(h.inertia)}`
          : `反復 ${t}・割り当て: 現在の重心へ各点を割り当て直した(大きさ ${sizes.join("・")})。クラスタ内二乗和=${f2(h.inertia)}`,
      ),
    );
    if (t + 1 < history.length) {
      const next = history[t + 1];
      frames.push(
        frame(
          stFor(t + 1),
          coords.map((_, i) => ({ from: `P${i}`, to: `C${h.assign[i]}_${t + 1}`, state: "active" as const })),
          `反復 ${t}・更新: 各重心を所属点の平均へ移動 ${h.centroids.map((c, k) => `C${k}(${f2(c.x)}, ${f2(c.y)})→(${f2(next.centroids[k].x)}, ${f2(next.centroids[k].y)})`).join("、")}。割り当てと更新のどちらもクラスタ内二乗和を増やさない`,
        ),
      );
    } else {
      frames.push(
        frame(
          stFor(t),
          coords.map((_, i) => ({ from: `P${i}`, to: `C${h.assign[i]}_${t}`, state: "final" as const })),
          `結論: 重心が動かなくなり収束した。最終重心 ${h.centroids.map((c, k) => `C${k}(${f2(c.x)}, ${f2(c.y)})`).join("・")}、クラスタの大きさ ${sizes.join("・")}、クラスタ内二乗和は ${f2(history[0].inertia)} → ${f2(h.inertia)} に減少`,
        ),
      );
    }
  });
  return { points, frames };
}

// ===========================================================================
// 9. KD-Tree近似最近傍: 訪問ノード数に上限を設けて打ち切る
// ===========================================================================

export const KDT_SEED = 999;
export const KDT_QUERY: Pt = { x: 6.4, y: 5.6 };
export const KDT_BUDGET = 7;

type KdNode = { idx: number; axis: 0 | 1; left: KdNode | null; right: KdNode | null };

function kdTreeRun(): Run {
  const rng = makeRng(KDT_SEED);
  const coords: Pt[] = Array.from({ length: 16 }, () => ({ x: 0.5 + rng() * 9, y: 0.5 + rng() * 9 }));
  const build = (idxs: number[], depth: number): KdNode | null => {
    if (idxs.length === 0) return null;
    const axis = (depth % 2) as 0 | 1;
    const sorted = [...idxs].sort((a, b) => (axis === 0 ? coords[a].x - coords[b].x : coords[a].y - coords[b].y));
    const mid = Math.floor(sorted.length / 2);
    return {
      idx: sorted[mid],
      axis,
      left: build(sorted.slice(0, mid), depth + 1),
      right: build(sorted.slice(mid + 1), depth + 1),
    };
  };
  const root = build(coords.map((_, i) => i), 0)!;
  const points: GeometryPoint[] = coords.map((p, i) => ({ id: `P${i}`, x: p.x, y: p.y }));
  points.push({ id: "Q", x: KDT_QUERY.x, y: KDT_QUERY.y, shape: "diamond" });
  // 分割線(各ノードの軸に沿った線)を集める
  const splitLines: GeometryOverlay[] = [];
  const collect = (node: KdNode | null, box: { minX: number; maxX: number; minY: number; maxY: number }) => {
    if (!node) return;
    const p = coords[node.idx];
    if (node.axis === 0) {
      splitLines.push({ kind: "line", x1: p.x, y1: box.minY, x2: p.x, y2: box.maxY, state: "guide" });
      collect(node.left, { ...box, maxX: p.x });
      collect(node.right, { ...box, minX: p.x });
    } else {
      splitLines.push({ kind: "line", x1: box.minX, y1: p.y, x2: box.maxX, y2: p.y, state: "guide" });
      collect(node.left, { ...box, maxY: p.y });
      collect(node.right, { ...box, minY: p.y });
    }
  };
  collect(root, { minX: 0, maxX: 10, minY: 0, maxY: 10 });
  const frames: GeometryFrame[] = [
    frame(
      states(points, (p) => (p.id === "Q" ? "current" : "idle")),
      [],
      `初期状態: ${coords.length}点を、軸を交互に切り替えて中央値で再帰分割する kd-tree に構築した(破線が分割線)。◆Q(${KDT_QUERY.x}, ${KDT_QUERY.y})の最近傍を、訪問ノード数 ${KDT_BUDGET} 個までで打ち切る近似探索で探す`,
      splitLines,
    ),
  ];
  // 近似探索: 優先度付きキュー(分割境界までの距離が近い部分木から)で予算まで訪問
  type Entry = { node: KdNode; bound: number };
  const queue: Entry[] = [{ node: root, bound: 0 }];
  let best = -1;
  let bestD = Infinity;
  let visited = 0;
  const visitedSet = new Set<number>();
  while (queue.length > 0 && visited < KDT_BUDGET) {
    queue.sort((a, b) => a.bound - b.bound);
    const { node } = queue.shift()!;
    visited++;
    visitedSet.add(node.idx);
    const d = dist(coords[node.idx], KDT_QUERY);
    const improved = d < bestD;
    if (improved) {
      bestD = d;
      best = node.idx;
    }
    const axisVal = node.axis === 0 ? KDT_QUERY.x - coords[node.idx].x : KDT_QUERY.y - coords[node.idx].y;
    const near = axisVal <= 0 ? node.left : node.right;
    const far = axisVal <= 0 ? node.right : node.left;
    if (near) queue.push({ node: near, bound: 0 });
    if (far) queue.push({ node: far, bound: Math.abs(axisVal) });
    frames.push(
      frame(
        states(points, (p) =>
          p.id === "Q" ? "current" : p.id === `P${best}` ? "hull" : p.id === `P${node.idx}` ? "sweep" : visitedSet.has(Number(p.id.slice(1))) ? "candidate" : "idle",
        ),
        [{ from: "Q", to: `P${node.idx}`, state: "active" }],
        `訪問 ${visited}/${KDT_BUDGET}: ノード P${node.idx}(${f2(coords[node.idx].x)}, ${f2(coords[node.idx].y)})、Qまで距離 ${f2(d)}。${improved ? `暫定最良を更新(距離 ${f2(bestD)})` : `暫定最良 P${best}(距離 ${f2(bestD)})には届かない`}。${node.axis === 0 ? "x" : "y"}軸の分割境界まで ${f2(Math.abs(axisVal))} なので、反対側の部分木は優先度 ${f2(Math.abs(axisVal))} でキューへ`,
        splitLines,
      ),
    );
  }
  const brute = coords.map((p, i) => ({ i, d: dist(p, KDT_QUERY) })).sort((a, b) => a.d - b.d)[0];
  frames.push(
    frame(
      states(points, (p) => (p.id === "Q" ? "current" : p.id === `P${best}` ? "hull" : visitedSet.has(Number(p.id.slice(1))) ? "candidate" : "rejected")),
      [{ from: "Q", to: `P${best}`, state: "final" }],
      `結論: 予算 ${KDT_BUDGET} ノードで打ち切り、P${best}(距離 ${f2(bestD)})を返した。真の最近傍は P${brute.i}(距離 ${f2(brute.d)})で${best === brute.i ? "一致した" : "、未訪問の部分木にあったため近似になった"}。予算を増やすほど正確な探索に近づく`,
      splitLines,
    ),
  );
  return { points, frames };
}

// ===========================================================================
// 10. クリーの尺度問題: 走査線で矩形の合併面積
// ===========================================================================

export const KLEE_RECTS = [
  { x1: 1, y1: 2, x2: 5, y2: 6 },
  { x1: 3, y1: 4, x2: 8, y2: 9 },
  { x1: 6, y1: 1, x2: 9.5, y2: 4.5 },
  { x1: 2, y1: 7, x2: 4.5, y2: 9.5 },
  { x1: 7.5, y1: 6.5, x2: 9.5, y2: 8.5 },
];

function kleeRun(): Run {
  type Event = { x: number; y1: number; y2: number; delta: number; rect: number };
  const events: Event[] = [];
  KLEE_RECTS.forEach((r, i) => {
    events.push({ x: r.x1, y1: r.y1, y2: r.y2, delta: 1, rect: i });
    events.push({ x: r.x2, y1: r.y1, y2: r.y2, delta: -1, rect: i });
  });
  events.sort((a, b) => a.x - b.x || b.delta - a.delta);
  const points: GeometryPoint[] = [];
  KLEE_RECTS.forEach((r, i) => {
    points.push({ id: `R${i}a`, x: r.x1, y: r.y1 }, { id: `R${i}b`, x: r.x2, y: r.y2 });
  });
  const rectOverlays = (active: Set<number>): GeometryOverlay[] =>
    KLEE_RECTS.map((r, i) => ({
      kind: "rect" as const,
      x1: r.x1,
      y1: r.y1,
      x2: r.x2,
      y2: r.y2,
      state: active.has(i) ? ("active" as const) : ("guide" as const),
      label: `矩形${i}`,
    }));
  const unionY = (active: Set<number>): number => {
    const ivs = [...active].map((i) => [KLEE_RECTS[i].y1, KLEE_RECTS[i].y2] as [number, number]).sort((a, b) => a[0] - b[0]);
    let total = 0;
    let curL = -Infinity;
    let curR = -Infinity;
    ivs.forEach(([l, r]) => {
      if (l > curR) {
        if (curR > -Infinity) total += curR - curL;
        curL = l;
        curR = r;
      } else curR = Math.max(curR, r);
    });
    if (curR > -Infinity) total += curR - curL;
    return total;
  };
  const frames: GeometryFrame[] = [
    frame(
      states(points, () => "candidate"),
      [],
      `初期状態: 重なり合う ${KLEE_RECTS.length} 個の矩形。左端・右端の ${events.length} 個のイベントを x 昇順に処理し、イベント間の帯では「アクティブな矩形が覆う y の長さ × 帯の幅」を面積に加える`,
      rectOverlays(new Set()),
    ),
  ];
  const active = new Set<number>();
  let area = 0;
  let prevX: number | null = null;
  events.forEach((ev, ei) => {
    let band = "";
    if (prevX !== null && ev.x > prevX) {
      const uy = unionY(active);
      const add = uy * (ev.x - prevX);
      area += add;
      band = `帯 x∈[${f2(prevX)}, ${f2(ev.x)}): 覆われた y の長さ ${f2(uy)} × 幅 ${f2(ev.x - prevX)} = ${f2(add)} を加算(累計 ${f2(area)})。`;
    }
    if (ev.delta > 0) active.add(ev.rect);
    else active.delete(ev.rect);
    prevX = ev.x;
    frames.push(
      frame(
        states(points, (p) => (active.has(Number(p.id[1])) ? "hull" : "candidate")),
        [],
        `${band}イベント ${ei + 1}/${events.length}: x=${f2(ev.x)} で矩形${ev.rect}の${ev.delta > 0 ? "左端 → y区間 [" + ev.y1 + ", " + ev.y2 + "] を追加" : "右端 → y区間を削除"}。アクティブな矩形は ${active.size} 個`,
        [...rectOverlays(active), { kind: "line", x1: ev.x, y1: 0, x2: ev.x, y2: 10, state: "active", label: "走査線" }],
      ),
    );
  });
  const naive = KLEE_RECTS.reduce((s, r) => s + (r.x2 - r.x1) * (r.y2 - r.y1), 0);
  frames.push(
    frame(
      states(points, () => "hull"),
      [],
      `結論: 合併面積は ${f2(area)}。単純に足すと ${f2(naive)} になり、重なり ${f2(naive - area)} を二重に数えてしまう。走査線は重なった y 区間を1回だけ数える`,
      rectOverlays(new Set(KLEE_RECTS.map((_, i) => i))),
    ),
  );
  return { points, frames };
}

// ===========================================================================
// 11. L-system: 書き換え規則とタートルグラフィックスで植物を生成
// ===========================================================================

export const LSYS_AXIOM = "F";
export const LSYS_RULE = "F[+F]F[-F]F";
export const LSYS_ANGLE = 25; // 度
export const LSYS_ITERS = 3;

function lsystemRun(): Run {
  let s = LSYS_AXIOM;
  const strings = [s];
  for (let i = 0; i < LSYS_ITERS; i++) {
    s = [...s].map((ch) => (ch === "F" ? LSYS_RULE : ch)).join("");
    strings.push(s);
  }
  // タートル: 上向きから開始、F で前進、+/- で回転、[] で位置・向きを保存/復元
  const stepLen = 0.35;
  let pos: Pt = { x: 5, y: 0.3 };
  let heading = Math.PI / 2;
  const stack: { pos: Pt; heading: number }[] = [];
  const vertices: Pt[] = [{ ...pos }];
  const segPairs: [number, number][] = [];
  const angle = (LSYS_ANGLE * Math.PI) / 180;
  for (const ch of s) {
    if (ch === "F") {
      const from = vertices.length - 1;
      pos = { x: pos.x + stepLen * Math.cos(heading), y: pos.y + stepLen * Math.sin(heading) };
      vertices.push({ ...pos });
      segPairs.push([from, vertices.length - 1]);
    } else if (ch === "+") heading += angle;
    else if (ch === "-") heading -= angle;
    else if (ch === "[") stack.push({ pos: { ...pos }, heading });
    else if (ch === "]") {
      const saved = stack.pop()!;
      pos = saved.pos;
      heading = saved.heading;
      vertices.push({ ...pos }); // 復元先を新しい頂点として登録(線は引かない)
    }
  }
  const points: GeometryPoint[] = vertices.map((p, i) => ({ id: `V${i}`, x: p.x, y: p.y }));
  const fCount = (str: string) => [...str].filter((c) => c === "F").length;
  const frames: GeometryFrame[] = strings.map((str, i) =>
    frame(
      states(points, (p) => (p.id === "V0" ? "current" : "idle")),
      [],
      i === 0
        ? `初期状態: 公理「${LSYS_AXIOM}」、規則 F → ${LSYS_RULE}、回転角 ${LSYS_ANGLE}°。全ての F を同時に置き換える並列書き換えを ${LSYS_ITERS} 回行う`
        : `書き換え ${i} 回目: 文字列長 ${strings[i - 1].length} → ${str.length}、F の数は ${fCount(strings[i - 1])} → ${fCount(str)}(1個の F が5個になる)。先頭は「${str.slice(0, 24)}…」`,
    ),
  );
  const chunks = 8;
  const per = Math.ceil(segPairs.length / chunks);
  for (let c = 1; c <= chunks; c++) {
    const drawn = segPairs.slice(0, c * per);
    const drawnVerts = new Set<number>([0]);
    drawn.forEach(([a, b]) => {
      drawnVerts.add(a);
      drawnVerts.add(b);
    });
    const last = c === chunks;
    frames.push(
      frame(
        states(points, (p) => (drawnVerts.has(Number(p.id.slice(1))) ? (last ? "hull" : "candidate") : "idle")),
        drawn.map(([a, b]) => ({ from: `V${a}`, to: `V${b}`, state: last ? ("final" as const) : ("active" as const) })),
        last
          ? `結論: タートルが文字列を読み終え、${segPairs.length}本の枝からなる植物が完成した。規則1つと ${LSYS_ITERS} 回の書き換えだけで自己相似な分岐構造が生まれる`
          : `タートル描画 ${drawn.length}/${segPairs.length} 本: F で前進して線を引き、+ / − で ±${LSYS_ANGLE}° 回転、[ ] で位置と向きを保存・復元して枝分かれする`,
      ),
    );
  }
  return { points, frames };
}

// ===========================================================================
// 12. 最大空円: ボロノイ頂点(3点の外心)候補から最大の空円を選ぶ
// ===========================================================================

export const LEC_SEED = 31415;
export const LEC_BOX = { minX: 0, maxX: 10, minY: 0, maxY: 10 };

function largestEmptyCircleRun(): Run {
  const rng = makeRng(LEC_SEED);
  const coords: Pt[] = Array.from({ length: 9 }, () => ({ x: 1 + rng() * 8, y: 1 + rng() * 8 }));
  // 候補中心: 3点の外心(ボロノイ頂点)と箱の四隅。半径は最寄り点と箱の境界までの距離の小さい方
  const radiusAt = (c: Pt) =>
    Math.min(
      ...coords.map((p) => dist(c, p)),
      c.x - LEC_BOX.minX,
      LEC_BOX.maxX - c.x,
      c.y - LEC_BOX.minY,
      LEC_BOX.maxY - c.y,
    );
  const candidates: Pt[] = [
    { x: 0, y: 0 },
    { x: 10, y: 0 },
    { x: 10, y: 10 },
    { x: 0, y: 10 },
  ];
  for (let i = 0; i < coords.length; i++)
    for (let j = i + 1; j < coords.length; j++)
      for (let k = j + 1; k < coords.length; k++) {
        const [a, b, c] = [coords[i], coords[j], coords[k]];
        const d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
        if (Math.abs(d) < 1e-9) continue;
        const ux =
          ((a.x ** 2 + a.y ** 2) * (b.y - c.y) + (b.x ** 2 + b.y ** 2) * (c.y - a.y) + (c.x ** 2 + c.y ** 2) * (a.y - b.y)) / d;
        const uy =
          ((a.x ** 2 + a.y ** 2) * (c.x - b.x) + (b.x ** 2 + b.y ** 2) * (a.x - c.x) + (c.x ** 2 + c.y ** 2) * (b.x - a.x)) / d;
        if (ux >= 0 && ux <= 10 && uy >= 0 && uy <= 10) candidates.push({ x: ux, y: uy });
      }
  const scored = candidates
    .map((c) => ({ c, r: radiusAt(c) }))
    .sort((a, b) => b.r - a.r);
  const best = scored[0];
  const shown = scored.slice(0, 5);
  const points: GeometryPoint[] = coords.map((p, i) => ({ id: `P${i}`, x: p.x, y: p.y }));
  shown.forEach((s, i) => points.push({ id: `C${i}`, x: s.c.x, y: s.c.y, shape: "diamond" }));
  const boxOverlay: GeometryOverlay = { kind: "rect", x1: 0, y1: 0, x2: 10, y2: 10, state: "guide" };
  const frames: GeometryFrame[] = [
    frame(
      states(points, (p) => (p.id.startsWith("P") ? "candidate" : "idle")),
      [],
      `初期状態: 箱 [0,10]² の中に ${coords.length} 点。どの点も内部に含まない最大の円を探す。最適な中心はボロノイ頂点(3点から等距離の外心)か箱の隅にあるので、候補は ${candidates.length} 個に絞れる`,
      [boxOverlay],
    ),
  ];
  shown.forEach((s, i) => {
    const nearest = coords
      .map((p, j) => ({ j, d: dist(s.c, p) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 3);
    const last = i === shown.length - 1;
    frames.push(
      frame(
        states(points, (p) =>
          p.id === `C${i}` ? "current" : p.id.startsWith("C") ? "idle" : nearest.some((n) => `P${n.j}` === p.id) ? "hull" : "candidate",
        ),
        nearest.map((n) => ({ from: `C${i}`, to: `P${n.j}`, state: "active" as const })),
        `候補 ${i + 1}/${shown.length}(半径の大きい順): 中心 (${f2(s.c.x)}, ${f2(s.c.y)})、最寄り点は ${nearest.map((n) => `P${n.j}=${f2(n.d)}`).join("・")}、境界までの距離も含めた半径は ${f3(s.r)}${last ? "" : ""}`,
        [boxOverlay, { kind: "arc", cx: s.c.x, cy: s.c.y, r: s.r, from: 0, to: Math.PI * 2, state: "active" }],
      ),
    );
  });
  const touch = coords
    .map((p, j) => ({ j, d: dist(best.c, p) }))
    .filter((n) => Math.abs(n.d - best.r) < 0.01)
    .map((n) => `P${n.j}`);
  frames.push(
    frame(
      states(points, (p) => (p.id === "C0" ? "hull" : p.id.startsWith("C") ? "rejected" : touch.includes(p.id) ? "current" : "candidate")),
      touch.map((id) => ({ from: "C0", to: id, state: "final" as const })),
      `結論: 最大空円は中心 (${f3(best.c.x)}, ${f3(best.c.y)})、半径 ${f3(best.r)}。境界に接する点は ${touch.join("・") || "箱の辺"} で、これ以上大きくすると点か境界に当たる`,
      [boxOverlay, { kind: "arc", cx: best.c.x, cy: best.c.y, r: best.r, from: 0, to: Math.PI * 2, state: "final" }],
    ),
  );
  return { points, frames };
}

// ===========================================================================
// 13. 最小メディアン二乗法(LMedS): 残差二乗の中央値で候補直線を選ぶ
// ===========================================================================

export const LMEDS_SEED = 2718;
export const LMEDS_TRUE = { slope: 0.5, intercept: 1 };

function lmedsRun(): Run {
  const rng = makeRng(LMEDS_SEED);
  const coords: Pt[] = [];
  const isOutlier: boolean[] = [];
  for (let i = 0; i < 12; i++) {
    const x = 0.5 + i * 0.8;
    coords.push({ x, y: LMEDS_TRUE.slope * x + LMEDS_TRUE.intercept + (rng() - 0.5) * 0.5 });
    isOutlier.push(false);
  }
  for (let i = 0; i < 5; i++) {
    coords.push({ x: 1 + rng() * 8, y: 6.5 + rng() * 3 });
    isOutlier.push(true);
  }
  const median = (xs: number[]) => {
    const s = [...xs].sort((a, b) => a - b);
    return s[Math.floor(s.length / 2)];
  };
  const trials: { pair: [number, number]; slope: number; intercept: number; score: number }[] = [];
  for (let t = 0; t < 14; t++) {
    const i = Math.floor(rng() * coords.length);
    let j = Math.floor(rng() * coords.length);
    if (i === j) j = (j + 1) % coords.length;
    const slope = (coords[j].y - coords[i].y) / (coords[j].x - coords[i].x);
    const intercept = coords[i].y - slope * coords[i].x;
    const score = median(coords.map((p) => (p.y - (slope * p.x + intercept)) ** 2));
    trials.push({ pair: [i, j], slope, intercept, score });
  }
  const bestIdx = trials.reduce((bi, t, i) => (t.score < trials[bi].score ? i : bi), 0);
  const best = trials[bestIdx];
  const points: GeometryPoint[] = coords.map((p, i) => ({ id: `P${i}`, x: p.x, y: p.y, shape: isOutlier[i] ? "triangle" : "circle" }));
  const lineOverlay = (slope: number, intercept: number, state: GeometryOverlay["state"]): GeometryOverlay => ({
    kind: "line",
    x1: 0,
    y1: intercept,
    x2: 10,
    y2: slope * 10 + intercept,
    state,
  });
  const frames: GeometryFrame[] = [
    frame(
      states(points, () => "candidate"),
      [],
      `初期状態: 直線 y=0.5x+1 の近くにある内点12点(●)と、大きく外れた外れ値5点(▲)。最小二乗は外れ値に引っ張られるので、2点サンプルから作る候補直線を「残差二乗の中央値」で評価する`,
    ),
  ];
  trials.forEach((t, ti) => {
    frames.push(
      frame(
        states(points, (p) => (p.id === `P${t.pair[0]}` || p.id === `P${t.pair[1]}` ? "current" : "candidate")),
        [{ from: `P${t.pair[0]}`, to: `P${t.pair[1]}`, state: "active" }],
        `候補 ${ti + 1}/${trials.length}: P${t.pair[0]}・P${t.pair[1]} を通る直線 y=${f2(t.slope)}x+${f2(t.intercept)}。全${coords.length}点の残差二乗の中央値は ${f3(t.score)}${ti === bestIdx ? "(最終的に最良)" : ""}。外れ値が半分未満なら中央値は外れ値の影響を受けない`,
        [lineOverlay(t.slope, t.intercept, "active")],
      ),
    );
  });
  const inliers = coords.filter((p) => Math.abs(p.y - (best.slope * p.x + best.intercept)) < 0.75).length;
  frames.push(
    frame(
      states(points, (p) => {
        const i = Number(p.id.slice(1));
        return Math.abs(coords[i].y - (best.slope * coords[i].x + best.intercept)) < 0.75 ? "hull" : "rejected";
      }),
      [],
      `結論: 中央値が最小の候補 y=${f3(best.slope)}x+${f3(best.intercept)}(中央値 ${f3(best.score)})を採用。真の直線 y=0.5x+1 に近く、残差0.75未満の内点は ${inliers}/${coords.length} 点。外れ値5点があっても推定は崩れなかった`,
      [lineOverlay(best.slope, best.intercept, "final")],
    ),
  );
  return { points, frames };
}

// ===========================================================================
// 14. LOD切り替え: 距離(画面上の大きさ)でポリゴン数を切り替える
// ===========================================================================

export const LOD_LEVELS = [
  { name: "LOD0", sides: 16, minScreen: 220 },
  { name: "LOD1", sides: 8, minScreen: 110 },
  { name: "LOD2", sides: 5, minScreen: 55 },
  { name: "LOD3", sides: 3, minScreen: 0 },
];
export const LOD_DISTANCES = [6, 10, 16, 24, 36, 54, 80];
export const LOD_FOCAL = 900; // 画面上の大きさ = FOCAL * 半径 / 距離[px]
export const LOD_RADIUS = 2;

function lodRun(): Run {
  const center: Pt = { x: 7, y: 5 };
  const points: GeometryPoint[] = [];
  LOD_LEVELS.forEach((lv, li) => {
    for (let i = 0; i < lv.sides; i++) {
      const ang = (i / lv.sides) * Math.PI * 2 + Math.PI / 2;
      points.push({
        id: `L${li}V${i}`,
        x: center.x + 2.2 * Math.cos(ang),
        y: center.y + 2.2 * Math.sin(ang),
      });
    }
  });
  LOD_DISTANCES.forEach((d, i) => points.push({ id: `CAM${i}`, x: 0.6, y: 1 + i * 1.2, shape: "triangle" }));
  const choose = (d: number) => {
    const screen = (LOD_FOCAL * LOD_RADIUS) / d;
    const li = LOD_LEVELS.findIndex((lv) => screen >= lv.minScreen);
    return { screen, li };
  };
  const frames: GeometryFrame[] = LOD_DISTANCES.map((d, i) => {
    const { screen, li } = choose(d);
    const lv = LOD_LEVELS[li];
    const ids = Array.from({ length: lv.sides }, (_, k) => `L${li}V${k}`);
    const st = states(points, (p) =>
      p.id === `CAM${i}` ? "current" : ids.includes(p.id) ? "hull" : p.id.startsWith("CAM") ? "idle" : "rejected",
    );
    const tris = lv.sides - 2;
    const desc =
      i === 0
        ? `初期状態: カメラ距離 ${d}。画面上の大きさ ≈ ${LOD_FOCAL}×半径${LOD_RADIUS}/${d} = ${f2(screen)}px ≥ ${LOD_LEVELS[0].minScreen}px なので最高精細の ${lv.name}(${lv.sides}角形、三角形${tris}枚)で描く。左の▲はカメラ位置の列(下から遠ざかる)`
        : i === LOD_DISTANCES.length - 1
          ? `結論: 距離 ${d} では画面上 ${f2(screen)}px しかないので最粗の ${lv.name}(${lv.sides}角形、三角形${tris}枚)で十分。距離 ${LOD_DISTANCES[0]}→${d} の間に三角形は ${LOD_LEVELS[0].sides - 2}枚 → ${tris}枚へ減り、見た目の劣化は小さいまま描画コストが下がる`
          : `カメラ距離 ${d}: 画面上の大きさ ≈ ${f2(screen)}px。しきい値(${LOD_LEVELS.map((l) => `${l.name}≥${l.minScreen}`).join("、")})と比べて ${lv.name}(${lv.sides}角形、三角形${tris}枚)を選択`;
    return frame(st, [...polySegs(ids, "final"), { from: `CAM${i}`, to: ids[0], state: "active" }], desc);
  });
  return { points, frames };
}

// ===========================================================================
// 15. Lin-Kernighan: 2-opt局所最適から、連鎖的な辺交換(可変長)で脱出する
// ===========================================================================

export const LK_CITIES: Pt[] = [
  { x: 9.62, y: 5.7 },
  { x: 1.72, y: 8.68 },
  { x: 9.74, y: 7.04 },
  { x: 5.09, y: 3.78 },
  { x: 3.47, y: 2.06 },
  { x: 6.74, y: 4.33 },
  { x: 1.94, y: 1.04 },
  { x: 6.66, y: 2.96 },
];
export const LK_INIT_TOUR = [0, 2, 5, 3, 1, 6, 4, 7];

function linKernighanRun(): Run {
  const n = LK_CITIES.length;
  const d = (i: number, j: number) => dist(LK_CITIES[i], LK_CITIES[j]);
  const tourLength = (t: number[]) => t.reduce((s, v, i) => s + d(v, t[(i + 1) % n]), 0);
  const points: GeometryPoint[] = LK_CITIES.map((p, i) => ({ id: `C${i}`, x: p.x, y: p.y }));
  let tour = [...LK_INIT_TOUR];
  const tourSegs = (t: number[], state: GeometrySegment["state"]): GeometrySegment[] =>
    t.map((v, i) => ({ from: `C${v}`, to: `C${t[(i + 1) % n]}`, state }));
  // 2-optで改善できるか(局所最適の確認)
  let best2optGain = -Infinity;
  for (let i = 0; i < n; i++)
    for (let j = i + 2; j < n; j++) {
      if (i === 0 && j === n - 1) continue;
      const nt = [...tour.slice(0, i + 1), ...tour.slice(i + 1, j + 1).reverse(), ...tour.slice(j + 1)];
      best2optGain = Math.max(best2optGain, tourLength(tour) - tourLength(nt));
    }
  const frames: GeometryFrame[] = [
    frame(
      states(points, () => "candidate"),
      tourSegs(tour, "active"),
      `初期状態: ${n}都市の初期経路 ${tour.join("→")}→${tour[0]}、長さ ${f2(tourLength(tour))}。2本の辺を交換する2-optでは最大でも改善量 ${f2(best2optGain)}(<0)しか得られず、この経路は2-opt局所最適。Lin-Kernighanは交換を連鎖させて脱出を狙う`,
    ),
  ];
  type Chain = { seq: number[]; removed: [number, number][]; added: [number, number][]; gain: number };
  const findChain = (t: number[]): Chain | null => {
    const edgeKey = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);
    const tourEdges = new Set(t.map((v, i) => edgeKey(v, t[(i + 1) % n])));
    const neighbors = (v: number) => {
      const i = t.indexOf(v);
      return [t[(i + n - 1) % n], t[(i + 1) % n]];
    };
    let best: Chain | null = null;
    const dfs = (seq: number[], removed: [number, number][], added: [number, number][], cumGain: number) => {
      const last = seq[seq.length - 1];
      if (removed.length >= 2 && !tourEdges.has(edgeKey(last, seq[0]))) {
        const gain =
          removed.reduce((s, [a, b]) => s + d(a, b), 0) -
          added.reduce((s, [a, b]) => s + d(a, b), 0) -
          d(last, seq[0]);
        if (gain > 0 && (!best || gain > best.gain)) best = { seq: [...seq], removed: [...removed], added: [...added], gain };
      }
      if (removed.length >= 4) return;
      for (let tn = 0; tn < n; tn++) {
        if (seq.includes(tn) || tourEdges.has(edgeKey(last, tn))) continue;
        // ゲイン基準: 追加する辺は直前に外した辺より短く、累積ゲインを正に保つ
        const g = d(removed[removed.length - 1][0], removed[removed.length - 1][1]) - d(last, tn);
        if (cumGain + g <= 0) continue;
        for (const tn2 of neighbors(tn)) {
          if (seq.includes(tn2)) continue;
          dfs([...seq, tn, tn2], [...removed, [tn, tn2]], [...added, [last, tn]], cumGain + g);
        }
      }
    };
    for (let t1 = 0; t1 < n; t1++)
      for (const t2 of neighbors(t1)) dfs([t1, t2], [[t1, t2]], [], 0);
    return best;
  };
  const applyChain = (t: number[], chain: Chain): number[] => {
    const key = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);
    const removedKeys = new Set(chain.removed.map(([a, b]) => key(a, b)));
    const adj = new Map<number, number[]>();
    const addEdge = (a: number, b: number) => {
      adj.set(a, [...(adj.get(a) ?? []), b]);
      adj.set(b, [...(adj.get(b) ?? []), a]);
    };
    t.forEach((v, i) => {
      const w = t[(i + 1) % n];
      if (!removedKeys.has(key(v, w))) addEdge(v, w);
    });
    chain.added.forEach(([a, b]) => addEdge(a, b));
    addEdge(chain.seq[chain.seq.length - 1], chain.seq[0]);
    const out = [0];
    let prev = -1;
    let cur = 0;
    for (let i = 1; i < n; i++) {
      const nxt = (adj.get(cur) ?? []).find((v) => v !== prev)!;
      out.push(nxt);
      prev = cur;
      cur = nxt;
    }
    return out;
  };
  for (let round = 1; round <= 4; round++) {
    const chain = findChain(tour);
    if (!chain) break;
    const before = tourLength(tour);
    chain.removed.forEach(([a, b], i) => {
      const segs = tourSegs(tour, "rejected");
      chain.added.slice(0, i).forEach(([x, y]) => segs.push({ from: `C${x}`, to: `C${y}`, state: "active" }));
      frames.push(
        frame(
          states(points, (p) => (p.id === `C${a}` || p.id === `C${b}` ? "current" : "candidate")),
          segs,
          `交換連鎖 ${round}・深さ${i + 1}: 経路の辺 C${a}−C${b}(長さ ${f2(d(a, b))})を外す候補にする。${i < chain.added.length ? `代わりに C${chain.added[i][0]}−C${chain.added[i][1]}(長さ ${f2(d(chain.added[i][0], chain.added[i][1]))})を張ると、この段のゲインは ${f2(d(a, b) - d(chain.added[i][0], chain.added[i][1]))}` : `最後に C${chain.seq[chain.seq.length - 1]}−C${chain.seq[0]}(長さ ${f2(d(chain.seq[chain.seq.length - 1], chain.seq[0]))})で経路を閉じられるか確認する`}`,
        ),
      );
    });
    tour = applyChain(tour, chain);
    frames.push(
      frame(
        states(points, () => "hull"),
        tourSegs(tour, "active"),
        `連鎖を確定: 深さ${chain.removed.length}の交換で経路長 ${f2(before)} → ${f2(tourLength(tour))}(改善 ${f2(chain.gain)})。新しい経路 ${tour.join("→")}→${tour[0]}。2本固定の2-optでは届かない改善を、可変長の連鎖で得た`,
      ),
    );
  }
  // 総当たり最適(8都市なので 7! 通り)と比較
  let opt = Infinity;
  const permute = (arr: number[], l: number) => {
    if (l === arr.length) {
      opt = Math.min(opt, tourLength([0, ...arr]));
      return;
    }
    for (let i = l; i < arr.length; i++) {
      [arr[l], arr[i]] = [arr[i], arr[l]];
      permute(arr, l + 1);
      [arr[l], arr[i]] = [arr[i], arr[l]];
    }
  };
  permute([1, 2, 3, 4, 5, 6, 7], 0);
  frames.push(
    frame(
      states(points, () => "hull"),
      tourSegs(tour, "final"),
      `結論: 経路 ${tour.join("→")}→${tour[0]}、長さ ${f2(tourLength(tour))}。総当たりの最適長 ${f2(opt)} との差は ${f2(tourLength(tour) - opt)}。改善できる連鎖が見つからなくなったため終了する`,
    ),
  );
  return { points, frames };
}

// ===========================================================================
// 16. 線形ブレンドスキニング: 2ボーンの加重平均で頂点を変形
// ===========================================================================

export const LBS_JOINT: Pt = { x: 5, y: 5 };
export const LBS_ANGLE = 50; // ボーン1の回転[度]
export const LBS_VERTICES: { x: number; y: number; w: number }[] = [];
for (let i = 0; i < 6; i++)
  for (const dy of [-0.8, 0.8]) {
    const x = 2 + i * 1.2;
    LBS_VERTICES.push({ x, y: 5 + dy, w: Math.min(1, Math.max(0, (x - 3.5) / 3)) });
  }

function skinningRun(): Run {
  const ang = (LBS_ANGLE * Math.PI) / 180;
  const rotateAboutJoint = (p: Pt): Pt => {
    const dx = p.x - LBS_JOINT.x;
    const dy = p.y - LBS_JOINT.y;
    return {
      x: LBS_JOINT.x + dx * Math.cos(ang) - dy * Math.sin(ang),
      y: LBS_JOINT.y + dx * Math.sin(ang) + dy * Math.cos(ang),
    };
  };
  // ボーン0は恒等変換、ボーン1は関節まわりの回転。v' = (1-w)·v + w·R(v)
  const deformed = LBS_VERTICES.map((v) => {
    const r = rotateAboutJoint(v);
    return { x: (1 - v.w) * v.x + v.w * r.x, y: (1 - v.w) * v.y + v.w * r.y };
  });
  const points: GeometryPoint[] = [
    { id: "J0", x: 1, y: 5, shape: "square" },
    { id: "J1", x: LBS_JOINT.x, y: LBS_JOINT.y, shape: "square" },
    { id: "J1r", x: LBS_JOINT.x + 4 * Math.cos(ang), y: LBS_JOINT.y + 4 * Math.sin(ang), shape: "square" },
  ];
  LBS_VERTICES.forEach((v, i) => points.push({ id: `V${i}`, x: v.x, y: v.y }));
  deformed.forEach((v, i) => points.push({ id: `D${i}`, x: v.x, y: v.y, shape: "diamond" }));
  const meshSegs = (prefix: string, state: GeometrySegment["state"]): GeometrySegment[] => {
    const segs: GeometrySegment[] = [];
    for (let i = 0; i < 6; i++) {
      segs.push({ from: `${prefix}${2 * i}`, to: `${prefix}${2 * i + 1}`, state });
      if (i < 5) {
        segs.push({ from: `${prefix}${2 * i}`, to: `${prefix}${2 * i + 2}`, state });
        segs.push({ from: `${prefix}${2 * i + 1}`, to: `${prefix}${2 * i + 3}`, state });
      }
    }
    return segs;
  };
  const frames: GeometryFrame[] = [
    frame(
      states(points, (p) => (p.id.startsWith("J") && p.id !== "J1r" ? "hull" : p.id.startsWith("V") ? "candidate" : "idle")),
      [...meshSegs("V", "active"), { from: "J0", to: "J1", state: "final" }, { from: "J1", to: "J1r", state: "rejected" }],
      `初期状態(バインドポーズ): 腕のような帯状メッシュ ${LBS_VERTICES.length}頂点、ボーンは J0→J1(関節 (${LBS_JOINT.x}, ${LBS_JOINT.y}))とその先。各頂点にはボーン1への重み w(関節より左は0、右へ行くほど1)が付いている`,
    ),
    frame(
      states(points, (p) => (p.id.startsWith("J") ? "hull" : p.id.startsWith("V") ? "candidate" : "idle")),
      [...meshSegs("V", "rejected"), { from: "J0", to: "J1", state: "final" }, { from: "J1", to: "J1r", state: "active" }],
      `アニメーション: ボーン1が関節まわりに ${LBS_ANGLE}° 回転する。ボーン0の変換は恒等、ボーン1の変換は関節中心の回転行列 R。各頂点は v'=(1−w)·v + w·R(v) と加重平均で変形する`,
    ),
  ];
  [2, 6, 10].forEach((vi) => {
    const v = LBS_VERTICES[vi];
    const r = rotateAboutJoint(v);
    frames.push(
      frame(
        states(points, (p) =>
          p.id === `V${vi}` ? "current" : p.id === `D${vi}` ? "hull" : p.id.startsWith("D") ? "candidate" : p.id.startsWith("J") ? "sweep" : "idle",
        ),
        [...meshSegs("V", "rejected"), { from: `V${vi}`, to: `D${vi}`, state: "active" }],
        `頂点 V${vi}(${f2(v.x)}, ${f2(v.y)})、重み w=${f2(v.w)}: ボーン1だけで変形すると (${f2(r.x)}, ${f2(r.y)})、加重平均すると ◆D${vi}(${f2(deformed[vi].x)}, ${f2(deformed[vi].y)})。w が中間の頂点は両ボーンに引かれて滑らかに曲がる`,
      ),
    );
  });
  frames.push(
    frame(
      states(points, (p) => (p.id.startsWith("D") ? "hull" : p.id.startsWith("J") ? "current" : "rejected")),
      [...meshSegs("D", "final"), { from: "J0", to: "J1", state: "final" }, { from: "J1", to: "J1r", state: "final" }],
      `結論: 全${LBS_VERTICES.length}頂点を加重平均で変形し、関節付近が滑らかに曲がるメッシュが得られた。計算は頂点ごとにボーン数ぶんの行列適用と加重和だけで、GPUでも安価に実行できる`,
    ),
  );
  return { points, frames };
}

// ===========================================================================
// 17. 線形判別分析(LDA): クラス内分散を抑えクラス間分散を最大化する方向
// ===========================================================================

export const LDA_SEED = 60606;

function ldaRun(): Run {
  const rng = makeRng(LDA_SEED);
  const gen = (cx: number, cy: number, n: number): Pt[] =>
    Array.from({ length: n }, () => ({
      x: cx + (rng() + rng() - 1) * 1.8,
      y: cy + (rng() + rng() - 1) * 0.9 + 0.35 * (rng() - 0.5),
    }));
  const classA = gen(3.2, 3.4, 9);
  const classB = gen(6.8, 6.2, 9);
  const mean = (ps: Pt[]): Pt => ({
    x: ps.reduce((s, p) => s + p.x, 0) / ps.length,
    y: ps.reduce((s, p) => s + p.y, 0) / ps.length,
  });
  const muA = mean(classA);
  const muB = mean(classB);
  // クラス内散布行列 Sw
  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  [...classA.map((p) => ({ p, mu: muA })), ...classB.map((p) => ({ p, mu: muB }))].forEach(({ p, mu }) => {
    sxx += (p.x - mu.x) ** 2;
    sxy += (p.x - mu.x) * (p.y - mu.y);
    syy += (p.y - mu.y) ** 2;
  });
  const det = sxx * syy - sxy * sxy;
  const diff = { x: muB.x - muA.x, y: muB.y - muA.y };
  // w = Sw^{-1} (muB - muA)
  const wRaw = { x: (syy * diff.x - sxy * diff.y) / det, y: (-sxy * diff.x + sxx * diff.y) / det };
  const wLen = Math.hypot(wRaw.x, wRaw.y);
  const w = { x: wRaw.x / wLen, y: wRaw.y / wLen };
  const mid = { x: (muA.x + muB.x) / 2, y: (muA.y + muB.y) / 2 };
  const proj = (p: Pt) => w.x * (p.x - mid.x) + w.y * (p.y - mid.y);
  const correct =
    classA.filter((p) => proj(p) < 0).length + classB.filter((p) => proj(p) > 0).length;
  const points: GeometryPoint[] = [
    ...classA.map((p, i) => ({ id: `A${i}`, x: p.x, y: p.y, shape: "circle" as const })),
    ...classB.map((p, i) => ({ id: `B${i}`, x: p.x, y: p.y, shape: "square" as const })),
    { id: "muA", x: muA.x, y: muA.y, shape: "diamond" },
    { id: "muB", x: muB.x, y: muB.y, shape: "diamond" },
  ];
  const dirLine: GeometryOverlay = {
    kind: "line",
    x1: mid.x - 4 * w.x,
    y1: mid.y - 4 * w.y,
    x2: mid.x + 4 * w.x,
    y2: mid.y + 4 * w.y,
    state: "active",
    label: "射影方向 w",
  };
  const boundary: GeometryOverlay = {
    kind: "line",
    x1: mid.x - 4 * -w.y,
    y1: mid.y - 4 * w.x,
    x2: mid.x + 4 * -w.y,
    y2: mid.y + 4 * w.x,
    state: "final",
    label: "判別境界",
  };
  const base = (extra: (p: GeometryPoint) => GeometryPointState) =>
    states(points, (p) => (p.id.startsWith("mu") ? "current" : extra(p)));
  const frames: GeometryFrame[] = [
    frame(
      base((p) => (p.id.startsWith("A") ? "candidate" : "sweep")),
      [],
      `初期状態: クラスA(●)${classA.length}点とクラスB(■)${classB.length}点。ラベルを使って「クラス同士が最も離れて見える」1次元への射影方向を探す`,
    ),
    frame(
      base((p) => (p.id.startsWith("A") ? "candidate" : "sweep")),
      [
        ...classA.map((_, i) => ({ from: `A${i}`, to: "muA", state: "rejected" as const })),
        ...classB.map((_, i) => ({ from: `B${i}`, to: "muB", state: "rejected" as const })),
      ],
      `クラス平均 μA=(${f2(muA.x)}, ${f2(muA.y)})、μB=(${f2(muB.x)}, ${f2(muB.y)})。クラス内散布行列 Sw=[[ ${f2(sxx)}, ${f2(sxy)} ], [ ${f2(sxy)}, ${f2(syy)} ]] が各クラスのばらつきを表す`,
    ),
    frame(
      base((p) => (p.id.startsWith("A") ? "candidate" : "sweep")),
      [{ from: "muA", to: "muB", state: "active" }],
      `最適方向 w ∝ Sw⁻¹(μB−μA) = (${f3(w.x)}, ${f3(w.y)})。単に平均を結ぶ方向 (${f2(diff.x)}, ${f2(diff.y)}) ではなく、ばらつきの大きい向きを割り引いて補正するのがLDAの要点`,
      [dirLine],
    ),
    frame(
      base((p) => (p.id.startsWith("A") ? "candidate" : "sweep")),
      [
        ...classA.map((_, i) => ({ from: `A${i}`, to: "muA", state: "rejected" as const })),
        ...classB.map((_, i) => ({ from: `B${i}`, to: "muB", state: "rejected" as const })),
      ],
      `全点を w 方向へ射影すると、クラスAの射影値は ${f2(Math.min(...classA.map(proj)))}〜${f2(Math.max(...classA.map(proj)))}、クラスBは ${f2(Math.min(...classB.map(proj)))}〜${f2(Math.max(...classB.map(proj)))}。1次元でも2クラスがほぼ分かれる方向が得られた`,
      [dirLine],
    ),
    frame(
      base((p) => {
        const i = Number(p.id.slice(1));
        const p0 = p.id.startsWith("A") ? classA[i] : classB[i];
        const ok = p.id.startsWith("A") ? proj(p0) < 0 : proj(p0) > 0;
        return ok ? "hull" : "rejected";
      }),
      [{ from: "muA", to: "muB", state: "active" }],
      `結論: 全点を w へ射影し、中点 (${f2(mid.x)}, ${f2(mid.y)}) を通る判別境界で分けると正解 ${correct}/${classA.length + classB.length} 点。射影後のクラス平均は ${f2(proj(muA))} と ${f2(proj(muB))} で、クラス内のばらつきに対してよく離れている`,
      [dirLine, boundary],
    ),
  ];
  return { points, frames };
}

// ===========================================================================
// 18. ロジスティック回帰: 交差エントロピー損失を勾配降下で最小化
// ===========================================================================

export const LOGREG_SEED = 1123;
export const LOGREG_LR = 0.35;
export const LOGREG_EPOCHS = 60;

function logisticRun(): Run {
  const rng = makeRng(LOGREG_SEED);
  const data: { p: Pt; y: number }[] = [];
  for (let i = 0; i < 8; i++) data.push({ p: { x: 2 + rng() * 3.4, y: 2 + rng() * 3 }, y: 0 });
  for (let i = 0; i < 8; i++) data.push({ p: { x: 4.6 + rng() * 3.4, y: 5 + rng() * 3 }, y: 1 });
  // 特徴を中心化して学習を安定させる: z = w·(x-5, y-5) + b
  let w = { x: 0, y: 0 };
  let b = 0;
  const sigmoid = (z: number) => 1 / (1 + Math.exp(-z));
  const evaluate = () => {
    let loss = 0;
    let correct = 0;
    data.forEach(({ p, y }) => {
      const pr = sigmoid(w.x * (p.x - 5) + w.y * (p.y - 5) + b);
      loss += -(y * Math.log(Math.max(pr, 1e-12)) + (1 - y) * Math.log(Math.max(1 - pr, 1e-12)));
      if ((pr >= 0.5 ? 1 : 0) === y) correct++;
    });
    return { loss: loss / data.length, correct };
  };
  const snapshots: { epoch: number; w: Pt; b: number; loss: number; correct: number }[] = [];
  for (let epoch = 0; epoch <= LOGREG_EPOCHS; epoch++) {
    if (epoch % 10 === 0) snapshots.push({ epoch, w: { ...w }, b, ...evaluate() });
    let gx = 0;
    let gy = 0;
    let gb = 0;
    data.forEach(({ p, y }) => {
      const pr = sigmoid(w.x * (p.x - 5) + w.y * (p.y - 5) + b);
      gx += (pr - y) * (p.x - 5);
      gy += (pr - y) * (p.y - 5);
      gb += pr - y;
    });
    w = { x: w.x - (LOGREG_LR * gx) / data.length, y: w.y - (LOGREG_LR * gy) / data.length };
    b -= (LOGREG_LR * gb) / data.length;
  }
  const points: GeometryPoint[] = data.map(({ p, y }, i) => ({
    id: `P${i}`,
    x: p.x,
    y: p.y,
    shape: y === 1 ? "square" : "circle",
  }));
  const boundaryLine = (ww: Pt, bb: number): GeometryOverlay[] => {
    if (Math.hypot(ww.x, ww.y) < 1e-9) return [];
    // w·(x-5,y-5)+b=0 の直線を箱 [0,10]² と交差させる
    const pts: Pt[] = [];
    const add = (x: number, y: number) => {
      if (x >= -0.01 && x <= 10.01 && y >= -0.01 && y <= 10.01) pts.push({ x, y });
    };
    if (Math.abs(ww.y) > 1e-9) {
      add(0, 5 + (5 * ww.x - bb) / ww.y);
      add(10, 5 + (-5 * ww.x - bb) / ww.y);
    }
    if (Math.abs(ww.x) > 1e-9) {
      add(5 + (5 * ww.y - bb) / ww.x, 0);
      add(5 + (-5 * ww.y - bb) / ww.x, 10);
    }
    if (pts.length < 2) return [];
    return [{ kind: "line", x1: pts[0].x, y1: pts[0].y, x2: pts[1].x, y2: pts[1].y, state: "active", label: "p=0.5" }];
  };
  const frames = snapshots.map((s, i) => {
    const last = i === snapshots.length - 1;
    const st = states(points, (p) => {
      const d0 = data[Number(p.id.slice(1))];
      const pr = sigmoid(s.w.x * (d0.p.x - 5) + s.w.y * (d0.p.y - 5) + s.b);
      return (pr >= 0.5 ? 1 : 0) === d0.y ? "hull" : "rejected";
    });
    const desc =
      i === 0
        ? `初期状態: クラス0(●)8点とクラス1(■)8点、重み w=(0, 0)・b=0 なので全点の予測確率 p=σ(0)=0.50、交差エントロピー損失 ${f3(s.loss)}。勾配降下(学習率 ${LOGREG_LR})で ${LOGREG_EPOCHS} エポック学習する`
        : last
          ? `結論: ${s.epoch}エポック後 w=(${f3(s.w.x)}, ${f3(s.w.y)})、b=${f3(s.b)}、損失 ${f3(s.loss)}、正解 ${s.correct}/${data.length} 点。直線は p=0.5 の境界で、境界から離れるほど予測確率は0か1に近づく`
          : `エポック ${s.epoch}: w=(${f3(s.w.x)}, ${f3(s.w.y)})、b=${f3(s.b)}、損失 ${f3(s.loss)}、正解 ${s.correct}/${data.length} 点。誤差 (p−y) に比例する勾配で、間違えた点ほど強く境界を動かす`;
    return frame(st, [], desc, boundaryLine(s.w, s.b));
  });
  return { points, frames };
}

// ===========================================================================
// 19. ミンコフスキー和: 辺を偏角順にマージして和の多角形を構築
// ===========================================================================

export const MINK_A: Pt[] = [
  { x: 1, y: 1 },
  { x: 3.4, y: 1.4 },
  { x: 2.6, y: 3.6 },
  { x: 1.2, y: 3 },
];
export const MINK_B: Pt[] = [
  { x: 6.2, y: 1.2 },
  { x: 8.4, y: 1.6 },
  { x: 7.4, y: 3.8 },
];

function minkowskiRun(): Run {
  const edgesOf = (poly: Pt[], name: string) =>
    poly.map((p, i) => {
      const q = poly[(i + 1) % poly.length];
      return { name, dx: q.x - p.x, dy: q.y - p.y, ang: Math.atan2(q.y - p.y, q.x - p.x) };
    });
  const merged = [...edgesOf(MINK_A, "A"), ...edgesOf(MINK_B, "B")].sort((a, b) => a.ang - b.ang);
  // 和の多角形の始点: Aの最下点 + Bの最下点
  const lowA = MINK_A.reduce((m, p) => (p.y < m.y ? p : m));
  const lowB = MINK_B.reduce((m, p) => (p.y < m.y ? p : m));
  let cur: Pt = { x: lowA.x + lowB.x - 4.2, y: lowA.y + lowB.y + 3.4 }; // 見やすい位置へ平行移動して表示
  const sumVerts: Pt[] = [{ ...cur }];
  merged.forEach((e) => {
    cur = { x: cur.x + e.dx, y: cur.y + e.dy };
    sumVerts.push({ ...cur });
  });
  const area = (ps: Pt[]) =>
    Math.abs(ps.reduce((s, p, i) => s + p.x * ps[(i + 1) % ps.length].y - ps[(i + 1) % ps.length].x * p.y, 0)) / 2;
  const points: GeometryPoint[] = [
    ...MINK_A.map((p, i) => ({ id: `A${i}`, x: p.x, y: p.y })),
    ...MINK_B.map((p, i) => ({ id: `B${i}`, x: p.x, y: p.y, shape: "square" as const })),
    ...sumVerts.slice(0, -1).map((p, i) => ({ id: `S${i}`, x: p.x, y: p.y, shape: "diamond" as const })),
  ];
  const baseSegs: GeometrySegment[] = [
    ...polySegs(MINK_A.map((_, i) => `A${i}`), "active"),
    ...polySegs(MINK_B.map((_, i) => `B${i}`), "active"),
  ];
  const frames: GeometryFrame[] = [
    frame(
      states(points, (p) => (p.id.startsWith("S") ? "idle" : "candidate")),
      baseSegs,
      `初期状態: 凸四角形A(面積 ${f2(area(MINK_A))})と凸三角形B(■、面積 ${f2(area(MINK_B))})。ミンコフスキー和 A⊕B={a+b} の境界は、両者の辺を偏角順にマージしてつなぐだけで得られる(上部に表示)`,
    ),
  ];
  merged.forEach((e, i) => {
    const ids = sumVerts.slice(0, i + 2).map((_, k) => `S${k % (sumVerts.length - 1)}`);
    const segs: GeometrySegment[] = [...baseSegs];
    for (let k = 0; k < i + 1; k++)
      segs.push({ from: `S${k % (sumVerts.length - 1)}`, to: `S${(k + 1) % (sumVerts.length - 1)}`, state: "active" });
    frames.push(
      frame(
        states(points, (p) => (ids.includes(p.id) ? "current" : p.id.startsWith("S") ? "idle" : "candidate")),
        segs,
        `辺 ${i + 1}/${merged.length}: 偏角 ${f2((e.ang * 180) / Math.PI)}° の${e.name}の辺ベクトル (${f2(e.dx)}, ${f2(e.dy)}) を継ぎ足す。Aの辺${MINK_A.length}本とBの辺${MINK_B.length}本が偏角順に交互に現れる`,
      ),
    );
  });
  const sumPoly = sumVerts.slice(0, -1);
  frames.push(
    frame(
      states(points, (p) => (p.id.startsWith("S") ? "hull" : "candidate")),
      [...baseSegs, ...polySegs(sumPoly.map((_, i) => `S${i}`), "final")],
      `結論: A⊕B は ${sumPoly.length} 角形(辺の本数 ${MINK_A.length}+${MINK_B.length})で面積 ${f2(area(sumPoly))}。全ての頂点対の和 ${MINK_A.length * MINK_B.length} 個の凸包を取るより、辺マージの O(m+n) の方が速い`,
    ),
  );
  return { points, frames };
}

// ===========================================================================
// 20. モーションマッチング: 特徴空間で最も近いモーションフレームを検索
// ===========================================================================

export const MM_SEED = 8080;
export const MM_QUERIES: Pt[] = [
  { x: 6.8, y: 3.1 },
  { x: 2.6, y: 7.6 },
];

function motionMatchingRun(): Run {
  const rng = makeRng(MM_SEED);
  // 3本のクリップ。各フレームの特徴=(未来の移動方向x, 速度y)として2次元に置く
  const clips: Pt[][] = [
    Array.from({ length: 8 }, (_, i) => ({ x: 1.5 + i * 0.55 + (rng() - 0.5) * 0.3, y: 2.2 + Math.sin(i * 0.9) * 0.5 })),
    Array.from({ length: 8 }, (_, i) => ({ x: 5.6 + Math.sin(i * 0.8) * 0.9, y: 2.6 + i * 0.5 })),
    Array.from({ length: 8 }, (_, i) => ({ x: 2 + i * 0.35, y: 7.6 - i * 0.28 + (rng() - 0.5) * 0.3 })),
  ];
  const flat = clips.flatMap((clip, ci) => clip.map((p, fi) => ({ p, ci, fi })));
  const points: GeometryPoint[] = flat.map(({ p, ci, fi }) => ({
    id: `M${ci}_${fi}`,
    x: p.x,
    y: p.y,
    shape: ci === 0 ? "circle" : ci === 1 ? "square" : "triangle",
  }));
  MM_QUERIES.forEach((q, i) => points.push({ id: `Q${i}`, x: q.x, y: q.y, shape: "diamond" }));
  const clipSegs = (state: GeometrySegment["state"]): GeometrySegment[] => {
    const segs: GeometrySegment[] = [];
    clips.forEach((clip, ci) => {
      for (let fi = 0; fi + 1 < clip.length; fi++) segs.push({ from: `M${ci}_${fi}`, to: `M${ci}_${fi + 1}`, state });
    });
    return segs;
  };
  const nearest = (q: Pt) =>
    flat.map((f, i) => ({ ...f, i, d: dist(f.p, q) })).sort((a, b) => a.d - b.d);
  const frames: GeometryFrame[] = [
    frame(
      states(points, (p) => (p.id.startsWith("Q") ? "idle" : "candidate")),
      clipSegs("rejected"),
      `初期状態: モーションデータベース ${flat.length} フレーム(3クリップ: ●歩行・■旋回・▲走行)。各フレームは「未来の軌跡」を表す特徴ベクトル(横=移動方向、縦=速度)を持つ。ステートマシンの代わりに、毎回この空間で最近傍を検索する`,
    ),
  ];
  MM_QUERIES.forEach((q, qi) => {
    const ranked = nearest(q);
    const best = ranked[0];
    frames.push(
      frame(
        states(points, (p) =>
          p.id === `Q${qi}` ? "current" : p.id.startsWith("Q") ? "idle" : ranked.slice(0, 3).some((r) => `M${r.ci}_${r.fi}` === p.id) ? "sweep" : "candidate",
        ),
        [
          ...clipSegs("rejected"),
          ...ranked.slice(0, 3).map((r) => ({ from: `Q${qi}`, to: `M${r.ci}_${r.fi}`, state: "active" as const })),
        ],
        `クエリ${qi + 1}: 現在の姿勢と入力から望む未来軌跡 ◆Q${qi}(${q.x}, ${q.y}) を作り、全${flat.length}フレームと特徴距離を計算。近い順に ${ranked.slice(0, 3).map((r) => `クリップ${r.ci}の${r.fi}番目=${f2(r.d)}`).join("、")}`,
      ),
    );
    const playTo = Math.min(best.fi + 3, clips[best.ci].length - 1);
    frames.push(
      frame(
        states(points, (p) => {
          if (p.id === `Q${qi}`) return "current";
          if (p.id.startsWith("Q")) return "idle";
          const m = /^M(\d+)_(\d+)$/.exec(p.id)!;
          return Number(m[1]) === best.ci && Number(m[2]) >= best.fi && Number(m[2]) <= playTo ? "hull" : "candidate";
        }),
        [
          ...clipSegs("rejected"),
          { from: `Q${qi}`, to: `M${best.ci}_${best.fi}`, state: "final" },
          ...Array.from({ length: playTo - best.fi }, (_, k) => ({
            from: `M${best.ci}_${best.fi + k}`,
            to: `M${best.ci}_${best.fi + k + 1}`,
            state: "final" as const,
          })),
        ],
        `最も近いクリップ${best.ci}の${best.fi}番目フレーム(距離 ${f2(best.d)})へジャンプし、そこから${playTo - best.fi}フレーム再生する。次のクエリで再び検索し、必要なら別のクリップへ乗り換える`,
      ),
    );
  });
  const b0 = nearest(MM_QUERIES[0])[0];
  const b1 = nearest(MM_QUERIES[1])[0];
  frames.push(
    frame(
      states(points, (p) =>
        p.id === `M${b0.ci}_${b0.fi}` || p.id === `M${b1.ci}_${b1.fi}` ? "hull" : p.id.startsWith("Q") ? "current" : "candidate",
      ),
      clipSegs("rejected"),
      `結論: クエリ1はクリップ${b0.ci}の${b0.fi}番目(距離 ${f2(b0.d)})、クエリ2はクリップ${b1.ci}の${b1.fi}番目(距離 ${f2(b1.d)})にマッチした。遷移を手作業で設計せず、検索だけで自然な乗り換えが得られる`,
    ),
  );
  return { points, frames };
}

// ===========================================================================
// 21. 最近傍法TSP: 常に最も近い未訪問都市へ
// ===========================================================================

export const NNTSP_CITIES: Pt[] = [
  { x: 1, y: 5 },
  { x: 3, y: 8.5 },
  { x: 6, y: 9 },
  { x: 9, y: 7 },
  { x: 9.5, y: 3.5 },
  { x: 6.5, y: 1 },
  { x: 3, y: 1.2 },
  { x: 0.8, y: 2.5 },
  { x: 6, y: 5 },
];

function nnTspRun(): Run {
  const n = NNTSP_CITIES.length;
  const points: GeometryPoint[] = NNTSP_CITIES.map((p, i) => ({ id: `C${i}`, x: p.x, y: p.y }));
  const visited = [0];
  let total = 0;
  const frames: GeometryFrame[] = [
    frame(
      states(points, (p) => (p.id === "C0" ? "current" : "candidate")),
      [],
      `初期状態: ${n}都市、出発は C0(${NNTSP_CITIES[0].x}, ${NNTSP_CITIES[0].y})。現在地から最も近い未訪問都市へ進む貪欲規則だけで巡回路を作る`,
    ),
  ];
  while (visited.length < n) {
    const cur = visited[visited.length - 1];
    const cand = NNTSP_CITIES.map((p, i) => ({ i, d: dist(NNTSP_CITIES[cur], p) }))
      .filter(({ i }) => !visited.includes(i))
      .sort((a, b) => a.d - b.d);
    const nxt = cand[0];
    total += nxt.d;
    visited.push(nxt.i);
    frames.push(
      frame(
        states(points, (p) => {
          const i = Number(p.id.slice(1));
          return i === nxt.i ? "current" : visited.includes(i) ? "hull" : "candidate";
        }),
        visited.slice(1).map((v, k) => ({ from: `C${visited[k]}`, to: `C${v}`, state: "active" as const })),
        `C${cur} から未訪問${cand.length}都市への距離: ${cand.slice(0, 3).map((c) => `C${c.i}=${f2(c.d)}`).join("、")}${cand.length > 3 ? "、…" : ""}。最も近い C${nxt.i} へ移動(累計 ${f2(total)})`,
      ),
    );
  }
  const back = dist(NNTSP_CITIES[visited[n - 1]], NNTSP_CITIES[0]);
  total += back;
  // 総当たり最適と比較
  let opt = Infinity;
  const permute = (arr: number[], l: number) => {
    if (l === arr.length) {
      const t = [0, ...arr];
      opt = Math.min(opt, t.reduce((s, v, i) => s + dist(NNTSP_CITIES[v], NNTSP_CITIES[t[(i + 1) % n]]), 0));
      return;
    }
    for (let i = l; i < arr.length; i++) {
      [arr[l], arr[i]] = [arr[i], arr[l]];
      permute(arr, l + 1);
      [arr[l], arr[i]] = [arr[i], arr[l]];
    }
  };
  permute([1, 2, 3, 4, 5, 6, 7, 8], 0);
  frames.push(
    frame(
      states(points, () => "hull"),
      visited.map((v, k) => ({ from: `C${v}`, to: `C${visited[(k + 1) % n]}`, state: "final" as const })),
      `結論: 最後に C${visited[n - 1]} から出発地 C0 へ戻る(距離 ${f2(back)})。巡回路 ${visited.join("→")}→0、総長 ${f2(total)}。総当たりの最適長 ${f2(opt)} に対して ${f2((total / opt - 1) * 100)}% 長い。実装は簡単だが、先読みしない分だけ損をする`,
    ),
  );
  return { points, frames };
}

// ===========================================================================
// 22. NSWグラフ: 挿入しながら近傍と接続し、貪欲探索で最近傍へ
// ===========================================================================

export const NSW_SEED = 555;
export const NSW_M = 3;
export const NSW_QUERY: Pt = { x: 8.2, y: 8 };

function nswRun(): Run {
  const rng = makeRng(NSW_SEED);
  const coords: Pt[] = Array.from({ length: 16 }, () => ({ x: 0.5 + rng() * 9, y: 0.5 + rng() * 9 }));
  const adj: Set<number>[] = coords.map(() => new Set<number>());
  const insertLog: { i: number; linked: number[] }[] = [];
  coords.forEach((p, i) => {
    const linked = coords
      .map((q, j) => ({ j, d: dist(p, q) }))
      .filter(({ j }) => j < i)
      .sort((a, b) => a.d - b.d)
      .slice(0, NSW_M)
      .map(({ j }) => j);
    linked.forEach((j) => {
      adj[i].add(j);
      adj[j].add(i);
    });
    insertLog.push({ i, linked });
  });
  const points: GeometryPoint[] = coords.map((p, i) => ({ id: `P${i}`, x: p.x, y: p.y }));
  points.push({ id: "Q", x: NSW_QUERY.x, y: NSW_QUERY.y, shape: "diamond" });
  const edgeSegs = (upto: number, state: GeometrySegment["state"]): GeometrySegment[] => {
    const segs: GeometrySegment[] = [];
    insertLog.slice(0, upto).forEach(({ i, linked }) =>
      linked.forEach((j) => segs.push({ from: `P${i}`, to: `P${j}`, state })),
    );
    return segs;
  };
  const frames: GeometryFrame[] = [
    frame(
      states(points, (p) => (p.id === "P0" ? "current" : "idle")),
      [],
      `初期状態: ${coords.length}点を1つずつ挿入してNSWグラフを構築する。新点は既存点のうち近い ${NSW_M} 点と双方向に接続する。初期の点は後から密になる領域を飛び越える長距離リンクになりやすい`,
    ),
  ];
  [4, 8, 12, 16].forEach((upto) => {
    const last = insertLog[upto - 1];
    frames.push(
      frame(
        states(points, (p) =>
          p.id === "Q" ? "idle" : Number(p.id.slice(1)) < upto ? (Number(p.id.slice(1)) === upto - 1 ? "current" : "candidate") : "idle",
        ),
        edgeSegs(upto, "rejected"),
        `${upto}点まで挿入: 直近の P${last.i} は近い既存点 ${last.linked.map((j) => `P${j}(距離 ${f2(dist(coords[last.i], coords[j]))})`).join("・")} と接続。辺の総数は ${edgeSegs(upto, "rejected").length} 本`,
      ),
    );
  });
  // 貪欲探索: 入口 P0 から、Qに近づける隣接点へ
  let cur = 0;
  const path = [cur];
  for (;;) {
    const better = [...adj[cur]]
      .map((j) => ({ j, d: dist(coords[j], NSW_QUERY) }))
      .filter(({ d }) => d < dist(coords[cur], NSW_QUERY))
      .sort((a, b) => a.d - b.d);
    if (better.length === 0) break;
    const nxt = better[0].j;
    frames.push(
      frame(
        states(points, (p) =>
          p.id === "Q" ? "current" : p.id === `P${nxt}` ? "hull" : p.id === `P${cur}` ? "sweep" : path.includes(Number(p.id.slice(1))) ? "candidate" : "idle",
        ),
        [...edgeSegs(16, "rejected"), { from: `P${cur}`, to: `P${nxt}`, state: "active" }, { from: `P${nxt}`, to: "Q", state: "active" }],
        `貪欲探索: P${cur}(Qまで ${f2(dist(coords[cur], NSW_QUERY))})の隣接${adj[cur].size}点のうち P${nxt}(距離 ${f2(better[0].d)})が最も近い → 移動(${path.length}ホップ目)`,
      ),
    );
    cur = nxt;
    path.push(cur);
  }
  const brute = coords.map((p, i) => ({ i, d: dist(p, NSW_QUERY) })).sort((a, b) => a.d - b.d)[0];
  frames.push(
    frame(
      states(points, (p) => (p.id === "Q" ? "current" : p.id === `P${cur}` ? "hull" : path.includes(Number(p.id.slice(1))) ? "candidate" : "rejected")),
      [...edgeSegs(16, "rejected"), { from: `P${cur}`, to: "Q", state: "final" }],
      `結論: 入口 P0 から ${path.length - 1} ホップ(${path.map((i) => `P${i}`).join("→")})で P${cur}(距離 ${f2(dist(coords[cur], NSW_QUERY))})に到達。真の最近傍は P${brute.i}(距離 ${f2(brute.d)})で${cur === brute.i ? "一致した" : "近似になった"}。全${coords.length}点との距離計算はせず、隣接点だけを見て進んだ`,
    ),
  );
  return { points, frames };
}

// ===========================================================================
// 23. NSGA-II: 非優越ソートと混雑距離で次世代を選ぶ
// ===========================================================================

export const NSGA_SEED = 2026;
export const NSGA_N = 8; // 次世代の個体数(R=親+子=16から選ぶ)

function nsgaRun(): Run {
  const rng = makeRng(NSGA_SEED);
  // 目的空間 (f1, f2) の個体。トレードオフ曲線の近くに散らす
  const pop: Pt[] = Array.from({ length: 16 }, (_, i) => {
    const t = ((i * 7) % 16) / 15;
    const quality = ((i * 5) % 4) * 0.85; // 優劣の段差でフロントが分かれる(番号順とは無関係に散らす)
    return {
      x: 1.5 + t * 7 + quality * 0.6 + rng() * 0.4,
      y: 9.5 - t * 7 + quality + rng() * 0.4,
    };
  });
  const dominates = (a: Pt, b: Pt) => a.x <= b.x && a.y <= b.y && (a.x < b.x || a.y < b.y);
  const fronts: number[][] = [];
  let rest = pop.map((_, i) => i);
  while (rest.length > 0) {
    const front = rest.filter((i) => !rest.some((j) => j !== i && dominates(pop[j], pop[i])));
    fronts.push(front);
    rest = rest.filter((i) => !front.includes(i));
  }
  const crowding = (front: number[]): Map<number, number> => {
    const cd = new Map<number, number>(front.map((i) => [i, 0]));
    (["x", "y"] as const).forEach((axis) => {
      const sorted = [...front].sort((a, b) => pop[a][axis] - pop[b][axis]);
      const range = pop[sorted[sorted.length - 1]][axis] - pop[sorted[0]][axis] || 1;
      cd.set(sorted[0], Infinity);
      cd.set(sorted[sorted.length - 1], Infinity);
      for (let k = 1; k + 1 < sorted.length; k++) {
        const i = sorted[k];
        if (cd.get(i) !== Infinity)
          cd.set(i, (cd.get(i) ?? 0) + (pop[sorted[k + 1]][axis] - pop[sorted[k - 1]][axis]) / range);
      }
    });
    return cd;
  };
  const selected: number[] = [];
  let splitFront = -1;
  let splitCd = new Map<number, number>();
  for (let fi = 0; fi < fronts.length; fi++) {
    if (selected.length + fronts[fi].length <= NSGA_N) {
      selected.push(...fronts[fi]);
    } else {
      splitFront = fi;
      splitCd = crowding(fronts[fi]);
      const ranked = [...fronts[fi]].sort((a, b) => (splitCd.get(b) ?? 0) - (splitCd.get(a) ?? 0));
      selected.push(...ranked.slice(0, NSGA_N - selected.length));
      break;
    }
  }
  const points: GeometryPoint[] = pop.map((p, i) => ({ id: `I${i}`, x: p.x, y: p.y }));
  const frontState: GeometryPointState[] = ["hull", "candidate", "sweep", "rejected"];
  const frames: GeometryFrame[] = [
    frame(
      states(points, () => "candidate"),
      [],
      `初期状態: 親と子を合わせた ${pop.length} 個体を目的空間 (f1, f2)(どちらも最小化)に置いた。次世代 ${NSGA_N} 個体を、非優越ソートのフロント順に選び、入りきらないフロントは混雑距離で間引く`,
    ),
  ];
  fronts.forEach((front, fi) => {
    const sorted = [...front].sort((a, b) => pop[a].x - pop[b].x);
    frames.push(
      frame(
        states(points, (p) => {
          const i = Number(p.id.slice(1));
          const f = fronts.findIndex((fr) => fr.includes(i));
          return f === fi ? "current" : f < fi ? frontState[Math.min(f, 3)] : "idle";
        }),
        sorted.slice(1).map((v, k) => ({ from: `I${sorted[k]}`, to: `I${v}`, state: "active" as const })),
        `第${fi + 1}フロント: ${front.length}個体(${sorted.map((i) => `I${i}(${f2(pop[i].x)}, ${f2(pop[i].y)})`).join("、")})。${fi === 0 ? "誰にも優越されないパレートフロント" : `第${fi}フロントを取り除いた中で優越されない個体`}`,
      ),
    );
  });
  if (splitFront >= 0) {
    const ranked = [...fronts[splitFront]].sort((a, b) => (splitCd.get(b) ?? 0) - (splitCd.get(a) ?? 0));
    frames.push(
      frame(
        states(points, (p) => (selected.includes(Number(p.id.slice(1))) ? "hull" : "rejected")),
        [],
        `第${splitFront + 1}フロントは入りきらないので混雑距離で選別: ${ranked.map((i) => `I${i}=${splitCd.get(i) === Infinity ? "∞(端点)" : f2(splitCd.get(i) ?? 0)}`).join("、")}。周囲が空いている個体を残して多様性を保つ`,
      ),
    );
  }
  frames.push(
    frame(
      states(points, (p) => (selected.includes(Number(p.id.slice(1))) ? "hull" : "rejected")),
      (() => {
        const sorted = [...fronts[0]].sort((a, b) => pop[a].x - pop[b].x);
        return sorted.slice(1).map((v, k) => ({ from: `I${sorted[k]}`, to: `I${v}`, state: "final" as const }));
      })(),
      `結論: 次世代は ${selected.map((i) => `I${i}`).join("・")} の${selected.length}個体。上位フロントから順に詰め、入りきらなかったフロントは混雑距離の大きい順に選んだ。優れた解と多様性の両方を保ちながら世代を進める`,
    ),
  );
  return { points, frames };
}

// ===========================================================================
// 24. p安定LSH: ランダム射影と量子化で近い点ほど同じバケットへ
// ===========================================================================

export const LSH_SEED = 1717;
export const LSH_W = 2.2;
export const LSH_QUERY: Pt = { x: 7.4, y: 6.8 };

function lshRun(): Run {
  const rng = makeRng(LSH_SEED);
  const coords: Pt[] = Array.from({ length: 18 }, () => ({ x: 0.5 + rng() * 9, y: 0.5 + rng() * 9 }));
  // 2安定分布(ガウス)から射影ベクトル a を引く(Box-Muller)
  const gauss = () => Math.sqrt(-2 * Math.log(Math.max(rng(), 1e-12))) * Math.cos(2 * Math.PI * rng());
  const a = { x: gauss(), y: gauss() };
  const b = rng() * LSH_W;
  const hash = (p: Pt) => Math.floor((a.x * p.x + a.y * p.y + b) / LSH_W);
  const qHash = hash(LSH_QUERY);
  const bucket = coords.map((p, i) => ({ i, h: hash(p), d: dist(p, LSH_QUERY) })).filter(({ h }) => h === qHash);
  const found = [...bucket].sort((x, y) => x.d - y.d)[0];
  const brute = coords.map((p, i) => ({ i, d: dist(p, LSH_QUERY) })).sort((x, y) => x.d - y.d)[0];
  const points: GeometryPoint[] = coords.map((p, i) => ({ id: `P${i}`, x: p.x, y: p.y }));
  points.push({ id: "Q", x: LSH_QUERY.x, y: LSH_QUERY.y, shape: "diamond" });
  // バケット境界線 a·x + b = k·w
  const boundaryOverlays = (): GeometryOverlay[] => {
    const out: GeometryOverlay[] = [];
    const aLen = Math.hypot(a.x, a.y);
    const ux = a.x / aLen;
    const uy = a.y / aLen;
    for (let k = qHash - 1; k <= qHash + 2; k++) {
      const c = (k * LSH_W - b) / aLen; // 原点から境界線までの符号付き距離
      const cx = ux * c;
      const cy = uy * c;
      out.push({
        kind: "line",
        x1: cx - -uy * 8,
        y1: cy - ux * 8,
        x2: cx + -uy * 8,
        y2: cy + ux * 8,
        state: k === qHash || k === qHash + 1 ? "active" : "guide",
      });
    }
    return out;
  };
  const frames: GeometryFrame[] = [
    frame(
      states(points, (p) => (p.id === "Q" ? "current" : "candidate")),
      [],
      `初期状態: ${coords.length}点と◆Q(${LSH_QUERY.x}, ${LSH_QUERY.y})。2安定分布(ガウス)から引いた射影ベクトル a=(${f2(a.x)}, ${f2(a.y)})、バケット幅 w=${LSH_W}、オフセット b=${f2(b)} で h(v)=floor((a·v+b)/w) を計算する`,
      boundaryOverlays(),
    ),
    frame(
      states(points, (p) => (p.id === "Q" ? "current" : "candidate")),
      [],
      `各点を a へ射影した値 a·v は ${f2(Math.min(...coords.map((p) => a.x * p.x + a.y * p.y)))}〜${f2(Math.max(...coords.map((p) => a.x * p.x + a.y * p.y)))} に分布し、Q は ${f2(a.x * LSH_QUERY.x + a.y * LSH_QUERY.y)}。射影値が近い点同士は元の空間でも近い傾向があり、幅 w=${LSH_W} で量子化すると同じバケットに入りやすい`,
      boundaryOverlays(),
    ),
    frame(
      states(points, (p) =>
        p.id === "Q" ? "current" : hash(coords[Number(p.id.slice(1))]) === qHash ? "hull" : "rejected",
      ),
      [],
      `Qのハッシュは h(Q)=floor((${f2(a.x * LSH_QUERY.x + a.y * LSH_QUERY.y)}+${f2(b)})/${LSH_W})=${qHash}。同じバケットに入ったのは ${bucket.length} 点(${bucket.map(({ i }) => `P${i}`).join("・") || "なし"})。帯の境界は a に垂直な直線で、近い点ほど同じ帯に入りやすい`,
      boundaryOverlays(),
    ),
  ];
  if (found) {
    frames.push(
      frame(
        states(points, (p) => (p.id === "Q" ? "current" : p.id === `P${found.i}` ? "hull" : bucket.some(({ i }) => `P${i}` === p.id) ? "candidate" : "rejected")),
        bucket.map(({ i }) => ({ from: "Q", to: `P${i}`, state: i === found.i ? ("final" as const) : ("active" as const) })),
        `バケット内の ${bucket.length} 点だけと正確な距離を計算し、最も近いのは P${found.i}(距離 ${f2(found.d)})`,
        boundaryOverlays(),
      ),
    );
  }
  frames.push(
    frame(
      states(points, (p) => (p.id === "Q" ? "current" : found && p.id === `P${found.i}` ? "hull" : "rejected")),
      found ? [{ from: "Q", to: `P${found.i}`, state: "final" }] : [],
      `結論: 距離計算 ${bucket.length}回(総当たり ${coords.length}回)で ${found ? `P${found.i}(距離 ${f2(found.d)})` : "候補なし"}を返した。真の最近傍は P${brute.i}(距離 ${f2(brute.d)})で${found && found.i === brute.i ? "一致した" : "、別のバケットに入ったため取り逃がした"}。独立なハッシュ表を複数持つと取り逃がしは減る`,
      boundaryOverlays(),
    ),
  );
  return { points, frames };
}

// ===========================================================================
// 25. パーティクルフィルタ: 予測・重み付け・リサンプリングで位置を推定
// ===========================================================================

export const PF_SEED = 90210;
export const PF_PARTICLES = 40;
export const PF_LANDMARK: Pt = { x: 8.5, y: 8.5 };
export const PF_TRUE_PATH: Pt[] = [
  { x: 2, y: 2 },
  { x: 3.2, y: 2.8 },
  { x: 4.4, y: 3.9 },
  { x: 5.6, y: 5 },
  { x: 6.7, y: 6.2 },
];

function particleFilterRun(): Run {
  const rng = makeRng(PF_SEED);
  const gauss = () => Math.sqrt(-2 * Math.log(Math.max(rng(), 1e-12))) * Math.cos(2 * Math.PI * rng());
  let particles: Pt[] = Array.from({ length: PF_PARTICLES }, () => ({
    x: PF_TRUE_PATH[0].x + gauss() * 1.2,
    y: PF_TRUE_PATH[0].y + gauss() * 1.2,
  }));
  type Step = { particles: Pt[]; estimate: Pt; ess: number; maxW: number };
  const steps: Step[] = [];
  const estimateOf = (ps: Pt[], ws: number[]): Pt => ({
    x: ps.reduce((s, p, i) => s + ws[i] * p.x, 0),
    y: ps.reduce((s, p, i) => s + ws[i] * p.y, 0),
  });
  steps.push({
    particles: particles.map((p) => ({ ...p })),
    estimate: estimateOf(particles, particles.map(() => 1 / PF_PARTICLES)),
    ess: PF_PARTICLES,
    maxW: 1 / PF_PARTICLES,
  });
  for (let t = 1; t < PF_TRUE_PATH.length; t++) {
    const move = {
      x: PF_TRUE_PATH[t].x - PF_TRUE_PATH[t - 1].x,
      y: PF_TRUE_PATH[t].y - PF_TRUE_PATH[t - 1].y,
    };
    // 予測: 移動モデル + ノイズ
    particles = particles.map((p) => ({ x: p.x + move.x + gauss() * 0.35, y: p.y + move.y + gauss() * 0.35 }));
    // 重み付け: ランドマークまでの距離観測との一致度
    const observed = dist(PF_TRUE_PATH[t], PF_LANDMARK);
    const raw = particles.map((p) => {
      const err = dist(p, PF_LANDMARK) - observed;
      return Math.exp(-(err * err) / (2 * 0.45 * 0.45));
    });
    const sum = raw.reduce((s, v) => s + v, 0);
    const ws = raw.map((v) => v / sum);
    const ess = 1 / ws.reduce((s, v) => s + v * v, 0);
    steps.push({ particles: particles.map((p) => ({ ...p })), estimate: estimateOf(particles, ws), ess, maxW: Math.max(...ws) });
    // リサンプリング(系統的): 重みに比例して複製し、重みを均等に戻す
    const start = rng() / PF_PARTICLES;
    const cumulative: number[] = [];
    ws.reduce((s, v, i) => (cumulative[i] = s + v), 0);
    const next: Pt[] = [];
    let idx = 0;
    for (let i = 0; i < PF_PARTICLES; i++) {
      const u = start + i / PF_PARTICLES;
      while (idx < PF_PARTICLES - 1 && cumulative[idx] < u) idx++;
      next.push({ ...particles[idx] });
    }
    particles = next;
  }
  const points: GeometryPoint[] = [{ id: "LM", x: PF_LANDMARK.x, y: PF_LANDMARK.y, shape: "square" }];
  PF_TRUE_PATH.forEach((p, t) => points.push({ id: `TRUE${t}`, x: p.x, y: p.y, shape: "triangle" }));
  steps.forEach((s, t) => s.particles.forEach((p, i) => points.push({ id: `PF${i}_${t}`, x: p.x, y: p.y })));
  steps.forEach((s, t) => points.push({ id: `EST${t}`, x: s.estimate.x, y: s.estimate.y, shape: "diamond" }));
  const frames = steps.map((s, t) => {
    const st = states(points, (p) => {
      if (p.id === "LM") return "sweep";
      if (p.id === `TRUE${t}`) return "current";
      if (p.id.startsWith("TRUE")) return "idle";
      if (p.id === `EST${t}`) return "hull";
      if (p.id.startsWith("EST")) return "idle";
      const tt = Number(p.id.split("_")[1]);
      return tt === t ? "candidate" : tt < t ? "rejected" : "idle";
    });
    const err = dist(s.estimate, PF_TRUE_PATH[t]);
    const desc =
      t === 0
        ? `初期状態: 真の位置 ▲(${PF_TRUE_PATH[0].x}, ${PF_TRUE_PATH[0].y}) の周りに ${PF_PARTICLES} 個の粒子を散らし、重みは均等(有効サンプル数 ESS=${f2(s.ess)})。■はランドマーク (${PF_LANDMARK.x}, ${PF_LANDMARK.y})`
        : t === steps.length - 1
          ? `結論: ${t}ステップ後、重み付き平均の推定 ◆(${f2(s.estimate.x)}, ${f2(s.estimate.y)}) は真の位置 (${PF_TRUE_PATH[t].x}, ${PF_TRUE_PATH[t].y}) から誤差 ${f3(err)}。非線形・非ガウスな分布も粒子の集合でそのまま表せる`
          : `ステップ ${t}: 予測(移動+ノイズ)→重み付け(ランドマーク距離の観測 ${f2(dist(PF_TRUE_PATH[t], PF_LANDMARK))} との一致度)→リサンプリング。ESS=${f2(s.ess)}/${PF_PARTICLES}、最大重み ${f3(s.maxW)}、推定誤差 ${f3(err)}`;
    return frame(st, [{ from: `EST${t}`, to: `TRUE${t}`, state: "active" }], desc);
  });
  return { points, frames };
}

// ===========================================================================
// 26. ポアソンディスクサンプリング(Bridson): 最小距離を保って点を生成
// ===========================================================================

export const POISSON_SEED = 1618;
export const POISSON_R = 1.7;
export const POISSON_K = 12;

function poissonRun(): Run {
  const rng = makeRng(POISSON_SEED);
  const accepted: Pt[] = [{ x: 1 + rng() * 8, y: 1 + rng() * 8 }];
  const rejected: Pt[] = [];
  const active = [0];
  const log: { kind: "accept" | "reject"; idx: number; from: number }[] = [
    { kind: "accept", idx: 0, from: -1 },
  ];
  while (active.length > 0) {
    const ai = Math.floor(rng() * active.length);
    const centerIdx = active[ai];
    const center = accepted[centerIdx];
    let placed = false;
    for (let tryN = 0; tryN < POISSON_K; tryN++) {
      const ang = rng() * Math.PI * 2;
      const rad = POISSON_R * (1 + rng()); // 環状領域 [r, 2r)
      const cand = { x: center.x + rad * Math.cos(ang), y: center.y + rad * Math.sin(ang) };
      const ok =
        cand.x >= 0.3 && cand.x <= 9.7 && cand.y >= 0.3 && cand.y <= 9.7 &&
        accepted.every((p) => dist(p, cand) >= POISSON_R);
      if (ok) {
        accepted.push(cand);
        active.push(accepted.length - 1);
        log.push({ kind: "accept", idx: accepted.length - 1, from: centerIdx });
        placed = true;
        break;
      }
      if (rejected.length < 14) {
        rejected.push(cand);
        log.push({ kind: "reject", idx: rejected.length - 1, from: centerIdx });
      }
    }
    if (!placed) active.splice(ai, 1);
  }
  const points: GeometryPoint[] = [
    ...accepted.map((p, i) => ({ id: `P${i}`, x: p.x, y: p.y })),
    ...rejected.map((p, i) => ({ id: `X${i}`, x: p.x, y: p.y, shape: "triangle" as const })),
  ];
  const frames: GeometryFrame[] = [];
  let acceptedShown = 0;
  let rejectedShown = 0;
  log.forEach((entry, li) => {
    if (entry.kind === "accept") acceptedShown = entry.idx + 1;
    else rejectedShown = Math.max(rejectedShown, entry.idx + 1);
    if (li % 3 !== 0 && li !== log.length - 1) return;
    const st = states(points, (p) => {
      if (p.id.startsWith("X")) return Number(p.id.slice(1)) < rejectedShown ? "rejected" : "idle";
      const i = Number(p.id.slice(1));
      return i < acceptedShown ? (i === acceptedShown - 1 ? "current" : "hull") : "idle";
    });
    const center = entry.from >= 0 ? accepted[entry.from] : accepted[0];
    const desc =
      li === 0
        ? `初期状態: 領域 [0,10]²、最小距離 r=${POISSON_R}。最初の点を (${f2(accepted[0].x)}, ${f2(accepted[0].y)}) に置きアクティブリストへ。候補はアクティブ点の周りの環状領域 [r, 2r) に ${POISSON_K} 回まで試す`
        : li === log.length - 1
          ? `結論: アクティブリストが空になり、${accepted.length}点を生成して終了。全ての点対の距離が r=${POISSON_R} 以上で、ランダムなのに均質に散らばる(木や草の配置に使える)`
          : `生成中: 採用 ${acceptedShown} 点、棄却候補 ▲${rejectedShown} 点。候補が既存点から r=${POISSON_R} 未満だと棄却され、${POISSON_K} 回失敗したアクティブ点はリストから外れる`;
    frames.push(
      frame(st, [], desc, [
        { kind: "rect", x1: 0, y1: 0, x2: 10, y2: 10, state: "guide" },
        { kind: "arc", cx: center.x, cy: center.y, r: POISSON_R, from: 0, to: Math.PI * 2, state: "active", label: "r" },
      ]),
    );
  });
  return { points, frames };
}

// ===========================================================================
// 27. 靴ひも公式: 外積の総和で多角形の符号付き面積
// ===========================================================================

export const SHOELACE_POLY: Pt[] = [
  { x: 1.5, y: 2 },
  { x: 4.5, y: 1 },
  { x: 8, y: 2.5 },
  { x: 9, y: 6 },
  { x: 6, y: 8.5 },
  { x: 3, y: 9 },
  { x: 1, y: 5.5 },
];

function shoelaceRun(): Run {
  const poly = SHOELACE_POLY;
  const n = poly.length;
  const terms = poly.map((p, i) => {
    const q = poly[(i + 1) % n];
    return p.x * q.y - q.x * p.y;
  });
  const points: GeometryPoint[] = [
    { id: "O", x: 0, y: 0, shape: "square" },
    ...poly.map((p, i) => ({ id: `V${i}`, x: p.x, y: p.y })),
  ];
  const frames: GeometryFrame[] = [
    frame(
      states(points, (p) => (p.id === "O" ? "current" : "candidate")),
      polySegs(poly.map((_, i) => `V${i}`), "active"),
      `初期状態: ${n}角形の頂点を反時計回りに与える。各辺について原点 O と作る三角形の符号付き面積の2倍 (x_i·y_{i+1} − x_{i+1}·y_i) を足し合わせ、最後に2で割る`,
    ),
  ];
  let sum = 0;
  terms.forEach((term, i) => {
    sum += term;
    const q = (i + 1) % n;
    frames.push(
      frame(
        states(points, (p) => (p.id === "O" ? "current" : p.id === `V${i}` || p.id === `V${q}` ? "hull" : "candidate")),
        [
          ...polySegs(poly.map((_, k) => `V${k}`), "rejected"),
          { from: "O", to: `V${i}`, state: "active" },
          { from: "O", to: `V${q}`, state: "active" },
          { from: `V${i}`, to: `V${q}`, state: "active" },
        ],
        `辺 V${i}(${poly[i].x}, ${poly[i].y}) → V${q}(${poly[q].x}, ${poly[q].y}): 外積 = ${poly[i].x}×${poly[q].y} − ${poly[q].x}×${poly[i].y} = ${f2(term)}。累計 ${f2(sum)}。多角形の外側の三角形は符号で打ち消し合う`,
      ),
    );
  });
  frames.push(
    frame(
      states(points, (p) => (p.id === "O" ? "current" : "hull")),
      polySegs(poly.map((_, i) => `V${i}`), "final"),
      `結論: 符号付き面積 = (${terms.map((t) => f2(t)).join(" + ")}) / 2 = ${f2(sum / 2)}。正の値なので頂点は反時計回り。O(n) で、凹多角形でもそのまま使える`,
    ),
  );
  return { points, frames };
}

// ===========================================================================
// レジストリ
// ===========================================================================

const RUNS: Record<string, Run> = {
  "grey-wolf-optimizer": greyWolfRun(),
  "half-plane-intersection": halfPlaneRun(),
  hnsw: hnswRun(),
  "interior-point-method": interiorPointRun(),
  "inverse-kinematics-2link": ik2Run(),
  "inverse-kinematics-jacobian": ikJacobianRun(),
  "ivf-inverted-file-index": ivfRun(),
  "k-means": kmeansRun(),
  "kd-tree-approximate-nn": kdTreeRun(),
  "klees-measure-problem": kleeRun(),
  "l-system": lsystemRun(),
  "largest-empty-circle": largestEmptyCircleRun(),
  "least-median-of-squares": lmedsRun(),
  "level-of-detail": lodRun(),
  "lin-kernighan-heuristic": linKernighanRun(),
  "linear-blend-skinning": skinningRun(),
  "linear-discriminant-analysis": ldaRun(),
  "logistic-regression": logisticRun(),
  "minkowski-sum": minkowskiRun(),
  "motion-matching": motionMatchingRun(),
  "nearest-neighbor-tsp-greedy": nnTspRun(),
  "nsg-navigable-small-world-graph": nswRun(),
  "nsga-ii": nsgaRun(),
  "p-stable-lsh": lshRun(),
  "particle-filter": particleFilterRun(),
  "poisson-disk-sampling": poissonRun(),
  "polygon-area-shoelace-formula": shoelaceRun(),
};

export const MORE_GEOMETRY_2_VISUALIZERS: Record<string, () => GeometryFrame[]> =
  Object.fromEntries(
    Object.entries(RUNS).map(([id, run]) => [id, () => cloneFrames(run.frames)]),
  );

export const MORE_GEOMETRY_2_DATASETS: Record<string, GeometryDataset> =
  Object.fromEntries(
    Object.entries(RUNS).map(([id, run]) => [id, { points: run.points }]),
  );

export const MORE_GEOMETRY_2_META: Record<string, GeometryMeta> = {
  "grey-wolf-optimizer": {
    chips: [`狼 ${GWO_WOLVES}頭`, `${GWO_ITERS}反復`, `固定シード ${GWO_SEED}`, "f=(x−7)²+(y−6)²"],
    bounds: { minX: -0.5, maxX: 10.5, minY: -0.5, maxY: 10.5 },
    equalAspect: true,
    dense: true,
    hideIdle: true,
    labelIds: ["T"],
    legend: [
      { glyph: "◆", label: "獲物(最小点) T" },
      { glyph: "●", label: "現在の狼(αが確定色、β・δが sweep 色)" },
    ],
  },
  "half-plane-intersection": {
    chips: [`半平面 ${HPI_PLANES.length}個`, "初期の箱 [0,10]²", "Sutherland–Hodgman クリッピング"],
    bounds: { minX: -0.5, maxX: 10.5, minY: -0.5, maxY: 10.5 },
    equalAspect: true,
    hideIdle: true,
  },
  hnsw: {
    chips: ["18点・3層", `各層で近い${HNSW_M}点と接続`, `固定シード ${HNSW_SEED}`, "上層から貪欲探索"],
    bounds: { minX: 0, maxX: 10, minY: 0, maxY: 10 },
    equalAspect: true,
    legend: [
      { glyph: "◆", label: "2層にもいる点" },
      { glyph: "■", label: "1層までいる点" },
      { glyph: "▲", label: "クエリ Q" },
    ],
  },
  "interior-point-method": {
    chips: ["max 3x+2y", "x+y≤8, x≤5, y≤6", "対数バリア+ニュートン法", "μ: 1→0.001"],
    bounds: { minX: -0.5, maxX: 6, minY: -0.5, maxY: 7 },
    equalAspect: true,
    hideIdle: true,
    legend: [{ glyph: "◆", label: "中心経路の点" }],
  },
  "inverse-kinematics-2link": {
    chips: [`L1=${IK2_L1}, L2=${IK2_L2}`, `目標 (${IK2_TARGET.x}, ${IK2_TARGET.y})`, "余弦定理の解析解"],
    bounds: { minX: -1, maxX: 7.5, minY: -1, maxY: 6 },
    equalAspect: true,
    labelIds: ["O", "T", "Eup", "Edown"],
  },
  "inverse-kinematics-jacobian": {
    chips: [`3リンク ${IKJ_LENGTHS.join("・")}`, `目標 (${IKJ_TARGET.x}, ${IKJ_TARGET.y})`, "減衰最小二乗 λ²=0.01"],
    bounds: { minX: -1, maxX: 8, minY: -3, maxY: 7 },
    equalAspect: true,
    hideIdle: true,
    labelIds: ["T"],
  },
  "ivf-inverted-file-index": {
    chips: [`24点・k=${IVF_K}`, `nprobe=${IVF_NPROBE}`, `固定シード ${IVF_SEED}`, "k-meansで学習"],
    bounds: { minX: 0, maxX: 10, minY: 0, maxY: 10 },
    equalAspect: true,
    legend: [
      { glyph: "■", label: "セントロイド" },
      { glyph: "◆", label: "クエリ Q" },
    ],
  },
  "k-means": {
    chips: [`18点・k=${KMEANS_K}`, `固定シード ${KMEANS_SEED}`, "割り当てと更新の交互反復"],
    bounds: { minX: 0, maxX: 10, minY: 0, maxY: 10 },
    equalAspect: true,
    hideIdle: true,
    legend: [
      { glyph: "◆", label: "重心" },
      { glyph: "●", label: "点の色=所属クラスタ" },
    ],
  },
  "kd-tree-approximate-nn": {
    chips: ["16点", `訪問予算 ${KDT_BUDGET}ノード`, `固定シード ${KDT_SEED}`, "中央値で再帰分割"],
    bounds: { minX: 0, maxX: 10, minY: 0, maxY: 10 },
    equalAspect: true,
    labelIds: ["Q"],
  },
  "klees-measure-problem": {
    chips: [`矩形 ${KLEE_RECTS.length}個`, "走査線+y区間の和集合"],
    bounds: { minX: 0, maxX: 10.5, minY: 0, maxY: 10.5 },
    equalAspect: true,
    dense: true,
    labelIds: [],
  },
  "l-system": {
    chips: [`公理 ${LSYS_AXIOM}`, `規則 F→${LSYS_RULE}`, `角度 ${LSYS_ANGLE}°`, `${LSYS_ITERS}回書き換え`],
    equalAspect: true,
    dense: true,
    hideIdle: true,
    labelIds: [],
  },
  "largest-empty-circle": {
    chips: ["9点・箱 [0,10]²", `固定シード ${LEC_SEED}`, "候補=3点の外心と四隅"],
    bounds: { minX: -0.5, maxX: 10.5, minY: -0.5, maxY: 10.5 },
    equalAspect: true,
    hideIdle: true,
    legend: [{ glyph: "◆", label: "候補中心" }],
  },
  "least-median-of-squares": {
    chips: ["内点12・外れ値5", "2点サンプル×14候補", `固定シード ${LMEDS_SEED}`, "残差二乗の中央値"],
    bounds: { minX: 0, maxX: 10, minY: 0, maxY: 10.5 },
    equalAspect: true,
    legend: [
      { glyph: "●", label: "内点" },
      { glyph: "▲", label: "外れ値" },
    ],
  },
  "level-of-detail": {
    chips: ["LOD0〜3(16/8/5/3角形)", `画面上大きさ=${LOD_FOCAL}×半径/距離`, "しきい値 220/110/55px"],
    bounds: { minX: 0, maxX: 10, minY: 0, maxY: 10 },
    equalAspect: true,
    legend: [{ glyph: "▲", label: "カメラ位置" }],
  },
  "lin-kernighan-heuristic": {
    chips: [`${LK_CITIES.length}都市`, "初期経路は2-opt局所最適", "可変長の交換連鎖(深さ≤4)"],
    bounds: { minX: 0, maxX: 10.5, minY: 0, maxY: 9.5 },
    equalAspect: true,
  },
  "linear-blend-skinning": {
    chips: [`頂点 ${LBS_VERTICES.length}・2ボーン`, `ボーン1が ${LBS_ANGLE}° 回転`, "v'=(1−w)v+w·R(v)"],
    bounds: { minX: 0.5, maxX: 9.5, minY: 3.5, maxY: 9.5 },
    equalAspect: true,
    hideIdle: true,
    legend: [
      { glyph: "■", label: "関節" },
      { glyph: "◆", label: "変形後の頂点" },
    ],
  },
  "linear-discriminant-analysis": {
    chips: ["2クラス×9点", `固定シード ${LDA_SEED}`, "w ∝ Sw⁻¹(μB−μA)"],
    bounds: { minX: 0, maxX: 10, minY: 0, maxY: 10 },
    equalAspect: true,
    legend: [
      { glyph: "●", label: "クラスA" },
      { glyph: "■", label: "クラスB" },
      { glyph: "◆", label: "クラス平均" },
    ],
  },
  "logistic-regression": {
    chips: ["2クラス×8点", `学習率 ${LOGREG_LR}`, `${LOGREG_EPOCHS}エポック`, `固定シード ${LOGREG_SEED}`],
    bounds: { minX: 0, maxX: 10, minY: 0, maxY: 10 },
    equalAspect: true,
    legend: [
      { glyph: "●", label: "クラス0" },
      { glyph: "■", label: "クラス1" },
    ],
  },
  "minkowski-sum": {
    chips: [`A: ${MINK_A.length}角形`, `B: ${MINK_B.length}角形`, "辺を偏角順にマージ O(m+n)"],
    bounds: { minX: 0, maxX: 10, minY: 0, maxY: 10 },
    equalAspect: true,
    hideIdle: true,
    legend: [
      { glyph: "■", label: "Bの頂点" },
      { glyph: "◆", label: "和 A⊕B の頂点" },
    ],
  },
  "motion-matching": {
    chips: ["3クリップ×8フレーム", "特徴=(移動方向, 速度)", "最近傍検索で遷移"],
    bounds: { minX: 0, maxX: 9, minY: 0, maxY: 9 },
    equalAspect: true,
    legend: [
      { glyph: "◆", label: "クエリ(望む未来軌跡)" },
      { glyph: "●■▲", label: "クリップ0・1・2" },
    ],
  },
  "nearest-neighbor-tsp-greedy": {
    chips: [`${NNTSP_CITIES.length}都市`, "出発 C0", "常に最近の未訪問都市へ"],
    bounds: { minX: 0, maxX: 10.5, minY: 0, maxY: 10 },
    equalAspect: true,
  },
  "nsg-navigable-small-world-graph": {
    chips: ["16点", `挿入時に近い${NSW_M}点と接続`, `固定シード ${NSW_SEED}`, "貪欲探索"],
    bounds: { minX: 0, maxX: 10, minY: 0, maxY: 10 },
    equalAspect: true,
    hideIdle: true,
    labelIds: ["Q"],
  },
  "nsga-ii": {
    chips: ["親+子 16個体", `次世代 ${NSGA_N}個体`, "非優越ソート+混雑距離", `固定シード ${NSGA_SEED}`],
    bounds: { minX: 0, maxX: 11, minY: 0, maxY: 12 },
    equalAspect: true,
  },
  "p-stable-lsh": {
    chips: ["18点", `バケット幅 w=${LSH_W}`, `固定シード ${LSH_SEED}`, "h=floor((a·v+b)/w)"],
    bounds: { minX: 0, maxX: 10, minY: 0, maxY: 10 },
    equalAspect: true,
    labelIds: ["Q"],
  },
  "particle-filter": {
    chips: [`粒子 ${PF_PARTICLES}個`, `${PF_TRUE_PATH.length - 1}ステップ`, `固定シード ${PF_SEED}`, "ランドマーク距離観測"],
    bounds: { minX: -0.5, maxX: 10.5, minY: -0.5, maxY: 10.5 },
    equalAspect: true,
    dense: true,
    hideIdle: true,
    legend: [
      { glyph: "▲", label: "真の位置" },
      { glyph: "◆", label: "推定位置" },
      { glyph: "■", label: "ランドマーク" },
    ],
  },
  "poisson-disk-sampling": {
    chips: [`最小距離 r=${POISSON_R}`, `候補試行 k=${POISSON_K}`, `固定シード ${POISSON_SEED}`, "Bridson法"],
    bounds: { minX: -1, maxX: 11, minY: -1, maxY: 11 },
    equalAspect: true,
    hideIdle: true,
    legend: [{ glyph: "▲", label: "棄却された候補" }],
  },
  "polygon-area-shoelace-formula": {
    chips: [`${SHOELACE_POLY.length}角形`, "外積の総和÷2", "符号で向きも分かる"],
    bounds: { minX: -0.5, maxX: 10, minY: -0.5, maxY: 10 },
    equalAspect: true,
    labelIds: ["O"],
  },
};
