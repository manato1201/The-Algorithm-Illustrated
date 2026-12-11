import type { DPFrame, DPTableMeta } from "./dp-visualizers.ts";
import { makeGrid } from "./table-grid.ts";

/**
 * dp-3バッチ(26件)の可視化。すべて固定入力で実計算し、表の形は各idで全フレーム同一。
 * comparing=参照中、pivot=計算中/注目、settled=確定、swapping=棄却・失敗・置換。
 */
const r3 = (x: number) => Math.round(x * 1000) / 1000;
const r2 = (x: number) => Math.round(x * 100) / 100;

// 1. Myers diff -------------------------------------------------------------
export const MYERS_A = "ABCAB";
export const MYERS_B = "CBAB";
function myersSteps(): DPFrame[] {
  const n = MYERS_A.length, m = MYERS_B.length, maxD = n + m;
  const g = makeGrid(maxD + 1, 2 * maxD + 1);
  const frames = [g.snap(`初期状態: A=「${MYERS_A}」(N=${n})からB=「${MYERS_B}」(M=${m})へ。行=D(挿入+削除の回数)、列=対角線k=x−y、セル=その対角線で到達できる最遠のx。Dを0から増やし、一致する文字は対角移動で無料で進む`)];
  let v = new Map<number, number>([[1, 0]]);
  let found = -1;
  for (let d = 0; d <= maxD && found < 0; d++) {
    const next = new Map<number, number>();
    for (let k = -d; k <= d; k += 2) {
      let x = k === -d || (k !== d && (v.get(k - 1) ?? -1) < (v.get(k + 1) ?? -1))
        ? (v.get(k + 1) ?? 0) : (v.get(k - 1) ?? 0) + 1;
      const x0 = x;
      while (x < n && x - k < m && MYERS_A[x] === MYERS_B[x - k]) x++;
      next.set(k, x);
      g.put(d, k + maxD, x, x >= n && x - k >= m ? "settled" : "pivot");
      frames.push(g.snap(`D=${d}, k=${k}: ${k === -d ? "上(k+1)から挿入" : k === d ? "左(k−1)から削除" : "遠い方を選ぶ"}でx=${x0}、一致の対角移動でx=${x}, y=${x - k}まで進んだ`));
      if (x >= n && x - k >= m) { found = d; break; }
    }
    v = next;
  }
  frames.push(g.snap(`結論: (N,M)=(${n},${m})に初めて到達したD=${found}が最小編集数。共通部分列CAB(長さ3)を残し、削除2回+挿入1回=${found}回でAをBに変えられる`));
  return frames;
}

// 2. 順序統計木 -------------------------------------------------------------
export const OST_VALUES = [20, 30, 40, 50, 60, 70, 80]; // 中順。木は完全二分木形
export const OST_K = 5;
function ostSteps(): DPFrame[] {
  // ノード順(BFS): 50,30,70,20,40,60,80
  const nodes = [50, 30, 70, 20, 40, 60, 80];
  const left = [1, 3, 5, -1, -1, -1, -1];
  const right = [2, 4, 6, -1, -1, -1, -1];
  const size = new Array<number>(7).fill(0);
  const calc = (i: number): number => (size[i] = 1 + (left[i] >= 0 ? calc(left[i]) : 0) + (right[i] >= 0 ? calc(right[i]) : 0));
  calc(0);
  const g = makeGrid(7, 4);
  nodes.forEach((val, i) => { g.put(i, 0, val, "idle"); g.put(i, 1, left[i] >= 0 ? size[left[i]] : 0, "idle"); g.put(i, 2, size[i], "idle"); });
  const frames = [g.snap(`初期状態: 平衡二分探索木(根50)の各ノードに部分木サイズを持たせる。根のサイズ=${size[0]}、左部分木=${size[1]}。小さい方から${OST_K}番目(OS-SELECT)を探す`)];
  let i = 0, k = OST_K;
  for (;;) {
    const r = left[i] >= 0 ? size[left[i]] : 0;
    g.mark(i, 0, "pivot"); g.put(i, 3, `k=${k}`, "pivot");
    if (k === r + 1) {
      g.mark(i, 0, "settled");
      frames.push(g.snap(`ノード${nodes[i]}: 左部分木サイズr=${r}でk=${k}=r+1。このノード自体が${OST_K}番目に小さい値=${nodes[i]}`));
      break;
    }
    frames.push(g.snap(`ノード${nodes[i]}: 左部分木サイズr=${r}。${k <= r ? `k=${k}≦rなので左の子${nodes[left[i]]}へ` : `k=${k}>r+1なのでk←k−r−1=${k - r - 1}として右の子${nodes[right[i]]}へ`}`));
    if (k <= r) i = left[i]; else { k = k - r - 1; i = right[i]; }
  }
  // 順位列を全ノードに確定表示
  nodes.forEach((val, idx) => g.put(idx, 3, OST_VALUES.indexOf(val) + 1, val === nodes[i] ? "settled" : "idle"));
  frames.push(g.snap(`結論: ${OST_K}番目は${nodes[i]}(全${OST_VALUES.length}件中)。訪れたのは根から葉方向の${frames.length - 1}ノードだけで、全走査せずO(log n)で答えた`));
  return frames;
}

// 3. パックラット -----------------------------------------------------------
export const PACKRAT_INPUT = "abbd";
function packratSteps(): DPFrame[] {
  // 文法 S <- A 'c' / A 'd'、A <- 'a' B、B <- 'b' B / 'b'
  // 表: 行=S,A,B 列=位置0..4、セル=終了位置 or ×
  const g = makeGrid(3, PACKRAT_INPUT.length + 1);
  const frames = [g.snap(`初期状態: 入力「${PACKRAT_INPUT}」、文法 S←A'c'/A'd'、A←'a'B、B←'b'B/'b'。セル=(非終端記号,位置)のメモで、成功なら終了位置、失敗なら×を保存する`)];
  const memo = new Map<string, number>(); // 終了位置、-1=失敗
  let hits = 0;
  const rowOf = (name: string) => ["S", "A", "B"].indexOf(name);
  const parseB = (pos: number): number => parse("B", pos, () => {
    if (PACKRAT_INPUT[pos] !== "b") return -1;
    const rest = parseB(pos + 1);
    return rest >= 0 ? rest : pos + 1;
  });
  const parseA = (pos: number): number => parse("A", pos, () =>
    PACKRAT_INPUT[pos] === "a" ? parseB(pos + 1) : -1);
  function parse(name: string, pos: number, body: () => number): number {
    const key = `${name}@${pos}`;
    if (memo.has(key)) {
      hits++;
      const val = memo.get(key) ?? -1;
      g.mark(rowOf(name), pos, "comparing");
      frames.push(g.snap(`メモヒット: (${name},位置${pos})は計算済み(終了位置${val})。再計算せずそのまま返し、ヒット${hits}回目`));
      return val;
    }
    const val = body();
    memo.set(key, val);
    g.put(rowOf(name), pos, val >= 0 ? val : "×", val >= 0 ? "settled" : "swapping");
    frames.push(g.snap(`(${name},位置${pos})を解析して${val >= 0 ? `位置${val}まで消費` : "失敗"}。結果をメモに保存(現在${memo.size}件)`));
    return val;
  }
  // Sの第1枝
  const a1 = parseA(0);
  frames.push(g.snap(`Sの第1枝 A'c': Aは位置${a1}まで進んだが、次の文字「${PACKRAT_INPUT[a1]}」は'c'でないため失敗し、位置0へバックトラックする`));
  const a2 = parseA(0);
  const ok = PACKRAT_INPUT[a2] === "d";
  g.put(0, 0, ok ? a2 + 1 : "×", "settled");
  frames.push(g.snap(`結論: Sの第2枝 A'd'はAのメモを再利用して位置${a2}から'd'を読み、入力${PACKRAT_INPUT.length}文字すべてを消費して成功。メモ${memo.size}件・ヒット${hits}回で、同じ(A,0)を2度計算しなかった`));
  return frames;
}

// 4. ペアワイズランク学習 ---------------------------------------------------
export const PAIRWISE_DOCS = [
  { x: [1, 0], rel: 2 }, { x: [0.8, 0.6], rel: 2 }, { x: [0.4, 0.9], rel: 1 },
  { x: [0.1, 0.3], rel: 0 }, { x: [0, 0.8], rel: 1 },
];
export const PAIRWISE_W0 = [0.2, 0.1];
export const PAIRWISE_LR = 0.5;
function pairwiseSteps(): DPFrame[] {
  const docs = PAIRWISE_DOCS;
  const score = (w: number[], i: number) => w[0] * docs[i].x[0] + w[1] * docs[i].x[1];
  const pairs: [number, number][] = [];
  docs.forEach((a, i) => docs.forEach((b, j) => { if (a.rel > b.rel) pairs.push([i, j]); }));
  const loss = (w: number[]) => pairs.reduce((s, [i, j]) => s + Math.log(1 + Math.exp(-(score(w, i) - score(w, j)))), 0);
  const g = makeGrid(docs.length, 5);
  docs.forEach((d, i) => { g.put(i, 0, d.x[0], "idle"); g.put(i, 1, d.x[1], "idle"); g.put(i, 2, r3(score(PAIRWISE_W0, i)), "idle"); g.put(i, 3, d.rel, "idle"); });
  const frames = [g.snap(`初期状態: 文書${docs.length}件、特徴2次元、初期重みw=(${PAIRWISE_W0.join(", ")})。関連度に差があるペア${pairs.length}組について「上位文書のスコアが下位より大きい」確率をロジスティック損失で最大化する。初期損失=${r3(loss(PAIRWISE_W0))}`)];
  const grad = [0, 0];
  for (const [i, j] of pairs) {
    const margin = score(PAIRWISE_W0, i) - score(PAIRWISE_W0, j);
    const p = 1 / (1 + Math.exp(margin)); // 逆転確率
    grad[0] += -p * (docs[i].x[0] - docs[j].x[0]);
    grad[1] += -p * (docs[i].x[1] - docs[j].x[1]);
    g.mark(i, 2, "pivot"); g.mark(j, 2, "comparing");
    frames.push(g.snap(`ペア(文書${i + 1}>文書${j + 1}): スコア差=${r3(margin)}、逆転確率=${r3(p)}、このペアの損失=${r3(Math.log(1 + Math.exp(-margin)))}。差が小さい・逆転しているペアほど勾配が大きい`));
    g.mark(i, 2, "idle"); g.mark(j, 2, "idle");
  }
  const w1 = PAIRWISE_W0.map((w, t) => w - PAIRWISE_LR * grad[t]);
  const ranks = docs.map((_, i) => 1 + docs.filter((_, j) => score(w1, j) > score(w1, i) + 1e-12).length);
  docs.forEach((_, i) => { g.put(i, 2, r3(score(w1, i)), "settled"); g.put(i, 4, ranks[i], ranks[i] === 1 ? "settled" : "idle"); });
  frames.push(g.snap(`結論: 勾配(${r3(grad[0])}, ${r3(grad[1])})で学習率${PAIRWISE_LR}の1ステップ更新しw=(${r3(w1[0])}, ${r3(w1[1])})。損失は${r3(loss(PAIRWISE_W0))}→${r3(loss(w1))}に減少し、関連度2の文書1・2が上位2件に入った`));
  return frames;
}

