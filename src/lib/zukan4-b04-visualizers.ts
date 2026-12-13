import type { DPFrame, DPTableMeta } from "./dp-visualizers.ts";
import { makeGrid, range } from "./table-grid.ts";

/**
 * zukan4 バッチ b04(20件)。DPテーブル型を表・行列として使う。
 * comparing = いま検討中 / pivot = 採用・注目・書き込み / settled = 入力・確定 /
 * swapping = 退ける・除外・クリップ・誤り(図ごとに swappingLabel で明示)。
 * 全て固定入力で実際の計算を行い、フレーム化する。
 */
const f1 = (x: number): string => (Object.is(x, -0) ? "0.0" : x.toFixed(1));
const f2 = (x: number): string => (Object.is(x, -0) ? "0.00" : x.toFixed(2));
const f3 = (x: number): string => (Object.is(x, -0) ? "0.000" : x.toFixed(3));
const sum = (a: number[]): number => a.reduce((s, v) => s + v, 0);
const dist = (p: readonly number[], q: readonly number[]): number =>
  Math.hypot(p[0] - q[0], p[1] - q[1]);
/** 帯グラフ(主題を表の中でも図として読めるようにする)。 */
const bar = (v: number, max: number, w = 6): string => {
  const n = Math.max(0, Math.min(w, Math.round((v / max) * w)));
  return "█".repeat(n) + "░".repeat(w - n);
};
const pct1 = (x: number): string => `${(x * 100).toFixed(1)}%`;
const spark = (vals: number[]): string => {
  const chars = "▁▂▃▄▅▆▇█";
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  return vals.map((v) => chars[Math.round(((v - lo) / Math.max(1, hi - lo)) * 7)]).join("");
};
/** 符号付きの帯。中心の | の左右どちらへ伸びるかで符号が分かる。 */
const signedBar = (v: number, max: number): string => {
  const n = Math.max(0, Math.min(3, Math.round((Math.abs(v) / max) * 3)));
  return v >= 0
    ? "···|" + "█".repeat(n) + "·".repeat(3 - n)
    : "·".repeat(3 - n) + "█".repeat(n) + "|···";
};

// ---------------------------------------------------------------- DTW
export const DTW_SEQ_A = [1, 3, 4, 2, 5];
export const DTW_SEQ_B = [1, 2, 4, 4, 3, 5];
function dtwSteps(): DPFrame[] {
  const a = DTW_SEQ_A;
  const b = DTW_SEQ_B;
  const m = a.length;
  const n = b.length;
  const local = a.map((x) => b.map((y) => Math.abs(x - y)));
  const d: number[][] = a.map(() => new Array<number>(n).fill(0));
  const g = makeGrid(m, n);
  local.forEach((row, i) => row.forEach((v, j) => g.put(i, j, v, "idle")));
  const frames = [
    g.snap(
      `初期状態: 系列A=[${a.join(",")}]とB=[${b.join(",")}]の局所コスト|A[i]-B[j]|の行列。時間の伸縮を許して対応付けるため、左・上・左上の最小に局所コストを足して累積コストへ変えていく`,
    ),
  ];
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      d[i][j] =
        local[i][j] +
        (i === 0 && j === 0
          ? 0
          : i === 0
            ? d[i][j - 1]
            : j === 0
              ? d[i - 1][j]
              : Math.min(d[i - 1][j], d[i][j - 1], d[i - 1][j - 1]));
      g.put(i, j, d[i][j], "comparing");
    }
    frames.push(
      g.snap(
        `A[${i}]=${a[i]}の行を累積化した。この行の最小は${Math.min(...d[i])}、右端は${d[i][n - 1]}。横移動はBの複数点へAの1点を対応させる伸縮にあたる`,
      ),
    );
    for (let j = 0; j < n; j++) g.mark(i, j, "idle");
  }
  // 最適経路を逆向きにたどる(同点は斜めを優先)
  const path: [number, number][] = [];
  let i = m - 1;
  let j = n - 1;
  while (true) {
    path.push([i, j]);
    if (i === 0 && j === 0) break;
    if (i === 0) j--;
    else if (j === 0) i--;
    else {
      const best = Math.min(d[i - 1][j - 1], d[i - 1][j], d[i][j - 1]);
      if (d[i - 1][j - 1] === best) {
        i--;
        j--;
      } else if (d[i - 1][j] === best) i--;
      else j--;
    }
  }
  path.reverse();
  path.forEach(([pi, pj]) => g.mark(pi, pj, "pivot"));
  frames.push(
    g.snap(
      `右下から最小の前任者をたどると最適な対応経路 ${path.map(([pi, pj]) => `(${pi},${pj})`).join("→")} が得られる。経路上の局所コストの合計は${sum(path.map(([pi, pj]) => local[pi][pj]))}`,
    ),
  );
  frames.push(
    g.snap(
      `結論: DTW距離は右下の累積コスト${d[m - 1][n - 1]}。長さ${m}と${n}の系列でも、伸縮を許す対応付けの総コストとして1つの数値で比べられる`,
    ),
  );
  return frames;
}

// ---------------------------------------------------------------- Frechet
export const FRECHET_P: [number, number][] = [
  [0, 0],
  [1, 1],
  [2, 1],
  [3, 2],
  [4, 2],
];
export const FRECHET_Q: [number, number][] = [
  [0, 1],
  [1, 0],
  [2, 2],
  [3, 1],
  [4, 3],
];
function frechetSteps(): DPFrame[] {
  const p = FRECHET_P;
  const q = FRECHET_Q;
  const m = p.length;
  const n = q.length;
  const local = p.map((x) => q.map((y) => dist(x, y)));
  const c: number[][] = p.map(() => new Array<number>(n).fill(0));
  const g = makeGrid(m, n);
  local.forEach((row, i) => row.forEach((v, j) => g.put(i, j, f1(v), "idle")));
  const frames = [
    g.snap(
      `初期状態: 折れ線Pの${m}点とQの${n}点の距離行列。離散フレシェ距離は、頂点同士の対応だけを許して後戻りせず進むときの「ひもの長さ」の最小値で(連続版の上界になる)、累積和ではなく最大値で伝播する`,
    ),
  ];
  for (let i = 0; i < m; i++) {
    for (let j = 0; j < n; j++) {
      c[i][j] =
        i === 0 && j === 0
          ? local[i][j]
          : Math.max(
              local[i][j],
              i === 0
                ? c[i][j - 1]
                : j === 0
                  ? c[i - 1][j]
                  : Math.min(c[i - 1][j], c[i][j - 1], c[i - 1][j - 1]),
            );
      g.put(i, j, f1(c[i][j]), "comparing");
    }
    frames.push(
      g.snap(
        `P[${i}]=(${p[i].join(",")})の行: C[i][j]=max(距離, 左・上・左上の最小)。この行の右端は${f2(c[i][n - 1])}で、ここまでの最悪の離れ具合を表す`,
      ),
    );
    for (let j = 0; j < n; j++) g.mark(i, j, "idle");
  }
  const path: [number, number][] = [];
  let i = m - 1;
  let j = n - 1;
  while (true) {
    path.push([i, j]);
    if (i === 0 && j === 0) break;
    if (i === 0) j--;
    else if (j === 0) i--;
    else {
      const best = Math.min(c[i - 1][j - 1], c[i - 1][j], c[i][j - 1]);
      if (c[i - 1][j - 1] === best) {
        i--;
        j--;
      } else if (c[i - 1][j] === best) i--;
      else j--;
    }
  }
  path.reverse();
  path.forEach(([pi, pj]) => g.mark(pi, pj, "pivot"));
  const worst = Math.max(...path.map(([pi, pj]) => local[pi][pj]));
  frames.push(
    g.snap(
      `最適な結合経路 ${path.map(([pi, pj]) => `(${pi},${pj})`).join("→")} を強調した。経路上で最も離れる点対の距離は${f2(worst)}`,
    ),
  );
  frames.push(
    g.snap(
      `結論: 離散フレシェ距離は右下の${f2(c[m - 1][n - 1])}。DTWがコストの合計を見るのに対し、こちらは最悪の1点対で決まる`,
    ),
  );
  return frames;
}

// ---------------------------------------------------------------- Baum-Welch
export const BW_OBS = [0, 0, 1, 1, 0, 1];
export const BW_PI = [0.6, 0.4];
export const BW_A = [
  [0.7, 0.3],
  [0.4, 0.6],
];
export const BW_B = [
  [0.8, 0.2],
  [0.3, 0.7],
];
function bwForwardProb(obs: number[], pi: number[], a: number[][], b: number[][]): number {
  let alpha = pi.map((p, s) => p * b[s][obs[0]]);
  for (let t = 1; t < obs.length; t++) {
    alpha = pi.map((_, s) => b[s][obs[t]] * sum(alpha.map((v, p) => v * a[p][s])));
  }
  return sum(alpha);
}

