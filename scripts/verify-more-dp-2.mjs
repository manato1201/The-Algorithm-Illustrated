// バッチ dp-2(26件)の検証。可視化コードを信頼せず、総当たり・定義式・別実装で照合する。
import * as M from "../src/lib/more-dp-2-visualizers.ts";

const IDS = [
  "eevdf-scheduling", "fibonacci-heap", "game-theory-core", "glushkov-construction",
  "gotoh-affine-gap-alignment", "gpu-instancing-batching", "heavy-light-decomposition",
  "hidden-markov-model-gene-prediction", "hindley-milner-type-inference", "hirschberg-algorithm",
  "hrrn-scheduling", "inverted-index", "kadane-2d-maximum-submatrix", "kneser-ney-smoothing",
  "lagrangian-relaxation", "lambdamart", "lamport-logical-clock", "latent-semantic-analysis",
  "levenshtein-automaton", "linear-scan-register-allocation", "listwise-learning-to-rank",
  "loop-unrolling", "lottery-scheduling", "lr0-parsing", "lr1-parsing", "mcnaughton-algorithm",
];
const sum = (a) => a.reduce((s, v) => s + v, 0);
const last = (frames) => frames[frames.length - 1];
const approx = (a, b, eps = 0.011) => Math.abs(a - b) <= eps;