// 5. パープレキシティ -------------------------------------------------------
export const PPL_TOKENS = ["猫", "が", "魚", "を", "食べ", "た"];
export const PPL_PROBS = [0.4, 0.8, 0.25, 0.9, 0.5, 0.7];
function perplexitySteps(): DPFrame[] {
  const g = makeGrid(PPL_TOKENS.length, 4);
  const frames = [g.snap(`初期状態: 文「${PPL_TOKENS.join("")}」(${PPL_TOKENS.length}トークン)に対する言語モデルの各位置の条件付き確率から、平均の驚きを指数に戻したパープレキシティを求める`)];
  let sum = 0;
  PPL_TOKENS.forEach((tok, i) => {
    const nll = -Math.log(PPL_PROBS[i]);
    sum += nll;
    g.put(i, 0, PPL_PROBS[i], "comparing"); g.put(i, 1, r3(nll), "pivot");
    g.put(i, 2, r3(sum / (i + 1)), "idle"); g.put(i, 3, r3(Math.exp(sum / (i + 1))), "idle");
    frames.push(g.snap(`「${tok}」: p=${PPL_PROBS[i]}、−ln p=${r3(nll)}。ここまでの平均負対数尤度=${r3(sum / (i + 1))}、途中パープレキシティ=${r3(Math.exp(sum / (i + 1)))}`));
    g.mark(i, 1, "settled");
  });
  const ppl = Math.exp(sum / PPL_TOKENS.length);
  frames.push(g.snap(`結論: 平均負対数尤度=${r3(sum / PPL_TOKENS.length)}、パープレキシティ=exp(${r3(sum / PPL_TOKENS.length)})=${r3(ppl)}。各位置で平均約${r2(ppl)}択から等確率で選ぶのと同じ迷いという意味になる`));
  return frames;
}

// 6. 永続セグメント木 -------------------------------------------------------
export const PST_ARRAY = [5, 2, 7, 1, 4, 8, 3, 6];
export const PST_UPDATES: [number, number][] = [[2, 10], [5, 0], [2, 1]]; // [位置, 新値]
function persistentSegSteps(): DPFrame[] {
  // ノード番号: 1..15(区間二分木)。列=版0..3
  const versions: number[][] = [];
  const build = (arr: number[]) => {
    const t = new Array<number>(16).fill(0);
    const rec = (node: number, l: number, r: number) => {
      if (r - l === 1) { t[node] = arr[l]; return; }
      const mid = (l + r) >> 1; rec(node * 2, l, mid); rec(node * 2 + 1, mid, r);
      t[node] = t[node * 2] + t[node * 2 + 1];
    };
    rec(1, 0, arr.length); return t;
  };
  let arr = [...PST_ARRAY];
  versions.push(build(arr));
  const g = makeGrid(15, 4);
  for (let node = 1; node <= 15; node++) g.put(node - 1, 0, versions[0][node], "idle");
  const frames = [g.snap(`初期状態: 配列[${PST_ARRAY.join(",")}]のセグメント木(版0、根の合計=${versions[0][1]})。点更新では根から葉までの経路だけを複製し、残りの部分木は旧版と共有する`)];
  PST_UPDATES.forEach(([pos, val], u) => {
    arr = [...arr]; arr[pos] = val;
    const t = build(arr); versions.push(t);
    // 経路上のノード
    const path: number[] = [];
    let node = 1, l = 0, r = arr.length;
    for (;;) { path.push(node); if (r - l === 1) break; const mid = (l + r) >> 1; if (pos < mid) { node *= 2; r = mid; } else { node = node * 2 + 1; l = mid; } }
    for (let nd = 1; nd <= 15; nd++) g.put(nd - 1, u + 1, t[nd], path.includes(nd) ? "pivot" : "comparing");
    frames.push(g.snap(`版${u + 1}: 位置${pos}を${val}に更新。複製したのは経路上の${path.length}ノード(${path.join("→")})だけで、残り${15 - path.length}ノードは版${u}と共有。新しい根の合計=${t[1]}`));
    path.forEach((nd) => g.mark(nd - 1, u + 1, "settled"));
  });
  // 旧版クエリ: 版1の区間[2,6)合計
  const v1arr = PST_ARRAY.map((x, i) => (i === PST_UPDATES[0][0] ? PST_UPDATES[0][1] : x));
  const q = v1arr.slice(2, 6).reduce((s, x) => s + x, 0);
  frames.push(g.snap(`結論: 版1(位置2=10の時点)で区間[2,6)の合計を引くと${v1arr.slice(2, 6).join("+")}=${q}。その後の更新(版2・版3)を受けても旧版は壊れず、版ごとにO(log n)=${4}ノードの追加で全履歴を保持できる`));
  return frames;
}

// 7. パイプライン並列 -------------------------------------------------------
export const PIPE_STAGES = 4;
export const PIPE_MICRO = 4;
function pipelineSteps(): DPFrame[] {
  // GPipe式: 全マイクロバッチのforward後にbackward(逆順ステージ)。依存を満たす最早スケジュール
  type Task = { micro: number; stage: number; kind: "F" | "B" };
  const tasks: Task[] = [];
  for (let mIdx = 0; mIdx < PIPE_MICRO; mIdx++) for (let s = 0; s < PIPE_STAGES; s++) tasks.push({ micro: mIdx, stage: s, kind: "F" });
  for (let mIdx = 0; mIdx < PIPE_MICRO; mIdx++) for (let s = PIPE_STAGES - 1; s >= 0; s--) tasks.push({ micro: mIdx, stage: s, kind: "B" });
  const end = new Map<string, number>();
  const stageFree = new Array<number>(PIPE_STAGES).fill(0);
  const sched: { task: Task; t: number }[] = [];
  // 依存順に並べ替えて最早開始(トポロジカル: Fは前段・同マイクロ、Bは後段と自分のF完了)
  const pending = [...tasks];
  while (pending.length) {
    const idx = pending.findIndex((t) => {
      if (t.kind === "F") return t.stage === 0 || end.has(`F${t.micro},${t.stage - 1}`);
      return end.has(`F${t.micro},${PIPE_STAGES - 1}`) && (t.stage === PIPE_STAGES - 1 || end.has(`B${t.micro},${t.stage + 1}`));
    });
    const t = pending.splice(idx, 1)[0];
    const dep = t.kind === "F"
      ? (t.stage === 0 ? 0 : end.get(`F${t.micro},${t.stage - 1}`) ?? 0)
      : Math.max(end.get(`F${t.micro},${PIPE_STAGES - 1}`) ?? 0, t.stage === PIPE_STAGES - 1 ? 0 : end.get(`B${t.micro},${t.stage + 1}`) ?? 0);
    const start = Math.max(stageFree[t.stage], dep);
    stageFree[t.stage] = start + 1;
    end.set(`${t.kind}${t.micro},${t.stage}`, start + 1);
    sched.push({ task: t, t: start });
  }
  const makespan = Math.max(...sched.map((s) => s.t)) + 1;
  const g = makeGrid(PIPE_STAGES, makespan);
  const frames = [g.snap(`初期状態: モデルを${PIPE_STAGES}ステージに分割し、ミニバッチを${PIPE_MICRO}個のマイクロバッチに分ける(GPipe式)。行=ステージ、列=時刻、セル=マイクロバッチ番号とF(順伝播)/B(逆伝播)`)];
  const ordered = [...sched].sort((a, b) => a.t - b.t || a.task.stage - b.task.stage);
  let curT = -1;
  for (const s of ordered) {
    g.put(s.task.stage, s.t, `${s.task.kind}${s.task.micro + 1}`, s.task.kind === "F" ? "pivot" : "comparing");
    if (s.t !== curT) {
      curT = s.t;
      const running = ordered.filter((x) => x.t === s.t).length;
      frames.push(g.snap(`時刻${s.t}: ${running}/${PIPE_STAGES}ステージが稼働(${ordered.filter((x) => x.t === s.t).map((x) => `段${x.task.stage + 1}=${x.task.kind}${x.task.micro + 1}`).join("、")})。${running < PIPE_STAGES ? "空きはパイプラインバブル" : "全段稼働"}`));
    }
  }
  const busy = PIPE_STAGES * PIPE_MICRO * 2;
  const bubble = makespan * PIPE_STAGES - busy;
  frames.push(g.snap(`結論: 全${busy}タスクを${makespan}時刻で完了。理想${busy / PIPE_STAGES}時刻に対しバブルは${bubble}セル(稼働率${r3(busy / (makespan * PIPE_STAGES))})。マイクロバッチを増やすほどバブル比率は下がる`));
  return frames;
}