function baumWelchSteps(): DPFrame[] {
  const obs = BW_OBS;
  const T = obs.length;
  const S = 2;
  const alpha: number[][] = [new Array<number>(T).fill(0), new Array<number>(T).fill(0)];
  const beta: number[][] = [new Array<number>(T).fill(0), new Array<number>(T).fill(0)];
  for (let s = 0; s < S; s++) alpha[s][0] = BW_PI[s] * BW_B[s][obs[0]];
  for (let t = 1; t < T; t++)
    for (let s = 0; s < S; s++)
      alpha[s][t] = BW_B[s][obs[t]] * sum(range(S).map((p) => alpha[p][t - 1] * BW_A[p][s]));
  for (let s = 0; s < S; s++) beta[s][T - 1] = 1;
  for (let t = T - 2; t >= 0; t--)
    for (let s = 0; s < S; s++)
      beta[s][t] = sum(range(S).map((nx) => BW_A[s][nx] * BW_B[nx][obs[t + 1]] * beta[nx][t + 1]));
  const prob = sum(alpha.map((r) => r[T - 1]));
  const gamma = alpha.map((row, s) => row.map((v, t) => (v * beta[s][t]) / prob));
  const xi: number[][][] = range(S).map((i) =>
    range(S).map((j) =>
      range(T - 1).map((t) => (alpha[i][t] * BW_A[i][j] * BW_B[j][obs[t + 1]] * beta[j][t + 1]) / prob),
    ),
  );
  const g = makeGrid(T, 6);
  obs.forEach((o, t) => g.put(t, 0, o, "idle"));
  const frames = [
    g.snap(
      `初期状態: 2状態HMMで観測列[${obs.join(",")}]を説明する。行が時刻で、α(前向き)は‰、β(後ろ向き)はそのまま、右端の帯は状態0の事後確率γ0の推移を表す`,
    ),
  ];
  for (let t = 0; t < T; t++) {
    if (t > 0) for (let s = 0; s < S; s++) g.mark(t - 1, 1 + s, "idle");
    for (let s = 0; s < S; s++) g.put(t, 1 + s, Math.round(alpha[s][t] * 1000), "comparing");
    frames.push(g.snap(`前向き t=${t + 1}(観測${obs[t]}): α=[${alpha.map((r) => f3(r[t])).join(", ")}]‰表示。各状態へ至る全経路の確率の和`));
  }
  for (let t = T - 1; t >= 0; t--) {
    if (t < T - 1) for (let s = 0; s < S; s++) g.mark(t + 1, 3 + s, "idle");
    for (let s = 0; s < S; s++) g.put(t, 3 + s, f2(beta[s][t]), "comparing");
    frames.push(g.snap(`後ろ向き t=${t + 1}: β=[${beta.map((r) => f2(r[t])).join(", ")}]。この状態から残りの観測が出る確率で、末尾1から逆向きに計算する`));
  }
  for (let t = 0; t < T; t++) {
    if (t > 0) g.mark(t - 1, 5, "comparing");
    g.put(t, 5, `${bar(gamma[0][t], 1)} ${pct1(gamma[0][t])}`, "pivot");
    frames.push(g.snap(`事後分布 t=${t + 1}: γ0=${pct1(gamma[0][t])}、γ1=${pct1(gamma[1][t])}(γ=α·β/P)。帯が右へ寄る時刻ほど状態0らしい`));
  }
  g.mark(T - 1, 5, "comparing");
  const newPi = gamma.map((r) => r[0]);
  const newA = range(S).map((i) => range(S).map((j) => sum(xi[i][j]) / sum(gamma[i].slice(0, T - 1))));
  const newB = range(S).map((s) => range(2).map((k) => sum(gamma[s].filter((_, t) => obs[t] === k)) / sum(gamma[s])));
  const prob2 = bwForwardProb(obs, newPi, newA, newB);
  frames.push(g.snap(`Mステップ: γとξの期待カウントで数え直し、A=[[${newA.map((r) => r.map(f2).join(",")).join("],[")}]、B=[[${newB.map((r) => r.map(f2).join(",")).join("],[")}]、π=[${newPi.map(f2).join(",")}]へ更新した`));
  frames.push(g.snap(`結論: 観測列の尤度は${f3(prob)}から${f3(prob2)}へ増えた。Baum-Welchはこの更新を繰り返し、尤度を下げずに停留点へ進む`));
  return frames;
}

// ---------------------------------------------------------------- Inside-Outside
export const IO_WORDS = [0, 1, 0, 1]; // a b a b
export const IO_BINARY: [number, number, number, number][] = [
  [0, 1, 2, 0.6], // S -> A B
  [0, 2, 1, 0.4], // S -> B A
  [1, 1, 2, 0.4], // A -> A B
  [1, 2, 1, 0.2], // A -> B A
  [2, 2, 1, 0.3], // B -> B A
  [2, 1, 2, 0.2], // B -> A B
];
export const IO_TERMINAL: [number, number, number][] = [
  [1, 0, 0.4], // A -> a
  [2, 1, 0.5], // B -> b
];
export const IO_SPANS: [number, number][] = [
  [0, 0], [1, 1], [2, 2], [3, 3],
  [0, 1], [1, 2], [2, 3],
  [0, 2], [1, 3],
  [0, 3],
];

function insideOutsideSteps(): DPFrame[] {
  const words = IO_WORDS;
  const n = words.length;
  const nt = 3;
  const inside: number[][][] = range(n).map(() => range(n).map(() => new Array<number>(nt).fill(0)));
  const outside: number[][][] = range(n).map(() => range(n).map(() => new Array<number>(nt).fill(0)));
  const rowOf = new Map(IO_SPANS.map(([i, j], r) => [`${i},${j}`, r]));
  const g = makeGrid(IO_SPANS.length, 6);
  const frames = [
    g.snap(`初期状態: 確率文法で文"a b a b"を解析する。行は単語区間(短い区間から長い区間へ)、左3列が内側確率(‰)、右3列が外側確率。区間が伸びるほど値がどう育つかを見る`),
  ];
  for (let i = 0; i < n; i++) {
    for (const [a, w, p] of IO_TERMINAL) if (w === words[i]) inside[i][i][a] += p;
    const r = rowOf.get(`${i},${i}`) as number;
    for (let a = 0; a < nt; a++) g.put(r, a, Math.round(inside[i][i][a] * 1000), "comparing");
  }
  frames.push(g.snap(`長さ1の区間: 終端規則で A→a が400‰、B→b が500‰。Sは単語を直接出せないので0のまま`));
  for (let len = 2; len <= n; len++) {
    for (let i = 0; i + len - 1 < n; i++) {
      const j = i + len - 1;
      for (const [a, l, rgt, p] of IO_BINARY)
        for (let m = i; m < j; m++) inside[i][j][a] += p * inside[i][m][l] * inside[m + 1][j][rgt];
      const r = rowOf.get(`${i},${j}`) as number;
      for (let a = 0; a < nt; a++) g.put(r, a, Math.round(inside[i][j][a] * 1000), "comparing");
    }
    frames.push(g.snap(`長さ${len}の区間の内側確率(‰)を、分割位置と二分規則の全組合せの和で求めた。区間[0,${len - 1}]では S=${Math.round(inside[0][len - 1][0] * 1000)}‰、A=${Math.round(inside[0][len - 1][1] * 1000)}‰、B=${Math.round(inside[0][len - 1][2] * 1000)}‰`));
    for (let i = 0; i + len - 1 < n; i++) {
      const r = rowOf.get(`${i},${i + len - 1}`) as number;
      for (let a = 0; a < nt; a++) g.mark(r, a, "idle");
    }
  }
  const prob = inside[0][n - 1][0];
  outside[0][n - 1][0] = 1;
  const rootRow = rowOf.get(`0,${n - 1}`) as number;
  for (let a = 0; a < nt; a++) g.put(rootRow, 3 + a, f2(outside[0][n - 1][a]), a === 0 ? "pivot" : "idle");
  g.mark(rootRow, 0, "pivot");
  frames.push(g.snap(`文全体の確率は内側[0,3]のS=${Math.round(prob * 1000)}‰。外側確率は文全体を覆うSを1.00として、大きい区間から小さい区間へ配っていく`));
  for (let len = n; len >= 1; len--) {
    for (let i = 0; i + len - 1 < n; i++) {
      const j = i + len - 1;
      for (const [a, l, rgt, p] of IO_BINARY)
        for (let m = i; m < j; m++) {
          outside[i][m][l] += outside[i][j][a] * p * inside[m + 1][j][rgt];
          outside[m + 1][j][rgt] += outside[i][j][a] * p * inside[i][m][l];
        }
    }
    if (len < n) {
      for (let i = 0; i + len - 1 < n; i++) {
        const j = i + len - 1;
        const r = rowOf.get(`${i},${j}`) as number;
        for (let a = 0; a < nt; a++) g.put(r, 3 + a, f2(outside[i][j][a]), "comparing");
      }
      frames.push(g.snap(`長さ${len}の区間の外側確率が確定した。例えば区間[0,${len - 1}]のAは${f2(outside[0][len - 1][1])}で、文の残りがその外側で生成される確率を表す`));
      for (let i = 0; i + len - 1 < n; i++) {
        const r = rowOf.get(`${i},${i + len - 1}`) as number;
        for (let a = 0; a < nt; a++) g.mark(r, 3 + a, "idle");
      }
    }
  }
  const counts = IO_BINARY.map(([a, l, rgt, p]) => {
    let c = 0;
    for (let i = 0; i < n; i++)
      for (let m = i; m < n; m++)
        for (let j = m + 1; j < n; j++) c += outside[i][j][a] * p * inside[i][m][l] * inside[m + 1][j][rgt];
    return c / prob;
  });
  frames.push(g.snap(`規則の期待使用回数は S→AB が${f2(counts[0])}回、S→BA が${f2(counts[1])}回、A→AB が${f2(counts[2])}回、B→BA が${f2(counts[4])}回など。内側×外側÷文確率で数える`));
  frames.push(g.snap(`結論: 文"a b a b"の確率は${Math.round(prob * 1000)}‰。期待カウントで規則確率を数え直せば、Baum-Welchの文法版として教師なし学習ができる`));
  return frames;
}

