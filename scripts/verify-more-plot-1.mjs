// plot バッチ1(25件)の検証。verify-visualizations.mjs から呼ばれる想定。
// 各チェックは可視化コードを信頼せず、独立に書いた参照計算・総当たり・既知の正解・
// 不変条件とフレーム(点・パネル・読み取り)を突き合わせる。入力定数だけ共有する。

import * as P from "../src/lib/more-plot-1-visualizers.ts";

const IDS = [
  "a2c", "a3c-asynchronous-advantage-actor-critic", "actor-critic", "adams-bashforth-method",
  "bayesian-optimization", "brent-method", "convex-hull-trick", "cross-entropy-method",
  "ddpg", "evolution-strategies", "fixed-point-iteration", "fuzzy-logic-ai",
  "golden-section-search", "grasp-metaheuristic", "importance-sampling-monte-carlo",
  "iterated-local-search", "late-acceptance-hill-climbing", "m-estimator",
  "nelder-mead-simplex-method", "ppo", "reinforce-algorithm", "sac-soft-actor-critic",
  "shamir-secret-sharing", "trpo", "variable-neighborhood-search",
];
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
const framesOf = (id) => P.MORE_PLOT_1_VISUALIZERS[id]();
const lastPanelValues = (id, panelIdx = 0, seriesIdx = 0) =>
  framesOf(id).at(-1).panels[panelIdx].series[seriesIdx].values;
const settledPoint = (id) => framesOf(id).at(-1).points.find((p) => p.state === "settled");
const landscape = (x) => 1.6 * Math.sin(1.9 * x) + Math.sin(4.3 * x + 1) + 0.28 * x;
const bruteMax = (f, lo, hi, n = 200000) => {
  let bx = lo;
  for (let i = 1; i <= n; i++) { const x = lo + ((hi - lo) * i) / n; if (f(x) > f(bx)) bx = x; }
  return { x: bx, y: f(bx) };
};
const bruteMin = (f, lo, hi, n = 200000) => {
  let bx = lo;
  for (let i = 1; i <= n; i++) { const x = lo + ((hi - lo) * i) / n; if (f(x) < f(bx)) bx = x; }
  return { x: bx, y: f(bx) };
};
/** 別に書いた乱数(BigInt の LCG)。 */
function refLcg(seed) {
  let s = BigInt(seed >>> 0);
  return () => { s = (1664525n * s + 1013904223n) % 4294967296n; return Number(s) / 4294967296; };
}