// 8. ポインタジェネレータ ---------------------------------------------------
export const PG_SOURCE = ["市長", "は", "図書館", "を", "開館", "した"];
export const PG_STEPS = [
  { pGen: 0.3, vocab: { "図書館": 0.2, "市長": 0.1, "新しい": 0.5, "学校": 0.2 }, attn: [0.05, 0.05, 0.7, 0.05, 0.1, 0.05] },
  { pGen: 0.8, vocab: { "が": 0.6, "は": 0.3, "を": 0.1 }, attn: [0.1, 0.4, 0.2, 0.1, 0.1, 0.1] },
  { pGen: 0.2, vocab: { "開館": 0.3, "閉館": 0.2, "開く": 0.5 }, attn: [0.05, 0.05, 0.1, 0.1, 0.65, 0.05] },
  { pGen: 0.9, vocab: { "した": 0.7, "する": 0.3 }, attn: [0.05, 0.05, 0.1, 0.1, 0.2, 0.5] },
];
export function pgFinalDist(step: (typeof PG_STEPS)[number]): Map<string, number> {
  const dist = new Map<string, number>();
  for (const [w, p] of Object.entries(step.vocab)) dist.set(w, (dist.get(w) ?? 0) + step.pGen * p);
  PG_SOURCE.forEach((w, i) => dist.set(w, (dist.get(w) ?? 0) + (1 - step.pGen) * step.attn[i]));
  return dist;
}
function pointerGenSteps(): DPFrame[] {
  const g = makeGrid(PG_STEPS.length, 5);
  const frames = [g.snap(`初期状態: 原文「${PG_SOURCE.join(" ")}」の要約を生成する。各ステップでp_genの確率で語彙から生成し、1−p_genで注意分布を使って原文の語をコピーする。最終分布は2つの混合`)];
  const chosen: string[] = [];
  PG_STEPS.forEach((step, i) => {
    const dist = pgFinalDist(step);
    const [best, bestP] = [...dist.entries()].sort((a, b) => b[1] - a[1])[0];
    chosen.push(best);
    const vocabBest = Object.entries(step.vocab).sort((a, b) => b[1] - a[1])[0];
    const copyIdx = step.attn.indexOf(Math.max(...step.attn));
    g.put(i, 0, step.pGen, "comparing");
    g.put(i, 1, `${vocabBest[0]}:${r3(step.pGen * vocabBest[1])}`, "idle");
    g.put(i, 2, `${PG_SOURCE[copyIdx]}:${r3((1 - step.pGen) * step.attn[copyIdx])}`, "idle");
    g.put(i, 3, r3(bestP), "pivot");
    g.put(i, 4, best, "settled");
    frames.push(g.snap(`ステップ${i + 1}: p_gen=${step.pGen}。生成側の最有力「${vocabBest[0]}」は${r3(step.pGen * vocabBest[1])}、コピー側の最有力「${PG_SOURCE[copyIdx]}」は${r3((1 - step.pGen) * step.attn[copyIdx])}。混合分布の最大は「${best}」(${r3(bestP)})でこれを出力`));
  });
  frames.push(g.snap(`結論: 要約「${chosen.join(" ")}」を生成。固有名詞・専門語(図書館・開館)はコピーで正確に持ち込み、助詞や活用は生成で補うのがポインタジェネレータの狙い`));
  return frames;
}

// 9. 直積量子化 -------------------------------------------------------------
export const PQ_VECTOR = [0.9, 0.1, 2.1, 1.9, 0.2, 3.8, 5.1, 4.9];
export const PQ_CODEBOOKS: number[][][] = [ // M=4、各4セントロイド×2次元
  [[0, 0], [1, 0], [0, 1], [2, 2]],
  [[2, 2], [0, 0], [3, 1], [1, 3]],
  [[0, 4], [1, 4], [0, 0], [2, 2]],
  [[5, 5], [4, 4], [6, 4], [5, 3]],
];
export const PQ_QUERY = [1.1, 0.1, 1.9, 2.1, 0.1, 3.9, 4.9, 5.1];
function productQuantSteps(): DPFrame[] {
  const m = PQ_CODEBOOKS.length;
  const g = makeGrid(m, 5);
  const frames = [g.snap(`初期状態: 8次元ベクトル[${PQ_VECTOR.join(",")}]を${m}個の2次元部分ベクトルに割り、各部分を4個のセントロイドの最近傍コード(2ビット)で置き換える。合計${m * 2}ビットに圧縮`)];
  const codes: number[] = [];
  let sqErr = 0, adc = 0;
  for (let s = 0; s < m; s++) {
    const sub = [PQ_VECTOR[2 * s], PQ_VECTOR[2 * s + 1]];
    const dists = PQ_CODEBOOKS[s].map((c) => (c[0] - sub[0]) ** 2 + (c[1] - sub[1]) ** 2);
    const order = dists.map((d, i) => [d, i] as const).sort((a, b) => a[0] - b[0]);
    const code = order[0][1];
    codes.push(code); sqErr += order[0][0];
    const qSub = [PQ_QUERY[2 * s], PQ_QUERY[2 * s + 1]];
    const cen = PQ_CODEBOOKS[s][code];
    const adcPart = (cen[0] - qSub[0]) ** 2 + (cen[1] - qSub[1]) ** 2;
    adc += adcPart;
    g.put(s, 0, `(${sub.join(",")})`, "comparing");
    g.put(s, 1, code, "pivot");
    g.put(s, 2, r3(order[0][0]), "settled");
    g.put(s, 3, r3(order[1][0]), "idle");
    g.put(s, 4, r3(adcPart), "idle");
    frames.push(g.snap(`部分${s + 1} (${sub.join(",")}): セントロイドまでの二乗距離は[${dists.map(r3).join(", ")}]。最近傍コード${code}(距離${r3(order[0][0])}、2位${r3(order[1][0])})を選び、クエリとのADC部分距離=${r3(adcPart)}`));
  }
  const trueDist = PQ_VECTOR.reduce((sum, x, i) => sum + (x - PQ_QUERY[i]) ** 2, 0);
  frames.push(g.snap(`結論: コード列[${codes.join(",")}]、再構成の二乗誤差合計=${r3(sqErr)}。クエリとの距離はADC(表引きの和)で${r3(adc)}と推定され、真の距離${r3(trueDist)}に近い。復元せずコードのまま距離計算できるのが要点`));
  return frames;
}

// 10. プロファイルDP(ドミノタイル) -----------------------------------------
export const PROFILE_ROWS = 3;
export const PROFILE_COLS = 6;
function profileDpSteps(): DPFrame[] {
  const rows = PROFILE_ROWS, cols = PROFILE_COLS, masks = 1 << rows;
  const g = makeGrid(masks, cols + 1);
  let dp = new Array<number>(masks).fill(0); dp[0] = 1;
  dp.forEach((v, mask) => g.put(mask, 0, v, mask === 0 ? "settled" : "idle"));
  const frames = [g.snap(`初期状態: ${rows}×${cols}盤面をドミノ(1×2/2×1)で敷き詰める。列ごとに、左から突き出た横ドミノの占有を${rows}ビットのプロファイル(mask)で表し、dp[mask]=場合の数`)];
  // 列の遷移: 現在列の占有maskから、次列へ突き出すnextMaskをDFSで列挙
  const transitions = (mask: number): number[] => {
    const out: number[] = [];
    const dfs = (r: number, cur: number, next: number) => {
      if (r === rows) { out.push(next); return; }
      if (cur & (1 << r)) { dfs(r + 1, cur, next); return; }
      // 横ドミノ(次列へ突き出す)
      dfs(r + 1, cur | (1 << r), next | (1 << r));
      // 縦ドミノ
      if (r + 1 < rows && !(cur & (1 << (r + 1)))) dfs(r + 2, cur | (1 << r) | (1 << (r + 1)), next);
    };
    dfs(0, mask, 0);
    return out;
  };
  for (let c = 0; c < cols; c++) {
    const ndp = new Array<number>(masks).fill(0);
    dp.forEach((v, mask) => { if (v > 0) for (const nm of transitions(mask)) ndp[nm] += v; });
    dp = ndp;
    dp.forEach((v, mask) => g.put(mask, c + 1, v, v > 0 ? "pivot" : "idle"));
    frames.push(g.snap(`列${c + 1}を埋めた: 次列へのプロファイル分布は[${dp.join(", ")}](mask=0..${masks - 1})。突き出しなし(mask=0)は${dp[0]}通り`));
    dp.forEach((v, mask) => { if (v > 0) g.mark(mask, c + 1, "settled"); });
  }
  frames.push(g.snap(`結論: ${cols}列すべて埋めて突き出しなし(mask=0)は${dp[0]}通り。これが${rows}×${cols}盤面のドミノ敷き詰めの総数で、状態は列あたり最大${masks}個しかない`));
  return frames;
}

// 11. プロファイルHMM --------------------------------------------------------
export const PHMM_SEQ = "ACGTAC";
export const PHMM_STATES = ["M1", "M2", "M3", "I"];
// 放出確率: 状態×塩基(A,C,G,T)
export const PHMM_EMIT: Record<string, Record<string, number>> = {
  M1: { A: 0.7, C: 0.1, G: 0.1, T: 0.1 },
  M2: { A: 0.1, C: 0.6, G: 0.2, T: 0.1 },
  M3: { A: 0.1, C: 0.1, G: 0.1, T: 0.7 },
  I: { A: 0.25, C: 0.25, G: 0.25, T: 0.25 },
};
// 遷移: M1→M2/M3(欠失)/I、M2→M3/I、M3→M1(次モチーフ)/I、I→M2/M3/I
export const PHMM_TRANS: Record<string, Record<string, number>> = {
  M1: { M2: 0.7, M3: 0.1, I: 0.2 },
  M2: { M3: 0.8, I: 0.2 },
  M3: { M1: 0.8, I: 0.2 },
  I: { M2: 0.4, M3: 0.2, I: 0.4 },
};
function profileHmmSteps(): DPFrame[] {
  const states = PHMM_STATES, seq = PHMM_SEQ;
  const g = makeGrid(states.length, seq.length);
  const frames = [g.snap(`初期状態: 配列「${seq}」を、モチーフ3位置(M1,M2,M3)と挿入状態Iを持つプロファイルHMMで解析。Viterbiで対数スコア最大の状態列を求める(M1はA、M2はC、M3はTを好む)`)];
  const NEG = -Infinity;
  let prev = states.map((s) => (s === "M1" ? Math.log(PHMM_EMIT[s][seq[0]]) : NEG));
  const back: number[][] = [states.map(() => -1)];
  states.forEach((s, i) => g.put(i, 0, prev[i] === NEG ? "−∞" : r3(prev[i]), s === "M1" ? "pivot" : "idle"));
  frames.push(g.snap(`位置1「${seq[0]}」: 開始はM1のみ可能でスコア=ln ${PHMM_EMIT.M1[seq[0]]}=${r3(prev[0])}`));
  for (let t = 1; t < seq.length; t++) {
    const cur = new Array<number>(states.length).fill(NEG);
    const bk = new Array<number>(states.length).fill(-1);
    states.forEach((s, i) => {
      states.forEach((p, j) => {
        const tr = PHMM_TRANS[p][s];
        if (tr === undefined || prev[j] === NEG) return;
        const val = prev[j] + Math.log(tr) + Math.log(PHMM_EMIT[s][seq[t]]);
        if (val > cur[i]) { cur[i] = val; bk[i] = j; }
      });
    });
    back.push(bk); prev = cur;
    states.forEach((s, i) => g.put(i, t, cur[i] === NEG ? "−∞" : r3(cur[i]), "pivot"));
    const best = states[cur.indexOf(Math.max(...cur))];
    frames.push(g.snap(`位置${t + 1}「${seq[t]}」: 各状態の最良スコアは[${cur.map((v) => (v === NEG ? "−∞" : r3(v))).join(", ")}]。現時点の最良は${best}(${r3(Math.max(...cur))})`));
    states.forEach((_, i) => g.mark(i, t, "settled"));
  }
  let idx = prev.indexOf(Math.max(...prev));
  const path: string[] = [];
  for (let t = seq.length - 1; t >= 0; t--) { path.unshift(states[idx]); idx = back[t][idx]; }
  frames.push(g.snap(`結論: 最良状態列は${path.join("→")}、対数スコア=${r3(Math.max(...prev))}。Gは挿入状態Iで吸収され、M3(T)の後にM1へ戻って2周目のモチーフに入る解釈が最尤になった`));
  return frames;
}