// ---------------------------------------------------------------- EM (GMM)
export const EM_DATA = [-2.0, -1.2, -0.8, -0.4, 0.2, 0.8, 1.5, 2.2];
export const EM_INIT_MEANS = [-0.5, 0.5];
export const EM_ITERS = 3;

function emSteps(): DPFrame[] {
  const data = EM_DATA;
  let means = [...EM_INIT_MEANS];
  let vars = [1, 1];
  let weights = [0.5, 0.5];
  const g = makeGrid(data.length + 2, 3);
  const frames = [
    g.snap(`初期状態: ${data.length}個の1次元データを2つのガウス成分(初期平均${means.join("と")}、分散1、重み0.5ずつ)で説明する。帯は成分1の責任度r1で、右へ長いほど成分1らしい`),
  ];
  let lastResp: number[][] = [];
  for (let iter = 0; iter <= EM_ITERS; iter++) {
    const resp = data.map((x) => {
      const dens = means.map((mu, k) => (weights[k] * Math.exp(-((x - mu) ** 2) / (2 * vars[k]))) / Math.sqrt(2 * Math.PI * vars[k]));
      const total = sum(dens);
      return dens.map((d) => d / total);
    });
    lastResp = resp;
    const ll = sum(data.map((x) => Math.log(sum(means.map((mu, k) => (weights[k] * Math.exp(-((x - mu) ** 2) / (2 * vars[k]))) / Math.sqrt(2 * Math.PI * vars[k]))))));
    resp.forEach((r, i) => {
      g.put(i, 0, bar(r[0], 1, 8), "comparing");
      g.put(i, 1, pct1(r[0]), "idle");
      g.put(i, 2, r[0] >= 0.5 ? "成分1" : "成分2", "idle");
    });
    g.put(data.length, 0, bar((means[0] + 2.5) / 5, 1, 8), "pivot");
    g.put(data.length, 1, f2(means[0]), "pivot");
    g.put(data.length, 2, "μ1", "idle");
    g.put(data.length + 1, 0, bar((means[1] + 2.5) / 5, 1, 8), "pivot");
    g.put(data.length + 1, 1, f2(means[1]), "pivot");
    g.put(data.length + 1, 2, "μ2", "idle");
    frames.push(g.snap(`反復${iter}(Eステップ): 平均(${f2(means[0])}, ${f2(means[1])})で責任度を計算。対数尤度は${f2(ll)}。境界付近のx=0.2はr1=${pct1(resp[4][0])}と曖昧なまま残る`));
    if (iter === EM_ITERS) break;
    const nk = [0, 1].map((k) => sum(resp.map((r) => r[k])));
    weights = nk.map((v) => v / data.length);
    means = [0, 1].map((k) => sum(data.map((x, i) => resp[i][k] * x)) / nk[k]);
    vars = [0, 1].map((k) => sum(data.map((x, i) => resp[i][k] * (x - means[k]) ** 2)) / nk[k]);
    frames.push(g.snap(`Mステップ: 責任度で重み付けして平均を(${f2(means[0])}, ${f2(means[1])})、分散を(${f2(vars[0])}, ${f2(vars[1])})へ更新した。硬く割り当てず確率で数えるのがEMの要点`));
  }
  data.forEach((_, i) => g.mark(i, 0, lastResp[i][0] >= 0.5 ? "pivot" : "comparing"));
  frames.push(g.snap(`結論: ${EM_ITERS}回の更新で平均は(${f2(means[0])}, ${f2(means[1])})まで離れ、x≦-0.4の4点が成分1、x≧0.2の4点が成分2に寄った。尤度は各反復で下がらない`));
  return frames;
}

// ---------------------------------------------------------------- 平滑化(共通の題材)
export const SMOOTH_WORDS = ["猫", "犬", "鳥", "魚", "馬", "兎"];
export const SMOOTH_COUNTS = [12, 7, 3, 1, 0, 0];
export const SMOOTH_BG = [0.3, 0.25, 0.2, 0.1, 0.1, 0.05];

// ---------------------------------------------------------------- Jelinek-Mercer
export const JM_LAMBDA = 0.7;
function jelinekMercerSteps(): DPFrame[] {
  const counts = SMOOTH_COUNTS;
  const bg = SMOOTH_BG;
  const total = sum(counts);
  const lam = JM_LAMBDA;
  const probs = counts.map((c, i) => lam * (c / total) + (1 - lam) * bg[i]);
  const g = makeGrid(counts.length + 1, 6);
  const frames = [
    g.snap(
      `初期状態: ある文脈の後ろに現れた語のカウント[${counts.join(",")}]（合計${total}）と背景分布。最尤推定では未出現の馬・兎が確率0になるため、P=λ·(c/N)+(1-λ)·背景、λ=${lam}で補間する`,
    ),
  ];
  counts.forEach((c, i) => {
    g.put(i, 0, c, "settled");
    g.put(i, 1, f3(c / total), "comparing");
    g.put(i, 2, f2(bg[i]), "settled");
    g.put(i, 3, f3(lam * (c / total)), "comparing");
    g.put(i, 4, f3((1 - lam) * bg[i]), "comparing");
    g.put(i, 5, f3(probs[i]), "pivot");
    frames.push(
      g.snap(
        `${SMOOTH_WORDS[i]}: ${lam}×${f3(c / total)} + ${f1(1 - lam)}×${f2(bg[i])} = ${f3(probs[i])}${c === 0 ? "。未出現でも背景分布から確率が回る" : ""}`,
      ),
    );
  });
  g.put(counts.length, 0, total, "settled");
  g.put(counts.length, 5, f3(sum(probs)), "settled");
  frames.push(
    g.snap(
      `結論: 確率の合計は${f3(sum(probs))}で、未出現の馬=${f3(probs[4])}・兎=${f3(probs[5])}にも背景分布の順序どおり小さな確率が付いた。λは保持データで調整する`,
    ),
  );
  return frames;
}

// ---------------------------------------------------------------- Absolute discounting
export const AD_DISCOUNT = 0.75;
function absoluteDiscountingSteps(): DPFrame[] {
  const counts = SMOOTH_COUNTS;
  const bg = SMOOTH_BG;
  const total = sum(counts);
  const types = counts.filter((c) => c > 0).length;
  const d = AD_DISCOUNT;
  const lambda = (d * types) / total;
  const probs = counts.map((c, i) => Math.max(c - d, 0) / total + lambda * bg[i]);
  const g = makeGrid(counts.length + 1, 6);
  const frames = [
    g.snap(
      `初期状態: 同じカウント[${counts.join(",")}]（合計${total}、出現した種類は${types}）に、割引量D=${d}を一律に引く絶対割引を適用する。回収した質量はλ=D×種類数/N=${f3(lambda)}として背景分布へ回す`,
    ),
  ];
  counts.forEach((c, i) => {
    g.put(i, 0, c, "settled");
    g.put(i, 1, f2(Math.max(c - d, 0)), "comparing");
    g.put(i, 2, f3(Math.max(c - d, 0) / total), "comparing");
    g.put(i, 3, f2(bg[i]), "settled");
    g.put(i, 4, f3(lambda * bg[i]), "comparing");
    g.put(i, 5, f3(probs[i]), "pivot");
    frames.push(
      g.snap(
        `${SMOOTH_WORDS[i]}: max(${c}-${d},0)/${total} + ${f3(lambda)}×${f2(bg[i])} = ${f3(probs[i])}${c === 1 ? "。1回だけの語は割引で大きく削られる" : c === 0 ? "。未出現は補間項だけ" : ""}`,
      ),
    );
  });
  g.put(counts.length, 0, total, "settled");
  g.put(counts.length, 5, f3(sum(probs)), "settled");
  frames.push(
    g.snap(
      `結論: 合計は${f3(sum(probs))}。猫は割引で削られる分より背景分布からの補間項が大きく最尤の${f3(counts[0] / total)}から${f3(probs[0])}へ微増する一方、鳥・魚などは下がり、未出現語にも質量が回った。割引が「絶対量」なのが比例割引との違い`,
    ),
  );
  return frames;
}

// ---------------------------------------------------------------- Witten-Bell

function wittenBellSteps(): DPFrame[] {
  const counts = SMOOTH_COUNTS;
  const bg = SMOOTH_BG;
  const total = sum(counts);
  const types = counts.filter((c) => c > 0).length;
  const unseenBg = sum(bg.filter((_, i) => counts[i] === 0));
  const probs = counts.map((c, i) => (c > 0 ? c / (total + types) : (types / (total + types)) * (bg[i] / unseenBg)));
  const g = makeGrid(counts.length + 1, 3);
  const frames = [
    g.snap(`初期状態: カウント[${counts.join(",")}]（合計N=${total}、種類数T=${types}）。Witten-Bellは「次に新しい種類が出る確率」をT/(N+T)=${pct1(types / (total + types))}と見積もる。帯は各語へ配られる確率の大きさ`),
  ];
  counts.forEach((c, i) => {
    g.put(i, 0, c, "idle");
    g.put(i, 1, bar(probs[i], Math.max(...probs), 8), c === 0 ? "pivot" : "comparing");
    g.put(i, 2, pct1(probs[i]), c === 0 ? "pivot" : "idle");
    frames.push(g.snap(c > 0
      ? `${SMOOTH_WORDS[i]}: 既知語として ${c}/(${total}+${types}) = ${pct1(probs[i])}（最尤の${pct1(c / total)}より少し小さい）`
      : `${SMOOTH_WORDS[i]}: 未知質量${pct1(types / (total + types))}を背景比${f2(bg[i])}/${f2(unseenBg)}で分け、${pct1(probs[i])}を得た`));
  });
  g.put(counts.length, 0, total, "idle");
  g.put(counts.length, 1, bar(1, 1, 8), "comparing");
  g.put(counts.length, 2, pct1(sum(probs)), "comparing");
  frames.push(g.snap(`結論: 合計は${pct1(sum(probs))}。種類数が多い文脈ほどT/(N+T)が大きく未知語へ回る量が増える、という「新しい種類の出やすさ」に基づく見積もりになっている`));
  return frames;
}