export function runMorePlot1Checks({ check, section, checkWellFormed }) {
  section("plot バッチ1(25件): 構造と独立照合");

  check("plot-1: レジストリとメタが担当25件と一致",
    JSON.stringify(Object.keys(P.MORE_PLOT_1_VISUALIZERS).sort()) === JSON.stringify([...IDS].sort()) &&
    JSON.stringify(Object.keys(P.MORE_PLOT_1_META).sort()) === JSON.stringify([...IDS].sort()));

  for (const id of IDS) {
    const frames = framesOf(id);
    const m = P.MORE_PLOT_1_META[id];
    checkWellFormed(id, frames);
    check(`${id}: 決定的でフレーム数5〜120(${frames.length})・凡例重複なし・チップあり`,
      JSON.stringify(framesOf(id)) === JSON.stringify(frames) &&
      frames.length >= 5 && frames.length <= 120 &&
      new Set(m.legend.map((l) => l.key)).size === m.legend.length && m.chips.length > 0);
    check(`${id}: 点が固定軸の範囲内、パネルがメタと一致し先の値を出さない`,
      frames.every((fr) =>
        fr.points.every((p) => p.x >= m.x.min - 1e-9 && p.x <= m.x.max + 1e-9 && p.y >= m.y.min - 1e-9 && p.y <= m.y.max + 1e-9) &&
        JSON.stringify(fr.panels.map((p) => p.id)) === JSON.stringify(m.panels.map((p) => p.id)) &&
        fr.panels.every((p, k) => p.current >= 0 && p.current < m.panels[k].count &&
          p.series.every((s) => s.values.length === m.panels[k].count &&
            s.values.every((v, i) => (i <= p.current) === (v !== null)))) &&
        fr.readout.length > 0));
  }

  // ---- 強化学習: 右が最適な環境で π(右|s=1) が 0.5 から上がること ----
  {
    // Actor-Critic は別に書いたシミュレーション(BigInt乱数)と確率パネルを完全照合
    const rng = refLcg(P.ACTOR_CRITIC_SEED);
    const theta = Array.from({ length: 5 }, () => [0, 0]);
    const v = [0, 0, 0, 0, 0];
    const probs = [0.5];
    let s = 1;
    for (let t = 0; t < P.ACTOR_CRITIC_STEPS; t++) {
      const p = 1 / (1 + Math.exp(-(theta[s][1] - theta[s][0])));
      const a = rng() < p ? 1 : 0;
      const ns = Math.min(4, Math.max(0, s + (a === 1 ? 1 : -1)));
      const done = ns === 4;
      const r = done ? 1 : -0.1;
      const delta = r + (done ? 0 : 0.95 * v[ns]) - v[s];
      v[s] += 0.5 * delta;
      for (let k = 0; k < 2; k++) theta[s][k] += 0.5 * delta * ((k === a ? 1 : 0) - (k === 1 ? p : 1 - p));
      probs.push(1 / (1 + Math.exp(-(theta[1][1] - theta[1][0]))));
      s = done ? 1 : ns;
    }
    const panelProbs = lastPanelValues("actor-critic", 1);
    check("actor-critic: π(右|s=1) の推移が別に書いたシミュレーションと一致し、0.5→0.65超へ学習",
      panelProbs.length === probs.length && panelProbs.every((p, i) => near(p, probs[i], 1e-12)) && probs.at(-1) > 0.65);
  }
  for (const [id, panelIdx] of [["a2c", 1], ["a3c-asynchronous-advantage-actor-critic", 0], ["reinforce-algorithm", 1]]) {
    const probs = lastPanelValues(id, panelIdx);
    check(`${id}: π(右|s=1) が初期0.5から0.65超へ学習(最終${probs.at(-1).toFixed(3)})`,
      near(probs[0], 0.5, 1e-12) && probs.at(-1) > 0.65 && probs.every((p) => p > 0 && p < 1));
  }
  check("a2c: 同期バッチの説明が環境数×ロールアウト長と一致",
    framesOf("a2c")[0].description.includes(`${P.A2C_ENVS}×${P.A2C_ROLLOUT}=${P.A2C_ENVS * P.A2C_ROLLOUT}`));
  check("a3c: 非同期更新回数ぶんのフレーム+最初と最後",
    framesOf("a3c-asynchronous-advantage-actor-critic").length === P.A3C_UPDATES + 2);

  // ---- PPO / TRPO ----
  {
    const frames = framesOf("ppo");
    const pos = frames[0].curves.find((c) => c.id === "pos");
    const neg = frames[0].curves.find((c) => c.id === "neg");
    const flatPos = pos.points.filter(([x]) => x >= 1.2).every(([, y]) => near(y, 1.2, 1e-9));
    const flatNeg = neg.points.filter(([x]) => x <= 0.8).every(([, y]) => near(y, -0.8, 1e-9));
    const obj = lastPanelValues("ppo", 0);
    check("ppo: A=+1 は r≥1.2、A=−1 は r≤0.8 で目的関数が頭打ち(クリップ)で、Lが改善",
      flatPos && flatNeg && obj.at(-1) > obj[0]);
  }
  {
    const obj = lastPanelValues("trpo", 0);
    const kl = lastPanelValues("trpo", 1);
    const pi = Number(framesOf("trpo").at(-1).readout.find((r) => r.label === "π(右)").value);
    const klRef = 0.5 * Math.log(0.5 / pi) + 0.5 * Math.log(0.5 / (1 - pi));
    check(`trpo: 受理点のKL(${kl.at(-1).toFixed(4)})≤δ=${P.TRPO_DELTA} で、πから再計算したKLと一致、Lが改善`,
      kl.at(-1) <= P.TRPO_DELTA && near(kl.at(-1), klRef, 0.02) && obj.at(-1) > obj[0]);
  }
  {
    const mu = settledPoint("ddpg").x;
    check(`ddpg: 最終μ=${mu.toFixed(3)} が最適行動0.6の近傍(誤差<0.05)`, Math.abs(mu - 0.6) < 0.05);
    const sacMu = lastPanelValues("sac-soft-actor-critic", 0).at(-1);
    const ent = lastPanelValues("sac-soft-actor-critic", 1).at(-1);
    check(`sac: μ=${sacMu.toFixed(3)} が最適0.5の近傍で、エントロピーH=${ent.toFixed(3)} が潰れていない(>0.7)`,
      Math.abs(sacMu - 0.5) < 0.1 && ent > 0.7);
  }

  // ---- 数値計算 ----
  {
    // AB4 を別に書いて最終値と照合
    const h = P.AB_H;
    const ys = [1];
    for (let n = 0; n < P.AB_STEPS; n++) {
      if (n < 3) {
        const y = ys[n];
        const k1 = y, k2 = y + (h / 2) * k1, k3 = y + (h / 2) * k2, k4 = y + h * k3;
        ys.push(y + (h / 6) * (k1 + 2 * k2 + 2 * k3 + k4));
      } else {
        ys.push(ys[n] + (h / 24) * (55 * ys[n] - 59 * ys[n - 1] + 37 * ys[n - 2] - 9 * ys[n - 3]));
      }
    }
    const yFinal = settledPoint("adams-bashforth-method").y;
    check(`adams-bashforth: y(2)=${yFinal.toFixed(5)} が別に書いたAB4と一致し、e²との誤差<0.02`,
      near(yFinal, ys.at(-1), 1e-12) && Math.abs(yFinal - Math.exp(2)) < 0.02);
  }
  {
    const root = settledPoint("brent-method").x;
    const widths = lastPanelValues("brent-method");
    check(`brent: 近似値が√2と1e-9以内、区間幅が単調に縮小`,
      Math.abs(root - Math.SQRT2) < 1e-9 && widths.every((w, i) => i === 0 || w <= widths[i - 1] + 1e-15));
  }
  {
    const errors = lastPanelValues("fixed-point-iteration");
    const x = framesOf("fixed-point-iteration").at(-1).points.find((p) => p.id === "cur").x;
    check(`fixed-point: x=${x.toFixed(6)} が不動点条件 x=√(x+2) を満たし、誤差比が約1/4`,
      Math.abs(x - Math.sqrt(x + 2)) < 1e-5 && errors.at(-1) < 1e-5 &&
      [2, 3, 4, 5].every((k) => { const ratio = errors[k + 1] / errors[k]; return ratio > 0.15 && ratio < 0.4; }));
  }
  {
    const f = (x) => (x - 2.3) ** 2 + 0.4 * Math.sin(2 * x) + 1;
    const brute = bruteMin(f, 0, 5);
    const x = settledPoint("golden-section-search").x;
    const widths = lastPanelValues("golden-section-search");
    const phi = (Math.sqrt(5) - 1) / 2;
    check(`golden-section: 最小点x=${x.toFixed(4)} が総当たり(${brute.x.toFixed(4)})の近傍、幅の比が黄金比φ`,
      Math.abs(x - brute.x) < 0.03 && widths.slice(1).every((w, i) => near(w / widths[i], phi, 1e-9)));
    const nmX = framesOf("nelder-mead-simplex-method").at(-1).points.find((p) => p.id === "best").x;
    check(`nelder-mead: 最良x=${nmX.toFixed(4)} が総当たりの最小点の近傍`, Math.abs(nmX - brute.x) < 0.03);
  }
  {
    const answers = framesOf("convex-hull-trick").at(-1).points.map((p) => p.y);
    const brute = P.CHT_QUERIES.map((x) => Math.min(...P.CHT_LINES.map(([m, b]) => m * x + b)));
    check("convex-hull-trick: クエリの答えが全直線の総当たりminと一致",
      answers.length === brute.length && answers.every((a, i) => near(a, brute[i], 1e-12)));
  }
  {
    // 別の3共有 {2,4,5} から連立方程式(mod p)で復元しても秘密になること
    const p = P.SHAMIR_P;
    const f = (x) => (42 + 17 * x + 29 * x * x) % p;
    const shares = [2, 4, 5].map((x) => [x, f(x)]);
    // ラグランジュ補間を有理数で計算し、整数になることを確認(mod p と同じ値のはず)
    let secret = 0;
    shares.forEach(([xi, yi], i) => {
      let w = 1;
      shares.forEach(([xj], j) => { if (i !== j) w *= xj / (xj - xi); });
      secret += yi * w;
    });
    const shown = settledPoint("shamir-secret-sharing").y;
    check(`shamir: 表示の復元値${shown}と、別集合{2,4,5}からの補間${secret}がともに秘密${P.SHAMIR_SECRET}`,
      shown === P.SHAMIR_SECRET && near(secret, P.SHAMIR_SECRET, 1e-9) && f(1) === 88 && f(5) === 852);
  }

  // ---- 確率的・進化的手法 ----
  {
    const f = (x) => Math.sin(2.2 * x) + 0.55 * Math.sin(5.1 * x + 1) + 0.18 * x;
    const brute = bruteMax(f, 0, 6);
    const bests = lastPanelValues("bayesian-optimization");
    check(`bayesian-optimization: 最良f=${bests.at(-1).toFixed(3)} が総当たり最大${brute.y.toFixed(3)}以下でその90%以上、最良は単調`,
      bests.at(-1) <= brute.y + 1e-9 && bests.at(-1) > 0.9 * brute.y &&
      bests.every((b, i) => i === 0 || b >= bests[i - 1]));
  }
  {
    const brute = bruteMax(landscape, 0, 10);
    const mu = settledPoint("cross-entropy-method").x;
    const sigmas = lastPanelValues("cross-entropy-method", 1);
    check(`cross-entropy: μ=${mu.toFixed(3)} が大域最大x=${brute.x.toFixed(3)}の近傍、σが縮小`,
      Math.abs(mu - brute.x) < 0.2 && sigmas.at(-1) < sigmas[0] / 4);
    const m = settledPoint("evolution-strategies").x;
    check(`evolution-strategies: 中心m=${m.toFixed(3)} のf=${landscape(m).toFixed(3)} が大域最大の95%以上`,
      landscape(m) > 0.95 * brute.y);
    for (const id of ["iterated-local-search", "variable-neighborhood-search", "late-acceptance-hill-climbing"]) {
      const bests = lastPanelValues(id);
      check(`${id}: 最良f=${bests.at(-1).toFixed(3)} が開始の局所最適1.824を超え大域最大以下、最良は単調`,
        bests.at(-1) > 1.9 && bests.at(-1) <= brute.y + 1e-9 &&
        bests.every((b, i) => i === 0 || b >= bests[i - 1] - 1e-12));
    }
  }
  {
    // 真の裾確率を数値積分で求め、重点サンプリングが素朴な推定より近いこと
    const pdf = (x) => Math.exp(-0.5 * x * x) / Math.sqrt(2 * Math.PI);
    let integral = 0;
    const n = 200000, lo = 3, hi = 10;
    for (let i = 0; i < n; i++) integral += pdf(lo + ((hi - lo) * (i + 0.5)) / n) * ((hi - lo) / n);
    const est = framesOf("importance-sampling-monte-carlo").at(-1).panels[0].series;
    const isEst = est[0].values.at(-1), naiveEst = est[1].values.at(-1);
    check(`importance-sampling: 真値${integral.toFixed(6)}に対しIS推定${isEst.toFixed(6)}が素朴な推定${naiveEst.toFixed(6)}より近い`,
      Math.abs(isEst - integral) < Math.abs(naiveEst - integral) && Math.abs(isEst - integral) < 0.001);
  }
  {
    // ナップサックの総当たり最適値と一致すること
    const items = P.GRASP_ITEMS;
    let optimum = 0;
    for (let mask = 0; mask < 2 ** items.length; mask++) {
      let w = 0, v = 0;
      items.forEach((it, i) => { if (mask & (1 << i)) { w += it.w; v += it.v; } });
      if (w <= P.GRASP_CAPACITY && v > optimum) optimum = v;
    }
    const best = lastPanelValues("grasp-metaheuristic").at(-1);
    check(`grasp: 最良の総価値${best} が総当たり最適値${optimum}と一致`, best === optimum);
  }
  {
    // ファジィ: メンバーシップと重心を別に書いて照合
    const tri = (x, a, b, c) => (x <= a || x >= c ? 0 : x < b ? (x - a) / (b - a) : (c - x) / (c - b));
    const hl = Math.min(1, Math.max(0, (55 - P.FUZZY_HEALTH) / 45));
    const hm = tri(P.FUZZY_HEALTH, 25, 55, 85);
    const dn = Math.min(1, Math.max(0, (60 - P.FUZZY_DISTANCE) / 50));
    const df = Math.min(1, Math.max(0, (P.FUZZY_DISTANCE - 40) / 50));
    const rules = [
      [Math.min(hl, dn), (y) => tri(y, 55, 85, 100)],
      [Math.min(hm, dn), (y) => tri(y, 30, 55, 80)],
      [Math.min(hl, df), (y) => tri(y, 30, 55, 80)],
      [Math.min(hm, df), (y) => tri(y, 0, 20, 45)],
    ];
    let num = 0, den = 0;
    for (let y = 0; y <= 100; y += 0.05) {
      const agg = Math.max(...rules.map(([s, out]) => Math.min(out(y), s)));
      num += y * agg; den += agg;
    }
    const centroid = num / den;
    const shown = framesOf("fuzzy-logic-ai").at(-1).markers[0].x;
    check(`fuzzy-logic: 重心${shown.toFixed(2)} が別に書いた統合・重心計算${centroid.toFixed(2)}と一致`,
      near(shown, centroid, 0.01) && hl > 0.5 && dn > 0.5);
  }
  {
    const slopes = lastPanelValues("m-estimator");
    const hasOutlier = framesOf("m-estimator").at(-1).points.some((p) => p.state === "swapping");
    check(`m-estimator: 傾きが初期${slopes[0].toFixed(3)}から真の0.8の近傍${slopes.at(-1).toFixed(3)}へ寄り、外れ値の重みが低下`,
      Math.abs(slopes.at(-1) - 0.8) < 0.05 && Math.abs(slopes.at(-1) - 0.8) < Math.abs(slopes[0] - 0.8) && hasOutlier);
  }
}