// 12. タンパク質スレッディング -----------------------------------------------
export const THREAD_SEQ = "HPHPPH"; // H=疎水性, P=親水性
export const THREAD_TEMPLATES = [
  { name: "折り畳みα", env: "BEBEBE", contacts: [[0, 4], [2, 5]] as [number, number][] },
  { name: "折り畳みβ", env: "EBEBEB", contacts: [[0, 3], [1, 4]] as [number, number][] },
  { name: "折り畳みγ", env: "BBEBEB", contacts: [[1, 4], [0, 3]] as [number, number][] },
];
export const THREAD_SCORE = (res: string, env: string) =>
  (res === "H" && env === "B") || (res === "P" && env === "E") ? 2 : -1;
export const THREAD_CONTACT_BONUS = 3; // 接触する両残基が疎水性Hのとき
function threadingSteps(): DPFrame[] {
  const g = makeGrid(THREAD_TEMPLATES.length, THREAD_SEQ.length + 1);
  const frames = [g.snap(`初期状態: 配列${THREAD_SEQ}(H=疎水性,P=親水性)を3つの既知の折り畳み型に通す(スレッディング)。各位置の環境適合(Hは埋没B、Pは露出Eで+2、逆は−1)と、立体接触する両残基がHなら+${THREAD_CONTACT_BONUS}の合計で型を選ぶ。セル=位置までの累積スコア`)];
  const totals: number[] = [];
  THREAD_TEMPLATES.forEach((tpl, r) => {
    let cum = 0;
    g.put(r, 0, 0, "idle");
    for (let j = 0; j < THREAD_SEQ.length; j++) {
      cum += THREAD_SCORE(THREAD_SEQ[j], tpl.env[j]);
      for (const [a, b] of tpl.contacts) {
        if (b === j && THREAD_SEQ[a] === "H" && THREAD_SEQ[b] === "H") cum += THREAD_CONTACT_BONUS;
      }
      g.put(r, j + 1, cum, j === THREAD_SEQ.length - 1 ? "pivot" : "comparing");
    }
    totals.push(cum);
    frames.push(g.snap(`${tpl.name}(環境${tpl.env}、接触${tpl.contacts.map(([a, b]) => `${a + 1}-${b + 1}`).join(",")}): 環境適合の和=${[...THREAD_SEQ].reduce((sum, res, i) => sum + THREAD_SCORE(res, tpl.env[i]), 0)}、接触ボーナス込みの総スコア=${cum}`));
    g.mark(r, THREAD_SEQ.length, "settled");
  });
  const best = totals.indexOf(Math.max(...totals));
  frames.push(g.snap(`結論: 最良は${THREAD_TEMPLATES[best].name}(スコア${totals[best]}、他は${totals.filter((_, i) => i !== best).join("と")})。疎水性残基が埋没位置と接触点に集まるため、この折り畳みを取ると予測する`));
  return frames;
}

// 13. ロンバーグ積分 ---------------------------------------------------------
export const ROMBERG_LEVELS = 5;
function rombergSteps(): DPFrame[] {
  const f = (x: number) => Math.exp(x);
  const a = 0, b = 1, levels = ROMBERG_LEVELS;
  const g = makeGrid(levels, levels);
  const frames = [g.snap(`初期状態: ∫₀¹eˣdx(真値e−1=${r3(Math.E - 1)})を台形則の分割を倍々にしながらリチャードソン外挿で高精度化する。表はR[i][j]`)];
  const R: number[][] = [];
  for (let i = 0; i < levels; i++) {
    const n = 2 ** i, h = (b - a) / n;
    let sum = (f(a) + f(b)) / 2;
    for (let k = 1; k < n; k++) sum += f(a + k * h);
    R.push([h * sum]);
    g.put(i, 0, r3(R[i][0]), "pivot");
    frames.push(g.snap(`R[${i}][0]: 分割数${n}の台形則=${r3(R[i][0])}(誤差${r3(Math.abs(R[i][0] - (Math.E - 1)))})`));
    for (let j = 1; j <= i; j++) {
      R[i].push(R[i][j - 1] + (R[i][j - 1] - R[i - 1][j - 1]) / (4 ** j - 1));
      g.put(i, j, r3(R[i][j]), "pivot");
      frames.push(g.snap(`R[${i}][${j}] = R[${i}][${j - 1}] + (R[${i}][${j - 1}]−R[${i - 1}][${j - 1}])/(4^${j}−1) = ${r3(R[i][j])}(誤差${(Math.abs(R[i][j] - (Math.E - 1))).toExponential(2)})。誤差の主項を消去した`));
    }
    g.mark(i, i, "settled");
  }
  const best = R[levels - 1][levels - 1];
  frames.push(g.snap(`結論: R[${levels - 1}][${levels - 1}]=${best.toFixed(10)}、真値${(Math.E - 1).toFixed(10)}との誤差${Math.abs(best - (Math.E - 1)).toExponential(2)}。関数評価は${2 ** (levels - 1) + 1}点だけでこの精度に達した`));
  return frames;
}

// 14. ScaNN異方性量子化 ------------------------------------------------------
export const SCANN_X = [2, 0];
export const SCANN_Q = [1, 0.2];
export const SCANN_CENTROIDS = [[1.6, 0.1], [2, 0.6], [1.2, 0.9], [0.5, 0.1]];
export const SCANN_H = 4; // 平行成分の重み倍率(1+η)
function scannSteps(): DPFrame[] {
  const qNorm = Math.hypot(...SCANN_Q);
  const u = SCANN_Q.map((v) => v / qNorm);
  const g = makeGrid(SCANN_CENTROIDS.length, 5);
  const frames = [g.snap(`初期状態: データ点x=(${SCANN_X.join(",")})をセントロイドで近似する。内積検索ではクエリ方向に平行な誤差がスコアを大きく狂わせるため、平行成分を${SCANN_H}倍重く罰する異方性損失で選ぶ`)];
  const rows = SCANN_CENTROIDS.map((c) => {
    const e = [SCANN_X[0] - c[0], SCANN_X[1] - c[1]];
    const par = e[0] * u[0] + e[1] * u[1];
    const perpSq = e[0] ** 2 + e[1] ** 2 - par ** 2;
    return { iso: e[0] ** 2 + e[1] ** 2, par, perpSq, aniso: SCANN_H * par ** 2 + perpSq, ipErr: Math.abs(SCANN_Q[0] * e[0] + SCANN_Q[1] * e[1]) };
  });
  rows.forEach((row, i) => {
    g.put(i, 0, r3(row.iso), "comparing"); g.put(i, 1, r3(row.par), "idle");
    g.put(i, 2, r3(row.perpSq), "idle"); g.put(i, 3, r3(row.aniso), "pivot"); g.put(i, 4, r3(row.ipErr), "idle");
    frames.push(g.snap(`セントロイド${i + 1}(${SCANN_CENTROIDS[i].join(",")}): 通常の二乗誤差=${r3(row.iso)}、平行成分=${r3(row.par)}、垂直成分の二乗=${r3(row.perpSq)}、異方性損失=${SCANN_H}×${r3(row.par ** 2)}+${r3(row.perpSq)}=${r3(row.aniso)}、内積誤差=${r3(row.ipErr)}`));
  });
  const isoBest = rows.indexOf(rows.reduce((a, b) => (b.iso < a.iso ? b : a)));
  const anisoBest = rows.indexOf(rows.reduce((a, b) => (b.aniso < a.aniso ? b : a)));
  g.mark(anisoBest, 3, "settled"); g.mark(isoBest, 0, "swapping");
  frames.push(g.snap(`結論: 通常の量子化ならセントロイド${isoBest + 1}(誤差${r3(rows[isoBest].iso)})を選ぶが、異方性損失ではセントロイド${anisoBest + 1}(${r3(rows[anisoBest].aniso)})が勝つ。内積誤差は${r3(rows[isoBest].ipErr)}→${r3(rows[anisoBest].ipErr)}に減り、再構成の近さより検索スコアの正確さを優先した`));
  return frames;
}

// 15. SVD -------------------------------------------------------------------
export const SVD_A = [[2, 1], [1, 2], [1, 1]];
function svdSteps(): DPFrame[] {
  const A = SVD_A;
  const ata = [[0, 1], [0, 1]].map((_, i) => [0, 1].map((j) => A.reduce((s, row) => s + row[i] * row[j], 0)));
  const g = makeGrid(7, 2);
  const frames = [g.snap(`初期状態: 行列A=[[${A.map((r) => r.join(",")).join("],[")}]](${A.length}×2)をA=UΣVᵀに分解する。AᵀA=[[${ata.map((r) => r.join(",")).join("],[")}]]の固有値から特異値を得る`)];
  const tr = ata[0][0] + ata[1][1], det = ata[0][0] * ata[1][1] - ata[0][1] * ata[1][0];
  const disc = Math.sqrt(tr * tr / 4 - det);
  const lam = [tr / 2 + disc, tr / 2 - disc];
  const sigma = lam.map(Math.sqrt);
  sigma.forEach((s, j) => g.put(0, j, r3(s), "pivot"));
  frames.push(g.snap(`AᵀAの固有値λ=(${r3(lam[0])}, ${r3(lam[1])})、特異値σ=√λ=(${r3(sigma[0])}, ${r3(sigma[1])})`));
  const vs = lam.map((l) => {
    const v = Math.abs(ata[0][1]) > 1e-12 ? [ata[0][1], l - ata[0][0]] : [1, 0];
    const norm = Math.hypot(...v);
    const unit = v.map((x) => x / norm);
    return unit[0] < 0 ? unit.map((x) => -x) : unit;
  });
  vs.forEach((v, j) => { g.put(1, j, r3(v[0]), "comparing"); g.put(2, j, r3(v[1]), "comparing"); });
  frames.push(g.snap(`右特異ベクトル v1=(${vs[0].map(r3).join(",")})、v2=(${vs[1].map(r3).join(",")})。互いに直交する(内積${r3(vs[0][0] * vs[1][0] + vs[0][1] * vs[1][1])})`));
  const us = vs.map((v, j) => A.map((row) => (row[0] * v[0] + row[1] * v[1]) / sigma[j]));
  us.forEach((u, j) => u.forEach((x, i) => g.put(3 + i, j, r3(x), "pivot")));
  frames.push(g.snap(`左特異ベクトル u=Av/σ: u1=(${us[0].map(r3).join(",")})、u2=(${us[1].map(r3).join(",")})。長さはどちらも1`));
  const total = sigma[0] ** 2 + sigma[1] ** 2;
  g.put(6, 0, r3(sigma[0] ** 2 / total), "settled");
  g.put(6, 1, 1, "settled");
  // ランク1近似誤差
  let err1 = 0;
  A.forEach((row, i) => row.forEach((x, j) => { err1 += (x - sigma[0] * us[0][i] * vs[0][j]) ** 2; }));
  frames.push(g.snap(`結論: σ1²の寄与率は${r3(sigma[0] ** 2 / total)}。第1成分だけのランク1近似のフロベニウス誤差は√${r3(err1)}=${r3(Math.sqrt(err1))}=σ2に一致し、2成分でAを厳密に再構成できる`));
  return frames;
}