// ---------------------------------------------------------------- Good-Turing
/** 頻度クラス r=0..8 に対する種類数 N_r(固定入力)。 */
export const GT_NR = [100, 60, 24, 13, 8, 5, 3, 2, 1];

function goodTuringSteps(): DPFrame[] {
  const nr = GT_NR;
  const total = sum(nr.map((v, r) => v * r));
  const adjusted = nr.map((v, r) => (r === 0 ? nr[1] / nr[0] : r + 1 < nr.length && nr[r + 1] > 0 ? ((r + 1) * nr[r + 1]) / v : r));
  const raw = nr.map((v, r) => (r === 0 ? nr[1] / total / v : adjusted[r] / total));
  const rawSum = sum(nr.map((v, r) => v * raw[r]));
  const probs = raw.map((p) => p / rawSum);
  const mass = nr.map((v, r) => v * probs[r]);
  const g = makeGrid(nr.length + 1, 4);
  const frames = [
    g.snap(`初期状態: 語ではなく頻度クラスで見る。r回現れた語がN_r種類、総トークンは${total}。調整カウントr*=(r+1)·N_(r+1)/N_rで割り引き、未出現の総質量はN_1/N=${pct1(nr[1] / total)}と見積もる。帯はクラス全体の総質量`),
  ];
  nr.forEach((v, r) => {
    g.put(r, 0, v, "idle");
    g.put(r, 1, f1(adjusted[r]), "comparing");
    g.put(r, 2, bar(mass[r], Math.max(...mass), 8), r === 0 ? "pivot" : "comparing");
    g.put(r, 3, pct1(mass[r]), r === 0 ? "pivot" : "idle");
    frames.push(g.snap(r === 0
      ? `r=0(未出現${v}種類): 総質量N_1/N=${pct1(nr[1] / total)}(正規化前)を${v}種類で分ける。1回だけ現れた語の多さが未知語の出やすさを示す`
      : r + 1 < nr.length
        ? `r=${r}(${v}種類): r*=(${r}+1)×${nr[r + 1]}/${v}=${f1(adjusted[r])}。頻度${r}が${f1(adjusted[r])}へ割り引かれ、クラス総質量は${pct1(mass[r])}`
        : `r=${r}(${v}種類): 次の頻度クラスがないため元の頻度${r}にフォールバックし、クラス総質量は${pct1(mass[r])}`));
  });
  g.put(nr.length, 0, sum(nr), "idle");
  g.put(nr.length, 2, bar(1, 1, 8), "comparing");
  g.put(nr.length, 3, pct1(sum(mass)), "comparing");
  frames.push(g.snap(`結論: 正規化後の総質量は${pct1(sum(mass))}で、未出現クラスが${pct1(mass[0])}を占める。N_rが粗いとr*が単調でなくなるため、実務ではN_rの平滑化と併用する`));
  return frames;
}

// ---------------------------------------------------------------- Rocchio
export const ROCCHIO_TERMS = ["猫", "犬", "鳥", "魚", "馬", "兎"];
export const ROCCHIO_QUERY = [1, 0.5, 0, 0.2, 0, 0];
export const ROCCHIO_RELEVANT = [
  [2, 1, 0, 0, 1, 0],
  [1, 2, 1, 0, 0, 1],
  [2, 0, 1, 1, 0, 0],
];
export const ROCCHIO_NONRELEVANT = [
  [0, 0, 2, 2, 1, 1],
  [0, 1, 2, 1, 2, 0],
];
export const ROCCHIO_WEIGHTS = { alpha: 1, beta: 0.75, gamma: 0.25 };

function rocchioSteps(): DPFrame[] {
  const q = ROCCHIO_QUERY;
  const { alpha, beta, gamma } = ROCCHIO_WEIGHTS;
  const centroid = (docs: number[][]): number[] => q.map((_, i) => sum(docs.map((d) => d[i])) / docs.length);
  const rel = centroid(ROCCHIO_RELEVANT);
  const non = centroid(ROCCHIO_NONRELEVANT);
  const mid = q.map((v, i) => alpha * v + beta * rel[i]);
  const raw = q.map((v, i) => alpha * v + beta * rel[i] - gamma * non[i]);
  const next = raw.map((v) => Math.max(0, v));
  const maxV = Math.max(...mid, ...next);
  const g = makeGrid(q.length, 4);
  q.forEach((v, i) => {
    g.put(i, 0, bar(v, maxV, 6), "idle");
    g.put(i, 3, f2(v), "idle");
  });
  const frames = [
    g.snap(`初期状態: クエリベクトル[${q.join(",")}]（語は${ROCCHIO_TERMS.join("・")}）。帯の長さが各語の重みで、関連文書${ROCCHIO_RELEVANT.length}件の重心へ寄せ、非関連文書${ROCCHIO_NONRELEVANT.length}件の重心から遠ざける`),
  ];
  mid.forEach((v, i) => g.put(i, 1, bar(v, maxV, 6), "comparing"));
  frames.push(g.snap(`関連文書の重心[${rel.map(f2).join(", ")}]をβ=${beta}で足した途中経過。元のクエリになかった馬・兎にも帯が現れた`));
  q.forEach((_, i) => {
    g.put(i, 2, bar(next[i], maxV, 6), raw[i] < 0 ? "swapping" : "pivot");
    g.put(i, 3, f2(next[i]), raw[i] < 0 ? "swapping" : "pivot");
    frames.push(g.snap(`${ROCCHIO_TERMS[i]}: ${alpha}×${f2(q[i])} + ${beta}×${f2(rel[i])} - ${gamma}×${f2(non[i])} = ${f2(raw[i])}${raw[i] < 0 ? " → 負の重みは0にクリップされ帯が消える" : ""}`));
  });
  frames.push(g.snap(`結論: 新しいクエリは[${next.map(f2).join(", ")}]。猫・犬の帯が伸び、兎が加わった一方、鳥は0になり、馬は負になって0にクリップされた`));
  return frames;
}

// ---------------------------------------------------------------- MAP
export const MAP_RANKINGS = [
  [1, 0, 1, 0, 1, 0],
  [0, 1, 0, 0, 1, 1],
  [1, 1, 0, 1, 0, 0],
  [0, 0, 1, 1, 0, 1],
];
function mapSteps(): DPFrame[] {
  const rankings = MAP_RANKINGS;
  const width = rankings[0].length;
  const g = makeGrid(rankings.length + 1, width + 1);
  const frames = [
    g.snap(
      `初期状態: ${rankings.length}件のクエリについて、上位${width}件の関連判定(1=関連)を表にする。各セルは「判定/その順位までの適合率」で、関連文書の位置での適合率を平均したものがAP`,
    ),
  ];
  const aps: number[] = [];
  const precisions: number[][] = [];
  rankings.forEach((rel, qi) => {
    let hits = 0;
    let apSum = 0;
    const prec: number[] = [];
    rel.forEach((v, k) => {
      if (v === 1) {
        hits++;
        apSum += hits / (k + 1);
      }
      prec.push(hits / (k + 1));
      g.put(qi, k, `${v}/${f2(hits / (k + 1))}`, v === 1 ? "pivot" : "idle");
    });
    const ap = apSum / sum(rel);
    aps.push(ap);
    precisions.push(prec);
    g.put(qi, width, f3(ap), "settled");
    frames.push(
      g.snap(
        `クエリ${qi + 1}: 関連は${sum(rel)}件、関連位置での適合率の平均AP=${f3(ap)}。関連文書が上位に固まるほど大きくなる`,
      ),
    );
  });
  const map = sum(aps) / aps.length;
  for (let k = 0; k < width; k++) {
    g.put(rankings.length, k, f2(sum(precisions.map((p) => p[k])) / rankings.length), "settled");
  }
  g.put(rankings.length, width, f3(map), "pivot");
  frames.push(
    g.snap(
      `最下行は順位ごとの適合率の平均。APの平均であるMAPは(${aps.map(f3).join("+")})/${aps.length}=${f3(map)}`,
    ),
  );
  frames.push(
    g.snap(
      `結論: MAP=${f3(map)}。1件のクエリの偶然に左右されず、関連文書全体の並びの良さを1つの数値で比べられる`,
    ),
  );
  return frames;
}

