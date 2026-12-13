// zukan4 バッチb10(plot型、最適化・強化学習20件)の検証。
// verify-visualizations.mjs から呼ばれる想定。各チェックは可視化コードを信頼せず、
// 独立に書いた参照計算・総当たり・既知の正解・不変条件とフレームを突き合わせる。
// 入力定数だけ共有する。

import * as P from "../src/lib/zukan4-b10-visualizers.ts";

const IDS = [
  "nadam-optimizer", "adamw-optimizer", "amsgrad-optimizer", "adadelta-optimizer",
  "lookahead-optimizer", "lbfgs-optimization", "levenberg-marquardt-algorithm",
  "gauss-newton-method", "trust-region-dogleg", "armijo-backtracking-line-search",
  "barzilai-borwein-method", "basinhopping-optimization", "map-elites-quality-diversity",
  "novelty-search", "epsilon-greedy-exploration", "exp3-bandit-algorithm",
  "multiplicative-weights-update", "mirror-descent", "gaussian-process-regression",
  "expected-improvement-acquisition",
];
const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
const framesOf = (id) => P.ZUKAN4_B10_VISUALIZERS[id]();
const lastPanel = (id, panelIdx = 0, seriesIdx = 0) =>
  framesOf(id).at(-1).panels[panelIdx].series[seriesIdx].values;
const settledPoint = (id) => framesOf(id).at(-1).points.find((p) => p.state === "settled");
const readout = (id, label) =>
  Number(framesOf(id).at(-1).readout.find((r) => r.label === label).value);
const monotonic = (xs, dir = 1) =>
  xs.every((v, i) => i === 0 || dir * (v - xs[i - 1]) >= -1e-12);
const objF = (x) => (x - 1.8) ** 2 + 0.3 * Math.sin(2 * x);