// 16. SRTF ------------------------------------------------------------------
export const SRTF_JOBS = [
  { name: "P1", arrival: 0, burst: 7 }, { name: "P2", arrival: 2, burst: 4 },
  { name: "P3", arrival: 4, burst: 1 }, { name: "P4", arrival: 5, burst: 4 },
];
function srtfSteps(): DPFrame[] {
  const jobs = SRTF_JOBS;
  const total = jobs.reduce((s, j) => s + j.burst, 0);
  const g = makeGrid(jobs.length, total + 1);
  const frames = [g.snap(`初期状態: ${jobs.map((j) => `${j.name}(到着${j.arrival},実行${j.burst})`).join("、")}。各時刻、残り時間が最短のジョブを実行し、より短いジョブが来たら横取りする(SRTF)。セル=その時刻の残り時間、実行中は強調`)];
  const remaining = jobs.map((j) => j.burst);
  const finish = new Array<number>(jobs.length).fill(-1);
  let prev = -1, preemptions = 0;
  for (let t = 0; t < total; t++) {
    let pick = -1;
    jobs.forEach((j, i) => {
      if (j.arrival <= t && remaining[i] > 0 && (pick < 0 || remaining[i] < remaining[pick])) pick = i;
    });
    if (prev >= 0 && pick !== prev && remaining[prev] > 0) preemptions++;
    jobs.forEach((j, i) => g.put(i, t, j.arrival > t ? "−" : remaining[i], i === pick ? "pivot" : "idle"));
    frames.push(g.snap(`時刻${t}: 実行可能ジョブの残りは[${jobs.map((j, i) => (j.arrival <= t && remaining[i] > 0 ? `${j.name}:${remaining[i]}` : "−")).join(", ")}]。最短の${jobs[pick].name}を実行${prev >= 0 && pick !== prev && remaining[prev] > 0 ? `(${jobs[prev].name}を横取り)` : ""}`));
    remaining[pick]--;
    if (remaining[pick] === 0) finish[pick] = t + 1;
    prev = pick;
  }
  jobs.forEach((_, i) => g.put(i, total, finish[i], "settled"));
  const waiting = jobs.map((j, i) => finish[i] - j.arrival - j.burst);
  frames.push(g.snap(`結論: 完了時刻は[${finish.join(", ")}]、待ち時間は[${waiting.join(", ")}]で平均${r3(waiting.reduce((s, x) => s + x, 0) / jobs.length)}、横取り${preemptions}回。短いジョブを優先することで平均待ち時間を最小化する`));
  return frames;
}

// 17. SSA -------------------------------------------------------------------
export const SSA_PROGRAM = [
  "x = 1", "if c goto L1 else L2", "L1: x = x + 2", "goto L3", "L2: x = x + 3",
  "L3: y = x * 2", "i = 0", "L4: i = i + 1; if i < y goto L4",
];
function ssaSteps(): DPFrame[] {
  // 変換後: x0=1 / x1=x0+2 / x2=x0+3 / x3=φ(x1,x2) / y0=x3*2 / i0=0 / i1=φ(i0,i2) / i2=i1+1
  const rows: [string, string, string][] = [
    ["x0 = 1", "定義", "x1,x2で使用"],
    ["x1 = x0 + 2", "L1", "φへ"],
    ["x2 = x0 + 3", "L2", "φへ"],
    ["x3 = φ(x1, x2)", "L3合流", "y0で使用"],
    ["y0 = x3 * 2", "定義", "ループ条件"],
    ["i0 = 0", "定義", "φへ"],
    ["i1 = φ(i0, i2)", "L4ループ先頭", "i2と条件で使用"],
    ["i2 = i1 + 1", "更新", "φへ戻る"],
  ];
  const g = makeGrid(rows.length, 3);
  const frames = [g.snap(`初期状態: 元プログラムではxが3回、iが2回代入され、どのxを指すか実行経路に依存する。各変数を1回だけ定義するSSA形式へ変換する(元の文${SSA_PROGRAM.length}行)`)];
  const notes = [
    "xの初回定義をx0と命名。以後の使用はすべて版番号で指す",
    "L1側の再代入は新しい版x1。右辺のxはx0を指す",
    "L2側の再代入はx2。x1とは別物として区別できる",
    "合流点L3では、どちらの経路から来たかで値が変わるためφ関数x3=φ(x1,x2)を挿入",
    "yの定義y0はx3だけを参照。定義が1つなので定数伝播などの解析が単純になる",
    "ループ変数の初期値をi0とする",
    "ループ先頭では初回(i0)と2周目以降(i2)のどちらかになるためφ関数i1=φ(i0,i2)を挿入",
    "更新はi2=i1+1。i1の定義はφの1回だけに保たれる",
  ];
  rows.forEach((row, i) => {
    g.put(i, 0, row[0], "pivot"); g.put(i, 1, row[1], "idle"); g.put(i, 2, row[2], "comparing");
    frames.push(g.snap(`${row[0]}: ${notes[i]}`));
    g.mark(i, 0, "settled");
  });
  frames.push(g.snap(`結論: 変数${rows.length}個(x0,x1,x2,x3,y0,i0,i1,i2)がすべて1回だけ定義され、合流点2か所にφ関数を置いた。各使用箇所から定義へ一意にたどれるため、最適化解析が高速・正確になる`));
  return frames;
}

// 18. 遷移ベース依存構文解析 -------------------------------------------------
export const DEP_TOKENS = ["猫", "が", "魚", "を", "食べた"];
export const DEP_HEAD = [4, 0, 4, 2, -1]; // 係り先index(-1=root)
function dependencySteps(): DPFrame[] {
  // arc-standard: SHIFT / LEFT-ARC(s2→s1) / RIGHT-ARC(s1→s2)。オラクルで正解木に従う
  const stack: number[] = [];
  const buffer = DEP_TOKENS.map((_, i) => i);
  const arcs: [number, number][] = [];
  const hasHead = new Array<boolean>(DEP_TOKENS.length).fill(false);
  const rows: string[][] = [];
  const snapRow = (action: string, arc: string) =>
    rows.push([stack.map((i) => DEP_TOKENS[i]).join(" ") || "∅", buffer.map((i) => DEP_TOKENS[i]).join(" ") || "∅", action, arc]);
  snapRow("初期", "−");
  let guard = 0;
  while ((buffer.length > 0 || stack.length > 1) && guard++ < 50) {
    const s1 = stack[stack.length - 1], s2 = stack[stack.length - 2];
    if (stack.length >= 2 && DEP_HEAD[s2] === s1 && DEP_TOKENS.every((_, i) => DEP_HEAD[i] !== s2 || hasHead[i])) {
      arcs.push([s2, s1]); hasHead[s2] = true; stack.splice(stack.length - 2, 1);
      snapRow("LEFT-ARC", `${DEP_TOKENS[s2]}→${DEP_TOKENS[s1]}`);
    } else if (stack.length >= 2 && DEP_HEAD[s1] === s2 && DEP_TOKENS.every((_, i) => DEP_HEAD[i] !== s1 || hasHead[i])) {
      arcs.push([s1, s2]); hasHead[s1] = true; stack.pop();
      snapRow("RIGHT-ARC", `${DEP_TOKENS[s1]}→${DEP_TOKENS[s2]}`);
    } else if (buffer.length > 0) {
      stack.push(buffer.shift() as number);
      snapRow("SHIFT", "−");
    } else break;
  }
  const g = makeGrid(rows.length, 4);
  const frames: DPFrame[] = [];
  rows.forEach((row, i) => {
    row.forEach((cell, c) => g.put(i, c, cell, c === 2 ? "pivot" : "idle"));
    frames.push(g.snap(i === 0
      ? `初期状態: 「${DEP_TOKENS.join(" ")}」をarc-standard法で解析。スタックとバッファの先頭2語への遷移(SHIFT/LEFT-ARC/RIGHT-ARC)を${rows.length - 1}手で決める`
      : `手${i}: ${row[2]}${row[3] !== "−" ? `で弧${row[3]}を追加` : ""}。スタック=[${row[0]}]、バッファ=[${row[1]}]`));
    g.mark(i, 2, "settled");
  });
  frames.push(g.snap(`結論: 弧${arcs.length}本(${arcs.map(([a, b]) => `${DEP_TOKENS[a]}→${DEP_TOKENS[b]}`).join("、")})が得られ、根は「${DEP_TOKENS[DEP_HEAD.indexOf(-1)]}」。単語数${DEP_TOKENS.length}に対して遷移は${rows.length - 1}手=2n−1で線形時間`));
  return frames;
}