export function runMoreDp2Checks({ check, section, checkWellFormed }) {
  section("more-dp-2: 構造・メタ・決定性");
  check("dp-2: 担当26件がちょうど登録されている", IDS.length === 26 && IDS.every((id) => id in M.MORE_DP_2_VISUALIZERS && id in M.MORE_DP_2_TABLE_META)
    && Object.keys(M.MORE_DP_2_VISUALIZERS).length === 26 && Object.keys(M.MORE_DP_2_TABLE_META).length === 26);
  for (const id of IDS) {
    const frames = M.MORE_DP_2_VISUALIZERS[id]();
    checkWellFormed(id, frames);
    const meta = M.MORE_DP_2_TABLE_META[id];
    check(`${id}: フレーム数5〜120・表の形がmetaと一致・chipsあり・決定的`,
      frames.length >= 5 && frames.length <= 120
      && meta.chips.length > 0
      && frames.every((f) => f.table.length === meta.rowHeaders.length && f.table.every((r) => r.length === meta.colHeaders.length))
      && JSON.stringify(M.MORE_DP_2_VISUALIZERS[id]()) === JSON.stringify(frames));
  }

  section("more-dp-2: 独立照合");

  // EEVDF: 定義どおり再シミュレーションして選択列を比べる
  {
    const tasks = M.EEVDF_TASKS.map((t) => ({ ...t }));
    const seq = [];
    for (let r = 0; r < M.EEVDF_ROUNDS; r++) {
      const V = sum(tasks.map((t) => t.weight * t.vruntime)) / sum(tasks.map((t) => t.weight));
      const pick = tasks.filter((t) => t.vruntime <= V + 1e-9)
        .sort((a, b) => (a.vruntime + a.slice / a.weight) - (b.vruntime + b.slice / b.weight))[0];
      seq.push(pick.name);
      pick.vruntime += pick.slice / pick.weight;
    }
    const frames = M.MORE_DP_2_VISUALIZERS["eevdf-scheduling"]();
    const shown = last(frames).table[5].map((c) => c.value);
    check("eevdf: 選択列が独立シミュレーションと一致し全タスクが選ばれる",
      JSON.stringify(shown) === JSON.stringify(seq) && new Set(seq).size === tasks.length, `${shown} vs ${seq}`);
  }

  // Fibonacci heap: 取り出し順と最終根の次数の相異
  {
    const frames = M.MORE_DP_2_VISUALIZERS["fibonacci-heap"]();
    const degRow = last(frames).table[3].map((c) => c.value).filter((v) => v !== null);
    const degrees = String(degRow[degRow.length - 1]).split(",").map(Number);
    check("fibonacci-heap: 最小1→decrease-key後の0の順に取り出し、統合後の根の次数は全て異なる",
      last(frames).description.includes("順に1, 0") && new Set(degrees).size === degrees.length
      && Math.min(...M.FIB_KEYS) === 1);
  }

  // Core: 全提携を総当たり
  {
    const frames = M.MORE_DP_2_VISUALIZERS["game-theory-core"]();
    let ok = sum(M.CORE_ALLOC) === M.CORE_VALUE.ABC;
    const coalitions = ["A", "B", "C", "AB", "AC", "BC", "ABC"];
    coalitions.forEach((s, r) => {
      const allocSum = [...s].reduce((a, p) => a + M.CORE_ALLOC[M.CORE_PLAYERS.indexOf(p)], 0);
      if (allocSum < M.CORE_VALUE[s]) ok = false;
      if (last(frames).table[r][2].value !== allocSum - M.CORE_VALUE[s]) ok = false;
    });
    check("game-theory-core: 全提携でΣx≧v(S)かつ表の余裕が総当たりと一致", ok);
  }

  // Glushkov: Follow表からNFAを復元し、正規表現と全文字列(長さ5以下)で照合
  {
    const frames = M.MORE_DP_2_VISUALIZERS["glushkov-construction"]();
    const table = last(frames).table;
    const parseTargets = (cell) => cell === null || cell === "なし" ? []
      : [...String(cell).matchAll(/(\d+)\(([ab])\)/g)].map((m) => [Number(m[1]), m[2]]);
    const trans = new Map();
    trans.set(0, parseTargets(table[0][3].value));
    for (let p = 1; p <= 5; p++) trans.set(p, parseTargets(table[p][3].value));
    const accepting = new Set([5]);
    const runNfa = (word) => {
      let states = new Set([0]);
      for (const ch of word) {
        const next = new Set();
        states.forEach((s) => (trans.get(s) ?? []).forEach(([q, c]) => { if (c === ch) next.add(q); }));
        states = next;
      }
      return [...states].some((s) => accepting.has(s));
    };
    const re = /^(a|b)*abb$/;
    let ok = true;
    const gen = (prefix, len) => {
      if (len === 0) { if (runNfa(prefix) !== re.test(prefix)) ok = false; return; }
      gen(prefix + "a", len - 1); gen(prefix + "b", len - 1);
    };
    for (let len = 0; len <= 6; len++) gen("", len);
    check("glushkov: Follow表のNFAが (a|b)*abb と長さ6以下の全文字列で一致", ok);
  }

  // Gotoh: アラインメント経路の総当たり(状態付き再帰)で最適スコア
  {
    const A = M.GOTOH_A, B = M.GOTOH_B, P = M.GOTOH_PARAMS;
    const memo = new Map();
    const solve = (i, j, state) => { // state: 0=直前対応/開始, 1=縦ギャップ中, 2=横ギャップ中
      if (i === A.length && j === B.length) return 0;
      const key = `${i},${j},${state}`;
      if (memo.has(key)) return memo.get(key);
      let best = -Infinity;
      if (i < A.length && j < B.length) best = Math.max(best, (A[i] === B[j] ? P.match : P.mismatch) + solve(i + 1, j + 1, 0));
      if (i < A.length) best = Math.max(best, (state === 1 ? P.extend : P.open) + solve(i + 1, j, 1));
      if (j < B.length) best = Math.max(best, (state === 2 ? P.extend : P.open) + solve(i, j + 1, 2));
      memo.set(key, best);
      return best;
    };
    const frames = M.MORE_DP_2_VISUALIZERS["gotoh-affine-gap-alignment"]();
    const finalCell = String(last(frames).table[A.length][B.length].value).split("/").map((v) => v === "-∞" ? -Infinity : Number(v));
    check("gotoh: 最終セルの最大が経路総当たりの最適スコアと一致",
      Math.max(...finalCell) === solve(0, 0, 0), `${finalCell} vs ${solve(0, 0, 0)}`);
  }

  // GPU instancing: 合計の算術照合
  {
    const frames = M.MORE_DP_2_VISUALIZERS["gpu-instancing-batching"]();
    const naive = sum(M.GPU_GROUPS.map((g) => g.count));
    const table = last(frames).table;
    const shownNaive = sum(table.map((row) => row[2].value));
    const shownInstanced = sum(table.map((row) => row[3].value));
    check("gpu-instancing: ドローコールが個数合計→グループ数に減る",
      shownNaive === naive && shownInstanced === M.GPU_GROUPS.length && last(frames).description.includes(`${naive}回`));
  }

  // HLD: 親をたどる素朴なパス和と、posの置換性
  {
    const frames = M.MORE_DP_2_VISUALIZERS["heavy-light-decomposition"]();
    const ancestors = (v) => { const a = []; for (let x = v; x !== -1; x = M.HLD_PARENT[x]) a.push(x); return a; };
    const [u, v] = M.HLD_QUERY;
    const au = ancestors(u), av = new Set(ancestors(v));
    const lca = au.find((x) => av.has(x));
    const path = [...au.slice(0, au.indexOf(lca) + 1), ...ancestors(v).slice(0, ancestors(v).indexOf(lca))];
    const expected = sum(path.map((x) => M.HLD_VALUES[x]));
    const posCol = last(frames).table.map((row) => row[4].value);
    check("hld: パス和が素朴な祖先たどりと一致しposは置換",
      last(frames).description.includes(`合計は${expected}`)
      && JSON.stringify([...posCol].sort((a, b) => a - b)) === JSON.stringify(M.HLD_PARENT.map((_, i) => i)),
      `expected ${expected}`);
  }

  // HMM: 確率空間での独立ビタビ(スケーリング付き)と区間照合
  {
    const seq = M.HMM_SEQ;
    const emit = (s, t) => M.HMM_EMIT[s]["ACGT".indexOf(seq[t])];
    let dp = [0, 1, 2].map((s) => M.HMM_INIT[s] * emit(s, 0));
    const backs = [];
    for (let t = 1; t < seq.length; t++) {
      const ndp = [], nb = [];
      for (let s = 0; s < 3; s++) {
        const vals = [0, 1, 2].map((p) => dp[p] * M.HMM_TRANS[p][s]);
        const arg = vals.indexOf(Math.max(...vals));
        nb.push(arg);
        ndp.push(vals[arg] * emit(s, t));
      }
      const scale = Math.max(...ndp);
      dp = ndp.map((x) => x / scale);
      backs.push(nb);
    }
    let cur = dp.indexOf(Math.max(...dp));
    const path = [cur];
    for (let t = backs.length - 1; t >= 0; t--) { cur = backs[t][cur]; path.unshift(cur); }
    const runs = [];
    let start = 0;
    for (let t = 1; t <= seq.length; t++) {
      if (t === seq.length || path[t] !== path[start]) { runs.push(`${M.HMM_STATES[path[start]]}[${start + 1}-${t}]`); start = t; }
    }
    const frames = M.MORE_DP_2_VISUALIZERS["hidden-markov-model-gene-prediction"]();
    check("hmm-gene: 区間が確率空間の独立ビタビと一致し3状態すべて現れる",
      runs.every((r) => last(frames).description.includes(r)) && new Set(path).size === 3, runs.join(" / "));
  }

  // Hindley-Milner: 主要型と多相スキーム
  {
    const frames = M.MORE_DP_2_VISUALIZERS["hindley-milner-type-inference"]();
    check("hindley-milner: 主要型(Int × Bool)と∀スキームが現れる",
      last(frames).description.includes("(Int × Bool)")
      && frames.some((f) => f.description.includes("∀")));
  }

  // Hirschberg: 全表NWのスコアと、表示アラインメントの再採点
  {
    const A = M.HIRSCH_A, B = M.HIRSCH_B, P = M.HIRSCH_PARAMS;
    const dp = Array.from({ length: A.length + 1 }, (_, i) => [i * P.gap]);
    for (let j = 1; j <= B.length; j++) dp[0][j] = j * P.gap;
    for (let i = 1; i <= A.length; i++) for (let j = 1; j <= B.length; j++) {
      dp[i][j] = Math.max(dp[i - 1][j - 1] + (A[i - 1] === B[j - 1] ? P.match : P.mismatch), dp[i - 1][j] + P.gap, dp[i][j - 1] + P.gap);
    }
    const frames = M.MORE_DP_2_VISUALIZERS["hirschberg-algorithm"]();
    const m = last(frames).description.match(/アラインメントは (\S+) \/ (\S+) でスコア(-?\d+)/);
    let rescored = null;
    if (m) {
      rescored = 0;
      for (let i = 0; i < m[1].length; i++) rescored += m[1][i] === "-" || m[2][i] === "-" ? P.gap : m[1][i] === m[2][i] ? P.match : P.mismatch;
    }
    check("hirschberg: 表示アラインメントの再採点が全表NWの最適スコアと一致",
      m !== null && rescored === dp[A.length][B.length] && Number(m[3]) === dp[A.length][B.length]
      && m[1].replaceAll("-", "") === A && m[2].replaceAll("-", "") === B);
  }

  // HRRN: 独立シミュレーション
  {
    const remaining = M.HRRN_PROCS.map((p) => ({ ...p }));
    let time = 0;
    const order = [];
    let wait = 0;
    while (remaining.length) {
      const avail = remaining.filter((p) => p.arrival <= time);
      if (!avail.length) { time = Math.min(...remaining.map((p) => p.arrival)); continue; }
      const pick = avail.sort((a, b) => (time - b.arrival + b.burst) / b.burst - (time - a.arrival + a.burst) / a.burst)[0];
      wait += time - pick.arrival;
      time += pick.burst;
      order.push(pick.name);
      remaining.splice(remaining.indexOf(pick), 1);
    }
    const frames = M.MORE_DP_2_VISUALIZERS["hrrn-scheduling"]();
    check("hrrn: 実行順と平均待ちが独立シミュレーションと一致",
      last(frames).description.includes(order.join(" → "))
      && last(frames).description.includes((wait / M.HRRN_PROCS.length).toFixed(2)));
  }

  // Inverted index: 文書走査の総当たり
  {
    const frames = M.MORE_DP_2_VISUALIZERS["inverted-index"]();
    const expected = Object.entries(M.INV_DOCS)
      .filter(([, terms]) => M.INV_QUERY.every((q) => terms.includes(q))).map(([d]) => d);
    const terms = [...new Set(Object.values(M.INV_DOCS).flat())].sort();
    const postingsOk = terms.every((t, r) => {
      const brute = Object.entries(M.INV_DOCS).filter(([, ts]) => ts.includes(t)).map(([d]) => d).join(",");
      return last(frames).table[r][Object.keys(M.INV_DOCS).length].value === brute;
    });
    check("inverted-index: posting listとAND結果が文書総当たりと一致",
      postingsOk && last(frames).description.includes(`[${expected.join(",")}]`));
  }

  // Kadane 2D: 全矩形総当たり
  {
    const Mx = M.KADANE2D_MATRIX;
    let best = -Infinity;
    for (let t = 0; t < Mx.length; t++) for (let b = t; b < Mx.length; b++)
      for (let l = 0; l < Mx[0].length; l++) for (let r = l; r < Mx[0].length; r++) {
        let s = 0;
        for (let i = t; i <= b; i++) for (let j = l; j <= r; j++) s += Mx[i][j];
        best = Math.max(best, s);
      }
    const frames = M.MORE_DP_2_VISUALIZERS["kadane-2d-maximum-submatrix"]();
    const pivotSum = sum(last(frames).table.flatMap((row) => row.filter((c) => c.state === "pivot").map((c) => c.value)));
    check("kadane-2d: 最大和が全矩形総当たりと一致し強調セルの和も一致",
      last(frames).description.includes(`和${best}`) && pivotSum === best, `best=${best} pivot=${pivotSum}`);
  }

  // Kneser-Ney: 定義式で再計算し合計1を確認
  {
    const frames = M.MORE_DP_2_VISUALIZERS["kneser-ney-smoothing"]();
    const probs = last(frames).table.map((row) => Number(row[4].value));
    const bigram = new Map();
    M.KN_CORPUS.forEach((sent) => {
      for (let i = 0; i + 1 < sent.length; i++) bigram.set(`${sent[i]} ${sent[i + 1]}`, (bigram.get(`${sent[i]} ${sent[i + 1]}`) ?? 0) + 1);
    });
    const cv = sum([...bigram.entries()].filter(([k]) => k.startsWith(`${M.KN_CONTEXT} `)).map(([, c]) => c));
    const rightTypes = new Set([...bigram.keys()].filter((k) => k.startsWith(`${M.KN_CONTEXT} `)).map((k) => k.split(" ")[1])).size;
    const lambda = (M.KN_DISCOUNT * rightTypes) / cv;
    const words = [...new Set(M.KN_CORPUS.flat())].sort();
    const expected = words.map((w) => {
      const c = bigram.get(`${M.KN_CONTEXT} ${w}`) ?? 0;
      const leftTypes = new Set([...bigram.keys()].filter((k) => k.split(" ")[1] === w).map((k) => k.split(" ")[0])).size;
      return Math.max(c - M.KN_DISCOUNT, 0) / cv + lambda * (leftTypes / bigram.size);
    });
    check("kneser-ney: 各確率が定義式と一致し合計が1",
      probs.every((p, i) => approx(p, expected[i], 0.001)) && approx(sum(probs), 1, 0.01));
  }

  // Lagrangian: 全部分集合の最適値と下界性
  {
    let optValue = 0;
    for (let mask = 0; mask < 1 << M.LAGR_ITEMS.length; mask++) {
      const chosen = M.LAGR_ITEMS.filter((_, i) => mask & (1 << i));
      if (sum(chosen.map((c) => c.weight)) <= M.LAGR_CAPACITY) {
        optValue = Math.max(optValue, sum(chosen.map((c) => c.value)));
      }
    }
    const frames = M.MORE_DP_2_VISUALIZERS["lagrangian-relaxation"]();
    const bounds = last(frames).table[4].map((c) => Number(c.value));
    check("lagrangian: 全反復のL(λ)が最適値の下界で、最良が最適値に到達",
      bounds.every((b) => b <= -optValue + 1e-9) && approx(Math.max(...bounds), -optValue),
      `opt=${optValue} bounds=${bounds}`);
  }

  // LambdaMART: 最終スコアからNDCGを再計算
  {
    const frames = M.MORE_DP_2_VISUALIZERS["lambdamart"]();
    const table = last(frames).table;
    const scores = table.map((row) => Number(row[3 + M.LM_TREES - 1].value));
    const rels = M.LM_DOCS.map((d) => d.rel);
    const ndcg = (sc) => {
      const order = sc.map((s, i) => i).sort((a, b) => sc[b] - sc[a]);
      const dcg = sum(order.map((doc, i) => (2 ** rels[doc] - 1) / Math.log2(i + 2)));
      const idcg = sum([...rels].sort((a, b) => b - a).map((r, i) => (2 ** r - 1) / Math.log2(i + 2)));
      return dcg / idcg;
    };
    const ranks = table.map((row) => row[3 + M.LM_TREES].value);
    const byRank = scores.map((s, i) => [ranks[i], s]).sort((a, b) => a[0] - b[0]).map(([, s]) => s);
    const rankConsistent = byRank.every((s, i) => i === 0 || byRank[i - 1] >= s - 0.011)
      && JSON.stringify([...ranks].sort((a, b) => a - b)) === JSON.stringify(scores.map((_, i) => i + 1));
    check("lambdamart: NDCGが初期より改善し最終順位列がスコアと整合",
      ndcg(scores) > ndcg(rels.map(() => 0)) && rankConsistent,
      `ndcg=${ndcg(scores).toFixed(3)}`);
  }

  // Lamport: 因果対の大小と単調性
  {
    const frames = M.MORE_DP_2_VISUALIZERS["lamport-logical-clock"]();
    const table = last(frames).table;
    const cell = (p, c) => Number(String(table[p][c].value).replace(/[()]/g, ""));
    // イベント列: 2=P0送信m1, 4=P1受信m1, 5=P1送信m2, 7=P2受信m2
    let monotone = true;
    for (let p = 0; p < 3; p++) for (let c = 1; c < M.LAMPORT_EVENTS.length; c++) {
      if (cell(p, c) < cell(p, c - 1)) monotone = false;
    }
    check("lamport: 送信<受信が両メッセージで成り立ち各カウンタは単調",
      cell(0, 2) < cell(1, 4) && cell(1, 5) < cell(2, 7) && monotone);
  }

  // LSA: U列の直交性(丸め許容)と類似度の大小
  {
    const frames = M.MORE_DP_2_VISUALIZERS["latent-semantic-analysis"]();
    const table = last(frames).table;
    const u1 = table.map((row) => Number(row[4].value));
    const u2 = table.map((row) => Number(row[5].value));
    const dot = sum(u1.map((x, i) => x * u2[i]));
    const n1 = Math.sqrt(sum(u1.map((x) => x * x)));
    const n2 = Math.sqrt(sum(u2.map((x) => x * x)));
    const m = last(frames).description.match(/D1-D2=(-?[\d.]+).*D1-D4=(-?[\d.]+)/);
    check("lsa: 潜在成分がほぼ直交・単位長で、同義語文書の類似度が高い",
      Math.abs(dot) < 0.05 && approx(n1, 1, 0.05) && approx(n2, 1, 0.05)
      && m !== null && Number(m[1]) > Number(m[2]) + 0.5);
  }

  // Levenshtein automaton: 編集距離の総当たり
  {
    const edit = (a, b) => {
      const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
      for (let j = 0; j <= b.length; j++) dp[0][j] = j;
      for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      }
      return dp[a.length][b.length];
    };
    const expected = M.LEV_DICT.filter((w) => edit(M.LEV_QUERY, w) <= M.LEV_K).sort();
    const frames = M.MORE_DP_2_VISUALIZERS["levenshtein-automaton"]();
    const shown = last(frames).description.match(/語は\[(.*)\]の/)[1].split(", ").sort();
    check("levenshtein-automaton: 受理集合が編集距離総当たりと一致",
      JSON.stringify(shown) === JSON.stringify(expected), `${shown} vs ${expected}`);
  }

  // Linear scan: 重なる区間が同じレジスタを持たない
  {
    const frames = M.MORE_DP_2_VISUALIZERS["linear-scan-register-allocation"]();
    const intervals = [...M.LS_INTERVALS].sort((a, b) => a.start - b.start);
    const assign = last(frames).table[2].map((c) => c.value);
    let ok = true;
    intervals.forEach((a, i) => intervals.forEach((b, j) => {
      if (i < j && assign[i] !== "スピル" && assign[i] === assign[j] && a.start <= b.end && b.start <= a.end) ok = false;
    }));
    const maxOverlap = Math.max(...intervals.map((a) => intervals.filter((b) => b.start <= a.start && a.start <= b.end).length));
    check("linear-scan: 重なる区間同士は別レジスタで、スピル数は最小限",
      ok && assign.filter((a) => a === "スピル").length === Math.max(0, maxOverlap - M.LS_REGISTERS));
  }

  // Listwise: 損失減少と確率の正規化
  {
    const frames = M.MORE_DP_2_VISUALIZERS["listwise-learning-to-rank"]();
    const firstLoss = Number(frames[0].table[M.LISTWISE_DOCS.length][3].value);
    const lastLoss = Number(last(frames).table[M.LISTWISE_DOCS.length][3].value);
    const pSum = sum(last(frames).table.slice(0, M.LISTWISE_DOCS.length).map((row) => Number(row[4].value)));
    const top2 = last(frames).table.slice(0, M.LISTWISE_DOCS.length)
      .map((row, i) => [row[6].value, M.LISTWISE_DOCS[i].rel]).filter(([rank]) => rank <= 2).map(([, rel]) => rel);
    check("listwise: 損失が下がりP(i)の合計が1、上位2件は関連度3",
      lastLoss < firstLoss && approx(pSum, 1, 0.01) && top2.every((r) => r === 3),
      `${firstLoss} -> ${lastLoss}`);
  }

  // Loop unrolling: 結果と制御命令数
  {
    const frames = M.MORE_DP_2_VISUALIZERS["loop-unrolling"]();
    const results = last(frames).table[2].map((c) => c.value);
    const expectedOps = 2 * Math.floor(M.UNROLL_N / M.UNROLL_K) + 2 * (M.UNROLL_N % M.UNROLL_K);
    check("loop-unrolling: 全要素が2倍で制御命令数が式と一致",
      JSON.stringify(results) === JSON.stringify(M.UNROLL_INPUT.map((v) => v * 2))
      && last(frames).description.includes(`${expectedOps}回`));
  }

  // Lottery: 累計と当選列の整合、比率の妥当性
  {
    const frames = M.MORE_DP_2_VISUALIZERS["lottery-scheduling"]();
    const table = last(frames).table;
    const winners = table[1].map((c) => c.value);
    const counts = M.LOTTERY_TICKETS.map((t) => winners.filter((w) => w === t.name).length);
    const shownFinal = M.LOTTERY_TICKETS.map((_, i) => table[2 + i][M.LOTTERY_DRAWS - 1].value);
    const totalTickets = sum(M.LOTTERY_TICKETS.map((t) => t.tickets));
    const plausible = counts.every((c, i) => {
      const p = M.LOTTERY_TICKETS[i].tickets / totalTickets;
      return Math.abs(c - M.LOTTERY_DRAWS * p) <= 3 * Math.sqrt(M.LOTTERY_DRAWS * p * (1 - p)) + 1;
    });
    check("lottery: 当選列・累計・期待比率(3σ以内)が整合",
      JSON.stringify(counts) === JSON.stringify(shownFinal) && sum(counts) === M.LOTTERY_DRAWS && plausible,
      `counts=${counts}`);
  }

  // LR(0): 入力が文法の言語に属し受理される
  {
    const frames = M.MORE_DP_2_VISUALIZERS["lr0-parsing"]();
    // S→(S)|x の言語判定を再帰下降で独立に行う
    let pos = 0;
    const parseS = () => {
      if (M.LR0_INPUT[pos] === "x") { pos++; return true; }
      if (M.LR0_INPUT[pos] === "(") { pos++; const inner = parseS(); if (M.LR0_INPUT[pos] === ")") { pos++; return inner; } }
      return false;
    };
    const inLanguage = parseS() && pos === M.LR0_INPUT.length;
    const hasConflict = last(frames).table.some((row) => {
      const items = String(row[0].value);
      const completed = /→[^/]*・(\s|\/|$)/.test(items) && !items.includes("S'→S・");
      const hasShift = row.slice(1, 4).some((c) => String(c.value).startsWith("→"));
      return completed && hasShift;
    });
    check("lr0: 入力が言語に属して受理され、シフト・還元競合のある状態がない",
      inLanguage && last(frames).description.includes("受理") && !hasConflict);
  }

  // LR(1): 先読みで還元先が分かれる
  {
    const frames = M.MORE_DP_2_VISUALIZERS["lr1-parsing"]();
    const reduceCells = last(frames).table.map((row) => String(row[1].value)).join(" ");
    check("lr1: 先読みaでA・bでBへの還元が表に現れ入力が受理される",
      reduceCells.includes("先読みaでAへ還元") && reduceCells.includes("先読みbでBへ還元")
      && last(frames).description.includes("受理"));
  }

  // McNaughton: 各作業の占有セル数と下限達成
  {
    const frames = M.MORE_DP_2_VISUALIZERS["mcnaughton-algorithm"]();
    const table = last(frames).table;
    const countsOk = M.MCN_TASKS.every((t) =>
      table.flatMap((row) => row.map((c) => c.value)).filter((v) => v === t.name).length === t.p);
    const bound = Math.max(Math.max(...M.MCN_TASKS.map((t) => t.p)), sum(M.MCN_TASKS.map((t) => t.p)) / M.MCN_MACHINES);
    check("mcnaughton: 各作業が処理時間ぶん敷かれメイクスパンが下限に一致",
      countsOk && last(frames).description.includes(`メイクスパンは${bound.toFixed(2)}`));
  }
}