// ---------------------------------------------------------------- MRR
export const MRR_RANKINGS = [
  [0, 1, 0, 1, 0, 0],
  [1, 0, 0, 0, 1, 0],
  [0, 0, 0, 1, 0, 1],
  [0, 0, 1, 0, 0, 0],
  [0, 0, 0, 0, 0, 0],
];
function mrrSteps(): DPFrame[] {
  const rankings = MRR_RANKINGS;
  const width = rankings[0].length;
  const g = makeGrid(rankings.length + 1, width + 1);
  const frames = [
    g.snap(
      `初期状態: ${rankings.length}件のクエリの上位${width}件の関連判定。MRRは「最初の関連文書が何位か」だけを見て、その逆数(RR)を平均する。2件目以降の関連は数えない`,
    ),
  ];
  const rrs: number[] = [];
  rankings.forEach((rel, qi) => {
    const first = rel.indexOf(1);
    const rr = first === -1 ? 0 : 1 / (first + 1);
    rrs.push(rr);
    rel.forEach((v, k) => {
      g.put(qi, k, v, k === first ? "pivot" : v === 1 ? "comparing" : "idle");
    });
    g.put(qi, width, f3(rr), "settled");
    frames.push(
      g.snap(
        first === -1
          ? `クエリ${qi + 1}: 上位${width}件に関連文書がなくRR=0。見つからないクエリも平均に入る`
          : `クエリ${qi + 1}: 最初の関連文書は${first + 1}位でRR=1/${first + 1}=${f3(rr)}${rel.filter((v) => v === 1).length > 1 ? "。後ろの関連文書は無視される" : ""}`,
      ),
    );
  });
  const mrr = sum(rrs) / rrs.length;
  for (let k = 0; k < width; k++) {
    const share = rankings.filter((rel) => rel.indexOf(1) === k).length / rankings.length;
    g.put(rankings.length, k, f2(share), "settled");
  }
  g.put(rankings.length, width, f3(mrr), "pivot");
  frames.push(
    g.snap(
      `最下行は「最初の関連がその順位だったクエリの割合」。MRR=(${rrs.map(f3).join("+")})/${rrs.length}=${f3(mrr)}`,
    ),
  );
  frames.push(
    g.snap(
      `結論: MRR=${f3(mrr)}。「答えが1件見つかればよい」検索(質問応答など)の評価に向き、関連文書全体の並びを見るMAPとは使い分ける`,
    ),
  );
  return frames;
}

// ---------------------------------------------------------------- Confusion matrix
export const CONFUSION_LABELS = ["猫", "犬", "鳥"];
export const CONFUSION_MATRIX = [
  [8, 1, 1],
  [2, 7, 1],
  [0, 2, 8],
];
function confusionSteps(): DPFrame[] {
  const m = CONFUSION_MATRIX;
  const classes = m.length;
  const total = sum(m.map((row) => sum(row)));
  const g = makeGrid(classes + 1, classes + 3);
  const frames = [
    g.snap(
      `初期状態: ${total}件の分類結果を「実際のクラス×予測クラス」の混同行列にする。対角が正解で、行の合計が実際の件数、列の合計が予測の件数になる`,
    ),
  ];
  m.forEach((row, i) => {
    row.forEach((v, j) => g.put(i, j, v, i === j ? "pivot" : v > 0 ? "swapping" : "idle"));
    frames.push(
      g.snap(
        `実際は${CONFUSION_LABELS[i]}の${sum(row)}件: 正解${row[i]}件、誤りは${row.map((v, j) => (j === i ? "" : `${CONFUSION_LABELS[j]}と予測${v}件`)).filter(Boolean).join("、")}`,
      ),
    );
  });
  const precisions: number[] = [];
  const recalls: number[] = [];
  const f1s: number[] = [];
  for (let c = 0; c < classes; c++) {
    const tp = m[c][c];
    const precision = tp / sum(m.map((row) => row[c]));
    const recall = tp / sum(m[c]);
    const f1 = (2 * precision * recall) / (precision + recall);
    precisions.push(precision);
    recalls.push(recall);
    f1s.push(f1);
    g.put(c, classes, f3(recall), "comparing");
    g.put(c, classes + 1, f3(precision), "comparing");
    g.put(c, classes + 2, f3(f1), "settled");
    frames.push(
      g.snap(
        `${CONFUSION_LABELS[c]}: 再現率=${tp}/${sum(m[c])}=${f3(recall)}、適合率=${tp}/${sum(m.map((row) => row[c]))}=${f3(precision)}、F1=${f3(f1)}`,
      ),
    );
  }
  for (let j = 0; j < classes; j++) {
    g.put(classes, j, sum(m.map((row) => row[j])), "settled");
  }
  const accuracy = sum(m.map((row, i) => row[i])) / total;
  const macroF1 = sum(f1s) / classes;
  g.put(classes, classes, f3(sum(recalls) / classes), "settled");
  g.put(classes, classes + 1, f3(sum(precisions) / classes), "settled");
  g.put(classes, classes + 2, f3(macroF1), "pivot");
  frames.push(
    g.snap(
      `最下行は列合計とマクロ平均(適合率${f3(sum(precisions) / classes)}、再現率${f3(sum(recalls) / classes)}、F1 ${f3(macroF1)})。クラスごとの偏りは行列そのものに残る`,
    ),
  );
  frames.push(
    g.snap(
      `結論: 正解率は対角の合計/${total}=${f3(accuracy)}、マクロF1は${f3(macroF1)}。犬の再現率${f3(recalls[1])}が最も低く、猫への誤判定が2件あることが改善の手がかりになる`,
    ),
  );
  return frames;
}

// ---------------------------------------------------------------- ROC / AUC
export const ROC_SCORES = [0.95, 0.9, 0.85, 0.8, 0.7, 0.65, 0.55, 0.45, 0.35, 0.25];
export const ROC_LABELS = [1, 1, 0, 1, 0, 1, 0, 0, 1, 0];

function rocAucSteps(): DPFrame[] {
  const scores = ROC_SCORES;
  const labels = ROC_LABELS;
  const positives = sum(labels);
  const negatives = labels.length - positives;
  const thresholds = [Infinity, ...[...scores].sort((a, b) => b - a)];
  // 図そのもの: 行=TPR(上ほど高い)、列=FPR。対角は偶然の線。
  const levels = [1, 0.8, 0.6, 0.4, 0.2, 0];
  const g = makeGrid(levels.length, levels.length);
  levels.forEach((tpr, r) =>
    levels.forEach((fpr, c) => g.put(r, c, Math.abs(tpr - (1 - fpr)) < 0.01 ? "·" : "", "idle")),
  );
  const frames = [
    g.snap(`初期状態: スコア付きの${labels.length}件(陽性${positives}件・陰性${negatives}件)。図は横軸FPR・縦軸TPRのROC平面で、点線の対角が偶然(当てずっぽう)。閾値を下げながら曲線の点を打っていく`),
  ];
  let prevFpr = 0;
  let prevTpr = 0;
  let area = 0;
  thresholds.forEach((th) => {
    const tp = scores.filter((sc, i) => sc >= th && labels[i] === 1).length;
    const fp = scores.filter((sc, i) => sc >= th && labels[i] === 0).length;
    const tpr = tp / positives;
    const fpr = fp / negatives;
    area += ((fpr - prevFpr) * (tpr + prevTpr)) / 2;
    const r = levels.indexOf(Math.round(tpr * 5) / 5);
    const c = levels.length - 1 - levels.indexOf(Math.round(fpr * 5) / 5);
    g.put(r, c, "●", "pivot");
    frames.push(g.snap(`閾値${th === Infinity ? "∞(全て陰性と予測)" : f2(th)}: TP=${tp}、FP=${fp}、(FPR, TPR)=(${f2(fpr)}, ${f2(tpr)})に点を打った。ここまでの台形面積は${f3(area)}`));
    g.mark(r, c, "comparing");
    prevFpr = fpr;
    prevTpr = tpr;
  });
  frames.push(g.snap(`結論: AUCは曲線の下の面積${f3(area)}。対角より左上に膨らむほど良く、ランダムな陽性1件がランダムな陰性1件より高いスコアになる確率と一致する(0.5が偶然、1が完全な分離)`));
  return frames;
}

// ---------------------------------------------------------------- k-fold CV
export const KFOLD_POINTS: [number, number][] = [
  [0, 0], [5, 5], [0, 5],
  [0, 1], [5, 6], [1, 5],
  [1, 0], [6, 5], [0, 6],
  [1, 1], [6, 6], [1.6, 0.4],
];
export const KFOLD_LABELS = [0, 1, 2, 0, 1, 2, 0, 1, 2, 0, 1, 2];
export const KFOLD_K = 4;

