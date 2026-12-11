// geometry-2 バッチ(27件)の検証。可視化コードを信頼せず、入力定数だけを共有して
// 独立に書いた参照計算(総当たり・定義式・不変条件)と最終フレーム・説明文を突き合わせる。

import * as G2 from "../src/lib/more-geometry-2-visualizers.ts";

const VIZ = G2.MORE_GEOMETRY_2_VISUALIZERS;
const DATA = G2.MORE_GEOMETRY_2_DATASETS;
const META = G2.MORE_GEOMETRY_2_META;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const near = (a, b, eps = 0.011) => Math.abs(a - b) <= eps;
const ptsOf = (id) => DATA[id].points;
const ptById = (id, pid) => ptsOf(id).find((p) => p.id === pid);
const lastDesc = (id) => VIZ[id]().at(-1).description;
const num = (text, re) => Number(re.exec(text)?.[1]);

/** 固定シード乱数の再実装(入力生成の再現用。計算そのものは各チェックで独立に書く)。 */
function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function runMoreGeometry2Checks({ check, section, checkWellFormed }) {
  section("geometry-2: 共通構造");
  const ids = Object.keys(VIZ);
  check("geometry-2: 担当27件が登録されている", ids.length === 27, `ids=${ids.length}`);
  for (const id of ids) {
    const frames = VIZ[id]();
    checkWellFormed(id, frames);
    const pts = ptsOf(id);
    const idSet = new Set(pts.map((p) => p.id));
    check(
      `${id}: フレーム数5〜120・決定的・pointStates全点・segments実在・meta chipsあり`,
      frames.length >= 5 &&
        frames.length <= 120 &&
        same(VIZ[id](), frames) &&
        idSet.size === pts.length &&
        frames.every(
          (f) =>
            Object.keys(f.pointStates).length === pts.length &&
            Object.keys(f.pointStates).every((k) => idSet.has(k)) &&
            f.segments.every((s) => idSet.has(s.from) && idSet.has(s.to)) &&
            f.description.length > 0,
        ) &&
        Array.isArray(META[id]?.chips) &&
        META[id].chips.length > 0,
    );
  }

  section("geometry-2: グレイウルフ・半平面交差・HNSW・内点法");
  {
    // GWO: 同じシード・更新式を独立に再実行し、最終 α の f と突き合わせる
    const rng = makeRng(G2.GWO_SEED);
    const f = (p) => (p.x - G2.GWO_TARGET.x) ** 2 + (p.y - G2.GWO_TARGET.y) ** 2;
    let wolves = Array.from({ length: G2.GWO_WOLVES }, () => ({ x: rng() * 10, y: rng() * 10 }));
    const initBest = Math.min(...wolves.map(f));
    for (let t = 0; t < G2.GWO_ITERS; t++) {
      const a = 2 - (2 * t) / G2.GWO_ITERS;
      const leaders = [...wolves].sort((p, q) => f(p) - f(q)).slice(0, 3);
      wolves = wolves.map((w) => {
        const cand = leaders.map((L) => {
          const out = {};
          for (const dim of ["x", "y"]) {
            const A = 2 * a * rng() - a;
            const C = 2 * rng();
            out[dim] = L[dim] - A * Math.abs(C * L[dim] - w[dim]);
          }
          return out;
        });
        return {
          x: Math.min(10, Math.max(0, cand.reduce((s, c) => s + c.x, 0) / 3)),
          y: Math.min(10, Math.max(0, cand.reduce((s, c) => s + c.y, 0) / 3)),
        };
      });
    }
    const finalBest = Math.min(...wolves.map(f));
    const desc = lastDesc("grey-wolf-optimizer");
    check(
      "grey-wolf-optimizer: 最終αのfが独立再実行と一致し、初期最良より改善",
      near(num(desc, /f=([\d.]+)/), finalBest, 0.001) && finalBest < initBest,
      `desc=${desc}`,
    );
  }
  {
    // 半平面交差: 境界直線同士の交点+箱の隅のうち全半平面を満たすものを集め、面積を比べる
    const planes = G2.HPI_PLANES;
    const ok = (p) =>
      p.x >= 0 && p.x <= 10 && p.y >= 0 && p.y <= 10 &&
      planes.every((h) => h.a * p.x + h.b * p.y <= h.c + 1e-9);
    const verts = [
      { x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 10 },
    ].filter(ok);
    for (let i = 0; i < planes.length; i++)
      for (let j = i + 1; j < planes.length; j++) {
        const [h, g] = [planes[i], planes[j]];
        const det = h.a * g.b - g.a * h.b;
        if (Math.abs(det) < 1e-9) continue;
        const p = { x: (h.c * g.b - g.c * h.b) / det, y: (h.a * g.c - g.a * h.c) / det };
        if (ok(p)) verts.push(p);
      }
    const cx = verts.reduce((s, p) => s + p.x, 0) / verts.length;
    const cy = verts.reduce((s, p) => s + p.y, 0) / verts.length;
    const sorted = [...verts].sort((p, q) => Math.atan2(p.y - cy, p.x - cx) - Math.atan2(q.y - cy, q.x - cx));
    const area =
      Math.abs(sorted.reduce((s, p, i) => s + p.x * sorted[(i + 1) % sorted.length].y - sorted[(i + 1) % sorted.length].x * p.y, 0)) / 2;
    check(
      "half-plane-intersection: 面積が交点列挙による独立計算と一致",
      near(num(lastDesc("half-plane-intersection"), /面積は ([\d.]+)/), area),
      `expected=${area}`,
    );
  }
  {
    const pts = ptsOf("hnsw").filter((p) => p.id.startsWith("P"));
    const brute = [...pts].sort((a, b) => dist(a, G2.HNSW_QUERY) - dist(b, G2.HNSW_QUERY))[0];
    const last = VIZ["hnsw"]().at(-1);
    check(
      "hnsw: 到達点が総当たり最近傍と一致し、訪問数は全点未満",
      last.pointStates[brute.id] === "hull" &&
        num(last.description, /訪問(\d+)点/) < pts.length,
    );
  }
  {
    // 内点法: 実行可能領域の頂点を列挙して最適値を求める
    const verts = [
      { x: 0, y: 0 }, { x: 5, y: 0 }, { x: 5, y: 3 }, { x: 2, y: 6 }, { x: 0, y: 6 },
    ];
    const opt = Math.max(...verts.map((p) => 3 * p.x + 2 * p.y));
    const desc = lastDesc("interior-point-method");
    const finalPt = ptsOf("interior-point-method").filter((p) => p.id.startsWith("I")).at(-1);
    const slacks = [finalPt.x, finalPt.y, 8 - finalPt.x - finalPt.y, 5 - finalPt.x, 6 - finalPt.y];
    check(
      "interior-point-method: 目的値が頂点列挙の最適値に近く、最終点は厳密に実行可能",
      near(num(desc, /目的値 ([\d.]+)/), opt, 0.01) && slacks.every((s) => s > 0),
    );
  }

  section("geometry-2: 逆運動学2種・IVF・k-means・KD-Tree");
  {
    const desc = lastDesc("inverse-kinematics-2link");
    const t1 = (num(desc, /θ1=(-?[\d.]+)°/) * Math.PI) / 180;
    const t2 = (num(desc, /θ2=\+?(-?[\d.]+)°/) * Math.PI) / 180;
    const tip = {
      x: G2.IK2_L1 * Math.cos(t1) + G2.IK2_L2 * Math.cos(t1 + t2),
      y: G2.IK2_L1 * Math.sin(t1) + G2.IK2_L2 * Math.sin(t1 + t2),
    };
    const elbow = ptById("inverse-kinematics-2link", "Eup");
    check(
      "inverse-kinematics-2link: 採用角の順運動学が目標に一致し、肘までの距離がL1",
      dist(tip, G2.IK2_TARGET) < 0.02 && near(dist(elbow, { x: 0, y: 0 }), G2.IK2_L1, 1e-9),
    );
  }
  {
    const frames = VIZ["inverse-kinematics-jacobian"]();
    const errors = frames.map((f) => num(f.description, /誤差 ([\d.]+)/));
    const lastT = frames.length - 1;
    const joints = [0, 1, 2, 3].map((k) => ptById("inverse-kinematics-jacobian", `J${k}_${lastT}`));
    check(
      "inverse-kinematics-jacobian: 誤差が単調減少して0.01未満、リンク長が保存される",
      errors.every((e, i) => i === 0 || e < errors[i - 1]) &&
        errors.at(-1) < 0.01 &&
        G2.IKJ_LENGTHS.every((L, k) => near(dist(joints[k], joints[k + 1]), L, 1e-9)) &&
        dist(joints[3], G2.IKJ_TARGET) < 0.01,
    );
  }
  {
    const pts = ptsOf("ivf-inverted-file-index").filter((p) => /^P\d+$/.test(p.id));
    const brute = [...pts].sort((a, b) => dist(a, G2.IVF_QUERY) - dist(b, G2.IVF_QUERY))[0];
    const desc = lastDesc("ivf-inverted-file-index");
    check(
      "ivf-inverted-file-index: 結果が総当たり最近傍と一致し、距離計算は総当たり未満",
      desc.includes(brute.id) && num(desc, /距離計算 (\d+)回/) < pts.length,
    );
  }
  {
    const pts = ptsOf("k-means").filter((p) => /^P\d+$/.test(p.id));
    const frames = VIZ["k-means"]();
    const lastT = Math.max(...ptsOf("k-means").filter((p) => p.id.startsWith("C")).map((p) => Number(p.id.split("_")[1])));
    const centroids = [0, 1, 2].map((k) => ptById("k-means", `C${k}_${lastT}`));
    const assign = pts.map((p) => centroids.indexOf([...centroids].sort((a, b) => dist(p, a) - dist(p, b))[0]));
    const inertia = pts.reduce((s, p, i) => s + dist(p, centroids[assign[i]]) ** 2, 0);
    const meansOk = centroids.every((c, k) => {
      const members = pts.filter((_, i) => assign[i] === k);
      return (
        members.length > 0 &&
        near(c.x, members.reduce((s, p) => s + p.x, 0) / members.length, 1e-9) &&
        near(c.y, members.reduce((s, p) => s + p.y, 0) / members.length, 1e-9)
      );
    });
    check(
      "k-means: 最終重心が所属点の平均(固定点)で、二乗和が説明と一致",
      meansOk && near(num(frames.at(-1).description, /→ ([\d.]+) に減少/), inertia),
    );
  }
  {
    const pts = ptsOf("kd-tree-approximate-nn").filter((p) => p.id.startsWith("P"));
    const brute = [...pts].sort((a, b) => dist(a, G2.KDT_QUERY) - dist(b, G2.KDT_QUERY))[0];
    const last = VIZ["kd-tree-approximate-nn"]().at(-1);
    const visited = Object.values(last.pointStates).filter((s) => s === "hull" || s === "candidate").length;
    check(
      "kd-tree-approximate-nn: 結果が総当たり最近傍と一致し、訪問数が予算以内",
      last.pointStates[brute.id] === "hull" && visited <= G2.KDT_BUDGET,
    );
  }

  section("geometry-2: クリー・L-system・最大空円・LMedS・LOD");
  {
    // 座標圧縮したセルごとに中心がどれかの矩形内か数える(厳密)
    const xs = [...new Set(G2.KLEE_RECTS.flatMap((r) => [r.x1, r.x2]))].sort((a, b) => a - b);
    const ys = [...new Set(G2.KLEE_RECTS.flatMap((r) => [r.y1, r.y2]))].sort((a, b) => a - b);
    let area = 0;
    for (let i = 0; i + 1 < xs.length; i++)
      for (let j = 0; j + 1 < ys.length; j++) {
        const mx = (xs[i] + xs[i + 1]) / 2;
        const my = (ys[j] + ys[j + 1]) / 2;
        if (G2.KLEE_RECTS.some((r) => mx >= r.x1 && mx <= r.x2 && my >= r.y1 && my <= r.y2))
          area += (xs[i + 1] - xs[i]) * (ys[j + 1] - ys[j]);
      }
    check(
      "klees-measure-problem: 合併面積が座標圧縮セル数え上げと一致",
      near(num(lastDesc("klees-measure-problem"), /合併面積は ([\d.]+)/), area, 1e-9),
    );
  }
  {
    let s = G2.LSYS_AXIOM;
    for (let i = 0; i < G2.LSYS_ITERS; i++) s = [...s].map((c) => (c === "F" ? G2.LSYS_RULE : c)).join("");
    const fCount = [...s].filter((c) => c === "F").length;
    const last = VIZ["l-system"]().at(-1);
    const segLens = last.segments.map((sg) =>
      dist(ptById("l-system", sg.from), ptById("l-system", sg.to)),
    );
    check(
      "l-system: 最終の枝数が独立な書き換えのF数と一致し、全枝の長さが一定",
      last.segments.length === fCount && segLens.every((l) => near(l, segLens[0], 1e-9)),
    );
  }
  {
    const desc = lastDesc("largest-empty-circle");
    const center = { x: num(desc, /中心 \(([\d.]+),/), y: num(desc, /中心 \([\d.]+, ([\d.]+)\)/) };
    const r = num(desc, /半径 ([\d.]+)/);
    const pts = ptsOf("largest-empty-circle").filter((p) => p.id.startsWith("P"));
    const empty =
      pts.every((p) => dist(p, center) >= r - 0.01) &&
      center.x - r >= -0.01 && center.x + r <= 10.01 && center.y - r >= -0.01 && center.y + r <= 10.01;
    // 格子探索でより大きな空円が無いことを確認
    let gridBest = 0;
    for (let gx = 0; gx <= 10; gx += 0.1)
      for (let gy = 0; gy <= 10; gy += 0.1) {
        const c = { x: gx, y: gy };
        const rr = Math.min(...pts.map((p) => dist(p, c)), gx, 10 - gx, gy, 10 - gy);
        gridBest = Math.max(gridBest, rr);
      }
    check(
      "largest-empty-circle: 円が空で、格子探索でもより大きな空円が見つからない",
      empty && gridBest <= r + 0.08,
      `r=${r} gridBest=${gridBest}`,
    );
  }
  {
    const desc = lastDesc("least-median-of-squares");
    const slope = num(desc, /y=(-?[\d.]+)x/);
    const intercept = num(desc, /x\+(-?[\d.]+)/);
    const pts = ptsOf("least-median-of-squares");
    const residuals = pts.map((p) => (p.y - (slope * p.x + intercept)) ** 2).sort((a, b) => a - b);
    const median = residuals[Math.floor(residuals.length / 2)];
    check(
      "least-median-of-squares: 採用直線の中央値が再計算と一致し、傾きが真値に近い",
      near(num(desc, /中央値 ([\d.]+)\)/), median, 0.01) &&
        Math.abs(slope - G2.LMEDS_TRUE.slope) < 0.1,
    );
  }
  {
    const frames = VIZ["level-of-detail"]();
    const ok = G2.LOD_DISTANCES.every((d, i) => {
      const screen = (G2.LOD_FOCAL * G2.LOD_RADIUS) / d;
      const lv = G2.LOD_LEVELS.find((l) => screen >= l.minScreen);
      return frames[i].description.includes(lv.name) && frames[i].segments.length === lv.sides + 1;
    });
    check("level-of-detail: 各距離でしきい値どおりのLODと辺数が選ばれる", ok);
  }

  section("geometry-2: Lin-Kernighan・スキニング・LDA・ロジスティック回帰");
  {
    const cities = G2.LK_CITIES;
    const tourLen = (t) => t.reduce((s, v, i) => s + dist(cities[v], cities[t[(i + 1) % t.length]]), 0);
    // 初期経路が2-opt局所最適であること
    let localOpt = true;
    const init = G2.LK_INIT_TOUR;
    for (let i = 0; i < init.length; i++)
      for (let j = i + 2; j < init.length; j++) {
        if (i === 0 && j === init.length - 1) continue;
        const nt = [...init.slice(0, i + 1), ...init.slice(i + 1, j + 1).reverse(), ...init.slice(j + 1)];
        if (tourLen(nt) < tourLen(init) - 1e-9) localOpt = false;
      }
    // 総当たり最適
    let opt = Infinity;
    const permute = (arr, l) => {
      if (l === arr.length) {
        opt = Math.min(opt, tourLen([0, ...arr]));
        return;
      }
      for (let i = l; i < arr.length; i++) {
        [arr[l], arr[i]] = [arr[i], arr[l]];
        permute(arr, l + 1);
        [arr[l], arr[i]] = [arr[i], arr[l]];
      }
    };
    permute([1, 2, 3, 4, 5, 6, 7], 0);
    const desc = lastDesc("lin-kernighan-heuristic");
    check(
      "lin-kernighan-heuristic: 初期経路は2-opt局所最適で、最終長は総当たり最適と一致",
      localOpt && near(num(desc, /長さ ([\d.]+)/), opt) && tourLen(init) > opt + 1,
    );
  }
  {
    const ang = (G2.LBS_ANGLE * Math.PI) / 180;
    const ok = G2.LBS_VERTICES.every((v, i) => {
      const dx = v.x - G2.LBS_JOINT.x;
      const dy = v.y - G2.LBS_JOINT.y;
      const rx = G2.LBS_JOINT.x + dx * Math.cos(ang) - dy * Math.sin(ang);
      const ry = G2.LBS_JOINT.y + dx * Math.sin(ang) + dy * Math.cos(ang);
      const d = ptById("linear-blend-skinning", `D${i}`);
      return (
        v.w >= 0 && v.w <= 1 &&
        near(d.x, (1 - v.w) * v.x + v.w * rx, 1e-9) &&
        near(d.y, (1 - v.w) * v.y + v.w * ry, 1e-9)
      );
    });
    check("linear-blend-skinning: 全変形頂点が加重平均の定義式と一致", ok);
  }
  {
    const pts = ptsOf("linear-discriminant-analysis");
    const A = pts.filter((p) => p.id.startsWith("A"));
    const B = pts.filter((p) => p.id.startsWith("B"));
    const mean = (ps) => ({
      x: ps.reduce((s, p) => s + p.x, 0) / ps.length,
      y: ps.reduce((s, p) => s + p.y, 0) / ps.length,
    });
    const muA = mean(A);
    const muB = mean(B);
    let sxx = 0, sxy = 0, syy = 0;
    [...A.map((p) => [p, muA]), ...B.map((p) => [p, muB])].forEach(([p, mu]) => {
      sxx += (p.x - mu.x) ** 2;
      sxy += (p.x - mu.x) * (p.y - mu.y);
      syy += (p.y - mu.y) ** 2;
    });
    const det = sxx * syy - sxy * sxy;
    const w = {
      x: (syy * (muB.x - muA.x) - sxy * (muB.y - muA.y)) / det,
      y: (-sxy * (muB.x - muA.x) + sxx * (muB.y - muA.y)) / det,
    };
    const frames = VIZ["linear-discriminant-analysis"]();
    const wDesc = frames[2].description;
    const wx = num(wDesc, /w ∝ Sw⁻¹\(μB−μA\) = \((-?[\d.]+),/);
    const wy = num(wDesc, /w ∝ Sw⁻¹\(μB−μA\) = \(-?[\d.]+, (-?[\d.]+)\)/);
    const ratioOk = near(wx / wy, w.x / w.y, 0.02);
    const mid = { x: (muA.x + muB.x) / 2, y: (muA.y + muB.y) / 2 };
    const correct =
      A.filter((p) => w.x * (p.x - mid.x) + w.y * (p.y - mid.y) < 0).length +
      B.filter((p) => w.x * (p.x - mid.x) + w.y * (p.y - mid.y) > 0).length;
    check(
      "linear-discriminant-analysis: wの向きがSw⁻¹(μB−μA)と一致し、正解数が再計算と一致",
      ratioOk && num(frames.at(-1).description, /正解 (\d+)\//) === correct,
    );
  }
  {
    // データセットの点と形(■=1, ●=0)から勾配降下を独立に再実行
    const data = ptsOf("logistic-regression").map((p) => ({ p, y: p.shape === "square" ? 1 : 0 }));
    let w = { x: 0, y: 0 };
    let b = 0;
    const sig = (z) => 1 / (1 + Math.exp(-z));
    for (let epoch = 0; epoch < G2.LOGREG_EPOCHS; epoch++) {
      let gx = 0, gy = 0, gb = 0;
      data.forEach(({ p, y }) => {
        const pr = sig(w.x * (p.x - 5) + w.y * (p.y - 5) + b);
        gx += (pr - y) * (p.x - 5);
        gy += (pr - y) * (p.y - 5);
        gb += pr - y;
      });
      w = { x: w.x - (G2.LOGREG_LR * gx) / data.length, y: w.y - (G2.LOGREG_LR * gy) / data.length };
      b -= (G2.LOGREG_LR * gb) / data.length;
    }
    const loss =
      data.reduce((s, { p, y }) => {
        const pr = sig(w.x * (p.x - 5) + w.y * (p.y - 5) + b);
        return s - (y * Math.log(pr) + (1 - y) * Math.log(1 - pr));
      }, 0) / data.length;
    const desc = lastDesc("logistic-regression");
    check(
      "logistic-regression: 最終損失が独立な勾配降下の再実行と一致",
      near(num(desc, /損失 ([\d.]+)/), loss, 0.001) &&
        near(num(desc, /w=\((-?[\d.]+),/), w.x, 0.001),
    );
  }

  section("geometry-2: ミンコフスキー和・モーションマッチング・最近傍TSP・NSW");
  {
    const sums = [];
    G2.MINK_A.forEach((a) => G2.MINK_B.forEach((b) => sums.push({ x: a.x + b.x, y: a.y + b.y })));
    // 全ペア和の凸包(単調チェーン)
    const sorted = [...sums].sort((p, q) => p.x - q.x || p.y - q.y);
    const cross = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
    const lower = [];
    for (const p of sorted) {
      while (lower.length >= 2 && cross(lower.at(-2), lower.at(-1), p) <= 0) lower.pop();
      lower.push(p);
    }
    const upper = [];
    for (const p of [...sorted].reverse()) {
      while (upper.length >= 2 && cross(upper.at(-2), upper.at(-1), p) <= 0) upper.pop();
      upper.push(p);
    }
    const hull = [...lower.slice(0, -1), ...upper.slice(0, -1)];
    const area =
      Math.abs(hull.reduce((s, p, i) => s + p.x * hull[(i + 1) % hull.length].y - hull[(i + 1) % hull.length].x * p.y, 0)) / 2;
    const desc = lastDesc("minkowski-sum");
    check(
      "minkowski-sum: 面積と頂点数が全ペア和の凸包と一致",
      near(num(desc, /面積 ([\d.]+)/), area) && num(desc, /は (\d+) 角形/) === hull.length,
    );
  }
  {
    const pts = ptsOf("motion-matching").filter((p) => p.id.startsWith("M"));
    const ok = G2.MM_QUERIES.every((q, qi) => {
      const best = [...pts].sort((a, b) => dist(a, q) - dist(b, q))[0];
      const m = /^M(\d+)_(\d+)$/.exec(best.id);
      return lastDesc("motion-matching").includes(`クエリ${qi + 1}はクリップ${m[1]}の${m[2]}番目`);
    });
    check("motion-matching: 両クエリのマッチ先が総当たり最近傍と一致", ok);
  }
  {
    const cities = G2.NNTSP_CITIES;
    const visited = [0];
    let total = 0;
    while (visited.length < cities.length) {
      const cur = visited.at(-1);
      const nxt = cities
        .map((p, i) => ({ i, d: dist(cities[cur], p) }))
        .filter(({ i }) => !visited.includes(i))
        .sort((a, b) => a.d - b.d)[0];
      total += nxt.d;
      visited.push(nxt.i);
    }
    total += dist(cities[visited.at(-1)], cities[0]);
    const desc = lastDesc("nearest-neighbor-tsp-greedy");
    check(
      "nearest-neighbor-tsp-greedy: 巡回路と総長が独立な貪欲実行と一致",
      desc.includes(`巡回路 ${visited.join("→")}→0`) && near(num(desc, /総長 ([\d.]+)/), total),
    );
  }
  {
    const last = VIZ["nsg-navigable-small-world-graph"]().at(-1);
    const pts = ptsOf("nsg-navigable-small-world-graph").filter((p) => p.id.startsWith("P"));
    const brute = [...pts].sort((a, b) => dist(a, G2.NSW_QUERY) - dist(b, G2.NSW_QUERY))[0];
    // 最終フレームの辺でグラフが連結していること
    const adj = new Map(pts.map((p) => [p.id, []]));
    last.segments.forEach((s) => {
      if (adj.has(s.from) && adj.has(s.to)) {
        adj.get(s.from).push(s.to);
        adj.get(s.to).push(s.from);
      }
    });
    const seen = new Set(["P0"]);
    const stack = ["P0"];
    while (stack.length) {
      const cur = stack.pop();
      adj.get(cur).forEach((n) => {
        if (!seen.has(n)) {
          seen.add(n);
          stack.push(n);
        }
      });
    }
    const pathIds = [...last.description.matchAll(/P\d+/g)].map((m) => m[0]);
    check(
      "nsg-navigable-small-world-graph: グラフが連結で、到達点が総当たり最近傍と一致",
      seen.size === pts.length && last.pointStates[brute.id] === "hull" && pathIds.length >= 3,
    );
  }

  section("geometry-2: NSGA-II・LSH・パーティクルフィルタ・ポアソン・靴ひも");
  {
    const pop = ptsOf("nsga-ii");
    const dominates = (a, b) => a.x <= b.x && a.y <= b.y && (a.x < b.x || a.y < b.y);
    const fronts = [];
    let rest = pop.map((_, i) => i);
    while (rest.length) {
      const front = rest.filter((i) => !rest.some((j) => j !== i && dominates(pop[j], pop[i])));
      fronts.push(front);
      rest = rest.filter((i) => !front.includes(i));
    }
    const desc = lastDesc("nsga-ii");
    const selected = [...desc.matchAll(/I(\d+)/g)].map((m) => Number(m[1]));
    // 選ばれた個体は、選ばれなかった個体よりフロントが上位か同順位のはず
    const rankOf = (i) => fronts.findIndex((f) => f.includes(i));
    const ok =
      selected.length === G2.NSGA_N &&
      new Set(selected).size === G2.NSGA_N &&
      fronts[0].every((i) => selected.includes(i)) &&
      selected.every((i) => pop.every((_, j) => selected.includes(j) || rankOf(i) <= rankOf(j)));
    check("nsga-ii: 次世代が非優越ソートの順序を守り、第1フロントを全て含む", ok);
  }
  {
    const frames = VIZ["p-stable-lsh"]();
    const first = frames[0].description;
    const a = { x: num(first, /a=\((-?[\d.]+),/), y: num(first, /a=\(-?[\d.]+, (-?[\d.]+)\)/) };
    const b = num(first, /b=([\d.]+)/);
    const hash = (p) => Math.floor((a.x * p.x + a.y * p.y + b) / G2.LSH_W);
    const qHash = hash(G2.LSH_QUERY);
    const pts = ptsOf("p-stable-lsh").filter((p) => p.id.startsWith("P"));
    const bucket = pts.filter((p) => hash(p) === qHash).map((p) => p.id);
    const shownBucket = Object.entries(frames[2].pointStates)
      .filter(([, s]) => s === "hull")
      .map(([id]) => id);
    const brute = [...pts].sort((p, q) => dist(p, G2.LSH_QUERY) - dist(q, G2.LSH_QUERY))[0];
    check(
      "p-stable-lsh: バケット所属がハッシュ定義式の再計算と一致(丸め許容)し、真の最近傍の距離が正しい",
      shownBucket.every((id) => bucket.includes(id)) &&
        near(num(frames.at(-1).description, /真の最近傍は P\d+\(距離 ([\d.]+)\)/), dist(brute, G2.LSH_QUERY)),
    );
  }
  {
    const frames = VIZ["particle-filter"]();
    const lastT = G2.PF_TRUE_PATH.length - 1;
    const est = ptById("particle-filter", `EST${lastT}`);
    const err = dist(est, G2.PF_TRUE_PATH[lastT]);
    const spread = (t) => {
      const ps = ptsOf("particle-filter").filter((p) => p.id.endsWith(`_${t}`));
      const mx = ps.reduce((s, p) => s + p.x, 0) / ps.length;
      const my = ps.reduce((s, p) => s + p.y, 0) / ps.length;
      return Math.sqrt(ps.reduce((s, p) => s + (p.x - mx) ** 2 + (p.y - my) ** 2, 0) / ps.length);
    };
    check(
      "particle-filter: 推定誤差が説明と一致して小さく、粒子は初期より集中する",
      near(num(frames.at(-1).description, /誤差 ([\d.]+)/), err, 0.001) &&
        err < 0.5 &&
        spread(lastT) < spread(0) &&
        ptsOf("particle-filter").filter((p) => p.id.endsWith(`_${lastT}`)).length === G2.PF_PARTICLES,
    );
  }
  {
    const accepted = ptsOf("poisson-disk-sampling").filter((p) => p.id.startsWith("P"));
    let minD = Infinity;
    accepted.forEach((p, i) =>
      accepted.forEach((q, j) => {
        if (j > i) minD = Math.min(minD, dist(p, q));
      }),
    );
    check(
      "poisson-disk-sampling: 全点対の距離がr以上で、点数が説明と一致し、領域内にある",
      minD >= G2.POISSON_R - 1e-9 &&
        num(lastDesc("poisson-disk-sampling"), /(\d+)点を生成/) === accepted.length &&
        accepted.every((p) => p.x >= 0 && p.x <= 10 && p.y >= 0 && p.y <= 10),
    );
  }
  {
    const poly = G2.SHOELACE_POLY;
    // V0 からの扇形分割で面積を独立に求める
    let fan = 0;
    for (let i = 1; i + 1 < poly.length; i++) {
      const a = poly[i];
      const b = poly[i + 1];
      fan += ((a.x - poly[0].x) * (b.y - poly[0].y) - (b.x - poly[0].x) * (a.y - poly[0].y)) / 2;
    }
    check(
      "polygon-area-shoelace-formula: 面積が扇形分割による独立計算と一致",
      near(num(lastDesc("polygon-area-shoelace-formula"), /= ([\d.]+)。/), fan, 1e-9),
    );
  }
}
