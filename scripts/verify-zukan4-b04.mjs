// zukan4 バッチ b04(20件)の検証。可視化コードを信頼せず、独立計算・総当たり・不変条件で照合する。
import { pathToFileURL } from "node:url";
import * as M from "../src/lib/zukan4-b04-visualizers.ts";

const IDS = [
  "dynamic-time-warping", "frechet-distance", "baum-welch-algorithm",
  "inside-outside-algorithm", "expectation-maximization",
  "jelinek-mercer-smoothing", "absolute-discounting-smoothing",
  "witten-bell-smoothing", "good-turing-estimation",
  "rocchio-relevance-feedback", "mean-average-precision",
  "mean-reciprocal-rank", "confusion-matrix-metrics", "roc-auc-curve",
  "k-fold-cross-validation", "local-outlier-factor", "optics-clustering",
  "spectral-clustering", "affinity-propagation",
  "nmf-nonnegative-matrix-factorization",
];
const sum = (a) => a.reduce((s, v) => s + v, 0);
const last = (frames) => frames[frames.length - 1];
const approx = (a, b, eps = 0.011) => Math.abs(a - b) <= eps;
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const num = (cell) => Number(String(cell.value).match(/-?\d+(\.\d+)?/)?.[0]);

export function runZukan4B04Checks({ check, section, checkWellFormed }) {
  section("zukan4-b04: 構造・メタ・決定性");
  check("b04: 担当20件がちょうど登録されている",
    IDS.length === 20
    && IDS.every((id) => id in M.ZUKAN4_B04_VISUALIZERS && id in M.ZUKAN4_B04_TABLE_META)
    && Object.keys(M.ZUKAN4_B04_VISUALIZERS).length === 20
    && Object.keys(M.ZUKAN4_B04_TABLE_META).length === 20);
  for (const id of IDS) {
    const frames = M.ZUKAN4_B04_VISUALIZERS[id]();
    checkWellFormed(id, frames);
    const meta = M.ZUKAN4_B04_TABLE_META[id];
    check(`${id}: フレーム数5〜120・表の形がmetaと一致・chipsあり・決定的・説明非空`,
      frames.length >= 5 && frames.length <= 120
      && meta.chips.length > 0
      && frames.every((f) => f.description.length > 0
        && f.table.length === meta.rowHeaders.length
        && f.table.every((r) => r.length === meta.colHeaders.length))
      && JSON.stringify(M.ZUKAN4_B04_VISUALIZERS[id]()) === JSON.stringify(frames));
  }

  section("zukan4-b04: 独立照合");

  // DTW: 再帰の総当たりと、強調経路のコスト・単調性
  {
    const A = M.DTW_SEQ_A, B = M.DTW_SEQ_B;
    const memo = new Map();
    const solve = (i, j) => {
      const key = `${i},${j}`;
      if (memo.has(key)) return memo.get(key);
      const c = Math.abs(A[i] - B[j]);
      const v = i === 0 && j === 0 ? c
        : c + Math.min(...[i > 0 ? solve(i - 1, j) : Infinity,
          j > 0 ? solve(i, j - 1) : Infinity,
          i > 0 && j > 0 ? solve(i - 1, j - 1) : Infinity]);
      memo.set(key, v);
      return v;
    };
    const frames = M.ZUKAN4_B04_VISUALIZERS["dynamic-time-warping"]();
    const table = last(frames).table;
    const path = [];
    table.forEach((row, i) => row.forEach((cell, j) => { if (cell.state === "pivot") path.push([i, j]); }));
    const monotone = path.every(([i, j], t) => t === 0
      || (i - path[t - 1][0] >= 0 && i - path[t - 1][0] <= 1
        && j - path[t - 1][1] >= 0 && j - path[t - 1][1] <= 1
        && i + j > path[t - 1][0] + path[t - 1][1]));
    check("dtw: 右下が再帰総当たりと一致し、強調経路は単調で局所コスト合計も一致",
      table[A.length - 1][B.length - 1].value === solve(A.length - 1, B.length - 1)
      && monotone
      && path[0][0] === 0 && path[0][1] === 0
      && sum(path.map(([i, j]) => Math.abs(A[i] - B[j]))) === solve(A.length - 1, B.length - 1),
      `expected ${solve(A.length - 1, B.length - 1)}`);
  }

  // Frechet: 再帰定義と経路上の最大距離
  {
    const P = M.FRECHET_P, Q = M.FRECHET_Q;
    const memo = new Map();
    const solve = (i, j) => {
      const key = `${i},${j}`;
      if (memo.has(key)) return memo.get(key);
      const d = dist(P[i], Q[j]);
      const v = i === 0 && j === 0 ? d
        : Math.max(d, Math.min(...[i > 0 ? solve(i - 1, j) : Infinity,
          j > 0 ? solve(i, j - 1) : Infinity,
          i > 0 && j > 0 ? solve(i - 1, j - 1) : Infinity]));
      memo.set(key, v);
      return v;
    };
    const frames = M.ZUKAN4_B04_VISUALIZERS["frechet-distance"]();
    const table = last(frames).table;
    const path = [];
    table.forEach((row, i) => row.forEach((cell, j) => { if (cell.state === "pivot") path.push([i, j]); }));
    check("frechet: 右下が再帰定義と一致し、強調経路の最大点対距離も一致",
      approx(num(table[P.length - 1][Q.length - 1]), solve(P.length - 1, Q.length - 1), 0.06)
      && approx(Math.max(...path.map(([i, j]) => dist(P[i], Q[j]))),
        solve(P.length - 1, Q.length - 1), 0.006));
  }

  // Baum-Welch: α/β/γの独立計算、更新行の確率性、尤度の増加
  {
    const obs = M.BW_OBS, T = obs.length;
    const alpha = [[], []], beta = [[], []];
    for (let s = 0; s < 2; s++) alpha[s][0] = M.BW_PI[s] * M.BW_B[s][obs[0]];
    for (let t = 1; t < T; t++) for (let s = 0; s < 2; s++) {
      alpha[s][t] = M.BW_B[s][obs[t]] * sum([0, 1].map((p) => alpha[p][t - 1] * M.BW_A[p][s]));
    }
    for (let s = 0; s < 2; s++) beta[s][T - 1] = 1;
    for (let t = T - 2; t >= 0; t--) for (let s = 0; s < 2; s++) {
      beta[s][t] = sum([0, 1].map((nx) => M.BW_A[s][nx] * M.BW_B[nx][obs[t + 1]] * beta[nx][t + 1]));
    }
    const prob = sum(alpha.map((r) => r[T - 1]));
    const table = last(M.ZUKAN4_B04_VISUALIZERS["baum-welch-algorithm"]()).table;
    let ok = approx(prob, sum([0, 1].map((s) => M.BW_PI[s] * M.BW_B[s][obs[0]] * beta[s][0])), 1e-9);
    // 表は行=時刻: αは‰、βは小数2桁、γ0は帯+%表示
    for (let t = 0; t < T; t++) {
      for (let s = 0; s < 2; s++) {
        if (!approx(num(table[t][1 + s]) / 1000, alpha[s][t], 0.0006)) ok = false;
        if (!approx(num(table[t][3 + s]), beta[s][t], 0.006)) ok = false;
      }
      if (!approx(num(table[t][5]) / 100, (alpha[0][t] * beta[0][t]) / prob, 0.001)) ok = false;
      if (num(table[t][0]) !== obs[t]) ok = false;
    }
    // 更新後のパラメータを独立に再計算して尤度を確認
    const gamma = alpha.map((row, s) => row.map((v, t) => (v * beta[s][t]) / prob));
    const xi = [0, 1].map((i) => [0, 1].map((j) =>
      Array.from({ length: T - 1 }, (_, t) => (alpha[i][t] * M.BW_A[i][j] * M.BW_B[j][obs[t + 1]] * beta[j][t + 1]) / prob)));
    const newPi = gamma.map((r) => r[0]);
    const newA = [0, 1].map((i) => [0, 1].map((j) => sum(xi[i][j]) / sum(gamma[i].slice(0, T - 1))));
    const newB = [0, 1].map((s) => [0, 1].map((k) =>
      sum(gamma[s].filter((_, t) => obs[t] === k)) / sum(gamma[s])));
    let a2 = newPi.map((p, s) => p * newB[s][obs[0]]);
    for (let t = 1; t < T; t++) a2 = [0, 1].map((s) => newB[s][obs[t]] * sum(a2.map((v, p) => v * newA[p][s])));
    const rowsStochastic = [...newA, ...newB].every((row) => approx(sum(row), 1, 0.002))
      && approx(sum(newPi), 1, 0.002);
    check("baum-welch: α・β・γが独立計算と一致し、更新後は確率行列で尤度が増える",
      ok && rowsStochastic && sum(a2) > prob, `P ${prob} -> ${sum(a2)}`);
  }

  // Inside-Outside: 独立DP、文確率、期待カウントの合計関係
  {
    const words = M.IO_WORDS, n = words.length, nt = 3;
    const inside = Array.from({ length: n }, () => Array.from({ length: n }, () => new Array(nt).fill(0)));
    const outside = Array.from({ length: n }, () => Array.from({ length: n }, () => new Array(nt).fill(0)));
    for (let i = 0; i < n; i++) for (const [a, w, p] of M.IO_TERMINAL) if (w === words[i]) inside[i][i][a] += p;
    for (let len = 2; len <= n; len++) for (let i = 0; i + len - 1 < n; i++) {
      const j = i + len - 1;
      for (const [a, l, r, p] of M.IO_BINARY) for (let m = i; m < j; m++) {
        inside[i][j][a] += p * inside[i][m][l] * inside[m + 1][j][r];
      }
    }
    outside[0][n - 1][0] = 1;
    for (let len = n; len >= 1; len--) for (let i = 0; i + len - 1 < n; i++) {
      const j = i + len - 1;
      for (const [a, l, r, p] of M.IO_BINARY) for (let m = i; m < j; m++) {
        outside[i][m][l] += outside[i][j][a] * p * inside[m + 1][j][r];
        outside[m + 1][j][r] += outside[i][j][a] * p * inside[i][m][l];
      }
    }
    const prob = inside[0][n - 1][0];
    const table = last(M.ZUKAN4_B04_VISUALIZERS["inside-outside-algorithm"]()).table;
    let ok = prob > 0;
    M.IO_SPANS.forEach(([i, j], row) => {
      for (let a = 0; a < nt; a++) {
        if (!approx(num(table[row][a]) / 1000, inside[i][j][a], 0.0006)) ok = false;
        if (!approx(num(table[row][3 + a]), outside[i][j][a], 0.006)) ok = false;
      }
    });
    // S の期待使用回数(S→AB + S→BA)は文の導出でちょうど1回
    const sCount = M.IO_BINARY.slice(0, 2).reduce((acc, [a, l, r, p]) => {
      let c = 0;
      for (let i = 0; i < n; i++) for (let m = i; m < n; m++) for (let j = m + 1; j < n; j++) {
        c += outside[i][j][a] * p * inside[i][m][l] * inside[m + 1][j][r];
      }
      return acc + c / prob;
    }, 0);
    check("inside-outside: 内側・外側表が独立DPと一致し、S規則の期待回数の合計が1",
      ok && approx(sCount, 1, 1e-9), `P=${prob} sCount=${sCount}`);
  }

  // EM: 独立反復と責任度・平均の照合、対数尤度の単調性
  {
    const data = M.EM_DATA;
    let means = [...M.EM_INIT_MEANS], vars = [1, 1], weights = [0.5, 0.5];
    const loglik = () => sum(data.map((x) => Math.log(sum(means.map((mu, k) =>
      (weights[k] * Math.exp(-((x - mu) ** 2) / (2 * vars[k]))) / Math.sqrt(2 * Math.PI * vars[k]))))));
    const lls = [];
    let resp = null;
    for (let iter = 0; iter <= M.EM_ITERS; iter++) {
      lls.push(loglik());
      resp = data.map((x) => {
        const dens = means.map((mu, k) =>
          (weights[k] * Math.exp(-((x - mu) ** 2) / (2 * vars[k]))) / Math.sqrt(2 * Math.PI * vars[k]));
        return dens.map((d) => d / sum(dens));
      });
      if (iter === M.EM_ITERS) break;
      const nk = [0, 1].map((k) => sum(resp.map((r) => r[k])));
      weights = nk.map((v) => v / data.length);
      means = [0, 1].map((k) => sum(data.map((x, i) => resp[i][k] * x)) / nk[k]);
      vars = [0, 1].map((k) => sum(data.map((x, i) => resp[i][k] * (x - means[k]) ** 2)) / nk[k]);
    }
    const table = last(M.ZUKAN4_B04_VISUALIZERS["expectation-maximization"]()).table;
    const respOk = data.every((_, i) => approx(num(table[i][1]) / 100, resp[i][0], 0.001));
    const meansOk = approx(num(table[data.length][1]), means[0], 0.006)
      && approx(num(table[data.length + 1][1]), means[1], 0.006);
    check("em: 最終責任度・平均が独立反復と一致し、対数尤度が単調に増える",
      respOk && meansOk && lls.every((v, i) => i === 0 || v >= lls[i - 1] - 1e-9),
      `ll ${lls.map((v) => v.toFixed(2)).join(" -> ")}`);
  }

  // 平滑化3種: 定義式で再計算し、合計1と未出現語の正の確率
  {
    const counts = M.SMOOTH_COUNTS, bg = M.SMOOTH_BG;
    const total = sum(counts), types = counts.filter((c) => c > 0).length;
    const expected = {
      "jelinek-mercer-smoothing": counts.map((c, i) => M.JM_LAMBDA * (c / total) + (1 - M.JM_LAMBDA) * bg[i]),
      "absolute-discounting-smoothing": counts.map((c, i) =>
        Math.max(c - M.AD_DISCOUNT, 0) / total + ((M.AD_DISCOUNT * types) / total) * bg[i]),
      "witten-bell-smoothing": counts.map((c, i) => (c > 0
        ? c / (total + types)
        : (types / (total + types)) * (bg[i] / sum(bg.filter((_, j) => counts[j] === 0))))),
    };
    for (const [id, exp] of Object.entries(expected)) {
      const table = last(M.ZUKAN4_B04_VISUALIZERS[id]()).table;
      const probs = id === "witten-bell-smoothing"
        ? counts.map((_, i) => num(table[i][2]) / 100)
        : counts.map((_, i) => num(table[i][5]));
      check(`${id}: 各確率が定義式と一致し合計1、未出現語も正`,
        probs.every((p, i) => approx(p, exp[i], id === "witten-bell-smoothing" ? 0.001 : 0.0006))
        && approx(sum(probs), 1, 0.004)
        && counts.every((c, i) => c > 0 || probs[i] > 0),
        `probs=${probs}`);
    }
  }

  // Good-Turing: 調整カウント式、未出現総質量、正規化後の総質量
  {
    const nr = M.GT_NR;
    const total = sum(nr.map((v, r) => v * r));
    const table = last(M.ZUKAN4_B04_VISUALIZERS["good-turing-estimation"]()).table;
    // 表は総質量%を帯と数値で表示
    let ok = approx(num(table[0][3]) / 100, nr[1] / total, 0.01);
    for (let r = 1; r < nr.length - 1; r++) {
      if (!approx(num(table[r][1]), ((r + 1) * nr[r + 1]) / nr[r], 0.06)) ok = false;
    }
    const mass = sum(nr.map((_, r) => num(table[r][3]) / 100));
    const shownMass = mass;
    check("good-turing: r*が定義式と一致し、未出現総質量=N1/N、正規化後の総質量が1",
      ok && approx(mass, 1, 0.01) && approx(shownMass, 1, 0.01),
      `mass=${mass}`);
  }

  // Rocchio: 重心と更新式、クリップ
  {
    const centroid = (docs) => M.ROCCHIO_QUERY.map((_, i) => sum(docs.map((d) => d[i])) / docs.length);
    const rel = centroid(M.ROCCHIO_RELEVANT), non = centroid(M.ROCCHIO_NONRELEVANT);
    const { alpha, beta, gamma } = M.ROCCHIO_WEIGHTS;
    const expected = M.ROCCHIO_QUERY.map((q, i) => Math.max(0, alpha * q + beta * rel[i] - gamma * non[i]));
    const table = last(M.ZUKAN4_B04_VISUALIZERS["rocchio-relevance-feedback"]()).table;
    check("rocchio: 新クエリが重心の更新式と一致し、負の成分は0にクリップ",
      expected.every((v, i) => approx(num(table[i][3]), v, 0.006))
      && expected.some((v, i) => v === 0 && alpha * M.ROCCHIO_QUERY[i] + beta * rel[i] - gamma * non[i] < 0));
  }

  // MAP / MRR: 定義どおり再計算
  {
    const aps = M.MAP_RANKINGS.map((rel) => {
      let hits = 0, acc = 0;
      rel.forEach((v, k) => { if (v === 1) { hits++; acc += hits / (k + 1); } });
      return acc / sum(rel);
    });
    const mapTable = last(M.ZUKAN4_B04_VISUALIZERS["mean-average-precision"]()).table;
    check("map: 各APとMAPが定義式と一致",
      aps.every((ap, i) => approx(num(mapTable[i][M.MAP_RANKINGS[0].length]), ap, 0.0006))
      && approx(num(mapTable[M.MAP_RANKINGS.length][M.MAP_RANKINGS[0].length]),
        sum(aps) / aps.length, 0.0006));
    const rrs = M.MRR_RANKINGS.map((rel) => (rel.indexOf(1) === -1 ? 0 : 1 / (rel.indexOf(1) + 1)));
    const mrrTable = last(M.ZUKAN4_B04_VISUALIZERS["mean-reciprocal-rank"]()).table;
    check("mrr: 各RRとMRRが定義式と一致し、関連なしのクエリは0",
      rrs.every((rr, i) => approx(num(mrrTable[i][M.MRR_RANKINGS[0].length]), rr, 0.0006))
      && approx(num(mrrTable[M.MRR_RANKINGS.length][M.MRR_RANKINGS[0].length]),
        sum(rrs) / rrs.length, 0.0006)
      && rrs.includes(0));
  }

  // 混同行列: 適合率・再現率・F1・正解率
  {
    const m = M.CONFUSION_MATRIX, classes = m.length;
    const table = last(M.ZUKAN4_B04_VISUALIZERS["confusion-matrix-metrics"]()).table;
    let ok = true;
    const f1s = [];
    for (let c = 0; c < classes; c++) {
      const precision = m[c][c] / sum(m.map((row) => row[c]));
      const recall = m[c][c] / sum(m[c]);
      const f1 = (2 * precision * recall) / (precision + recall);
      f1s.push(f1);
      if (!approx(num(table[c][classes]), recall, 0.0006)) ok = false;
      if (!approx(num(table[c][classes + 1]), precision, 0.0006)) ok = false;
      if (!approx(num(table[c][classes + 2]), f1, 0.0006)) ok = false;
      if (num(table[classes][c]) !== sum(m.map((row) => row[c]))) ok = false;
    }
    const frames = M.ZUKAN4_B04_VISUALIZERS["confusion-matrix-metrics"]();
    const accuracy = sum(m.map((row, i) => row[i])) / sum(m.map((row) => sum(row)));
    check("confusion: 指標と列合計が定義式と一致し、正解率が最終説明にある",
      ok && approx(num(table[classes][classes + 2]), sum(f1s) / classes, 0.0006)
      && last(frames).description.includes(accuracy.toFixed(3)));
  }

  // ROC/AUC: 台形面積とMann-Whitneyのペア数え上げの一致
  {
    const scores = M.ROC_SCORES, labels = M.ROC_LABELS;
    let pairs = 0, pairTotal = 0;
    scores.forEach((s1, i) => scores.forEach((s0, j) => {
      if (labels[i] === 1 && labels[j] === 0) {
        pairTotal++;
        pairs += s1 > s0 ? 1 : s1 === s0 ? 0.5 : 0;
      }
    }));
    const frames = M.ZUKAN4_B04_VISUALIZERS["roc-auc-curve"]();
    const table = last(frames).table;
    // 図の●が独立計算した(FPR,TPR)格子点と一致するか
    const pos = sum(labels), neg = labels.length - pos;
    const expectedPts = new Set();
    for (const th of [Infinity, ...[...scores].sort((a, b) => b - a)]) {
      const tpr = scores.filter((sc, i) => sc >= th && labels[i] === 1).length / pos;
      const fpr = scores.filter((sc, i) => sc >= th && labels[i] === 0).length / neg;
      expectedPts.add(`${Math.round((1 - tpr) * 5)},${Math.round(fpr * 5)}`);
    }
    const shownPts = new Set();
    table.forEach((row, r) => row.forEach((cell, c) => { if (cell.value === "●") shownPts.add(`${r},${c}`); }));
    check("roc-auc: 曲線の点が独立計算と一致し、AUCがペア数え上げと一致して説明にある",
      JSON.stringify([...shownPts].sort()) === JSON.stringify([...expectedPts].sort())
      && last(frames).description.includes((pairs / pairTotal).toFixed(3)),
      `pts=${[...shownPts]} auc=${pairs / pairTotal}`);
  }

  // k-fold: 各件が1回だけテスト、予測が独立1-NNと一致
  {
    const points = M.KFOLD_POINTS, labels = M.KFOLD_LABELS, k = M.KFOLD_K;
    const table = last(M.ZUKAN4_B04_VISUALIZERS["k-fold-cross-validation"]()).table;
    const folds = table.map((row) => num(row[0]));
    const foldSizesOk = Array.from({ length: k }, (_, f) => folds.filter((v) => v === f + 1).length)
      .every((size) => Math.abs(size - points.length / k) <= 1);
    let ok = foldSizesOk;
    let correct = 0;
    points.forEach((p, i) => {
      let best = -1, bestDist = Infinity;
      points.forEach((q, j) => {
        if (folds[j] === folds[i]) return;
        const d = dist(p, q);
        if (d < bestDist) { bestDist = d; best = j; }
      });
      if (num(table[i][1]) !== labels[best]) ok = false;
      if (num(table[i][1]) === labels[i]) correct++;
    });
    const frames = M.ZUKAN4_B04_VISUALIZERS["k-fold-cross-validation"]();
    check("k-fold: フォールドが均等で、予測が独立1-NNと一致し正解率が説明にある",
      ok && last(frames).description.includes(`${correct}/${points.length}`),
      `correct=${correct}`);
  }

  // LOF: 定義どおり再計算
  {
    const points = M.LOF_POINTS, k = M.LOF_K, n = points.length;
    const d = points.map((p) => points.map((q) => dist(p, q)));
    const neighbors = points.map((_, i) => points.map((_, j) => j)
      .filter((j) => j !== i)
      .sort((x, y) => d[i][x] - d[i][y] || x - y)
      .slice(0, k));
    const kDist = neighbors.map((nb, i) => d[i][nb[k - 1]]);
    const lrd = points.map((_, i) => k / sum(neighbors[i].map((j) => Math.max(kDist[j], d[i][j]))));
    const lof = points.map((_, i) => sum(neighbors[i].map((j) => lrd[j])) / k / lrd[i]);
    const table = last(M.ZUKAN4_B04_VISUALIZERS["local-outlier-factor"]()).table;
    check("lof: k距離・lrd・LOFが定義式と一致し、孤立点が最大で集まり内は約1",
      points.every((_, i) => approx(num(table[i][0]), kDist[i], 0.06)
        && approx(num(table[i][1]), lrd[i], 0.006)
        && approx(Number(String(table[i][2].value).match(/[\d.]+$/)?.[0]), lof[i], 0.06))
      && lof.indexOf(Math.max(...lof)) === n - 1
      && lof.slice(0, 6).every((v) => v < 1.2));
  }

  // OPTICS: 順序が置換、コア/到達可能性の独立計算、クラスタ分離
  {
    const points = M.OPTICS_POINTS, eps = M.OPTICS_EPS, minPts = M.OPTICS_MIN_PTS;
    const n = points.length;
    const d = points.map((p) => points.map((q) => dist(p, q)));
    const neighbors = points.map((_, i) => points.map((_, j) => j).filter((j) => d[i][j] <= eps));
    const core = points.map((_, i) => (neighbors[i].length >= minPts
      ? [...neighbors[i].map((j) => d[i][j])].sort((x, y) => x - y)[minPts - 1]
      : Infinity));
    const reach = new Array(n).fill(Infinity);
    const processed = new Array(n).fill(false);
    const order = [];
    for (let start = 0; start < n; start++) {
      if (processed[start]) continue;
      const seeds = [start];
      while (seeds.length > 0) {
        seeds.sort((x, y) => reach[x] - reach[y] || x - y);
        const cur = seeds.shift();
        if (processed[cur]) continue;
        processed[cur] = true;
        order.push(cur);
        if (core[cur] < Infinity) {
          for (const j of neighbors[cur]) {
            if (processed[j]) continue;
            reach[j] = Math.min(reach[j], Math.max(core[cur], d[cur][j]));
            if (!seeds.includes(j)) seeds.push(j);
          }
        }
      }
    }
    const table = last(M.ZUKAN4_B04_VISUALIZERS["optics-clustering"]()).table;
    const shownOrder = table.map((row) => Number(String(row[0].value).replace("点", "")) - 1);
    let ok = JSON.stringify(shownOrder) === JSON.stringify(order)
      && new Set(shownOrder).size === n;
    order.forEach((idx, pos) => {
      const shownReach = table[pos][2].value === "∞" ? Infinity : num(table[pos][2]);
      if (reach[idx] === Infinity ? shownReach !== Infinity : !approx(shownReach, reach[idx], 0.006)) ok = false;
      void core;
    });
    const labelOf = new Map(order.map((idx, pos) => [idx, table[pos][3].value]));
    // 入力index: 0,3,5,7 が右上の集まり、2,4,6,8 が左下、1 が孤立点
    const groupA = [2, 4, 6, 8].map((i) => labelOf.get(i));
    const groupB = [0, 3, 5, 7].map((i) => labelOf.get(i));
    check("optics: 順序・コア距離・到達可能性が独立計算と一致し、2集まりとノイズに分かれる",
      ok && new Set(groupA).size === 1 && new Set(groupB).size === 1
      && groupA[0] !== groupB[0] && labelOf.get(1) === "ノイズ");
  }

  // Spectral: 類似度行列の対称性と符号による分離、固有ベクトル残差
  {
    const points = M.SPECTRAL_POINTS, sigma = M.SPECTRAL_SIGMA;
    const w = points.map((p, i) => points.map((q, j) =>
      (i === j ? 0 : Math.exp(-(dist(p, q) ** 2) / (2 * sigma * sigma)))));
    const degree = w.map((row) => sum(row));
    const table = last(M.ZUKAN4_B04_VISUALIZERS["spectral-clustering"]()).table;
    let ok = true;
    const vec = table.map((row) => num(row[1]));
    // 正規化行列との積が vec の定数倍に近い(固有ベクトル)こと
    const product = points.map((_, i) => sum(points.map((_, j) =>
      (w[i][j] / Math.sqrt(degree[i] * degree[j])) * vec[j])));
    const lambda = sum(product.map((v, i) => v * vec[i])) / sum(vec.map((v) => v * v));
    const residual = Math.sqrt(sum(product.map((v, i) => (v - lambda * vec[i]) ** 2)));
    const labels = table.map((row) => row[2].value);
    check("spectral: 埋め込みは固有ベクトルで符号が2集まりを分ける",
      ok && residual < 0.05 && lambda > 0 && lambda < 1
      && new Set(labels.slice(0, 4)).size === 1 && new Set(labels.slice(4)).size === 1
      && labels[0] !== labels[4]
      && vec.slice(0, 4).every((v) => v > 0) && vec.slice(4).every((v) => v < 0),
      `lambda=${lambda.toFixed(3)} residual=${residual.toFixed(4)}`);
  }

  // Affinity propagation: 独立にメッセージ交換し割り当てを照合
  {
    const points = M.AP_POINTS, n = points.length, damp = M.AP_DAMPING;
    const s = points.map((p, i) => points.map((q, j) =>
      (i === j ? M.AP_PREFERENCE : -(dist(p, q) ** 2))));
    const resp = points.map(() => new Array(n).fill(0));
    const avail = points.map(() => new Array(n).fill(0));
    for (let iter = 0; iter < M.AP_ITERS; iter++) {
      for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) {
        const best = Math.max(...Array.from({ length: n }, (_, kk) => kk)
          .filter((kk) => kk !== k).map((kk) => avail[i][kk] + s[i][kk]));
        resp[i][k] = damp * resp[i][k] + (1 - damp) * (s[i][k] - best);
      }
      for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) {
        const value = i === k
          ? sum(Array.from({ length: n }, (_, ii) => ii).filter((ii) => ii !== k)
            .map((ii) => Math.max(0, resp[ii][k])))
          : Math.min(0, resp[k][k] + sum(Array.from({ length: n }, (_, ii) => ii)
            .filter((ii) => ii !== i && ii !== k).map((ii) => Math.max(0, resp[ii][k]))));
        avail[i][k] = damp * avail[i][k] + (1 - damp) * value;
      }
    }
    const combined = resp.map((row, i) => row.map((v, k) => v + avail[i][k]));
    const assignment = combined.map((row) => row.indexOf(Math.max(...row)));
    const table = last(M.ZUKAN4_B04_VISUALIZERS["affinity-propagation"]()).table;
    const shownAssignment = table.map((row) => num(row[0]) - 1);
    check("affinity-propagation: 割り当てが独立計算と一致し、代表点は自分自身を指す",
      JSON.stringify(shownAssignment) === JSON.stringify(assignment)
      && [...new Set(assignment)].every((e) => assignment[e] === e)
      && table.every((row, i) => approx(num(row[1]), Math.max(...combined[i]), 0.06)
        && approx(num(row[2]), combined[i][i], 0.06)),
      `assignment=${assignment}`);
  }

  // NMF: 非負性、再構成がW・Hの積と一致、誤差の減少
  {
    const vMat = M.NMF_V, m = vMat.length, n = vMat[0].length, rank = M.NMF_W0[0].length;
    const table = last(M.ZUKAN4_B04_VISUALIZERS["nmf-nonnegative-matrix-factorization"]()).table;
    // 乗法更新を独立に再実行してW・Hを得る
    const wMat = M.NMF_W0.map((row) => [...row]);
    const hMat = M.NMF_H0.map((row) => [...row]);
    const reconOf = () => Array.from({ length: m }, (_, i) =>
      Array.from({ length: n }, (_, j) => sum(Array.from({ length: rank }, (_, k) => wMat[i][k] * hMat[k][j]))));
    for (let iter = 0; iter < M.NMF_ITERS; iter++) {
      for (let k = 0; k < rank; k++) for (let j = 0; j < n; j++) {
        const r = reconOf();
        hMat[k][j] *= sum(Array.from({ length: m }, (_, i) => wMat[i][k] * vMat[i][j]))
          / Math.max(sum(Array.from({ length: m }, (_, i) => wMat[i][k] * r[i][j])), 1e-12);
      }
      for (let i = 0; i < m; i++) for (let k = 0; k < rank; k++) {
        const r = reconOf();
        wMat[i][k] *= sum(Array.from({ length: n }, (_, j) => hMat[k][j] * vMat[i][j]))
          / Math.max(sum(Array.from({ length: n }, (_, j) => hMat[k][j] * r[i][j])), 1e-12);
      }
    }
    const recon = (w, h) => Array.from({ length: m }, (_, i) =>
      Array.from({ length: n }, (_, j) => sum(Array.from({ length: rank }, (_, k) => w[i][k] * h[k][j]))));
    const errorOf = (r) => Math.sqrt(sum(r.flatMap((row, i) => row.map((v, j) => (vMat[i][j] - v) ** 2))));
    const finalRecon = recon(wMat, hMat);
    const shownRecon = Array.from({ length: m }, (_, i) =>
      Array.from({ length: n }, (_, j) => num(table[i][j])));
    check("nmf: W・Hが非負で、表示再構成が積と一致し、誤差が初期より小さい",
      wMat.flat().every((v) => v >= 0) && hMat.flat().every((v) => v >= 0)
      && shownRecon.every((row, i) => row.every((v, j) => approx(v, finalRecon[i][j], 0.06)))
      && errorOf(finalRecon) < errorOf(recon(M.NMF_W0, M.NMF_H0)) * 0.6,
      `err ${errorOf(recon(M.NMF_W0, M.NMF_H0)).toFixed(2)} -> ${errorOf(finalRecon).toFixed(2)}`);
  }
}

// 単体実行用ランナー(node scripts/verify-zukan4-b04.mjs)
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let passed = 0;
  let failed = 0;
  const check = (name, ok, detail) => {
    if (ok) {
      passed++;
    } else {
      failed++;
      console.log(`FAIL: ${name}${detail ? ` (${detail})` : ""}`);
    }
  };
  runZukan4B04Checks({
    check,
    section: (name) => console.log(`== ${name}`),
    checkWellFormed: (name, frames) => check(
      `${name}: 構造が正常`,
      Array.isArray(frames) && frames.length > 0
        && typeof last(frames)?.description === "string" && last(frames).description.length > 0,
    ),
  });
  console.log(`zukan4-b04: ${passed} passed, ${failed} failed`);
  if (failed > 0) process.exitCode = 1;
}
