// geometry-1 バッチ(27件)の独立照合。
// 入力定数だけを可視化ファイルから共有し、計算はここで別に書いた参照実装・
// 総当たり・不変条件で確かめる(可視化コードの結果をそのまま信じない)。
import {
  MORE_GEOMETRY_1_VISUALIZERS as VIZ,
  MORE_GEOMETRY_1_DATASETS as DATA,
  MORE_GEOMETRY_1_META as META,
  G1_OPTIMUM,
  ADABOOST_DATA,
  ADABOOST_ROUNDS,
  ALPHA_POINTS,
  ALPHA_FINAL,
  ANNOY_POINTS,
  ANNOY_QUERY,
  ANNOY_SEED,
  ANNOY_LEAF,
  ANNOY_TREES,
  BALL_POINTS,
  BALL_QUERY,
  BEZIER_CONTROL,
  BFGS_START,
  CC_FACES,
  CHAN_POINTS,
  CG_A,
  CG_B,
  CDT_POINTS,
  CDT_CONSTRAINT,
  LAYERS_POINTS,
  SPLINE_KNOTS,
  DBSCAN_POINTS,
  DBSCAN_EPS,
  DBSCAN_MIN_PTS,
  DQS_JOINT,
  DQS_RADIUS,
  FASTTEXT_VOCAB,
  FUNNEL_START,
  FUNNEL_GOAL,
  FUNNEL_PORTALS,
  GMM_POINTS,
  GMM_INIT_MEANS,
  GMM_ITERS,
  GLOVE_VOCAB,
  GLOVE_CORPUS,
  GB_DATA,
} from "../src/lib/more-geometry-1-visualizers.ts";

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const cross = (o, a, b) =>
  (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const sphere = (p) => dist(p, G1_OPTIMUM) ** 2;
const approx = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;

function pointMap(id) {
  return new Map(DATA[id].points.map((p) => [p.id, [p.x, p.y]]));
}
function idsWithState(frame, state) {
  return Object.entries(frame.pointStates)
    .filter(([, s]) => s === state)
    .map(([id]) => id);
}
function shownPoints(id, frame) {
  const map = pointMap(id);
  return Object.entries(frame.pointStates)
    .filter(([, s]) => s !== "idle")
    .map(([pid]) => map.get(pid));
}
function makeRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function circumcircle(a, b, c) {
  const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
  const ux =
    ((a[0] ** 2 + a[1] ** 2) * (b[1] - c[1]) +
      (b[0] ** 2 + b[1] ** 2) * (c[1] - a[1]) +
      (c[0] ** 2 + c[1] ** 2) * (a[1] - b[1])) / d;
  const uy =
    ((a[0] ** 2 + a[1] ** 2) * (c[0] - b[0]) +
      (b[0] ** 2 + b[1] ** 2) * (a[0] - c[0]) +
      (c[0] ** 2 + c[1] ** 2) * (b[0] - a[0])) / d;
  return { center: [ux, uy], r: Math.hypot(ux - a[0], uy - a[1]) };
}
function giftWrapHull(pts) {
  const start = pts.reduce((m, p, i) => (p[0] < pts[m][0] ? i : m), 0);
  const hull = [];
  let current = start;
  do {
    hull.push(current);
    let next = (current + 1) % pts.length;
    for (let i = 0; i < pts.length; i++) {
      if (i === current) continue;
      if (cross(pts[current], pts[next], pts[i]) < 0) next = i;
    }
    current = next;
  } while (current !== start && hull.length <= pts.length);
  return hull;
}
const segKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);