function kFoldSteps(): DPFrame[] {
  const points = KFOLD_POINTS;
  const labels = KFOLD_LABELS;
  const k = KFOLD_K;
  const n = points.length;
  const foldSize = Math.ceil(n / k);
  const foldOf = points.map((_, i) => Math.min(k - 1, Math.floor(i / foldSize)));
  const g = makeGrid(n, 3);
  points.forEach((_, i) => g.put(i, 0, `F${foldOf[i] + 1}`, "idle"));
  const frames = [
    g.snap(`初期状態: ${n}件を${k}つのフォールド(各${foldSize}件)に分け、1つをテスト・残りを学習に回す。分類器は最近傍(1-NN)で、全件がちょうど1回テスト側に入る`),
  ];
  let correct = 0;
  for (let fold = 0; fold < k; fold++) {
    const testIdx = points.map((_, i) => i).filter((i) => foldOf[i] === fold);
    let foldCorrect = 0;
    for (const i of testIdx) {
      let best = -1;
      let bestDist = Infinity;
      points.forEach((pt, j) => {
        if (foldOf[j] === fold) return;
        const d = dist(points[i], pt);
        if (d < bestDist) { bestDist = d; best = j; }
      });
      const pred = labels[best];
      const ok = pred === labels[i];
      if (ok) foldCorrect++;
      g.mark(i, 0, "comparing");
      g.put(i, 1, pred, ok ? "pivot" : "swapping");
      g.put(i, 2, ok ? "○" : "×", ok ? "pivot" : "swapping");
    }
    correct += foldCorrect;
    frames.push(g.snap(`フォールド${fold + 1}をテストにすると${foldCorrect}/${testIdx.length}件正解(累計${correct}/${(fold + 1) * testIdx.length})。学習に使っていないデータで測るので、過学習の甘い見積もりを避けられる`));
    for (const i of testIdx) g.mark(i, 0, "idle");
  }
  frames.push(g.snap(`結論: 交差検証の正解率は${correct}/${n}=${pct1(correct / n)}。クラス2の点12(1.6,0.4)がクラス0の集まりに近く誤るなど、誤りの場所も表に残る`));
  return frames;
}

// ---------------------------------------------------------------- LOF
export const LOF_POINTS: [number, number][] = [
  [0, 0], [0, 1], [1, 0], [1, 1], [0.5, 0.5], [1.5, 0.5], [3, 1], [6, 3],
];
export const LOF_K = 3;

function lofSteps(): DPFrame[] {
  const points = LOF_POINTS;
  const k = LOF_K;
  const n = points.length;
  const d = points.map((pt) => points.map((q) => dist(pt, q)));
  const neighbors = points.map((_, i) =>
    points.map((_, j) => j).filter((j) => j !== i).sort((x, y) => d[i][x] - d[i][y] || x - y).slice(0, k),
  );
  const kDist = neighbors.map((nb, i) => d[i][nb[k - 1]]);
  const lrd = points.map((_, i) => k / sum(neighbors[i].map((j) => Math.max(kDist[j], d[i][j]))));
  const lof = points.map((_, i) => sum(neighbors[i].map((j) => lrd[j])) / k / lrd[i]);
  const g = makeGrid(n, 3);
  const frames = [
    g.snap(`初期状態: ${n}点のうち6点が左下に集まり、点7(3,1)が少し離れ、点8(6,3)が孤立している。LOFはk=${k}近傍との密度の比で、絶対距離ではなく「周りと比べて疎か」を見る`),
  ];
  kDist.forEach((v, i) => g.put(i, 0, f1(v), "comparing"));
  frames.push(g.snap(`k距離(${k}番目に近い点までの距離)を求めた。集まりの中は約1.0、点8は${f1(kDist[7])}と大きい`));
  lrd.forEach((v, i) => g.put(i, 1, f2(v), "comparing"));
  frames.push(g.snap(`到達可能性距離max(k距離(相手), 実距離)の平均の逆数が局所到達可能性密度lrd。点8は${f2(lrd[7])}と、集まりの中の約${f2(lrd[0])}よりずっと疎`));
  lof.forEach((v, i) => {
    g.put(i, 2, `${bar(v, Math.max(...lof), 6)} ${f1(v)}`, v > 1.5 ? "swapping" : "pivot");
  });
  frames.push(g.snap(`LOF=近傍の平均lrd÷自分のlrdを帯で表した。集まりの中は約${f1(lof[0])}、点7は${f1(lof[6])}、点8は${f1(lof[7])}と帯が際立つ。1より大きいほど周りより疎`));
  frames.push(g.snap(`結論: 最大のLOFは点8の${f1(lof[7])}で外れ値として際立つ。密度の違う集まりが混ざっても、各点の近傍との比で判定できるのがLOFの強み`));
  return frames;
}

// ---------------------------------------------------------------- OPTICS
export const OPTICS_POINTS: [number, number][] = [
  [5, 5], [3.5, 2.5], [0, 0], [6.3, 5], [0.8, 0],
  [7, 5.5], [1.5, 0.3], [5.6, 5.4], [2.2, 0],
];
export const OPTICS_EPS = 1.6;
export const OPTICS_MIN_PTS = 3;

function opticsSteps(): DPFrame[] {
  const points = OPTICS_POINTS;
  const eps = OPTICS_EPS;
  const minPts = OPTICS_MIN_PTS;
  const n = points.length;
  const d = points.map((pt) => points.map((q) => dist(pt, q)));
  const neighbors = points.map((_, i) => points.map((_, j) => j).filter((j) => d[i][j] <= eps));
  const core = points.map((_, i) =>
    neighbors[i].length >= minPts ? [...neighbors[i].map((j) => d[i][j])].sort((x, y) => x - y)[minPts - 1] : Infinity,
  );
  const reach = new Array<number>(n).fill(Infinity);
  const processed = new Array<boolean>(n).fill(false);
  const order: number[] = [];
  for (let start = 0; start < n; start++) {
    if (processed[start]) continue;
    const seeds = [start];
    while (seeds.length > 0) {
      seeds.sort((x, y) => reach[x] - reach[y] || x - y);
      const cur = seeds.shift() as number;
      if (processed[cur]) continue;
      processed[cur] = true;
      order.push(cur);
      if (core[cur] < Infinity) {
        for (const j of neighbors[cur]) {
          if (processed[j]) continue;
          const nr = Math.max(core[cur], d[cur][j]);
          if (nr < reach[j]) reach[j] = nr;
          if (!seeds.includes(j)) seeds.push(j);
        }
      }
    }
  }
  const labels = new Array<number>(n).fill(-1);
  let cluster = -1;
  for (const idx of order) {
    if (reach[idx] > eps) {
      if (core[idx] <= eps) { cluster++; labels[idx] = cluster; } else labels[idx] = -1;
    } else labels[idx] = cluster;
  }
  const g = makeGrid(n, 4);
  const frames = [
    g.snap(`初期状態: ${n}点(2つの集まりと孤立点1つ、入力順はばらばら)にOPTICSを適用する。ε=${eps}、minPts=${minPts}。到達可能性距離を順序どおり帯で並べると、谷がクラスタ・山が境界になる到達可能性プロットが得られる`),
  ];
  order.forEach((idx, pos) => {
    const isNoise = labels[idx] === -1;
    g.put(pos, 0, `点${idx + 1}`, "idle");
    g.put(pos, 1, reach[idx] === Infinity ? "████████" : bar(reach[idx], eps, 8), isNoise ? "swapping" : "comparing");
    g.put(pos, 2, reach[idx] === Infinity ? "∞" : f2(reach[idx]), isNoise ? "swapping" : "idle");
    g.put(pos, 3, isNoise ? "ノイズ" : `C${labels[idx] + 1}`, isNoise ? "swapping" : "pivot");
    frames.push(g.snap(`順序${pos + 1}: 点${idx + 1}(${points[idx].join(",")})、コア距離${core[idx] === Infinity ? "∞(近傍不足)" : f2(core[idx])}、到達可能性距離${reach[idx] === Infinity ? "∞(集まりの起点か孤立点)" : f2(reach[idx])} → ${isNoise ? "ノイズ" : `クラスタC${labels[idx] + 1}`}。帯が短い谷の中にいるほど密な集まりの内部`));
  });
  frames.push(g.snap(`結論: 順序は[${order.map((i) => i + 1).join(",")}]で、到達可能性距離の谷が2つのクラスタに対応し、∞の山は各クラスタの起点と孤立点(ノイズ)に現れた。閾値ε'を変えれば同じプロットから密度の違う切り分けも取り出せる`));
  return frames;
}

// ---------------------------------------------------------------- Spectral clustering
export const SPECTRAL_POINTS: [number, number][] = [
  [0, 0], [0, 1], [1, 0], [1, 1],
  [5, 5], [5, 6], [6, 5], [6, 6],
];
export const SPECTRAL_SIGMA = 3;
export const SPECTRAL_ITERS = 30;

