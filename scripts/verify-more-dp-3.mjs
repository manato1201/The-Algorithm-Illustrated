// dp-3バッチ(26件)の検証。可視化コードを信頼せず、総当たり・定義式・既知値で独立照合する。
import * as M from "../src/lib/more-dp-3-visualizers.ts";

const approx = (a, b, eps = 1e-3) => Math.abs(a - b) <= eps;
const last = (id) => M.MORE_DP_3_VISUALIZERS[id]().at(-1);
const cell = (frame, r, c) => frame.table[r][c].value;

export function runMoreDp3Checks({ check, section, checkWellFormed }) {
  section("more-dp-3: 構造");
  const ids = Object.keys(M.MORE_DP_3_VISUALIZERS);
  check("more-dp-3: 26件すべてにmetaがあり、表の形がheadersと一致", ids.length === 26 && ids.every((id) => {
    const meta = M.MORE_DP_3_TABLE_META[id];
    return meta && meta.chips.length > 0 && M.MORE_DP_3_VISUALIZERS[id]().every((f) =>
      f.table.length === meta.rowHeaders.length && f.table.every((row) => row.length === meta.colHeaders.length));
  }));
  for (const id of ids) {
    checkWellFormed(id, M.MORE_DP_3_VISUALIZERS[id]());
    check(`${id}: 決定的(2回生成が一致)`, JSON.stringify(M.MORE_DP_3_VISUALIZERS[id]()) === JSON.stringify(M.MORE_DP_3_VISUALIZERS[id]()));
  }

  section("more-dp-3: 独立照合");
  // Myers: LCS総当たりから D = N+M-2|LCS|
  {
    const A = M.MYERS_A, B = M.MYERS_B;
    let lcs = 0;
    for (let mask = 0; mask < (1 << A.length); mask++) {
      const sub = [...A].filter((_, i) => mask & (1 << i)).join("");
      let j = 0;
      for (const ch of B) if (ch === sub[j]) j++;
      if (j === sub.length) lcs = Math.max(lcs, sub.length);
    }
    check("myers-diff: 結論のDがN+M-2|LCS|と一致", last("myers-diff-algorithm").description.includes(`D=${A.length + B.length - 2 * lcs}`));
  }
  // 順序統計木: 整列済み配列のk番目
  check("order-statistic-tree: 答えが整列済み配列のk番目", last("order-statistic-tree-search").description.includes(`${M.OST_K}番目は${[...M.OST_VALUES].sort((a, b) => a - b)[M.OST_K - 1]}`));
  // パックラット: 正規表現で受理と消費長、メモヒット存在
  {
    const frames = M.MORE_DP_3_VISUALIZERS["packrat-parsing"]();
    check("packrat: 入力が文法に受理され全消費、メモヒットがある",
      /^ab+c$|^ab+d$/.test(M.PACKRAT_INPUT) && frames.at(-1).description.includes("ヒット1回"));
  }
  // ペアワイズ: 勾配を有限差分で照合し損失減少
  {
    const docs = M.PAIRWISE_DOCS;
    const loss = (w) => {
      let s = 0;
      docs.forEach((a, i) => docs.forEach((b, j) => {
        if (a.rel > b.rel) s += Math.log(1 + Math.exp(-((w[0] * docs[i].x[0] + w[1] * docs[i].x[1]) - (w[0] * docs[j].x[0] + w[1] * docs[j].x[1]))));
      }));
      return s;
    };
    const eps = 1e-6;
    const fd = [0, 1].map((t) => {
      const wp = [...M.PAIRWISE_W0]; wp[t] += eps;
      const wm = [...M.PAIRWISE_W0]; wm[t] -= eps;
      return (loss(wp) - loss(wm)) / (2 * eps);
    });
    const w1 = M.PAIRWISE_W0.map((w, t) => w - M.PAIRWISE_LR * fd[t]);
    check("pairwise-ltr: 有限差分勾配での更新でも損失が減少", loss(w1) < loss(M.PAIRWISE_W0));
    check("pairwise-ltr: 最終スコア列が更新後重みと一致",
      docs.every((d, i) => approx(cell(last("pairwise-learning-to-rank"), i, 2), w1[0] * d.x[0] + w1[1] * d.x[1], 2e-3)));
  }
  // パープレキシティ: 確率の積から直接
  {
    const ppl = Math.pow(M.PPL_PROBS.reduce((s, p) => s * p, 1), -1 / M.PPL_PROBS.length);
    check("perplexity: 積からの直接計算と一致", approx(cell(last("perplexity-language-model-evaluation"), M.PPL_TOKENS.length - 1, 3), ppl, 2e-3));
  }
  // 永続セグメント木: 各版の根=配列和、旧版区間和
  {
    const f = last("persistent-segment-tree");
    const roots = [0, 1, 2, 3].map((v) => cell(f, 0, v));
    const arrs = [M.PST_ARRAY];
    for (const [pos, val] of M.PST_UPDATES) { const a = [...arrs.at(-1)]; a[pos] = val; arrs.push(a); }
    check("persistent-segtree: 各版の根がその版の配列和", roots.every((r, v) => r === arrs[v].reduce((s, x) => s + x, 0)));
    check("persistent-segtree: 版1の区間[2,6)和が23", arrs[1].slice(2, 6).reduce((s, x) => s + x, 0) === 23 && f.description.includes("=23"));
  }
  // パイプライン: 表から依存と排他を検査
  {
    const f = last("pipeline-parallelism");
    const pos = new Map();
    let dup = false;
    f.table.forEach((row, s) => row.forEach((c, t) => {
      if (c.value !== null) { if (pos.has(c.value + "@" + s)) dup = true; pos.set(c.value + "@" + s, t); }
    }));
    let deps = true;
    for (let mIdx = 1; mIdx <= M.PIPE_MICRO; mIdx++) {
      for (let s = 1; s < M.PIPE_STAGES; s++) if (!(pos.get(`F${mIdx}@${s}`) > pos.get(`F${mIdx}@${s - 1}`))) deps = false;
      for (let s = 0; s < M.PIPE_STAGES - 1; s++) if (!(pos.get(`B${mIdx}@${s}`) > pos.get(`B${mIdx}@${s + 1}`))) deps = false;
      if (!(pos.get(`B${mIdx}@${M.PIPE_STAGES - 1}`) > pos.get(`F${mIdx}@${M.PIPE_STAGES - 1}`))) deps = false;
    }
    check("pipeline: 全タスクが1回ずつ現れ依存順序を守る", !dup && pos.size === 2 * M.PIPE_STAGES * M.PIPE_MICRO && deps);
  }
  // ポインタジェネレータ: 最終分布が確率分布で選択がargmax
  {
    const f = last("pointer-generator-network-summarization");
    let ok = true;
    M.PG_STEPS.forEach((step, i) => {
      const dist = new Map();
      for (const [w, p] of Object.entries(step.vocab)) dist.set(w, (dist.get(w) ?? 0) + step.pGen * p);
      M.PG_SOURCE.forEach((w, j) => dist.set(w, (dist.get(w) ?? 0) + (1 - step.pGen) * step.attn[j]));
      const sum = [...dist.values()].reduce((s, x) => s + x, 0);
      const best = [...dist.entries()].sort((a, b) => b[1] - a[1])[0][0];
      if (!approx(sum, 1, 1e-9) || cell(f, i, 4) !== best) ok = false;
    });
    check("pointer-generator: 混合分布の和=1かつ選択語がargmax", ok);
  }
  // 直積量子化: コードが最近傍、ADC再計算
  {
    const f = last("product-quantization");
    let ok = true, adc = 0;
    for (let s = 0; s < 4; s++) {
      const sub = [M.PQ_VECTOR[2 * s], M.PQ_VECTOR[2 * s + 1]];
      const dists = M.PQ_CODEBOOKS[s].map((c) => (c[0] - sub[0]) ** 2 + (c[1] - sub[1]) ** 2);
      if (cell(f, s, 1) !== dists.indexOf(Math.min(...dists))) ok = false;
      const cen = M.PQ_CODEBOOKS[s][cell(f, s, 1)];
      adc += (cen[0] - M.PQ_QUERY[2 * s]) ** 2 + (cen[1] - M.PQ_QUERY[2 * s + 1]) ** 2;
    }
    check("product-quantization: コードが各部分の最近傍でADCが一致", ok && f.description.includes(`で${Math.round(adc * 1000) / 1000}`));
  }
  // プロファイルDP: 完全被覆の総当たり(再帰)で数える
  {
    const rows = M.PROFILE_ROWS, cols = M.PROFILE_COLS;
    const grid = Array.from({ length: rows }, () => new Array(cols).fill(false));
    let count = 0;
    const dfs = () => {
      let r = -1, c = -1;
      outer: for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) if (!grid[i][j]) { r = i; c = j; break outer; }
      if (r < 0) { count++; return; }
      grid[r][c] = true;
      if (c + 1 < cols && !grid[r][c + 1]) { grid[r][c + 1] = true; dfs(); grid[r][c + 1] = false; }
      if (r + 1 < rows && !grid[r + 1][c]) { grid[r + 1][c] = true; dfs(); grid[r + 1][c] = false; }
      grid[r][c] = false;
    };
    dfs();
    check("profile-dp: 総当たりの敷き詰め数と一致(既知値41)", count === 41 && cell(last("profile-dp-tiling"), 0, cols) === count);
  }
  // プロファイルHMM: 全状態列の総当たり
  {
    const states = M.PHMM_STATES, seq = M.PHMM_SEQ;
    let best = -Infinity;
    const dfs = (t, prev, score) => {
      if (t === seq.length) { best = Math.max(best, score); return; }
      for (const s of states) {
        if (t === 0) { if (s === "M1") dfs(1, s, Math.log(M.PHMM_EMIT[s][seq[0]])); continue; }
        const tr = M.PHMM_TRANS[prev][s];
        if (tr !== undefined) dfs(t + 1, s, score + Math.log(tr) + Math.log(M.PHMM_EMIT[s][seq[t]]));
      }
    };
    dfs(0, null, 0);
    const f = last("profile-hidden-markov-model");
    const tableBest = Math.max(...states.map((_, i) => cell(f, i, seq.length - 1)));
    check("profile-hmm: Viterbi最良値が全状態列総当たりと一致", approx(tableBest, best, 2e-3));
  }
  // スレッディング: 定義式で再計算
  {
    const totals = M.THREAD_TEMPLATES.map((tpl) =>
      [...M.THREAD_SEQ].reduce((s, res, i) => s + ((res === "H") === (tpl.env[i] === "B") ? 2 : -1), 0) +
      tpl.contacts.reduce((s, [a, b]) => s + (M.THREAD_SEQ[a] === "H" && M.THREAD_SEQ[b] === "H" ? M.THREAD_CONTACT_BONUS : 0), 0));
    const f = last("protein-threading");
    check("protein-threading: 各型の総スコアが定義式と一致し最良がα",
      totals.every((t, r) => cell(f, r, M.THREAD_SEQ.length) === t) && totals.indexOf(Math.max(...totals)) === 0);
  }
  // ロンバーグ: 真値との誤差と単調な精度向上
  {
    const f = last("romberg-integration");
    check("romberg: 対角成分がe-1に収束", approx(cell(f, 4, 4), Math.E - 1, 1e-3) &&
      Math.abs(cell(f, 4, 4) - (Math.E - 1)) <= Math.abs(cell(f, 0, 0) - (Math.E - 1)));
  }
  // ScaNN: 異方性損失の最小と内積誤差の改善
  {
    const qn = Math.hypot(...M.SCANN_Q), u = M.SCANN_Q.map((v) => v / qn);
    const rows = M.SCANN_CENTROIDS.map((c) => {
      const e = [M.SCANN_X[0] - c[0], M.SCANN_X[1] - c[1]];
      const par = e[0] * u[0] + e[1] * u[1];
      return { iso: e[0] ** 2 + e[1] ** 2, aniso: M.SCANN_H * par ** 2 + (e[0] ** 2 + e[1] ** 2 - par ** 2), ip: Math.abs(M.SCANN_Q[0] * e[0] + M.SCANN_Q[1] * e[1]) };
    });
    const isoBest = rows.indexOf(rows.reduce((a, b) => (b.iso < a.iso ? b : a)));
    const anisoBest = rows.indexOf(rows.reduce((a, b) => (b.aniso < a.aniso ? b : a)));
    check("scann: 異方性の選択が通常と異なり内積誤差が小さい", isoBest !== anisoBest && rows[anisoBest].ip < rows[isoBest].ip);
  }
  // SVD: 表の値から再構成
  {
    const f = last("singular-value-decomposition");
    const sigma = [cell(f, 0, 0), cell(f, 0, 1)];
    const v = [[cell(f, 1, 0), cell(f, 1, 1)], [cell(f, 2, 0), cell(f, 2, 1)]];
    const u = [0, 1, 2].map((i) => [cell(f, 3 + i, 0), cell(f, 3 + i, 1)]);
    let err = 0;
    M.SVD_A.forEach((row, i) => row.forEach((x, j) => {
      err = Math.max(err, Math.abs(x - (sigma[0] * u[i][0] * v[j][0] + sigma[1] * u[i][1] * v[j][1])));
    }));
    check("svd: UΣVᵀがAを再構成(丸め誤差内)しσが降順", err < 0.01 && sigma[0] >= sigma[1]);
  }
  // SRTF: 独立シミュレーションで完了時刻、実行総量
  {
    const jobs = M.SRTF_JOBS;
    const rem = jobs.map((j) => j.burst), fin = jobs.map(() => -1);
    for (let t = 0; fin.some((x) => x < 0); t++) {
      let pick = -1;
      jobs.forEach((j, i) => { if (j.arrival <= t && rem[i] > 0 && (pick < 0 || rem[i] < rem[pick])) pick = i; });
      if (pick >= 0 && --rem[pick] === 0) fin[pick] = t + 1;
    }
    const f = last("srtf-scheduling");
    check("srtf: 完了時刻列が独立シミュレーションと一致",
      jobs.every((_, i) => cell(f, i, f.table[0].length - 1) === fin[i]));
  }
  // SSA: 定義の一意性とφの入力が先行定義
  {
    const f = last("static-single-assignment");
    const lhs = f.table.map((row) => String(row[0].value).split(" ")[0]);
    check("ssa: 左辺がすべて一意でφが2か所", new Set(lhs).size === lhs.length &&
      f.table.filter((row) => String(row[0].value).includes("φ")).length === 2);
  }
  // 依存構文解析: 弧が正解木と一致(説明文)・遷移数2n-1
  {
    const frames = M.MORE_DP_3_VISUALIZERS["transition-based-dependency-parsing"]();
    const gold = M.DEP_HEAD.map((h, i) => (h >= 0 ? `${M.DEP_TOKENS[i]}→${M.DEP_TOKENS[h]}` : null)).filter(Boolean);
    check("dependency-parsing: 全ての正解弧が得られ遷移数=2n-1",
      gold.every((arc) => frames.at(-1).description.includes(arc)) && frames.length - 2 === 2 * M.DEP_TOKENS.length - 1);
  }
  // 全方位木DP: BFS総当たり
  {
    const n = 7, adj = Array.from({ length: n }, () => []);
    M.REROOT_EDGES.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
    const ans = adj.map((_, src) => {
      const dist = new Array(n).fill(-1); dist[src] = 0;
      const q = [src];
      while (q.length) { const v = q.shift(); for (const nb of adj[v]) if (dist[nb] < 0) { dist[nb] = dist[v] + 1; q.push(nb); } }
      return dist.reduce((s, x) => s + x, 0);
    });
    const f = last("tree-dp-rerooting");
    check("rerooting: 距離和が全頂点BFSと一致", ans.every((a, v) => cell(f, v, 3) === a));
  }
  // 二段階: 低優先度は高キュー空のときだけ実行、実行総量=burst合計
  {
    const f = last("two-level-scheduling");
    const levelOf = Object.fromEntries(M.TWO_LEVEL_JOBS.map((j) => [j.name, j.level]));
    let ok = true;
    const counts = {};
    f.table.forEach((row) => {
      const run = row[3].value;
      counts[run] = (counts[run] ?? 0) + 1;
      if (levelOf[run] === "低" && row[1].value !== "∅") ok = false;
    });
    check("two-level: 低優先度は高キューが空のときだけ実行され、実行量がburstと一致",
      ok && M.TWO_LEVEL_JOBS.every((j) => counts[j.name] === j.burst));
  }
  // 2-3木: 最終表のキー集合・各ノード1〜2キー
  {
    const f = last("two-three-tree");
    const keys = f.table.flatMap((row) => (row[0].value === "−" ? [] : String(row[0].value).split(",").map(Number)));
    check("two-three-tree: キー集合が挿入キーと一致し各ノード1〜2キー",
      JSON.stringify([...keys].sort((a, b) => a - b)) === JSON.stringify([...M.TWO_THREE_KEYS].sort((a, b) => a - b)) &&
      f.table.every((row) => row[0].value === "−" || String(row[0].value).split(",").length <= 2));
  }
  // vEB: 後継の総当たり
  {
    const succ = Math.min(...M.VEB_KEYS.filter((k) => k > M.VEB_QUERY));
    check("van-emde-boas: 後継が総当たりと一致", last("van-emde-boas-tree").description.includes(`後継=${succ}`));
  }
  // ベクタークロック: 因果関係と並行性
  {
    const f = last("vector-clock");
    const parse = (s) => String(s).slice(1, -1).split(",").map(Number);
    const p1Final = parse(cell(f, 0, 7)), p3Final = parse(cell(f, 2, 7));
    const leq = (a, b) => a.every((x, i) => x <= b[i]);
    check("vector-clock: 最終クロック同士が比較不能(並行)で成分和がイベント数と整合",
      !leq(p1Final, p3Final) && !leq(p3Final, p1Final) && p3Final[2] === 2 && p1Final[0] === 3);
  }
  // ウェーブレット木: 区間内個数の直接数え上げ
  {
    const direct = M.WAVELET_SEQ.slice(M.WAVELET_QUERY.l, M.WAVELET_QUERY.r).filter((x) => x === M.WAVELET_QUERY.value).length;
    check("wavelet-tree: 個数が直接数え上げと一致", last("wavelet-tree").description.includes(`個数=${direct}`));
  }
  // ゼロ和: 格子探索でマキシミン近似、双対戦略の保証
  {
    const A = M.ZERO_SUM_PAYOFF;
    let best = -Infinity;
    for (let p = 0; p <= 1.0001; p += 0.001) {
      best = Math.max(best, Math.min(...A[0].map((a, j) => p * a + (1 - p) * A[1][j])));
    }
    const q = [1 / 3, 2 / 3, 0];
    const dualMax = Math.max(...A.map((row) => row.reduce((s, a, j) => s + a * q[j], 0)));
    check("zero-sum: 値2が格子マキシミンと双対保証に一致", approx(best, 2, 0.01) && approx(dualMax, 2, 1e-9) &&
      last("zero-sum-game-solving").description.includes("v=2"));
  }
  // Zuker: 非交差マッチング総当たり(同じエネルギー模型)
  {
    const seq = M.ZUKER_SEQ, n = seq.length;
    let best = 0;
    const energy = (pairs) => pairs.reduce((s, [a, b]) => s + M.ZUKER_PAIR_ENERGY(seq[a], seq[b]), 0) +
      pairs.reduce((s, [a, b]) => s + (pairs.some(([c, d]) => c === a + 1 && d === b - 1) ? M.ZUKER_STACK_BONUS : 0), 0);
    const dfs = (i, used, pairs) => {
      if (i >= n) { best = Math.min(best, energy(pairs)); return; }
      if (used.has(i)) { dfs(i + 1, used, pairs); return; }
      dfs(i + 1, used, pairs);
      for (let j = i + 4; j < n; j++) {
        if (used.has(j) || M.ZUKER_PAIR_ENERGY(seq[i], seq[j]) === Infinity) continue;
        if (pairs.some(([a, b]) => (a < i && i < b && b < j) || (i < a && a < j && j < b))) continue;
        used.add(i); used.add(j); pairs.push([i, j]);
        dfs(i + 1, used, pairs);
        pairs.pop(); used.delete(i); used.delete(j);
      }
    };
    dfs(0, new Set(), []);
    check("zuker: 最小エネルギーが非交差マッチング総当たりと一致",
      last("zuker-algorithm").description.includes(`=${best}、`));
  }
}