export function runZukan4B10Checks({ check, section, checkWellFormed }) {
  section("zukan4 b10(plot型・最適化/強化学習20件): 構造と独立照合");

  check("b10: レジストリとメタが担当20件と一致",
    JSON.stringify(Object.keys(P.ZUKAN4_B10_VISUALIZERS).sort()) === JSON.stringify([...IDS].sort()) &&
    JSON.stringify(Object.keys(P.ZUKAN4_B10_META).sort()) === JSON.stringify([...IDS].sort()));

  for (const id of IDS) {
    const frames = framesOf(id);
    const m = P.ZUKAN4_B10_META[id];
    checkWellFormed(id, frames);
    check(`${id}: 決定的でフレーム数5〜120(${frames.length})・凡例重複なし・チップあり・説明非空`,
      JSON.stringify(framesOf(id)) === JSON.stringify(frames) &&
      frames.length >= 5 && frames.length <= 120 &&
      frames.every((fr) => fr.description.length > 0) &&
      new Set(m.legend.map((l) => l.key)).size === m.legend.length && m.chips.length > 0);
    check(`${id}: 点が固定軸の範囲内、パネルがメタと一致し先の値を出さない`,
      frames.every((fr) =>
        fr.points.every((p) => p.x >= m.x.min - 1e-9 && p.x <= m.x.max + 1e-9 &&
          p.y >= m.y.min - 1e-9 && p.y <= m.y.max + 1e-9) &&
        JSON.stringify(fr.panels.map((p) => p.id)) === JSON.stringify(m.panels.map((p) => p.id)) &&
        fr.panels.every((p, k) => p.current >= 0 && p.current < m.panels[k].count &&
          p.series.every((s) => s.values.length === m.panels[k].count &&
            s.values.every((v, i) => (i <= p.current) === (v !== null)))) &&
        fr.readout.length > 0));
  }

  // ---- 1次元勾配系: 最小点 x≈2.0(f≈−0.187)への到達を総当たりと照合 ----
  {
    let bx = -3;
    for (let i = 0; i <= 200000; i++) {
      const x = -3 + (6.4 * i) / 200000;
      if (objF(x) < objF(bx)) bx = x;
    }
    check(`共通目的関数: 総当たり最小点 x=${bx.toFixed(3)}、f=${objF(bx).toFixed(4)} が想定どおり`,
      Math.abs(bx - 2.0) < 0.01 && Math.abs(objF(bx) + 0.187) < 0.001);
    const ranges = {
      "nadam-optimizer": [1.85, 2.05],
      "adamw-optimizer": [1.6, 1.9],
      "amsgrad-optimizer": [1.65, 1.95],
      "adadelta-optimizer": [1.8, 2.05],
      "lookahead-optimizer": [1.9, 2.05],
    };
    for (const [id, [lo, hi]] of Object.entries(ranges)) {
      const x = settledPoint(id).x;
      const fs = lastPanel(id);
      check(`${id}: 最終 x=${x.toFixed(3)} が期待範囲[${lo}, ${hi}]で、fパネル末尾が再計算と一致し開始より改善`,
        x >= lo && x <= hi && near(fs.at(-1), objF(x), 1e-9) && fs.at(-1) < fs[0]);
    }
    const denoms = lastPanel("amsgrad-optimizer", 1).slice(1);
    check("amsgrad: 分母の系列が正で、過去最大保持により急落しない",
      denoms.every((d) => d > 0) && denoms.at(-1) > 0.5 * Math.max(...denoms));
    const decays = lastPanel("adamw-optimizer", 1);
    check("adamw: 減衰量 αλx の符号が x の符号と一致する(後半は正)",
      decays.at(-1) > 0 && decays[1] < 0);
  }

  // ---- 2次元軌跡系 ----
  {
    const p = settledPoint("lbfgs-optimization");
    const fs = lastPanel("lbfgs-optimization");
    check(`lbfgs: 最終点(${p.x.toFixed(4)}, ${p.y.toFixed(4)})が最適(1,1)の近傍で、fが単調減少して1e-9未満`,
      Math.abs(p.x - 1) < 1e-3 && Math.abs(p.y - 1) < 1e-3 &&
      fs.every((v, i) => i === 0 || v <= fs[i - 1] + 1e-9) && fs.at(-1) < 1e-9);
    const d = settledPoint("trust-region-dogleg");
    const dfs = lastPanel("trust-region-dogleg");
    const deltas = lastPanel("trust-region-dogleg", 1);
    const hasRejection = framesOf("trust-region-dogleg")
      .some((fr) => fr.points.some((pt) => pt.state === "swapping"));
    check(`dogleg: 最終点が最適(1,1)の近傍、f<1e-8、Δは常に正で却下ステップが存在する`,
      Math.abs(d.x - 1) < 1e-3 && Math.abs(d.y - 1) < 1e-3 && dfs.at(-1) < 1e-8 &&
      deltas.every((v) => v > 0) && hasRejection);
    const bb = settledPoint("barzilai-borwein-method");
    const bbFs = lastPanel("barzilai-borwein-method");
    const alphas = lastPanel("barzilai-borwein-method", 1);
    check(`bb: 最終点が最適(0,0)の近傍、歩幅αは正の範囲、fは非単調に増える局面がある`,
      Math.abs(bb.x) < 0.01 && Math.abs(bb.y) < 0.01 &&
      alphas.every((a) => a > 0 && a <= 5) &&
      bbFs.some((v, i) => i > 0 && v > bbFs[i - 1]) && bbFs.at(-1) < 1e-6);
  }
  {
    // 当てはめ: 格子探索の総当たり最適と残差二乗和を照合
    const cost = (a, b) => P.FIT_DATA.reduce((s, [x, y]) => s + (a * Math.exp(b * x) - y) ** 2, 0);
    let bestCost = Infinity;
    for (let a = 1.8; a <= 2.2; a += 0.001) {
      for (let b = -0.85; b <= -0.55; b += 0.001) bestCost = Math.min(bestCost, cost(a, b));
    }
    for (const id of ["gauss-newton-method", "levenberg-marquardt-algorithm"]) {
      const p = framesOf(id).at(-1).points.find((pt) => pt.id === "cur");
      const costs = lastPanel(id);
      check(`${id}: 最終(a,b)=(${p.x.toFixed(3)}, ${p.y.toFixed(3)})の残差二乗和が総当たり最適以下+誤差で単調減少`,
        cost(p.x, p.y) <= bestCost + 1e-6 && near(costs.at(-1), cost(p.x, p.y), 1e-9) &&
        monotonic(costs, -1));
    }
    const lambdas = lastPanel("levenberg-marquardt-algorithm", 1);
    check("lm: λは常に正で、最終的には初期値より小さい(加速側へ寄る)",
      lambdas.every((v) => v > 0) && lambdas.at(-1) < lambdas[0]);
  }
  {
    // Armijo: 受理αは条件を満たし、1つ前の試行αは満たさないことを独立に確認
    const phi = (alpha) => (alpha * 32 - 2) ** 4;
    const rhs = (alpha) => 16 + P.ARMIJO_C * alpha * -1024;
    const accepted = readout("armijo-backtracking-line-search", "受理 α");
    check(`armijo: 受理α=${accepted}は十分減少条件を満たし、2倍のα=${accepted * 2}は満たさない`,
      phi(accepted) <= rhs(accepted) && phi(accepted * 2) > rhs(accepted * 2) &&
      near(accepted, 0.0625, 1e-12));
  }

  // ---- 確率的探索 ----
  {
    const land = (x) => 0.04 * (x - 7.5) ** 2 - 1.2 * Math.sin(1.7 * x) - 0.5 * Math.sin(4.1 * x);
    let brute = Infinity;
    for (let i = 0; i <= 200000; i++) brute = Math.min(brute, land((10 * i) / 200000));
    const bests = lastPanel("basinhopping-optimization", 0, 0);
    const best = settledPoint("basinhopping-optimization");
    check(`basinhopping: 最良f=${bests.at(-1).toFixed(3)}が単調減少し、総当たり大域最小${brute.toFixed(3)}の0.1以内`,
      monotonic(bests, -1) && bests.at(-1) <= brute + 0.1 &&
      near(land(best.x), bests.at(-1), 1e-9));
  }
  {
    const fitness = (x) => Math.sin(1.9 * x) + 0.6 * Math.sin(4.3 * x + 1) + 0.15 * x;
    const elites = framesOf("map-elites-quality-diversity").at(-1).points;
    const filled = lastPanel("map-elites-quality-diversity", 0);
    const bests = lastPanel("map-elites-quality-diversity", 1);
    const inBin = elites.every((p) => {
      const bin = Number(p.label.replace("ビン", ""));
      return p.x >= bin && p.x <= bin + 1 && near(p.y, fitness(p.x), 1e-9);
    });
    check(`map-elites: エリート${elites.length}個が各ビン内にあり適応度が再計算と一致、充填数と最良値が単調`,
      elites.length === filled.at(-1) && inBin &&
      monotonic(filled) && monotonic(bests) && bests.at(-1) > 2.5);
  }
  {
    const arch = lastPanel("novelty-search", 0);
    const meanNov = lastPanel("novelty-search", 1);
    const finalArchive = framesOf("novelty-search").at(-1).points
      .filter((p) => p.state === "settled");
    check(`novelty: アーカイブが単調に増えて最終${arch.at(-1)}個、平均新奇性は有限で正`,
      monotonic(arch) && arch.at(-1) >= 5 &&
      finalArchive.length === arch.at(-1) &&
      finalArchive.every((p) => p.x >= 0 && p.x <= 10) &&
      meanNov.slice(1).every((v) => Number.isFinite(v) && v > 0));
  }

  // ---- バンディット・オンライン学習 ----
  {
    const rewards = lastPanel("epsilon-greedy-exploration", 0);
    const arm2Count = readout("epsilon-greedy-exploration", "腕2の回数");
    const est2 = framesOf("epsilon-greedy-exploration").at(-1).points
      .find((p) => p.id === "est2");
    check(`epsilon-greedy: 累積報酬が単調、最良腕を${arm2Count}回引き推定値${est2.y.toFixed(3)}が真の平均0.8の近傍`,
      monotonic(rewards) && arm2Count > P.BANDIT_PULLS / 2 &&
      Math.abs(est2.y - 0.8) < 0.2 && rewards.at(-1) === readout("epsilon-greedy-exploration", "累積報酬"));
    const probs = framesOf("exp3-bandit-algorithm").at(-1).points.map((p) => p.y);
    const expRewards = lastPanel("exp3-bandit-algorithm", 0);
    check(`exp3: 選択確率の和が1で下限γ/4以上、最良腕の確率${probs[2].toFixed(3)}>0.35、累積報酬は単調`,
      near(probs.reduce((s, v) => s + v, 0), 1, 1e-9) &&
      probs.every((p) => p >= P.EXP3_GAMMA / 4 - 1e-12) &&
      probs[2] > 0.35 && monotonic(expRewards));
    const weights = framesOf("multiplicative-weights-update").at(-1).points.map((p) => p.y);
    const myLoss = lastPanel("multiplicative-weights-update", 0, 0).at(-1);
    const bestLoss = lastPanel("multiplicative-weights-update", 0, 1).at(-1);
    check(`mw: 重みの和が1、最良専門家の重み${weights[1].toFixed(3)}>0.9、累積損失の差${(myLoss - bestLoss).toFixed(3)}が2未満`,
      near(weights.reduce((s, v) => s + v, 0), 1, 1e-9) && weights[1] > 0.9 &&
      myLoss - bestLoss >= 0 && myLoss - bestLoss < 2);
    const xs = framesOf("mirror-descent").at(-1).points.map((p) => p.y);
    const objectives = lastPanel("mirror-descent");
    check(`mirror: 成分の和が1で全て非負、目的c·xが単調減少して最適値0.1の近傍${objectives.at(-1).toFixed(3)}`,
      near(xs.reduce((s, v) => s + v, 0), 1, 1e-9) && xs.every((v) => v >= 0) &&
      monotonic(objectives, -1) && objectives.at(-1) < 0.12 && xs[0] > 0.95);
  }

  // ---- ガウス過程とEI: 独立に書いたGP/EI計算と照合 ----
  {
    const solve = (aIn, bIn) => {
      const n = bIn.length;
      const m = aIn.map((row, i) => [...row, bIn[i]]);
      for (let col = 0; col < n; col++) {
        let piv = col;
        for (let r = col + 1; r < n; r++) if (Math.abs(m[r][col]) > Math.abs(m[piv][col])) piv = r;
        [m[col], m[piv]] = [m[piv], m[col]];
        for (let r = col + 1; r < n; r++) {
          const factor = m[r][col] / m[col][col];
          for (let c = col; c <= n; c++) m[r][c] -= factor * m[col][c];
        }
      }
      const x = new Array(n).fill(0);
      for (let r = n - 1; r >= 0; r--) {
        let s = m[r][n];
        for (let c = r + 1; c < n; c++) s -= m[r][c] * x[c];
        x[r] = s / m[r][r];
      }
      return x;
    };
    const kernel = (a, b) => Math.exp(-((a - b) ** 2) / 2);
    const posterior = (trainX, trainY, x) => {
      const kMat = trainX.map((xi, i) =>
        trainX.map((xj, j) => kernel(xi, xj) + (i === j ? 0.05 ** 2 : 0)));
      const alpha = solve(kMat, [...trainY]);
      const kStar = trainX.map((xi) => kernel(x, xi));
      const mu = kStar.reduce((s, k, i) => s + k * alpha[i], 0);
      const solved = solve(kMat, kStar);
      const sigma = Math.sqrt(Math.max(1 - kStar.reduce((s, k, i) => s + k * solved[i], 0), 0));
      return { mu, sigma };
    };
    const sigmas = lastPanel("gaussian-process-regression");
    const ref = posterior([...P.GP_TRAIN_X], [...P.GP_TRAIN_Y], 2.5);
    const muCurve = framesOf("gaussian-process-regression").at(-1).curves
      .find((c) => c.id === "mu").points;
    const muAtTrain = P.GP_TRAIN_X.map((tx) =>
      muCurve.reduce((best, p) => (Math.abs(p[0] - tx) < Math.abs(best[0] - tx) ? p : best))[1]);
    check(`gp: σ(2.5)が1→${sigmas.at(-1).toFixed(3)}へ単調に縮み独立計算と一致、事後平均が観測をほぼ通る`,
      near(sigmas[0], 1, 1e-12) && monotonic(sigmas, -1) &&
      near(sigmas.at(-1), ref.sigma, 1e-9) &&
      muAtTrain.every((mu, i) => Math.abs(mu - P.GP_TRAIN_Y[i]) < 0.05));

    // EIの総当たり: 細かい格子で独立計算し、表示された候補と比較
    const trainY = P.EI_TRAIN_X.map((x) => Math.sin(1.6 * x) + 0.25 * x);
    const best = Math.max(...trainY);
    const normCdf = (z) => 0.5 * (1 + Math.tanh(z * 0.7978845608028654 *
      (1 + 0.044715 * z * z))); // 近似(照合用)
    let argmax = 0, maxEi = -Infinity;
    for (let i = 0; i <= 6000; i++) {
      const x = (6 * i) / 6000;
      const { mu, sigma } = posterior([...P.EI_TRAIN_X], trainY, x);
      const z = (mu - best) / sigma;
      const ei = (mu - best) * normCdf(z) +
        sigma * Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);
      if (ei > maxEi) { maxEi = ei; argmax = x; }
    }
    const shownX = readout("expected-improvement-acquisition", "次に評価 x");
    const shownEi = readout("expected-improvement-acquisition", "EI");
    const obsEi = framesOf("expected-improvement-acquisition").at(-1).points
      .filter((p) => p.state === "idle").map((p) => p.y);
    check(`ei: 候補x=${shownX}が総当たりargmax x=${argmax.toFixed(2)}の近傍、EI=${shownEi}が総当たり最大とほぼ一致、観測点ではEIが小さい`,
      Math.abs(shownX - argmax) < 0.15 && Math.abs(shownEi - maxEi) < 0.02 &&
      obsEi.every((v) => v < 0.03));
  }
}

// 直接実行時の簡易ランナー(node scripts/verify-zukan4-b10.mjs)
if (import.meta.url === `file://${process.argv[1]}`) {
  let passed = 0; let failed = 0;
  const check = (name, ok, detail = "") => {
    if (ok) { passed++; } else { failed++; console.log(`FAIL: ${name} ${detail}`); }
  };
  runZukan4B10Checks({
    check,
    section: (name) => console.log(`\n== ${name}`),
    checkWellFormed: (name, frames) =>
      check(`${name}: 構造が正常`, Array.isArray(frames) && frames.length > 0 &&
        typeof frames.at(-1)?.description === "string" && frames.at(-1).description.length > 0),
  });
  console.log(`\n${passed} passed, ${failed} failed`);
  if (failed > 0) process.exit(1);
}