function spectralSteps(): DPFrame[] {
  const points = SPECTRAL_POINTS;
  const sigma = SPECTRAL_SIGMA;
  const n = points.length;
  const w = points.map((pt, i) => points.map((q, j) => (i === j ? 0 : Math.exp(-(dist(pt, q) ** 2) / (2 * sigma * sigma)))));
  const degree = w.map((row) => sum(row));
  const topRaw = degree.map((v) => Math.sqrt(v));
  const topNorm = Math.sqrt(sum(topRaw.map((v) => v * v)));
  const top = topRaw.map((v) => v / topNorm);
  let v: number[] = points.map((_, i) => Math.sin((i + 1) * 12.9898));
  const snapshots = new Map<number, number[]>();
  for (let iter = 1; iter <= SPECTRAL_ITERS; iter++) {
    const next = points.map((_, i) => (v[i] + sum(points.map((_, j) => (w[i][j] / Math.sqrt(degree[i] * degree[j])) * v[j]))) / 2);
    const dot = sum(next.map((x, i) => x * top[i]));
    const deflated = next.map((x, i) => x - dot * top[i]);
    const norm = Math.sqrt(sum(deflated.map((x) => x * x)));
    v = deflated.map((x) => x / norm);
    if (iter === 1 || iter === 3 || iter === SPECTRAL_ITERS) snapshots.set(iter, [...v]);
  }
  const within = Math.min(...w.flatMap((row, i) => row.filter((_, j) => i !== j && (i < 4) === (j < 4))));
  const between = Math.max(...w.flatMap((row, i) => row.filter((_, j) => (i < 4) !== (j < 4))));
  const g = makeGrid(n, 3);
  const frames = [
    g.snap(`初期状態: 左下4点と右上4点の類似度(ガウスカーネル、σ=${sigma})は、集まり内が対角0を除いて${f2(within)}以上・集まり間が最大${f2(between)}というブロック構造。正規化した類似度の2番目の固有ベクトルへべき乗法で近づき、その符号で2分割する。帯は中心|の左右どちらへ伸びるかで符号を示す`),
  ];
  for (const [iter, vec] of snapshots) {
    const maxAbs = Math.max(...vec.map(Math.abs));
    vec.forEach((value, i) => {
      g.put(i, 0, signedBar(value, maxAbs), "comparing");
      g.put(i, 1, f2(value), "idle");
      g.put(i, 2, value >= 0 ? "C1" : "C2", "idle");
    });
    frames.push(g.snap(`べき乗法${iter}回目(最大固有ベクトル√次数に直交化しながら): 埋め込みは[${vec.map(f2).join(", ")}]。帯が左右に分かれる境目が集まりの境界に近づく`));
  }
  v.forEach((value, i) => {
    g.put(i, 0, signedBar(value, Math.max(...v.map(Math.abs))), "pivot");
    g.put(i, 2, value >= 0 ? "C1" : "C2", "pivot");
  });
  frames.push(g.snap(`結論: 埋め込みの符号で点1〜4がC1(右向きの帯)、点5〜8がC2(左向きの帯)に分かれた。距離の近さではなくグラフのつながりの弱い場所で切るため、非凸な形の集まりにも使える`));
  return frames;
}

// ---------------------------------------------------------------- Affinity propagation
export const AP_POINTS: [number, number][] = [
  [0, 0], [0, 2], [1, 1], [6, 6], [6, 8], [7, 7],
];
export const AP_PREFERENCE = -5;
export const AP_DAMPING = 0.7;
export const AP_ITERS = 30;

function affinityPropagationSteps(): DPFrame[] {
  const points = AP_POINTS;
  const n = points.length;
  const damp = AP_DAMPING;
  const sMat = points.map((pt, i) => points.map((q, j) => (i === j ? AP_PREFERENCE : -(dist(pt, q) ** 2))));
  const resp: number[][] = points.map(() => new Array<number>(n).fill(0));
  const avail: number[][] = points.map(() => new Array<number>(n).fill(0));
  const g = makeGrid(n, 4);
  const paint = (label: string, desc: string): void => {
    const combined = resp.map((row, i) => row.map((value, k) => value + avail[i][k]));
    const assignment = combined.map((row) => row.indexOf(Math.max(...row)));
    const exemplarsNow = [...new Set(assignment)].sort((x, y) => x - y);
    combined.forEach((row, i) => {
      const clusterNo = exemplarsNow.indexOf(assignment[i]) + 1;
      g.put(i, 0, `点${assignment[i] + 1}`, assignment[i] === i ? "pivot" : "comparing");
      g.put(i, 1, f1(Math.max(...row)), "idle");
      g.put(i, 2, f1(row[i]), assignment[i] === i ? "pivot" : "idle");
      g.put(i, 3, assignment[i] === i ? `★C${clusterNo}代表点` : `C${clusterNo}所属`, assignment[i] === i ? "pivot" : "idle");
    });
    frames.push(g.snap(`${label}: ${desc}。現在の割り当ては[${assignment.map((a) => a + 1).join(",")}]`));
  };
  const frames: DPFrame[] = [
    g.snap(`初期状態: ${n}点(左下3点と右上3点)。類似度は距離の2乗の負値、対角のpreference=${AP_PREFERENCE}が代表点へのなりやすさ。責任度rと可用性aを交換し、各行でr+a最大の候補がその点の代表点になる。クラスタ数は事前に決めない`),
  ];
  for (let iter = 1; iter <= AP_ITERS; iter++) {
    for (let i = 0; i < n; i++)
      for (let k = 0; k < n; k++) {
        const best = Math.max(...range(n).filter((kk) => kk !== k).map((kk) => avail[i][kk] + sMat[i][kk]));
        resp[i][k] = damp * resp[i][k] + (1 - damp) * (sMat[i][k] - best);
      }
    for (let i = 0; i < n; i++)
      for (let k = 0; k < n; k++) {
        const value = i === k
          ? sum(range(n).filter((ii) => ii !== k).map((ii) => Math.max(0, resp[ii][k])))
          : Math.min(0, resp[k][k] + sum(range(n).filter((ii) => ii !== i && ii !== k).map((ii) => Math.max(0, resp[ii][k]))));
        avail[i][k] = damp * avail[i][k] + (1 - damp) * value;
      }
    if (iter === 1 || iter === 3 || iter === 10)
      paint(`反復${iter}`, `r+a最大の候補を代表点として表示(減衰${damp})。対角のr+aが正に育つ点が代表点候補`);
  }
  paint(`反復${AP_ITERS}`, "割り当てが安定した");
  const combined = resp.map((row, i) => row.map((value, k) => value + avail[i][k]));
  const assignment = combined.map((row) => row.indexOf(Math.max(...row)));
  const exemplars = [...new Set(assignment)].sort((x, y) => x - y);
  frames.push(g.snap(`結論: preference=${AP_PREFERENCE}のもとで${exemplars.length}クラスタ(代表点は点${exemplars.map((e) => e + 1).join("と点")})が選ばれた。代表点は実在のデータ点そのものになる`));
  return frames;
}

// ---------------------------------------------------------------- NMF
export const NMF_TERMS = ["猫", "犬", "鳥", "魚", "車"];
export const NMF_V = [
  [3, 1, 0, 2],
  [2, 3, 1, 0],
  [0, 1, 4, 3],
  [1, 0, 3, 4],
  [2, 2, 2, 2],
];
export const NMF_W0 = [
  [1, 0.5],
  [0.5, 1],
  [0.2, 1],
  [0.3, 1],
  [0.7, 0.7],
];
export const NMF_H0 = [
  [1, 0.5, 0.2, 0.3],
  [0.3, 0.5, 1, 1],
];
export const NMF_ITERS = 10;

function nmfSteps(): DPFrame[] {
  const vMat = NMF_V;
  const m = vMat.length;
  const n = vMat[0].length;
  const rank = NMF_W0[0].length;
  const wMat = NMF_W0.map((row) => [...row]);
  const hMat = NMF_H0.map((row) => [...row]);
  const recon = (): number[][] => range(m).map((i) => range(n).map((j) => sum(range(rank).map((k) => wMat[i][k] * hMat[k][j]))));
  const error = (): number => {
    const r = recon();
    return Math.sqrt(sum(range(m).flatMap((i) => range(n).map((j) => (vMat[i][j] - r[i][j]) ** 2))));
  };
  const g = makeGrid(m, n + 1);
  const paint = (state: "idle" | "comparing" | "pivot", showRecon: boolean): void => {
    const r = recon();
    range(m).forEach((i) => {
      range(n).forEach((j) => g.put(i, j, showRecon ? f1(r[i][j]) : vMat[i][j], state));
      const share = wMat[i][0] / Math.max(1e-12, wMat[i][0] + wMat[i][1]);
      g.put(i, n, `${bar(share, 1, 4)}|${bar(1 - share, 1, 4)}`, state === "idle" ? "comparing" : state);
    });
  };
  paint("idle", false);
  const initialError = error();
  const frames = [
    g.snap(`初期状態: 語×文書の行列V(${m}×${n})を、非負のW(語×トピック)とH(トピック×文書)の積で近似する。右端の帯は各語のトピック1|トピック2の配分。初期の再構成誤差は${f2(initialError)}`),
  ];
  for (let iter = 1; iter <= NMF_ITERS; iter++) {
    for (let k = 0; k < rank; k++)
      for (let j = 0; j < n; j++) {
        const r = recon();
        const num = sum(range(m).map((i) => wMat[i][k] * vMat[i][j]));
        const den = sum(range(m).map((i) => wMat[i][k] * r[i][j]));
        hMat[k][j] *= num / Math.max(den, 1e-12);
      }
    for (let i = 0; i < m; i++)
      for (let k = 0; k < rank; k++) {
        const r = recon();
        const num = sum(range(n).map((j) => hMat[k][j] * vMat[i][j]));
        const den = sum(range(n).map((j) => hMat[k][j] * r[i][j]));
        wMat[i][k] *= num / Math.max(den, 1e-12);
      }
    if (iter === 1 || iter === 2 || iter === 5 || iter === NMF_ITERS) {
      paint(iter === NMF_ITERS ? "pivot" : "comparing", true);
      frames.push(g.snap(`反復${iter}: 乗法更新でWとHを調整し、表は再構成WH(元のVと比較)。再構成誤差は${f2(error())}。帯の配分が語ごとに偏っていく`));
    }
  }
  const finalRecon = recon();
  frames.push(g.snap(`結論: 誤差は${f2(initialError)}から${f2(error())}へ減った。例えば猫×文書1は元の3に対し${f1(finalRecon[0][0])}、鳥×文書3は元の4に対し${f1(finalRecon[2][2])}。トピック1は猫・犬、トピック2は鳥・魚に重みが寄り、文書は2トピックの混合として表される`));
  return frames;
}