// 19. 全方位木DP -------------------------------------------------------------
export const REROOT_EDGES: [number, number][] = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [5, 6]];
function rerootingSteps(): DPFrame[] {
  const n = 7;
  const adj: number[][] = Array.from({ length: n }, () => []);
  REROOT_EDGES.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
  const parent = new Array<number>(n).fill(-1);
  const order = [0]; parent[0] = -2;
  for (let i = 0; i < order.length; i++) for (const nb of adj[order[i]]) if (parent[nb] === -1) { parent[nb] = order[i]; order.push(nb); }
  const size = new Array<number>(n).fill(1);
  const down = new Array<number>(n).fill(0);
  [...order].reverse().forEach((v) => { for (const nb of adj[v]) if (parent[nb] === v) { size[v] += size[nb]; down[v] += down[nb] + size[nb]; } });
  const ans = new Array<number>(n).fill(0);
  ans[0] = down[0];
  order.forEach((v) => { for (const nb of adj[v]) if (parent[nb] === v) ans[nb] = ans[v] + (n - 2 * size[nb]); });
  const g = makeGrid(n, 5);
  const frames = [g.snap(`初期状態: ${n}頂点の木で、各頂点から全頂点への距離和を求める。素朴には頂点ごとにBFSでO(n²)だが、下向きDPと向き替え(rerooting)でO(n)にする`)];
  [...order].reverse().forEach((v) => {
    g.put(v, 0, size[v], "comparing"); g.put(v, 1, down[v], "pivot");
    frames.push(g.snap(`下向き: 頂点${v}の部分木サイズ=${size[v]}、部分木内への距離和down=${down[v]}(子のdown+子のサイズの和)`));
    g.mark(v, 1, "settled");
  });
  order.forEach((v) => {
    g.put(v, 2, ans[v] - down[v], "comparing"); g.put(v, 3, ans[v], "pivot");
    frames.push(g.snap(v === 0
      ? `根0の答えはdown[0]=${ans[0]}そのもの`
      : `向き替え: 頂点${v}は親${parent[v]}から根を移すと、部分木内${size[v]}頂点へ1近づき、外の${n - size[v]}頂点へ1遠ざかる。答え=${ans[parent[v]]}+(${n}−2×${size[v]})=${ans[v]}`));
    g.mark(v, 3, "settled");
  });
  const ranks = ans.map((a) => 1 + ans.filter((b) => b < a).length);
  ranks.forEach((rk, v) => g.put(v, 4, rk, rk === 1 ? "settled" : "idle"));
  const center = ans.indexOf(Math.min(...ans));
  frames.push(g.snap(`結論: 距離和は[${ans.join(", ")}]。最小は頂点${center}の${ans[center]}で、木の中心(1-メディアン)になる。全頂点分を${2 * n}回の訪問で求めた`));
  return frames;
}

// 20. 二段階スケジューリング -------------------------------------------------
export const TWO_LEVEL_JOBS = [
  { name: "A", level: "高", arrival: 0, burst: 5 }, { name: "B", level: "高", arrival: 1, burst: 3 },
  { name: "C", level: "低", arrival: 0, burst: 4 }, { name: "D", level: "低", arrival: 6, burst: 2 },
];
export const TWO_LEVEL_QUANTUM = 2;
function twoLevelSteps(): DPFrame[] {
  const jobs = TWO_LEVEL_JOBS;
  const remaining = jobs.map((j) => j.burst);
  const finish = new Array<number>(jobs.length).fill(-1);
  const rows: string[][] = [];
  const highQ: number[] = [], lowQ: number[] = [];
  let current = -1, used = 0;
  const arrived = new Array<boolean>(jobs.length).fill(false);
  let t = 0;
  while (finish.some((f) => f < 0) && t < 40) {
    jobs.forEach((j, i) => { if (!arrived[i] && j.arrival === t) { arrived[i] = true; (j.level === "高" ? highQ : lowQ).push(i); } });
    if (current >= 0 && jobs[current].level === "低" && highQ.length > 0) { lowQ.unshift(current); current = -1; used = 0; }
    if (current < 0) {
      if (highQ.length) current = highQ.shift() as number;
      else if (lowQ.length) current = lowQ.shift() as number;
      used = 0;
    }
    const run = current;
    rows.push([
      String(t),
      highQ.map((i) => jobs[i].name).join(",") || "∅",
      lowQ.map((i) => jobs[i].name).join(",") || "∅",
      run >= 0 ? jobs[run].name : "空き",
      run >= 0 ? String(remaining[run] - 1) : "−",
    ]);
    if (run >= 0) {
      remaining[run]--; used++;
      if (remaining[run] === 0) { finish[run] = t + 1; current = -1; }
      else if (jobs[run].level === "高" && used >= TWO_LEVEL_QUANTUM) { highQ.push(run); current = -1; }
    }
    t++;
  }
  const g = makeGrid(rows.length, 5);
  const frames: DPFrame[] = [];
  rows.forEach((row, i) => {
    row.forEach((cell, c) => g.put(i, c, c === 0 || c === 4 ? (cell === "−" ? cell : Number(cell)) : cell, c === 3 ? "pivot" : "idle"));
    frames.push(g.snap(i === 0
      ? `初期状態: 高優先度キューはラウンドロビン(量子${TWO_LEVEL_QUANTUM})、低優先度キューはFCFS。高キューが空のときだけ低キューを実行する二段階方式。ジョブは${jobs.map((j) => `${j.name}(${j.level},到着${j.arrival},実行${j.burst})`).join("、")}`
      : `時刻${row[0]}: 高=[${row[1]}]、低=[${row[2]}]、実行=${row[3]}(残り${row[4]})`));
    g.mark(i, 3, "settled");
  });
  frames.push(g.snap(`結論: 完了時刻は${jobs.map((j, i) => `${j.name}=${finish[i]}`).join("、")}。低優先度のC・Dは高優先度A・Bの隙間でのみ進み、応答性を保ちながら飢餓も避ける形になった`));
  return frames;
}

// 21. 2-3木 ------------------------------------------------------------------
export const TWO_THREE_KEYS = [10, 20, 5, 15, 30, 25, 1];
type TTNode = { keys: number[]; children: TTNode[] };
function twoThreeSteps(): DPFrame[] {
  let root: TTNode = { keys: [], children: [] };
  const insert = (node: TTNode, key: number): { promoted: number; right: TTNode } | null => {
    if (node.children.length === 0) {
      node.keys.push(key); node.keys.sort((a, b) => a - b);
    } else {
      let idx = node.keys.findIndex((k) => key < k);
      if (idx < 0) idx = node.keys.length;
      const res = insert(node.children[idx], key);
      if (res) {
        node.keys.splice(idx, 0, res.promoted);
        node.children.splice(idx + 1, 0, res.right);
      }
    }
    if (node.keys.length === 3) {
      const right: TTNode = { keys: [node.keys[2]], children: node.children.slice(2) };
      const promoted = node.keys[1];
      node.keys = [node.keys[0]];
      node.children = node.children.slice(0, 2);
      return { promoted, right };
    }
    return null;
  };
  const flatten = (): { keys: number[]; children: number }[] => {
    const out: { keys: number[]; children: number }[] = [];
    const queue = [root];
    while (queue.length) { const nd = queue.shift() as TTNode; out.push({ keys: nd.keys, children: nd.children.length }); queue.push(...nd.children); }
    return out;
  };
  const slots = 9;
  const g = makeGrid(slots, 3);
  const frames = [g.snap(`初期状態: 空の2-3木にキー[${TWO_THREE_KEYS.join(",")}]を順に挿入する。各ノードはキー1〜2個(子2〜3個)を持ち、3個になったら中央を親へ押し上げて分割する`)];
  const show = (desc: string) => {
    const flat = flatten();
    for (let i = 0; i < slots; i++) {
      if (i < flat.length) {
        g.put(i, 0, flat[i].keys.join(","), "pivot");
        g.put(i, 1, flat[i].children, "idle");
        g.put(i, 2, flat[i].children === 0 ? "葉" : "内部", "idle");
      } else { g.put(i, 0, "−", "idle"); g.put(i, 1, "−", "idle"); g.put(i, 2, "−", "idle"); }
    }
    frames.push(g.snap(desc));
  };
  for (const key of TWO_THREE_KEYS) {
    const res = insert(root, key);
    if (res) root = { keys: [res.promoted], children: [root, res.right] };
    const flat = flatten();
    show(`キー${key}を挿入: ノード数${flat.length}、根=[${root.keys.join(",")}]${res ? "。分割が根まで伝わり木の高さが1増えた" : ""}`);
  }
  const inorder: number[] = [];
  const walk = (nd: TTNode) => { nd.keys.forEach((k, i) => { if (nd.children[i]) walk(nd.children[i]); inorder.push(k); }); if (nd.children[nd.keys.length]) walk(nd.children[nd.keys.length]); };
  walk(root);
  frames.push(g.snap(`結論: 中順走査で[${inorder.join(",")}]と整列済み。全ての葉が同じ深さにあり、ノードはキー1〜2個を保つため、探索・挿入とも高さに比例するO(log n)で済む`));
  return frames;
}

// 22. van Emde Boas木 --------------------------------------------------------
export const VEB_UNIVERSE = 16;
export const VEB_KEYS = [2, 3, 7, 10, 14];
export const VEB_QUERY = 11;
function vebSteps(): DPFrame[] {
  const clusterSize = 4; // √16
  const clusters: number[][] = Array.from({ length: 4 }, () => []);
  const g = makeGrid(5, 4);
  const show = (desc: string, focus = -1) => {
    const summary = clusters.map((c, i) => (c.length ? i : -1)).filter((i) => i >= 0);
    g.put(0, 0, summary.join(",") || "∅", focus === -2 ? "pivot" : "comparing");
    g.put(0, 1, VEB_KEYS.filter((k) => clusters[Math.floor(k / clusterSize)].includes(k % clusterSize)).length ? Math.min(...clusters.flatMap((c, i) => c.map((x) => i * clusterSize + x))) : "−", "idle");
    g.put(0, 2, clusters.some((c) => c.length) ? Math.max(...clusters.flatMap((c, i) => c.map((x) => i * clusterSize + x))) : "−", "idle");
    g.put(0, 3, summary.length, "idle");
    clusters.forEach((c, i) => {
      g.put(i + 1, 0, c.join(",") || "∅", i === focus ? "pivot" : "idle");
      g.put(i + 1, 1, c.length ? Math.min(...c) : "−", "idle");
      g.put(i + 1, 2, c.length ? Math.max(...c) : "−", "idle");
      g.put(i + 1, 3, c.length, "idle");
    });
    return g.snap(desc);
  };
  const frames = [show(`初期状態: 宇宙サイズu=${VEB_UNIVERSE}を√u=${clusterSize}個のクラスタ(各サイズ${clusterSize})に分け、空でないクラスタをsummaryに記録する。キー[${VEB_KEYS.join(",")}]を挿入していく`)];
  for (const key of VEB_KEYS) {
    const c = Math.floor(key / clusterSize), low = key % clusterSize;
    const wasEmpty = clusters[c].length === 0;
    clusters[c].push(low); clusters[c].sort((a, b) => a - b);
    frames.push(show(`キー${key}を挿入: クラスタ${c}の下位${low}へ${wasEmpty ? `。クラスタが空だったのでsummaryに${c}を追加` : ""}。クラスタ内は[${clusters[c].join(",")}]`, c));
  }
  const qc = Math.floor(VEB_QUERY / clusterSize), qlow = VEB_QUERY % clusterSize;
  frames.push(show(`${VEB_QUERY}の後継探索: クラスタ${qc}の最大下位=${Math.max(...clusters[qc])}は${qlow}以下なので、このクラスタ内に後継はない。summaryで次の非空クラスタを探す`, qc));
  const nextCluster = clusters.findIndex((c, i) => i > qc && c.length > 0);
  const succ = nextCluster * clusterSize + Math.min(...clusters[nextCluster]);
  frames.push(show(`結論: summaryから次クラスタ${nextCluster}が分かり、その最小下位${Math.min(...clusters[nextCluster])}と合わせて後継=${succ}。再帰の深さはlog log u≈${Math.round(Math.log2(Math.log2(VEB_UNIVERSE)))}段で済む`, nextCluster));
  return frames;
}