export function runMoreGeometry1Checks({ check, section, checkWellFormed }) {
  section("geometry-1: 共通構造(27件)");
  const ids = Object.keys(VIZ);
  check("geometry-1: 担当27件すべて登録", ids.length === 27, `got=${ids.length}`);
  for (const id of ids) {
    const frames = VIZ[id]();
    checkWellFormed(id, frames);
    const again = VIZ[id]();
    check(`${id}: 決定性(2回生成して一致)`,
      JSON.stringify(frames) === JSON.stringify(again));
    const points = DATA[id].points;
    const idSet = new Set(points.map((p) => p.id));
    check(`${id}: dataset/meta が揃い点idが一意`,
      points.length === idSet.size && (META[id]?.chips?.length ?? 0) > 0);
    check(`${id}: フレーム数5〜120`, frames.length >= 5 && frames.length <= 120,
      `frames=${frames.length}`);
    let structureOk = true;
    for (const frame of frames) {
      if (Object.keys(frame.pointStates).length !== points.length) structureOk = false;
      for (const s of frame.segments)
        if (!idSet.has(s.from) || !idSet.has(s.to)) structureOk = false;
      if (!/[0-9]/.test(frame.description)) structureOk = false;
    }
    check(`${id}: pointStates全点・segments実在id・descriptionに数値`, structureOk);
  }

  section("geometry-1: AdaBoost / アルファシェイプ / Annoy / Ball Tree");
  {
    // AdaBoost: 決定株探索を独立に再実装して訓練精度を照合
    const data = ADABOOST_DATA;
    let w = data.map(() => 1 / data.length);
    const stumps = [];
    for (let t = 0; t < ADABOOST_ROUNDS; t++) {
      let best = null;
      for (const axis of [0, 1]) {
        const vals = [...new Set(data.map((d) => d.p[axis]))].sort((a, b) => a - b);
        for (let k = 0; k + 1 < vals.length; k++) {
          const threshold = (vals[k] + vals[k + 1]) / 2;
          for (const polarity of [1, -1]) {
            let err = 0;
            data.forEach((d, i) => {
              const pred = d.p[axis] <= threshold ? polarity : -polarity;
              if (pred !== d.label) err += w[i];
            });
            if (!best || err < best.err) best = { axis, threshold, polarity, err };
          }
        }
      }
      best.alpha = 0.5 * Math.log((1 - best.err) / best.err);
      stumps.push(best);
      w = w.map((wi, i) => {
        const pred = data[i].p[best.axis] <= best.threshold ? best.polarity : -best.polarity;
        return wi * Math.exp(pred !== data[i].label ? best.alpha : -best.alpha);
      });
      const sum = w.reduce((a, b) => a + b, 0);
      w = w.map((wi) => wi / sum);
      check(`adaboost: ラウンド${t + 1}後の重み合計が1`, approx(w.reduce((a, b) => a + b, 0), 1, 1e-9));
    }
    const correct = data.filter((d) => {
      const score = stumps.reduce(
        (s, st) => s + st.alpha * (d.p[st.axis] <= st.threshold ? st.polarity : -st.polarity),
        0,
      );
      return Math.sign(score) === d.label;
    }).length;
    const frames = VIZ["adaboost"]();
    check("adaboost: 最終フレームの正解数が独立計算の訓練精度と一致",
      idsWithState(frames.at(-1), "hull").length === correct,
      `frame=${idsWithState(frames.at(-1), "hull").length} expected=${correct}`);
  }
  {
    // アルファシェイプ: 全3点組から外接円が空の三角形を総当たり
    const pts = ALPHA_POINTS;
    const expectedEdges = new Set();
    let triCount = 0;
    for (let i = 0; i < pts.length; i++)
      for (let j = i + 1; j < pts.length; j++)
        for (let k = j + 1; k < pts.length; k++) {
          const { center, r } = circumcircle(pts[i], pts[j], pts[k]);
          const empty = pts.every(
            (p, m) => [i, j, k].includes(m) || dist(p, center) >= r - 1e-9,
          );
          if (!empty) continue;
          triCount++;
          if (r <= ALPHA_FINAL) {
            expectedEdges.add(segKey(`P${i}`, `P${j}`));
            expectedEdges.add(segKey(`P${j}`, `P${k}`));
            expectedEdges.add(segKey(`P${k}`, `P${i}`));
          }
        }
    const frames = VIZ["alpha-shapes"]();
    const gotEdges = new Set(frames.at(-1).segments.map((s) => segKey(s.from, s.to)));
    check("alpha-shapes: 最終辺集合が総当たりドロネー+α選別と一致",
      gotEdges.size === expectedEdges.size &&
        [...expectedEdges].every((e) => gotEdges.has(e)),
      `got=${gotEdges.size} expected=${expectedEdges.size} tris=${triCount}`);
  }
  {
    // Annoy: 森の構築・検索を独立に再実装
    const rng = makeRng(ANNOY_SEED);
    const build = (idx) => {
      if (idx.length <= ANNOY_LEAF) return { leaf: idx };
      let a = idx[Math.floor(rng() * idx.length)];
      let b = idx[Math.floor(rng() * idx.length)];
      if (a === b) b = idx[(idx.indexOf(a) + 1) % idx.length];
      const left = idx.filter((i) => dist(ANNOY_POINTS[i], ANNOY_POINTS[a]) <= dist(ANNOY_POINTS[i], ANNOY_POINTS[b]));
      const right = idx.filter((i) => !left.includes(i));
      if (left.length === 0 || right.length === 0) return { leaf: idx };
      return { a, b, left: build(left), right: build(right) };
    };
    const candidates = new Set();
    for (let t = 0; t < ANNOY_TREES; t++) {
      let node = build(ANNOY_POINTS.map((_, i) => i));
      while (!node.leaf)
        node = dist(ANNOY_QUERY, ANNOY_POINTS[node.a]) <= dist(ANNOY_QUERY, ANNOY_POINTS[node.b])
          ? node.left : node.right;
      node.leaf.forEach((i) => candidates.add(i));
    }
    const top3 = [...candidates]
      .sort((a, b) => dist(ANNOY_POINTS[a], ANNOY_QUERY) - dist(ANNOY_POINTS[b], ANNOY_QUERY))
      .slice(0, 3)
      .map((i) => `P${i}`)
      .sort();
    const frames = VIZ["annoy-random-projection-forest"]();
    const got = idsWithState(frames.at(-1), "hull").sort();
    check("annoy: 上位3点が独立再実装の候補統合結果と一致",
      JSON.stringify(got) === JSON.stringify(top3), `got=${got} expected=${top3}`);
  }
  {
    const frames = VIZ["ball-tree-nearest-neighbor"]();
    const brute = BALL_POINTS.reduce(
      (m, p, i) => (dist(p, BALL_QUERY) < dist(BALL_POINTS[m], BALL_QUERY) ? i : m),
      0,
    );
    check("ball-tree: 最近傍が総当たりと一致",
      JSON.stringify(idsWithState(frames.at(-1), "hull")) === JSON.stringify([`P${brute}`]));
  }

  section("geometry-1: 群知能・進化系(最良値の改善と範囲)");
  for (const id of [
    "artificial-bee-colony", "bat-algorithm", "cuckoo-search-optimization",
    "differential-evolution", "firefly-algorithm",
  ]) {
    const frames = VIZ[id]();
    const opt = G1_OPTIMUM;
    const first = shownPoints(id, frames[0]).filter((p) => dist(p, opt) > 1e-9);
    const last = shownPoints(id, frames.at(-1)).filter((p) => dist(p, opt) > 1e-9);
    const firstBest = Math.min(...first.map(sphere));
    const lastBest = Math.min(...last.map(sphere));
    check(`${id}: 最良 f が初期より改善`, lastBest < firstBest,
      `first=${firstBest.toFixed(3)} last=${lastBest.toFixed(3)}`);
    check(`${id}: 候補解が探索範囲[0,10]²内`,
      DATA[id].points.every((p) => p.x >= -0.01 && p.x <= 10.01 && p.y >= -0.01 && p.y <= 10.01));
  }
  {
    // CMA-ES: 平均の目的関数値が改善し、最終楕円が描かれている
    const map = pointMap("cma-es");
    const objective = (p) => {
      const d = [p[0] - 7, p[1] - 6];
      const u = (d[0] + d[1]) / Math.SQRT2;
      const v = (d[0] - d[1]) / Math.SQRT2;
      return u * u + 12 * v * v;
    };
    const frames = VIZ["cma-es"]();
    check("cma-es: 平均 m の f が初期より改善",
      objective(map.get("M8")) < objective(map.get("M0")),
      `M0=${objective(map.get("M0")).toFixed(3)} M8=${objective(map.get("M8")).toFixed(3)}`);
    check("cma-es: 最終フレームに共分散楕円(16線分)がある",
      (frames.at(-1).overlays?.length ?? 0) === 16);
  }

  section("geometry-1: 軌道・最適化・細分割");
  {
    const map = pointMap("bezier-curve-trajectory");
    const bernstein = (t) => {
      const [p0, p1, p2, p3] = BEZIER_CONTROL;
      return [0, 1].map(
        (d) =>
          (1 - t) ** 3 * p0[d] + 3 * (1 - t) ** 2 * t * p1[d] +
          3 * (1 - t) * t ** 2 * p2[d] + t ** 3 * p3[d],
      );
    };
    const mid = bernstein(0.5);
    check("bezier: t=0.5 の点が Bernstein 式と一致",
      dist(map.get("B10"), mid) < 1e-9, `got=${map.get("B10")} expected=${mid}`);
    check("bezier: 両端が制御点と一致",
      dist(map.get("B0"), BEZIER_CONTROL[0]) < 1e-9 &&
        dist(map.get("B20"), BEZIER_CONTROL[3]) < 1e-9);
  }
  {
    const map = pointMap("bfgs-quasi-newton");
    const rosen = (p) => (1 - p[0]) ** 2 + 100 * (p[1] - p[0] ** 2) ** 2;
    const xs = [...map.entries()]
      .filter(([id]) => /^X\d+$/.test(id))
      .sort((a, b) => Number(a[0].slice(1)) - Number(b[0].slice(1)))
      .map(([, p]) => p);
    check("bfgs: 開始点が入力どおり", dist(xs[0], BFGS_START) < 1e-9);
    check("bfgs: f が単調減少し最終 f<1e-6",
      xs.every((p, i) => i === 0 || rosen(p) <= rosen(xs[i - 1]) + 1e-12) &&
        rosen(xs.at(-1)) < 1e-6,
      `final=${rosen(xs.at(-1))}`);
  }
  {
    const map = pointMap("catmull-clark-subdivision");
    const frames = VIZ["catmull-clark-subdivision"]();
    check("catmull-clark: 細分割後の辺数が48(Euler 26-48+24=2)",
      frames.at(-1).segments.length === 48,
      `edges=${frames.at(-1).segments.length}`);
    let faceOk = true;
    CC_FACES.forEach((face, fi) => {
      const avg = [0, 1].map(
        (d) => face.reduce((s, vi) => s + map.get(`V${vi}`)[d], 0) / face.length,
      );
      if (dist(map.get(`F${fi}`), avg) > 1e-9) faceOk = false;
    });
    check("catmull-clark: 面点が面頂点の平均(投影は線形)", faceOk);
  }
  {
    const map = pointMap("conjugate-gradient-method");
    const x2 = map.get("X2");
    const ax = [CG_A[0][0] * x2[0] + CG_A[0][1] * x2[1],
      CG_A[1][0] * x2[0] + CG_A[1][1] * x2[1]];
    check("conjugate-gradient: Ax₂=b(残差ほぼ0)",
      dist(ax, CG_B) < 1e-9, `Ax=${ax}`);
    const p0 = [map.get("X1")[0] - map.get("X0")[0], map.get("X1")[1] - map.get("X0")[1]];
    const p1 = [x2[0] - map.get("X1")[0], x2[1] - map.get("X1")[1]];
    const ap1 = [CG_A[0][0] * p1[0] + CG_A[0][1] * p1[1],
      CG_A[1][0] * p1[0] + CG_A[1][1] * p1[1]];
    check("conjugate-gradient: p₀ᵀAp₁≈0(A共役)",
      Math.abs(p0[0] * ap1[0] + p0[1] * ap1[1]) < 1e-9);
  }
  {
    // 3次スプライン: 自然スプラインの2階微分をガウス消去で独立に解く
    const knots = SPLINE_KNOTS;
    const n = knots.length;
    const h = knots.slice(1).map((k, i) => k[0] - knots[i][0]);
    const size = n - 2;
    const mat = Array.from({ length: size }, () => new Array(size + 1).fill(0));
    for (let i = 0; i < size; i++) {
      if (i > 0) mat[i][i - 1] = h[i];
      mat[i][i] = 2 * (h[i] + h[i + 1]);
      if (i + 1 < size) mat[i][i + 1] = h[i + 1];
      mat[i][size] = 6 * ((knots[i + 2][1] - knots[i + 1][1]) / h[i + 1] -
        (knots[i + 1][1] - knots[i][1]) / h[i]);
    }
    for (let col = 0; col < size; col++) {
      for (let row = col + 1; row < size; row++) {
        const f = mat[row][col] / mat[col][col];
        for (let k = col; k <= size; k++) mat[row][k] -= f * mat[col][k];
      }
    }
    const inner = new Array(size).fill(0);
    for (let i = size - 1; i >= 0; i--) {
      inner[i] = (mat[i][size] -
        mat[i].slice(i + 1, size).reduce((s, v, k) => s + v * inner[i + 1 + k], 0)) / mat[i][i];
    }
    const expectedM = [0, ...inner, 0];
    const frames = VIZ["cubic-spline-trajectory"]();
    const parsed = frames[1].description.match(/m=\(([^)]+)\)/)[1]
      .split(",").map((s) => Number(s.trim()));
    check("cubic-spline: 2階微分 m が独立求解と一致",
      parsed.every((v, i) => approx(v, expectedM[i], 1e-3)),
      `parsed=${parsed} expected=${expectedM.map((v) => v.toFixed(3))}`);
    const map = pointMap("cubic-spline-trajectory");
    check("cubic-spline: サンプルが経由点を通る",
      knots.every((knot, i) => dist(map.get(`S${i * 8}`), knot) < 1e-9));
  }

  section("geometry-1: 計算幾何(Chan / 制約付きドロネー / 凸包層 / ファネル)");
  {
    const frames = VIZ["chan-algorithm"]();
    const expected = giftWrapHull(CHAN_POINTS).map((i) => `P${i}`).sort();
    const got = idsWithState(frames.at(-1), "hull").sort();
    check("chan: 凸包頂点集合がギフト包装の総当たりと一致",
      JSON.stringify(got) === JSON.stringify(expected), `got=${got} expected=${expected}`);
  }
  {
    const frames = VIZ["constrained-delaunay-triangulation"]();
    const finalSegs = frames.at(-1).segments;
    const [ca, cb] = CDT_CONSTRAINT;
    check("cdt: 制約辺が最終分割に含まれる",
      finalSegs.some((s) => segKey(s.from, s.to) === segKey(`P${ca}`, `P${cb}`)));
    const properCross = (a, b, c, d) => {
      const d1 = cross(c, d, a);
      const d2 = cross(c, d, b);
      const d3 = cross(a, b, c);
      const d4 = cross(a, b, d);
      return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) &&
        ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
    };
    const map = pointMap("constrained-delaunay-triangulation");
    const crossing = finalSegs.filter((s) =>
      properCross(CDT_POINTS[ca], CDT_POINTS[cb], map.get(s.from), map.get(s.to)));
    check("cdt: 制約辺を横切る辺が0本", crossing.length === 0);
    const hullSize = giftWrapHull(CDT_POINTS).length;
    check("cdt: 辺数が三角形分割の公式 3n-3-h と一致",
      finalSegs.length === 3 * CDT_POINTS.length - 3 - hullSize,
      `edges=${finalSegs.length} hull=${hullSize}`);
  }
  {
    const frames = VIZ["convex-layers-onion-peeling"]();
    const layerFrames = frames.slice(1, -1);
    const layers = layerFrames.map((f) =>
      idsWithState(f, "current").map((id) => Number(id.slice(1))));
    const flat = layers.flat();
    check("convex-layers: 層が全点を重複なく分割",
      flat.length === LAYERS_POINTS.length && new Set(flat).size === flat.length);
    let insideOk = true;
    let remaining = LAYERS_POINTS.map((_, i) => i);
    for (const rawLayer of layers) {
      // 状態からは集合しか分からないので、重心まわりの角度で凸多角形の順序に戻す
      const centroid = [0, 1].map((d) =>
        rawLayer.reduce((sum, i) => sum + LAYERS_POINTS[i][d], 0) / rawLayer.length);
      const layer = [...rawLayer].sort((a, b) =>
        Math.atan2(LAYERS_POINTS[a][1] - centroid[1], LAYERS_POINTS[a][0] - centroid[0]) -
        Math.atan2(LAYERS_POINTS[b][1] - centroid[1], LAYERS_POINTS[b][0] - centroid[0]));
      if (layer.length >= 3) {
        // 層の多角形の向きに合わせて、残り全点が内側(または辺上)か確かめる
        const area = layer.reduce((s, v, i) => {
          const a = LAYERS_POINTS[v];
          const b = LAYERS_POINTS[layer[(i + 1) % layer.length]];
          return s + a[0] * b[1] - b[0] * a[1];
        }, 0);
        const sign = area >= 0 ? 1 : -1;
        for (const idx of remaining)
          for (let i = 0; i < layer.length; i++) {
            const a = LAYERS_POINTS[layer[i]];
            const b = LAYERS_POINTS[layer[(i + 1) % layer.length]];
            if (sign * cross(a, b, LAYERS_POINTS[idx]) < -1e-9) insideOk = false;
          }
      }
      remaining = remaining.filter((i) => !layer.includes(i));
    }
    check("convex-layers: 各層が残り点群をすべて包む", insideOk);
  }
  {
    const frames = VIZ["funnel-algorithm-path-smoothing"]();
    const map = pointMap("funnel-algorithm-path-smoothing");
    const pathSegs = frames.at(-1).segments.filter((s) => s.state === "final");
    const pathLen = pathSegs.reduce((s, seg) => s + dist(map.get(seg.from), map.get(seg.to)), 0);
    const centroids = [
      FUNNEL_START,
      ...FUNNEL_PORTALS.map((p) => [(p.left[0] + p.right[0]) / 2, (p.left[1] + p.right[1]) / 2]),
      FUNNEL_GOAL,
    ];
    const centroidLen = centroids.slice(1)
      .reduce((s, p, i) => s + dist(centroids[i], p), 0);
    check("funnel: 経路長がポータル中心経路より短い",
      pathLen < centroidLen, `path=${pathLen.toFixed(3)} centroid=${centroidLen.toFixed(3)}`);
    check("funnel: 経路が S から G まで繋がる",
      pathSegs[0].from === "S" && pathSegs.at(-1).to === "G");
  }

  section("geometry-1: クラスタリング・埋め込み・ブースティング");
  {
    // DBSCAN を独立に実装
    const pts = DBSCAN_POINTS;
    const neighbors = pts.map((p) =>
      pts.map((q, j) => (dist(p, q) <= DBSCAN_EPS ? j : -1)).filter((j) => j >= 0));
    const label = new Array(pts.length).fill(-1);
    let cluster = 0;
    for (let i = 0; i < pts.length; i++) {
      if (label[i] !== -1 || neighbors[i].length < DBSCAN_MIN_PTS) continue;
      const queue = [i];
      label[i] = cluster;
      while (queue.length > 0) {
        const cur = queue.shift();
        if (neighbors[cur].length < DBSCAN_MIN_PTS) continue;
        for (const nb of neighbors[cur])
          if (label[nb] === -1) { label[nb] = cluster; queue.push(nb); }
      }
      cluster++;
    }
    const frames = VIZ["dbscan"]();
    const noise = label.map((l, i) => (l === -1 ? `P${i}` : null)).filter(Boolean).sort();
    check("dbscan: ノイズ集合が独立実装と一致",
      JSON.stringify(idsWithState(frames.at(-1), "rejected").sort()) === JSON.stringify(noise),
      `noise=${noise}`);
    check("dbscan: クラスタ数が独立実装と一致",
      cluster === 2 &&
        idsWithState(frames.at(-1), "hull").length === label.filter((l) => l === 0).length &&
        idsWithState(frames.at(-1), "candidate").length === label.filter((l) => l === 1).length);
  }
  {
    // GMM-EM を独立に再実装して最終平均を照合
    let means = GMM_INIT_MEANS.map((m) => [...m]);
    let vars = [[2, 2], [2, 2]];
    let pis = [0.5, 0.5];
    const density = (p, j) =>
      Math.exp(-((p[0] - means[j][0]) ** 2 / (2 * vars[j][0]) +
        (p[1] - means[j][1]) ** 2 / (2 * vars[j][1]))) /
      (2 * Math.PI * Math.sqrt(vars[j][0] * vars[j][1]));
    const logliks = [];
    for (let iter = 0; iter < GMM_ITERS; iter++) {
      const resp = GMM_POINTS.map((p) => {
        const a = pis[0] * density(p, 0);
        const b = pis[1] * density(p, 1);
        return [a / (a + b), b / (a + b)];
      });
      logliks.push(GMM_POINTS.reduce(
        (s, p) => s + Math.log(pis[0] * density(p, 0) + pis[1] * density(p, 1)), 0));
      means = [0, 1].map((j) => {
        const denom = resp.reduce((s, r) => s + r[j], 0);
        return [0, 1].map((d) =>
          resp.reduce((s, r, i) => s + r[j] * GMM_POINTS[i][d], 0) / denom);
      });
      vars = [0, 1].map((j) => {
        const denom = resp.reduce((s, r) => s + r[j], 0);
        return [0, 1].map((d) =>
          resp.reduce((s, r, i) => s + r[j] * (GMM_POINTS[i][d] - means[j][d]) ** 2, 0) / denom);
      });
      pis = [0, 1].map((j) => resp.reduce((s, r) => s + r[j], 0) / GMM_POINTS.length);
    }
    const map = pointMap("gaussian-mixture-model-em");
    check("gmm: 最終平均が独立EMと一致",
      dist(map.get(`M${GMM_ITERS}_0`), means[0]) < 1e-9 &&
        dist(map.get(`M${GMM_ITERS}_1`), means[1]) < 1e-9);
    check("gmm: 対数尤度が単調増加(EMの保証)",
      logliks.every((v, i) => i === 0 || v >= logliks[i - 1] - 1e-9),
      logliks.map((v) => v.toFixed(2)).join("→"));
  }
  {
    const map = pointMap("dual-quaternion-skinning");
    const qRadii = [...map.entries()]
      .filter(([id]) => /^Q\d+$/.test(id))
      .map(([, p]) => dist(p, DQS_JOINT));
    const lRadii = [...map.entries()]
      .filter(([id]) => /^L\d+$/.test(id))
      .map(([, p]) => dist(p, DQS_JOINT));
    check("dqs: DQSの半径が元の半径を保持",
      qRadii.every((r) => approx(r, DQS_RADIUS, 1e-9)),
      `min=${Math.min(...qRadii).toFixed(3)} max=${Math.max(...qRadii).toFixed(3)}`);
    check("dqs: LBSは半径が縮む(キャンディラッパー)",
      Math.min(...lRadii) < DQS_RADIUS * 0.75,
      `min=${Math.min(...lRadii).toFixed(3)}`);
  }
  {
    const map = pointMap("fasttext-subword-embeddings");
    const gramSum = [...map.entries()]
      .filter(([id]) => /^G\d+$/.test(id))
      .reduce((s, [, p]) => [s[0] + p[0], s[1] + p[1]], [0, 0]);
    check("fasttext: 単語ベクトルがn-gramベクトルの和",
      dist(map.get("S6"), gramSum) < 1e-9);
    const cosine = (a, b) =>
      (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b));
    const oov = map.get("OOV");
    const ranked = FASTTEXT_VOCAB
      .map((w, i) => ({ w, c: cosine(oov, map.get(`W${i}`)) }))
      .sort((a, b) => b.c - a.c);
    check("fasttext: 未知語 runner の最近傍が running",
      ranked[0].w === "running", ranked.map((r) => `${r.w}=${r.c.toFixed(2)}`).join(" "));
  }
  {
    const map = pointMap("glove-word-embeddings");
    const finalStep = 4;
    const vec = (i) => map.get(`W${finalStep}_${i}`);
    const cosine = (a, b) =>
      (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b));
    const cat = GLOVE_VOCAB.indexOf("cat");
    const dog = GLOVE_VOCAB.indexOf("dog");
    const king = GLOVE_VOCAB.indexOf("king");
    check("glove: cat-dog の類似度が cat-king より高い",
      cosine(vec(cat), vec(dog)) > cosine(vec(cat), vec(king)),
      `cat-dog=${cosine(vec(cat), vec(dog)).toFixed(3)} cat-king=${cosine(vec(cat), vec(king)).toFixed(3)}`);
    const frames = VIZ["glove-word-embeddings"]();
    const losses = frames.map((f) => {
      const m = f.description.match(/損失(?: Σ[^=]*=|が | [0-9.]+ → )([0-9.]+)/);
      return m ? Number(m[1]) : null;
    }).filter((v) => v !== null);
    check("glove: 損失が減少", losses.at(-1) < losses[0],
      losses.join("→"));
    const coocCatPet = GLOVE_CORPUS.filter(
      ([a, b]) => (a === "cat" && b === "pet") || (a === "pet" && b === "cat"),
    ).length;
    check("glove: 共起入力(cat-pet)がコーパスに複数回ある", coocCatPet >= 2);
  }
  {
    const frames = VIZ["gradient-boosting"]();
    const map = pointMap("gradient-boosting");
    const finalPred = GB_DATA.map((_, i) => map.get(`P6_${i}`)[1]);
    const mse = finalPred.reduce((s, v, i) => s + (GB_DATA[i][1] - v) ** 2, 0) / GB_DATA.length;
    const parsed = Number(frames.at(-1).description.match(/→ ([0-9.]+)/)[1]);
    check("gradient-boosting: 最終MSEが予測点から再計算した値と一致",
      approx(mse, parsed, 1e-3), `mse=${mse.toFixed(3)} parsed=${parsed}`);
    const stageMse = frames.slice(1, -1).map((f) =>
      Number(f.description.match(/MSE=([0-9.]+)/)[1]));
    check("gradient-boosting: MSEが段階ごとに単調減少",
      stageMse.every((v, i) => i === 0 || v < stageMse[i - 1]),
      stageMse.join("→"));
  }

  section("geometry-1: 群れ行動(ミリング / 分裂統合)");
  {
    const map = pointMap("fish-schooling-milling");
    const pos = Array.from({ length: 12 }, (_, i) => map.get(`S24_${i}`));
    const prev = Array.from({ length: 12 }, (_, i) => map.get(`S21_${i}`));
    const center = [0, 1].map((d) => pos.reduce((s, p) => s + p[d], 0) / pos.length);
    let ang = 0;
    let polX = 0;
    let polY = 0;
    pos.forEach((p, i) => {
      const v = [p[0] - prev[i][0], p[1] - prev[i][1]];
      const speed = Math.hypot(...v) || 1;
      const unit = [v[0] / speed, v[1] / speed];
      polX += unit[0] / pos.length;
      polY += unit[1] / pos.length;
      const d = [p[0] - center[0], p[1] - center[1]];
      ang += cross([0, 0], d, unit) / (Math.hypot(...d) || 1) / pos.length;
    });
    const pol = Math.hypot(polX, polY);
    check("fish-milling: 角運動量が高く極性が低い(渦巻き)",
      ang > 0.5 && pol < 0.2, `ang=${ang.toFixed(3)} pol=${pol.toFixed(3)}`);
  }
  {
    const frames = VIZ["fission-fusion-dynamics"]();
    check("fission-fusion: 全フレームで個体数が保存される",
      frames.every((f) =>
        Object.values(f.pointStates).filter((s) => s !== "idle").length === 14));
    const finalSegs = frames.at(-1).segments;
    const parent = new Map();
    const find = (x) => {
      if (!parent.has(x)) parent.set(x, x);
      return parent.get(x) === x ? x : (parent.set(x, find(parent.get(x))), parent.get(x));
    };
    idsWithState(frames.at(-1), "candidate")
      .concat(idsWithState(frames.at(-1), "current"), idsWithState(frames.at(-1), "hull"))
      .forEach((id) => find(id));
    for (const s of finalSegs) parent.set(find(s.from), find(s.to));
    const components = new Set([...parent.keys()].map(find)).size;
    const stated = Number(frames.at(-1).description.match(/最終的には(\d+)集団/)[1]);
    check("fission-fusion: 最終小集団数が線分の連結成分と一致",
      components === stated, `components=${components} stated=${stated}`);
    const counts = frames.at(-1).description.match(/小集団数は ([0-9→]+)/)[1]
      .split("→").map(Number);
    check("fission-fusion: 小集団数が時間とともに変動する",
      new Set(counts).size > 1, counts.join("→"));
  }
}