// ---------------------------------------------------------------- registries
export const ZUKAN4_B04_VISUALIZERS: Record<string, () => DPFrame[]> = {
  "dynamic-time-warping": dtwSteps,
  "frechet-distance": frechetSteps,
  "baum-welch-algorithm": baumWelchSteps,
  "inside-outside-algorithm": insideOutsideSteps,
  "expectation-maximization": emSteps,
  "jelinek-mercer-smoothing": jelinekMercerSteps,
  "absolute-discounting-smoothing": absoluteDiscountingSteps,
  "witten-bell-smoothing": wittenBellSteps,
  "good-turing-estimation": goodTuringSteps,
  "rocchio-relevance-feedback": rocchioSteps,
  "mean-average-precision": mapSteps,
  "mean-reciprocal-rank": mrrSteps,
  "confusion-matrix-metrics": confusionSteps,
  "roc-auc-curve": rocAucSteps,
  "k-fold-cross-validation": kFoldSteps,
  "local-outlier-factor": lofSteps,
  "optics-clustering": opticsSteps,
  "spectral-clustering": spectralSteps,
  "affinity-propagation": affinityPropagationSteps,
  "nmf-nonnegative-matrix-factorization": nmfSteps,
};

const meta = (
  chips: string[],
  cornerLabel: string,
  rowHeaders: string[],
  colHeaders: string[],
  compact = false,
  swappingLabel?: string,
): DPTableMeta => ({
  chips,
  cornerLabel,
  rowHeaders,
  colHeaders,
  ...(compact ? { compact: true } : {}),
  ...(swappingLabel ? { swappingLabel } : {}),
});

export const ZUKAN4_B04_TABLE_META: Record<string, DPTableMeta> = {
  "dynamic-time-warping": meta(
    [`A ${spark(DTW_SEQ_A)} [${DTW_SEQ_A.join(",")}]`, `B ${spark(DTW_SEQ_B)} [${DTW_SEQ_B.join(",")}]`, "強調=最適な対応経路"],
    "A \\ B",
    DTW_SEQ_A.map((v, i) => `A${i}=${v}`),
    DTW_SEQ_B.map((v, j) => `B${j}=${v}`),
  ),
  "frechet-distance": meta(
    ["P: (0,0)→(4,2)", "Q: (0,1)→(4,3)", "強調=最適な結合経路"],
    "P \\ Q",
    FRECHET_P.map((pt, i) => `P${i}`),
    FRECHET_Q.map((pt, j) => `Q${j}`),
  ),
  "baum-welch-algorithm": meta(
    [`観測列: [${BW_OBS.join(",")}]`, "αは‰・右端の帯=γ0の推移"],
    "時刻 \\ 量",
    BW_OBS.map((o, t) => `t${t + 1}`),
    ["観測", "α0‰", "α1‰", "β0", "β1", "γ0の帯"],
  ),
  "inside-outside-algorithm": meta(
    ['文: "a b a b"', "内側は‰・区間は短い順"],
    "区間 \\ 量",
    IO_SPANS.map(([i, j]) => `[${i},${j}]`),
    ["内S‰", "内A‰", "内B‰", "外S", "外A", "外B"],
  ),
  "expectation-maximization": meta(
    [`データ${EM_DATA.length}点・2成分ガウス混合`, "帯=成分1の責任度r1"],
    "データ \\ 項目",
    [...EM_DATA.map((x) => `x=${f1(x)}`), "平均μ1", "平均μ2"],
    ["r1の帯", "r1", "判定"],
  ),
  "jelinek-mercer-smoothing": meta(
    [`λ=${JM_LAMBDA}(最尤側の重み)`, `カウント合計${sum(SMOOTH_COUNTS)}`],
    "語 \\ 項目",
    [...SMOOTH_WORDS, "合計"],
    ["カウント", "最尤c/N", "背景", "λ·最尤", "(1-λ)·背景", "P"],
  ),
  "absolute-discounting-smoothing": meta(
    [`割引D=${AD_DISCOUNT}`, `λ=D×種類数/N=${f3((AD_DISCOUNT * SMOOTH_COUNTS.filter((c) => c > 0).length) / sum(SMOOTH_COUNTS))}`],
    "語 \\ 項目",
    [...SMOOTH_WORDS, "合計"],
    ["カウント", "max(c-D,0)", "割引項", "背景", "補間項", "P"],
  ),
  "witten-bell-smoothing": meta(
    [`N=${sum(SMOOTH_COUNTS)}・種類数T=${SMOOTH_COUNTS.filter((c) => c > 0).length}`, "未知質量=T/(N+T)・帯=配分"],
    "語 \\ 項目",
    [...SMOOTH_WORDS, "合計"],
    ["カウント", "Pの帯", "P"],
  ),
  "good-turing-estimation": meta(
    ["r*=(r+1)N_(r+1)/N_r", "帯=クラス総質量"],
    "頻度r \\ 項目",
    [...GT_NR.map((_, r) => `r=${r}`), "合計"],
    ["種類数", "r*", "総質量の帯", "総質量"],
  ),
  "rocchio-relevance-feedback": meta(
    [`α=${ROCCHIO_WEIGHTS.alpha} β=${ROCCHIO_WEIGHTS.beta} γ=${ROCCHIO_WEIGHTS.gamma}`, "帯=語の重み"],
    "語 \\ 項目",
    ROCCHIO_TERMS,
    ["元のq", "関連を足した途中", "新しいq", "新しい重み"],
    false,
    "0にクリップされた語",
  ),
  "mean-average-precision": meta(
    [`${MAP_RANKINGS.length}クエリ・上位${MAP_RANKINGS[0].length}件`, "セル=判定/適合率@順位"],
    "クエリ \\ 順位",
    [...MAP_RANKINGS.map((_, i) => `Q${i + 1}`), "平均"],
    [...range(MAP_RANKINGS[0].length).map((k) => `${k + 1}位`), "AP/MAP"],
    true,
  ),
  "mean-reciprocal-rank": meta(
    [`${MRR_RANKINGS.length}クエリ・上位${MRR_RANKINGS[0].length}件`, "RR=最初の関連順位の逆数"],
    "クエリ \\ 順位",
    [...MRR_RANKINGS.map((_, i) => `Q${i + 1}`), "平均"],
    [...range(MRR_RANKINGS[0].length).map((k) => `${k + 1}位`), "RR/MRR"],
    true,
  ),
  "confusion-matrix-metrics": meta(
    ["実際×予測の混同行列", "対角が正解"],
    "実際 \\ 予測/指標",
    [...CONFUSION_LABELS, "合計/マクロ平均"],
    [...CONFUSION_LABELS.map((l) => `予測:${l}`), "再現率", "適合率", "F1"],
    false,
    "誤判定",
  ),
  "roc-auc-curve": meta(
    [`陽性${sum(ROC_LABELS)}件・陰性${ROC_LABELS.length - sum(ROC_LABELS)}件`, "●=ROC曲線の点・点線=偶然"],
    "TPR \\ FPR",
    ["1.0", "0.8", "0.6", "0.4", "0.2", "0"],
    ["0", "0.2", "0.4", "0.6", "0.8", "1.0"],
  ),
  "k-fold-cross-validation": meta(
    [`${KFOLD_K}-fold・分類器は1-NN`, "各件が1回だけテスト側"],
    "点(座標)=ラベル \\ 項目",
    KFOLD_POINTS.map((pt, i) => `点${i + 1}(${pt.join(",")})=${KFOLD_LABELS[i]}`),
    ["フォールド", "予測", "正誤"],
    false,
    "誤り",
  ),
  "local-outlier-factor": meta(
    [`k=${LOF_K}近傍`, "帯=LOF(1より大きいほど疎)"],
    "点 \\ 項目",
    LOF_POINTS.map((pt, i) => `点${i + 1}(${pt.join(",")})`),
    ["k距離", "lrd", "LOFの帯と値"],
    false,
    "外れ値寄り",
  ),
  "optics-clustering": meta(
    [`ε=${OPTICS_EPS}・minPts=${OPTICS_MIN_PTS}`, "帯=到達可能性距離(谷=クラスタ)"],
    "順序 \\ 項目",
    range(OPTICS_POINTS.length).map((i) => `${i + 1}番目`),
    ["点", "到達可能性の帯", "値", "クラスタ"],
    false,
    "ノイズ",
  ),
  "spectral-clustering": meta(
    [`ガウスカーネル σ=${SPECTRAL_SIGMA}`, "帯の向き=埋め込みの符号"],
    "点 \\ 項目",
    SPECTRAL_POINTS.map((pt, i) => `点${i + 1}(${pt.join(",")})`),
    ["埋め込みの帯", "値", "クラスタ"],
  ),
  "affinity-propagation": meta(
    [`preference=${AP_PREFERENCE}・減衰${AP_DAMPING}`, "★=代表点(自分自身を選ぶ)"],
    "点 \\ 項目",
    AP_POINTS.map((pt, i) => `点${i + 1}(${pt.join(",")})`),
    ["代表点", "r+a最大", "自分のr+a", "判定"],
  ),
  "nmf-nonnegative-matrix-factorization": meta(
    [`ランク${NMF_W0[0].length}・乗法更新${NMF_ITERS}回`, "右端の帯=トピック1|2の配分"],
    "語 \\ 文書/配分",
    NMF_TERMS,
    ["文書1", "文書2", "文書3", "文書4", "Wの配分"],
  ),
};