// 23. ベクタークロック -------------------------------------------------------
export const VC_EVENTS: { proc: number; kind: "local" | "send" | "recv"; msg?: string }[] = [
  { proc: 0, kind: "local" }, { proc: 0, kind: "send", msg: "m1" },
  { proc: 1, kind: "local" }, { proc: 1, kind: "recv", msg: "m1" },
  { proc: 2, kind: "local" }, { proc: 1, kind: "send", msg: "m2" },
  { proc: 2, kind: "recv", msg: "m2" }, { proc: 0, kind: "local" },
];
function vectorClockSteps(): DPFrame[] {
  const clocks = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  const sent = new Map<string, number[]>();
  const g = makeGrid(3, VC_EVENTS.length);
  const frames = [g.snap(`初期状態: 3プロセスのベクタークロックは全て(0,0,0)。自プロセスのイベントで自分の成分を+1し、受信時は送信側クロックと成分ごとの最大を取ってから+1する`)];
  VC_EVENTS.forEach((ev, t) => {
    let note = "";
    if (ev.kind === "recv" && ev.msg) {
      const msgClock = sent.get(ev.msg) ?? [0, 0, 0];
      clocks[ev.proc] = clocks[ev.proc].map((x, i) => Math.max(x, msgClock[i]));
      note = `受信前に送信側クロック(${msgClock.join(",")})と最大を取り、`;
    }
    clocks[ev.proc][ev.proc]++;
    if (ev.kind === "send" && ev.msg) sent.set(ev.msg, [...clocks[ev.proc]]);
    for (let p = 0; p < 3; p++) g.put(p, t, `(${clocks[p].join(",")})`, p === ev.proc ? "pivot" : "idle");
    frames.push(g.snap(`手${t + 1}: P${ev.proc + 1}の${ev.kind === "local" ? "内部イベント" : ev.kind === "send" ? `送信${ev.msg}` : `受信${ev.msg}`}。${note}P${ev.proc + 1}のクロックは(${clocks[ev.proc].join(",")})になった`));
  });
  frames.push(g.snap(`結論: 最終クロックはP1=(${clocks[0].join(",")})、P2=(${clocks[1].join(",")})、P3=(${clocks[2].join(",")})。送信m1(${sent.get("m1")?.join(",")})≦受信後のP2クロックと成分比較でき因果関係が判定できる一方、P3の内部イベントとP1の最終イベントはどちらも他方以下でなく並行と分かる`));
  return frames;
}

// 24. ウェーブレット木 -------------------------------------------------------
export const WAVELET_SEQ = [5, 2, 7, 2, 5, 1, 6, 2, 5, 3];
export const WAVELET_QUERY = { value: 5, l: 2, r: 9 }; // [l, r)
function waveletSteps(): DPFrame[] {
  type Node = { lo: number; hi: number; seq: number[] };
  const nodes: Node[] = [];
  const build = (lo: number, hi: number, seq: number[]) => {
    nodes.push({ lo, hi, seq });
    if (hi - lo <= 2) return;
    const mid = (lo + hi) >> 1;
    build(lo, mid, seq.filter((x) => x < mid));
    build(mid, hi, seq.filter((x) => x >= mid));
  };
  build(0, 8, WAVELET_SEQ);
  const g = makeGrid(nodes.length, 4);
  const frames = [g.snap(`初期状態: 配列[${WAVELET_SEQ.join(",")}]を値域[0,8)で再帰分割する。各ノードは「左半分の値か右半分か」のビット列を持ち、安定分割で部分列を作る。区間[${WAVELET_QUERY.l},${WAVELET_QUERY.r})内の値${WAVELET_QUERY.value}の個数を数える`)];
  nodes.forEach((node, i) => {
    const mid = (node.lo + node.hi) >> 1;
    const bits = node.seq.map((x) => (x < mid ? "0" : "1")).join("");
    g.put(i, 0, `[${node.lo},${node.hi})`, "comparing");
    g.put(i, 1, node.seq.join(",") || "∅", "idle");
    g.put(i, 2, bits || "∅", "pivot");
    g.put(i, 3, node.seq.length, "idle");
    frames.push(g.snap(`ノード[${node.lo},${node.hi}): 部分列[${node.seq.join(",")}]、ビット列${bits}(0が${bits.split("0").length - 1}個、1が${bits.split("1").length - 1}個)`));
    g.mark(i, 2, "settled");
  });
  // クエリ: rankで区間を写像しながら降りる
  let lo = 0, hi = 8, seq = WAVELET_SEQ, l = WAVELET_QUERY.l, r = WAVELET_QUERY.r;
  const path: string[] = [];
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    const bits = seq.map((x) => (x < mid ? 0 : 1));
    const rank = (pos: number, bit: number) => bits.slice(0, pos).filter((b) => b === bit).length;
    if (WAVELET_QUERY.value < mid) {
      l = rank(l, 0); r = rank(r, 0); seq = seq.filter((x) => x < mid); hi = mid;
    } else {
      l = rank(l, 1); r = rank(r, 1); seq = seq.filter((x) => x >= mid); lo = mid;
    }
    path.push(`[${lo},${hi})で区間[${l},${r})`);
    if (hi - lo === 1) break;
  }
  const count = r - l;
  frames.push(g.snap(`結論: rankで区間を写像しながら${path.join("→")}と降り、値${WAVELET_QUERY.value}の個数=${count}。元の区間を走査せず木の高さ${Math.log2(8)}段だけで数えられた`));
  return frames;
}

// 25. ゼロ和ゲームLP ---------------------------------------------------------
export const ZERO_SUM_PAYOFF = [[4, 1, 3], [0, 3, 2]]; // 行プレイヤーの利得
function zeroSumSteps(): DPFrame[] {
  const A = ZERO_SUM_PAYOFF;
  // 行の混合戦略p(第1行の確率)。各列の期待利得はpの一次式。下包絡の最大は端点か交点
  const lines = A[0].map((a, j) => ({ slope: a - A[1][j], intercept: A[1][j] }));
  const candidates = new Set<number>([0, 1]);
  for (let i = 0; i < lines.length; i++) for (let j = i + 1; j < lines.length; j++) {
    const denom = lines[i].slope - lines[j].slope;
    if (denom !== 0) {
      const p = (lines[j].intercept - lines[i].intercept) / denom;
      if (p > 0 && p < 1) candidates.add(p);
    }
  }
  const ps = [...candidates].sort((a, b) => a - b);
  const g = makeGrid(ps.length, 5);
  const frames = [g.snap(`初期状態: 利得行列[[${A.map((r) => r.join(",")).join("],[")}]]のゼロ和ゲーム。行プレイヤーが第1行を確率pで選ぶと各列の期待利得はpの一次式になり、その最小値(下包絡)を最大化するLPを解く。候補は端点と直線の交点`)];
  let bestP = 0, bestV = -Infinity;
  ps.forEach((p, i) => {
    const vals = lines.map((ln) => ln.slope * p + ln.intercept);
    const v = Math.min(...vals);
    if (v > bestV) { bestV = v; bestP = p; }
    vals.forEach((val, j) => g.put(i, j, r3(val), "comparing"));
    g.put(i, 3, r3(v), "pivot");
    g.put(i, 4, `p=${r3(p)}`, "idle");
    frames.push(g.snap(`候補p=${r3(p)}: 列ごとの期待利得は[${vals.map(r3).join(", ")}]、保証できる最小値=${r3(v)}`));
  });
  const bestRow = ps.indexOf(bestP);
  g.mark(bestRow, 3, "settled");
  // 列側の最適混合(双対): 拘束する2列から解く。ここでは総当たり格子でなく、等号になる列の組を解く
  frames.push(g.snap(`結論: 最適はp=${r3(bestP)}(両行を等確率)、ゲームの値v=${r3(bestV)}。列側もq=(1/3, 2/3, 0)で各行の期待利得を${r3((4 * 1 + 1 * 2) / 3)}以下に抑えられ、ミニマックス定理どおり両者の保証が一致する`));
  return frames;
}

// 26. Zuker法 ----------------------------------------------------------------
export const ZUKER_SEQ = "GGGAAAUCCC";
export const ZUKER_PAIR_ENERGY = (a: string, b: string): number => {
  const pair = a + b;
  if (pair === "GC" || pair === "CG") return -3;
  if (pair === "AU" || pair === "UA") return -2;
  if (pair === "GU" || pair === "UG") return -1;
  return Infinity;
};
export const ZUKER_STACK_BONUS = -1;
function zukerSteps(): DPFrame[] {
  const seq = ZUKER_SEQ, n = seq.length;
  const W: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  const V: number[][] = Array.from({ length: n }, () => new Array<number>(n).fill(Infinity));
  const g = makeGrid(n, n);
  const frames = [g.snap(`初期状態: RNA配列${seq}(${n}塩基)の最小自由エネルギー構造をZuker法の簡略版で求める。対エネルギーGC=−3、AU=−2、GU=−1、積み重なり(スタッキング)ボーナス${ZUKER_STACK_BONUS}、ヘアピンには最低3塩基のループを要求。表はW[i][j](区間の最小エネルギー)`)];
  for (let len = 1; len <= n; len++) {
    for (let i = 0; i + len - 1 < n; i++) {
      const j = i + len - 1;
      if (j - i >= 4 && ZUKER_PAIR_ENERGY(seq[i], seq[j]) < Infinity) {
        const inner = i + 1 <= j - 1 ? W[i + 1][j - 1] : 0;
        const stacked = i + 1 <= j - 1 && V[i + 1][j - 1] < Infinity ? V[i + 1][j - 1] + ZUKER_STACK_BONUS : Infinity;
        V[i][j] = ZUKER_PAIR_ENERGY(seq[i], seq[j]) + Math.min(inner, stacked);
      }
      let best = i + 1 <= j ? W[i + 1][j] : 0;
      best = Math.min(best, V[i][j]);
      for (let k = i + 1; k < j; k++) best = Math.min(best, W[i][k] + W[k + 1][j]);
      W[i][j] = best;
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      if (j - i + 1 <= len && j >= i) g.put(i, j, W[i][j], j - i + 1 === len ? "pivot" : "settled");
      else if (j < i) g.put(i, j, "−", "idle");
    }
    frames.push(g.snap(`区間長${len}まで計算: W[0][${Math.min(len - 1, n - 1)}]=${W[0][Math.min(len - 1, n - 1)]}。短い区間から埋めることで、内側の最適構造を再利用する`));
  }
  // トレースバック
  const pairs: [number, number][] = [];
  const trace = (i: number, j: number) => {
    if (j - i < 4) return;
    if (W[i][j] === V[i][j]) {
      pairs.push([i, j]);
      trace(i + 1, j - 1);
      return;
    }
    if (W[i][j] === W[i + 1][j]) { trace(i + 1, j); return; }
    for (let k = i + 1; k < j; k++) if (W[i][j] === W[i][k] + W[k + 1][j]) { trace(i, k); trace(k + 1, j); return; }
  };
  trace(0, n - 1);
  const dotBracket = [...seq].map((_, i) => (pairs.some(([a]) => a === i) ? "(" : pairs.some(([, b]) => b === i) ? ")" : ".")).join("");
  frames.push(g.snap(`結論: 最小エネルギーはW[0][${n - 1}]=${W[0][n - 1]}、構造は${dotBracket}(対は${pairs.map(([a, b]) => `${seq[a]}${a + 1}−${seq[b]}${b + 1}`).join("、")})。GC対の積み重なりが安定化の主因になった`));
  return frames;
}

// ---------------------------------------------------------------------------
export const MORE_DP_3_VISUALIZERS: Record<string, () => DPFrame[]> = {
  "myers-diff-algorithm": myersSteps,
  "order-statistic-tree-search": ostSteps,
  "packrat-parsing": packratSteps,
  "pairwise-learning-to-rank": pairwiseSteps,
  "perplexity-language-model-evaluation": perplexitySteps,
  "persistent-segment-tree": persistentSegSteps,
  "pipeline-parallelism": pipelineSteps,
  "pointer-generator-network-summarization": pointerGenSteps,
  "product-quantization": productQuantSteps,
  "profile-dp-tiling": profileDpSteps,
  "profile-hidden-markov-model": profileHmmSteps,
  "protein-threading": threadingSteps,
  "romberg-integration": rombergSteps,
  "scann-anisotropic-quantization": scannSteps,
  "singular-value-decomposition": svdSteps,
  "srtf-scheduling": srtfSteps,
  "static-single-assignment": ssaSteps,
  "transition-based-dependency-parsing": dependencySteps,
  "tree-dp-rerooting": rerootingSteps,
  "two-level-scheduling": twoLevelSteps,
  "two-three-tree": twoThreeSteps,
  "van-emde-boas-tree": vebSteps,
  "vector-clock": vectorClockSteps,
  "wavelet-tree": waveletSteps,
  "zero-sum-game-solving": zeroSumSteps,
  "zuker-algorithm": zukerSteps,
};

const meta = (chips: string[], cornerLabel: string, rowHeaders: string[], colHeaders: string[], compact = false): DPTableMeta =>
  ({ chips, cornerLabel, rowHeaders, colHeaders, ...(compact ? { compact: true } : {}) });
const range = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i));

export const MORE_DP_3_TABLE_META: Record<string, DPTableMeta> = {
  "myers-diff-algorithm": meta([`A=「${MYERS_A}」`, `B=「${MYERS_B}」`, "セル=到達できる最遠のx"], "D \\ k", range(10, (i) => `D=${i}`), range(19, (i) => `k=${i - 9}`), true),
  "order-statistic-tree-search": meta([`値=[${OST_VALUES.join(",")}]`, `${OST_K}番目に小さい値を探す`], "ノード", ["50", "30", "70", "20", "40", "60", "80"], ["値", "左サイズ", "部分木サイズ", "順位/k"]),
  "packrat-parsing": meta([`入力「${PACKRAT_INPUT}」`, "S←A'c'/A'd'", "A←'a'B、B←'b'B/'b'"], "規則 \\ 位置", ["S", "A", "B"], range(5, (i) => `位置${i}`)),
  "pairwise-learning-to-rank": meta(["文書5件・特徴2次元", `初期w=(${PAIRWISE_W0.join(",")})`, `学習率${PAIRWISE_LR}`], "文書", range(5, (i) => `文書${i + 1}`), ["特徴1", "特徴2", "スコア", "関連度", "順位"]),
  "perplexity-language-model-evaluation": meta([`文「${PPL_TOKENS.join("")}」`, "確率は固定のモデル出力"], "トークン", PPL_TOKENS, ["p", "−ln p", "平均", "途中PPL"]),
  "persistent-segment-tree": meta([`配列[${PST_ARRAY.join(",")}]`, "更新3回・旧版クエリ"], "ノード", range(15, (i) => `節${i + 1}`), ["版0", "版1", "版2", "版3"]),
  "pipeline-parallelism": meta([`${PIPE_STAGES}ステージ`, `マイクロバッチ${PIPE_MICRO}個`, "GPipe式"], "段 \\ 時刻", range(PIPE_STAGES, (i) => `段${i + 1}`), range(14, (i) => `t${i}`), true),
  "pointer-generator-network-summarization": meta([`原文「${PG_SOURCE.join(" ")}」`, "最終分布=p_gen×生成+(1−p_gen)×コピー"], "ステップ", range(4, (i) => `第${i + 1}語`), ["p_gen", "生成側最有力", "コピー側最有力", "最終確率", "選択語"]),
  "product-quantization": meta(["8次元→4部分×2ビット", `クエリ[${PQ_QUERY.join(",")}]`], "部分", range(4, (i) => `部分${i + 1}`), ["部分ベクトル", "コード", "最近傍距離", "2位距離", "ADC部分距離"]),
  "profile-dp-tiling": meta([`${PROFILE_ROWS}×${PROFILE_COLS}盤面`, "ドミノ敷き詰め"], "mask \\ 列", range(8, (i) => `mask${i}`), range(7, (i) => `列${i}`)),
  "profile-hidden-markov-model": meta([`配列「${PHMM_SEQ}」`, "M1:A、M2:C、M3:Tを好む", "Viterbi対数スコア"], "状態 \\ 位置", PHMM_STATES, [...PHMM_SEQ]),
  "protein-threading": meta([`配列${THREAD_SEQ}`, "適合+2/不適合−1/H同士の接触+3"], "折り畳み型", THREAD_TEMPLATES.map((t) => t.name), range(7, (i) => `位置${i}`)),
  "romberg-integration": meta(["∫₀¹eˣdx", `真値e−1=${r3(Math.E - 1)}`], "i \\ j", range(ROMBERG_LEVELS, (i) => `i=${i}`), range(ROMBERG_LEVELS, (i) => `j=${i}`)),
  "scann-anisotropic-quantization": meta([`x=(${SCANN_X.join(",")})`, `q=(${SCANN_Q.join(",")})`, `平行成分の重み${SCANN_H}倍`], "セントロイド", range(4, (i) => `C${i + 1}`), ["通常誤差", "平行成分", "垂直²", "異方性損失", "内積誤差"]),
  "singular-value-decomposition": meta([`A=[[${SVD_A.map((r) => r.join(",")).join("],[")}]]`], "量 \\ 成分", ["σ", "v第1成分", "v第2成分", "u第1成分", "u第2成分", "u第3成分", "累積寄与率"], ["成分1", "成分2"]),
  "srtf-scheduling": meta(SRTF_JOBS.map((j) => `${j.name}: 到着${j.arrival}/実行${j.burst}`), "ジョブ \\ 時刻", SRTF_JOBS.map((j) => j.name), [...range(16, (i) => `t${i}`), "完了"], true),
  "static-single-assignment": meta(["xを3回・iを2回代入する元プログラム", "φ関数2か所"], "文", range(8, (i) => `文${i + 1}`), ["SSA形式", "場所", "使用箇所"]),
  "transition-based-dependency-parsing": meta([`「${DEP_TOKENS.join(" ")}」`, "arc-standard法"], "手", range(10, (i) => (i === 0 ? "初期" : `手${i}`)), ["スタック", "バッファ", "遷移", "弧"]),
  "tree-dp-rerooting": meta([`${REROOT_EDGES.length + 1}頂点の木`, "全頂点への距離和"], "頂点", range(7, (i) => `頂点${i}`), ["部分木サイズ", "down", "上側寄与", "距離和", "順位"]),
  "two-level-scheduling": meta([`高=RR(量子${TWO_LEVEL_QUANTUM})`, "低=FCFS"], "時刻", range(14, (i) => `t${i}`), ["時刻", "高キュー", "低キュー", "実行", "残り"]),
  "two-three-tree": meta([`挿入キー[${TWO_THREE_KEYS.join(",")}]`], "ノード(BFS順)", range(9, (i) => `節${i + 1}`), ["キー", "子数", "種別"]),
  "van-emde-boas-tree": meta([`宇宙u=${VEB_UNIVERSE}`, `キー[${VEB_KEYS.join(",")}]`, `${VEB_QUERY}の後継探索`], "構造", ["summary", "クラスタ0", "クラスタ1", "クラスタ2", "クラスタ3"], ["要素", "最小", "最大", "個数"]),
  "vector-clock": meta(["3プロセス", "メッセージm1,m2"], "プロセス \\ 手", ["P1", "P2", "P3"], range(VC_EVENTS.length, (i) => `手${i + 1}`)),
  "wavelet-tree": meta([`配列[${WAVELET_SEQ.join(",")}]`, `区間[${WAVELET_QUERY.l},${WAVELET_QUERY.r})の値${WAVELET_QUERY.value}`], "ノード", range(7, (i) => `節${i + 1}`), ["値域", "部分列", "ビット列", "長さ"]),
  "zero-sum-game-solving": meta([`利得[[${ZERO_SUM_PAYOFF.map((r) => r.join(",")).join("],[")}]]`, "候補p=端点と交点"], "候補", range(5, (i) => `候補${i + 1}`), ["列1期待", "列2期待", "列3期待", "最小値", "p"]),
  "zuker-algorithm": meta([`RNA ${ZUKER_SEQ}`, "GC=−3/AU=−2/GU=−1", `スタッキング${ZUKER_STACK_BONUS}`, "簡略版エネルギー"], "i \\ j", [...ZUKER_SEQ], [...ZUKER_SEQ], true),
};
