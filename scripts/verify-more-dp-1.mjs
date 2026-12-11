// dp-1バッチ(26件)の独立照合。可視化コードの計算を信頼せず、
// 参照計算・総当たり・既知の正解・不変条件と突き合わせる。
import {
  MORE_DP_1_VISUALIZERS,
  MORE_DP_1_TABLE_META,
  TWO_Q_REFS, TWO_Q_CAPACITY, TWO_Q_KIN, TWO_Q_KOUT,
  AKS_N,
  ARC_REFS, ARC_CAPACITY,
  BTREE_INSERTS,
  BANDED_A, BANDED_B, BANDED_K, BANDED_MATCH, BANDED_MISMATCH, BANDED_GAP,
  BARRETT_M, BARRETT_VALUES,
  BELADY_REFS, BELADY_FRAMES,
  BENDERS_COSTS, BENDERS_CAPS, BENDERS_DEMANDS, BENDERS_OPEN,
  BLAST_QUERY, BLAST_DB,
  BRANCH_CUT_WEIGHTS, BRANCH_CUT_VALUES, BRANCH_CUT_CAPACITY,
  BROWN_CORPUS, BROWN_TARGET_CLASSES,
  BRZOZOWSKI_INPUT,
  FM_TEXT, FM_QUERY,
  CATALAN_N,
  CHOLESKY_A,
  COLUMN_GEN_ROLL, COLUMN_GEN_LENGTHS, COLUMN_GEN_DEMANDS,
  CFS_TASKS, CFS_TICKS,
  CHICKEN_PAYOFFS,
  CROSS_QUERY_TOKENS, CROSS_DOCS, CROSS_EMBEDDINGS, CROSS_HEAD_WEIGHT,
  CUTTING_OBJECTIVE, CUTTING_CONSTRAINTS,
  DLX_ROWS, DLX_COLS,
  DM_TASKS,
  DIGIT_DP_N, DIGIT_DP_SUM,
  DFR_QUERY, DFR_DOCS, DFR_COLLECTION_SIZE, DFR_TERM_TOTALS, DFR_AVG_LENGTH, DFR_C,
  EARLEY_TOKENS,
} from "../src/lib/more-dp-1-visualizers.ts";

const framesOf = (id) => MORE_DP_1_VISUALIZERS[id]();
const lastOf = (id) => {
  const f = framesOf(id);
  return f[f.length - 1];
};
const cell = (frame, r, c) => frame.table[r][c].value;
const lastCol = (frame) => frame.table[0].length - 1;
const approx = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;

export function runMoreDp1Checks({ check, section, checkWellFormed }) {
  section("MORE-DP-1 (26件): 構造・meta整合・決定性");
  const ids = Object.keys(MORE_DP_1_VISUALIZERS);
  check("dp-1: 26件登録されている", ids.length === 26, `got=${ids.length}`);
  for (const id of ids) {
    const frames = framesOf(id);
    checkWellFormed(id, frames);
    const meta = MORE_DP_1_TABLE_META[id];
    const rows = frames[0].table.length;
    const cols = frames[0].table[0].length;
    const shapeOk = frames.every((f) => f.table.length === rows && f.table.every((r) => r.length === cols));
    check(
      `${id}: 全フレーム同形でmetaの行列数・chipsと一致`,
      shapeOk && meta && meta.rowHeaders.length === rows && meta.colHeaders.length === cols && meta.chips.length > 0,
      `table=${rows}x${cols} meta=${meta?.rowHeaders.length}x${meta?.colHeaders.length}`,
    );
    check(`${id}: フレーム数が5..120`, frames.length >= 5 && frames.length <= 120, `got=${frames.length}`);
    check(`${id}: 決定性(2回生成して一致)`, JSON.stringify(frames) === JSON.stringify(framesOf(id)));
  }

  section("MORE-DP-1: キャッシュ・ページ置換");
  {
    // 2Q参照シミュレーション
    const a1in = [], am = [], a1out = [];
    let hits = 0;
    for (const p of TWO_Q_REFS) {
      if (am.includes(p)) { hits++; am.splice(am.indexOf(p), 1); am.push(p); }
      else if (a1in.includes(p)) hits++;
      else if (a1out.includes(p)) {
        a1out.splice(a1out.indexOf(p), 1); am.push(p);
        while (a1in.length + am.length > TWO_Q_CAPACITY) am.shift();
      } else {
        a1in.push(p);
        while (a1in.length > TWO_Q_KIN) { a1out.push(a1in.shift()); while (a1out.length > TWO_Q_KOUT) a1out.shift(); }
      }
    }
    const last = lastOf("2q-cache-replacement");
    check("2q: ヒット数と最終Amが参照計算と一致",
      cell(last, 5, lastCol(last)) === hits && cell(last, 3, lastCol(last)) === (am.join(" ") || "∅"),
      `hits=${hits} am=[${am}]`);
    check("2q: 実データ総数が容量以下", a1in.length + am.length <= TWO_Q_CAPACITY);
  }
  {
    // ARC不変条件: 各フレームで|T1|+|T2|<=c、0<=p<=c。最終pは既知値2。
    const frames = framesOf("arc-adaptive-replacement-cache");
    const parse = (s) => (s === "∅" ? [] : String(s).split(" ").map(Number));
    let ok = true;
    for (const f of frames.slice(1)) {
      for (let c = 0; c < ARC_REFS.length; c++) {
        if (cell(f, 2, c) === null) continue;
        if (parse(cell(f, 2, c)).length + parse(cell(f, 3, c)).length > ARC_CAPACITY) ok = false;
        const p = cell(f, 6, c);
        if (p !== null && (p < 0 || p > ARC_CAPACITY)) ok = false;
      }
    }
    const last = frames[frames.length - 1];
    check("arc: 容量とpの範囲の不変条件", ok);
    check("arc: 最終p=2・ヒット4回(手計算値)", cell(last, 6, lastCol(last)) === 2 && last.description.includes("ヒット4回"));
  }
  {
    // Belady: 状態DPで最適フォルト数を総当たり
    const cap = BELADY_FRAMES;
    let states = new Map([["", 0]]);
    for (const p of BELADY_REFS) {
      const next = new Map();
      const put = (mem, cost) => {
        const key = [...mem].sort((a, b) => a - b).join(",");
        if (!next.has(key) || cost < next.get(key)) next.set(key, cost);
      };
      for (const [key, cost] of states) {
        const mem = key === "" ? [] : key.split(",").map(Number);
        if (mem.includes(p)) put(mem, cost);
        else if (mem.length < cap) put([...mem, p], cost + 1);
        else for (const victim of mem) put([...mem.filter((q) => q !== victim), p], cost + 1);
      }
      states = next;
    }
    const optimal = Math.min(...states.values());
    const last = lastOf("belady-optimal-page-replacement");
    check("belady: フォルト数が状態DPの最適値と一致", cell(last, 2 + cap, lastCol(last)) === optimal, `optimal=${optimal}`);
    // LRUと比較して以下
    const lru = [];
    let lruFaults = 0;
    for (const p of BELADY_REFS) {
      if (lru.includes(p)) { lru.splice(lru.indexOf(p), 1); lru.push(p); }
      else { lruFaults++; lru.push(p); if (lru.length > cap) lru.shift(); }
    }
    check("belady: LRU以下", optimal <= lruFaults, `lru=${lruFaults}`);
  }

  section("MORE-DP-1: 数論・木・配列");
  {
    // AKS: 試し割りで素数確認 + 多項式合同式を二進累乗で独立に再計算
    let prime = AKS_N >= 2;
    for (let d = 2; d * d <= AKS_N; d++) if (AKS_N % d === 0) prime = false;
    const r = 11;
    const polyMul = (x, y) => {
      const out = new Array(r).fill(0);
      for (let i = 0; i < r; i++) for (let j = 0; j < r; j++) out[(i + j) % r] = (out[(i + j) % r] + x[i] * y[j]) % AKS_N;
      return out;
    };
    let allOk = true;
    for (let a = 1; a <= 8; a++) {
      let result = new Array(r).fill(0); result[0] = 1;
      let base = new Array(r).fill(0); base[0] = a % AKS_N; base[1] = 1;
      let e = AKS_N;
      while (e > 0) { if (e & 1) result = polyMul(result, base); base = polyMul(base, base); e >>= 1; }
      const rhs = new Array(r).fill(0); rhs[AKS_N % r] = (rhs[AKS_N % r] + 1) % AKS_N; rhs[0] = (rhs[0] + a) % AKS_N;
      if (!result.every((v, i) => v === rhs[i])) allOk = false;
    }
    const last = lastOf("aks-primality-test");
    check("aks: n=7は素数で合同式が全aで成立し判定も素数", prime && allOk && last.description.includes("素数と確定的に判定"));
  }
  {
    const sorted = [...BTREE_INSERTS].sort((a, b) => a - b);
    const bpLast = lastOf("b-plus-tree");
    check("b-plus-tree: 葉連結の全キーが昇順で挿入集合と一致",
      cell(bpLast, 5, lastCol(bpLast)) === sorted.join(","));
    const bpFrames = framesOf("b-plus-tree");
    const rangeFrame = bpFrames[bpFrames.length - 2];
    const expectedRange = sorted.filter((k) => k >= 6 && k <= 17).join(",");
    check("b-plus-tree: 範囲検索6..17の結果が正しい", cell(rangeFrame, 5, BTREE_INSERTS.length) === expectedRange, expectedRange);
    const btLast = lastOf("b-tree");
    check("b-tree: 中順走査が昇順で挿入集合と一致", cell(btLast, 4, lastCol(btLast)) === sorted.join(","));
  }
  {
    // バンド化: 全セルDPの最適スコアと一致し、帯の外は×
    const n = BANDED_A.length, m = BANDED_B.length;
    const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = 1; i <= n; i++) dp[i][0] = dp[i - 1][0] + BANDED_GAP;
    for (let j = 1; j <= m; j++) dp[0][j] = dp[0][j - 1] + BANDED_GAP;
    for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
      dp[i][j] = Math.max(
        dp[i - 1][j - 1] + (BANDED_A[i - 1] === BANDED_B[j - 1] ? BANDED_MATCH : BANDED_MISMATCH),
        dp[i - 1][j] + BANDED_GAP,
        dp[i][j - 1] + BANDED_GAP,
      );
    }
    const last = lastOf("banded-alignment");
    check("banded: 最終スコアが全セルDPと一致", cell(last, n, m) === dp[n][m], `full=${dp[n][m]}`);
    let bandOk = true;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
      if (Math.abs(i - j) > BANDED_K && cell(last, i, j) !== "×") bandOk = false;
    }
    check("banded: 帯の外は全て×(未計算)", bandOk);
  }
  {
    const last = lastOf("barrett-reduction");
    const ok = BARRETT_VALUES.every((a, i) => cell(last, 5, i) === a % BARRETT_M);
    check("barrett: 全剰余が a mod m と一致", ok);
  }
  {
    // BLAST: 全対角線の最大部分配列(ギャップなし局所アラインメント)総当たり
    let best = 0;
    for (let diag = -(BLAST_DB.length - 1); diag < BLAST_QUERY.length; diag++) {
      let cur = 0;
      for (let i = 0; i < BLAST_QUERY.length; i++) {
        const j = i - diag;
        if (j < 0 || j >= BLAST_DB.length) { cur = 0; continue; }
        cur = Math.max(0, cur + (BLAST_QUERY[i] === BLAST_DB[j] ? 1 : -1));
        best = Math.max(best, cur);
      }
    }
    const last = lastOf("blast-algorithm");
    const shown = Math.max(...last.table[4].map((c) => (typeof c.value === "number" ? c.value : -Infinity)));
    check("blast: 最良HSPスコアが総当たりの局所最適と一致", shown === best, `brute=${best}`);
  }
  {
    // FM-index: 素朴検索の出現位置と一致
    const positions = [];
    for (let i = 0; i + FM_QUERY.length <= FM_TEXT.length; i++) {
      if (FM_TEXT.slice(i, i + FM_QUERY.length) === FM_QUERY) positions.push(i);
    }
    const last = lastOf("bwa-fm-index-alignment");
    check("fm-index: 区間幅=出現回数で位置も一致",
      cell(last, 2, lastCol(last)) === positions.length && positions.every((p) => last.description.includes(String(p))),
      `positions=${positions}`);
  }
  {
    // カタラン: 閉形式 binom(2n,n)/(n+1)
    let binom = 1;
    for (let i = 0; i < CATALAN_N; i++) binom = (binom * (2 * CATALAN_N - i)) / (i + 1);
    const expected = binom / (CATALAN_N + 1);
    const last = lastOf("catalan-number-dp");
    check("catalan: C6が閉形式と一致", cell(last, CATALAN_N, lastCol(last)) === expected, `expected=${expected}`);
  }
  {
    // コレスキー: 表示されたLでLL^T≈A
    const last = lastOf("cholesky-decomposition");
    const l = last.table.map((row) => row.map((c) => Number(c.value ?? 0)));
    let maxErr = 0;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const prod = l[i].reduce((s, v, k) => s + v * l[j][k], 0);
      maxErr = Math.max(maxErr, Math.abs(prod - CHOLESKY_A[i][j]));
    }
    check("cholesky: LL^TがAに一致(表示丸め許容)", maxErr < 0.01, `maxErr=${maxErr}`);
  }

  section("MORE-DP-1: 最適化");
  {
    // Benders: 全y×輸送割当の総当たり
    let optimum = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      const y = [0, 1, 2].map((j) => (mask >> j) & 1);
      // 顧客ごとの割当(需要3を拠点へ分配)を列挙
      const options = BENDERS_DEMANDS.map((d) => {
        const opts = [];
        for (let a = 0; a <= d; a++) for (let b = 0; b <= d - a; b++) {
          const alloc = [a, b, d - a - b];
          if (alloc.every((v, j) => v === 0 || y[j] === 1)) opts.push(alloc);
        }
        return opts;
      });
      const rec = (i, used, cost) => {
        if (i === 4) {
          optimum = Math.min(optimum, BENDERS_OPEN.reduce((s, v, j) => s + v * y[j], 0) + cost);
          return;
        }
        for (const alloc of options[i]) {
          if (alloc.some((v, j) => used[j] + v > BENDERS_CAPS[j])) continue;
          rec(i + 1, used.map((u, j) => u + alloc[j]), cost + alloc.reduce((s, v, j) => s + v * BENDERS_COSTS[i][j], 0));
        }
      };
      rec(0, [0, 0, 0], 0);
    }
    const last = lastOf("benders-decomposition");
    check("benders: 最終UBが総当たり最適値と一致", cell(last, 5, lastCol(last)) === optimum, `optimum=${optimum}`);
    const lbs = last.table[3].map((c) => c.value);
    check("benders: 下界LBが単調非減少", lbs.every((v, i) => i === 0 || v >= lbs[i - 1]), `lbs=${lbs}`);
  }
  {
    let optimum = 0;
    for (let mask = 0; mask < 1 << BRANCH_CUT_WEIGHTS.length; mask++) {
      const weight = BRANCH_CUT_WEIGHTS.reduce((s, w, i) => s + ((mask >> i) & 1 ? w : 0), 0);
      const value = BRANCH_CUT_VALUES.reduce((s, v, i) => s + ((mask >> i) & 1 ? v : 0), 0);
      if (weight <= BRANCH_CUT_CAPACITY) optimum = Math.max(optimum, value);
    }
    const last = lastOf("branch-and-cut");
    check("branch-and-cut: 最良整数解が総当たり最適値と一致", cell(last, 5, lastCol(last)) === optimum, `optimum=${optimum}`);
    check("branch-and-cut: カットが少なくとも1本生成された", Math.max(...last.table[4].map((c) => c.value)) >= 1);
  }
  {
    // 列生成: 全パターン列挙のLP(基底列挙)と一致
    const patterns = [];
    for (let a = 0; a * COLUMN_GEN_LENGTHS[0] <= COLUMN_GEN_ROLL; a++) {
      for (let b = 0; a * COLUMN_GEN_LENGTHS[0] + b * COLUMN_GEN_LENGTHS[1] <= COLUMN_GEN_ROLL; b++) {
        if (a + b > 0) patterns.push([a, b]);
      }
    }
    let optimum = Infinity;
    for (const p of patterns) {
      if (p[0] === 0 || p[1] === 0) continue; // 片方の需要を満たせない
      optimum = Math.min(optimum, Math.max(COLUMN_GEN_DEMANDS[0] / p[0], COLUMN_GEN_DEMANDS[1] / p[1]));
    }
    for (let i = 0; i < patterns.length; i++) for (let j = i + 1; j < patterns.length; j++) {
      const [a1, b1] = patterns[i], [a2, b2] = patterns[j];
      const det = a1 * b2 - a2 * b1;
      if (det === 0) continue;
      const x = (COLUMN_GEN_DEMANDS[0] * b2 - a2 * COLUMN_GEN_DEMANDS[1]) / det;
      const y = (a1 * COLUMN_GEN_DEMANDS[1] - COLUMN_GEN_DEMANDS[0] * b1) / det;
      if (x >= -1e-9 && y >= -1e-9) optimum = Math.min(optimum, x + y);
    }
    const last = lastOf("column-generation");
    check("column-generation: LP最適値が全パターン列挙と一致",
      approx(Number(cell(last, 1, lastCol(last))), optimum, 1e-3), `optimum=${optimum}`);
  }
  {
    let optimum = -Infinity;
    for (let x = 0; x <= 12; x++) for (let y = 0; y <= 12; y++) {
      if (CUTTING_CONSTRAINTS.every(([a, b, c]) => a * x + b * y <= c)) {
        optimum = Math.max(optimum, CUTTING_OBJECTIVE[0] * x + CUTTING_OBJECTIVE[1] * y);
      }
    }
    const last = lastOf("cutting-plane-method");
    check("cutting-plane: 最終目的値が整数総当たり最適値と一致",
      approx(Number(cell(last, 2, lastCol(last))), optimum, 1e-9), `optimum=${optimum}`);
    // 表示されたカットが全整数実行可能点を満たす
    const cutStr = String(cell(last, 3, 0));
    const nums = cutStr.match(/-?\d+/g).map(Number);
    let valid = nums.length === 3;
    for (let x = 0; x <= 12 && valid; x++) for (let y = 0; y <= 12; y++) {
      if (CUTTING_CONSTRAINTS.every(([a, b, c]) => a * x + b * y <= c) && nums[0] * x + nums[1] * y > nums[2]) valid = false;
    }
    check("cutting-plane: カットが全整数実行可能点で有効", valid, cutStr);
  }
  {
    const last = lastOf("dancing-links-algorithm-x");
    const chosenRows = last.table
      .map((row, i) => (row.some((c) => c.state === "pivot") ? i : -1))
      .filter((i) => i >= 0);
    const covered = chosenRows.flatMap((i) => DLX_ROWS[i].cols).sort((a, b) => a - b);
    check("dlx: 選んだ行が厳密被覆(各要素ちょうど1回)",
      JSON.stringify(covered) === JSON.stringify(Array.from({ length: DLX_COLS }, (_, i) => i + 1)),
      `chosen=${chosenRows.map((i) => DLX_ROWS[i].name)}`);
  }
  {
    // 相関均衡: 表示pの誘因両立性・厚生・格子探索との比較
    const last = lastOf("correlated-equilibrium");
    const p = last.table[0].map((c) => Number(c.value));
    const pay = CHICKEN_PAYOFFS;
    let incentive = approx(p.reduce((s, v) => s + v, 0), 1, 2e-3) && p.every((v) => v >= -1e-9);
    for (let i = 0; i < 2; i++) {
      const stay = [0, 1].reduce((s, j) => s + p[i * 2 + j] * pay[i][j][0], 0);
      const dev = [0, 1].reduce((s, j) => s + p[i * 2 + j] * pay[1 - i][j][0], 0);
      if (stay + 2e-3 < dev) incentive = false;
    }
    for (let j = 0; j < 2; j++) {
      const stay = [0, 1].reduce((s, i) => s + p[i * 2 + j] * pay[i][j][1], 0);
      const dev = [0, 1].reduce((s, i) => s + p[i * 2 + j] * pay[i][1 - j][1], 0);
      if (stay + 2e-3 < dev) incentive = false;
    }
    const welfare = p.reduce((s, v, idx) => s + v * (pay[Math.floor(idx / 2)][idx % 2][0] + pay[Math.floor(idx / 2)][idx % 2][1]), 0);
    check("correlated-equilibrium: 誘因両立性を満たし厚生>4(混合ナッシュ)", incentive && welfare > 4, `welfare=${welfare}`);
  }

  section("MORE-DP-1: NLP・検索・スケジューリング・構文解析");
  {
    const last = lastOf("brown-clustering");
    const classCount = cell(last, 4, lastCol(last));
    const vocab = [...new Set(BROWN_CORPUS.flat())];
    const described = last.description;
    const eachOnce = vocab.every((w) => described.split(w).length - 1 >= 1);
    const miBefore = last.table[1].map((c) => Number(c.value));
    const miAfter = last.table[2].map((c) => Number(c.value));
    check("brown: 目標クラス数に達し全語彙が結論に現れる",
      classCount === BROWN_TARGET_CLASSES && eachOnce);
    check("brown: 相互情報量はマージで増えない",
      miAfter.every((v, i) => v <= miBefore[i] + 1e-9), `before=${miBefore} after=${miAfter}`);
  }
  {
    const matches = new RegExp("^(a|b)*abb$").test(BRZOZOWSKI_INPUT);
    const last = lastOf("brzozowski-derivatives");
    check("brzozowski: 正規表現エンジンの判定と一致",
      matches && cell(last, 2, lastCol(last)) === "ε受理");
  }
  {
    // CFS: 実行回数の合計と重み比例
    const last = lastOf("completely-fair-scheduler");
    const execRow = last.table[CFS_TASKS.length].map((c) => c.value);
    const counts = CFS_TASKS.map((t) => execRow.filter((v) => v === t.name).length);
    const perWeight = counts.map((n, i) => n / CFS_TASKS[i].weight);
    check("cfs: 実行回数合計=tick数で重みにほぼ比例",
      counts.reduce((s, v) => s + v, 0) === CFS_TICKS && Math.max(...perWeight) - Math.min(...perWeight) <= 1 / 512,
      `counts=${counts}`);
  }
  {
    // クロスエンコーダ: スコアを独立に再計算
    const scoreOf = (tokens) => {
      const lexical = CROSS_QUERY_TOKENS.filter((t) => tokens.includes(t)).length;
      const pooled = [0, 0];
      for (const qt of CROSS_QUERY_TOKENS) {
        const q = CROSS_EMBEDDINGS[qt];
        const logits = tokens.map((t) => {
          const d = CROSS_EMBEDDINGS[t];
          return (q[0] * d[0] + q[1] * d[1]) / Math.SQRT2;
        });
        const mx = Math.max(...logits);
        const exps = logits.map((v) => Math.exp(v - mx));
        const sum = exps.reduce((s, v) => s + v, 0);
        tokens.forEach((t, j) => {
          const d = CROSS_EMBEDDINGS[t];
          pooled[0] += ((exps[j] / sum) * d[0]) / CROSS_QUERY_TOKENS.length;
          pooled[1] += ((exps[j] / sum) * d[1]) / CROSS_QUERY_TOKENS.length;
        });
      }
      return CROSS_HEAD_WEIGHT[0] * pooled[0] + CROSS_HEAD_WEIGHT[1] * pooled[1] + 0.3 * lexical;
    };
    const last = lastOf("cross-encoder-reranking");
    const ok = CROSS_DOCS.every((d, i) => approx(Number(cell(last, 4, i)), scoreOf(d.tokens), 1e-3));
    const scores = CROSS_DOCS.map((d) => scoreOf(d.tokens));
    const top = CROSS_DOCS[scores.indexOf(Math.max(...scores))].id;
    check("cross-encoder: 全スコアが再計算と一致し1位も一致", ok && last.description.includes(`${top}(`), `top=${top}`);
  }
  {
    // DM: 応答時間の再計算 + ハイパーピリオド60のシミュレーションで締切確認
    const tasks = [...DM_TASKS].sort((a, b) => a.d - b.d);
    const last = lastOf("deadline-monotonic-scheduling");
    let ok = true;
    tasks.forEach((task, i) => {
      let r = task.c;
      for (let iter = 0; iter < 50; iter++) {
        const next = task.c + tasks.slice(0, i).reduce((s, hp) => s + Math.ceil(r / hp.t) * hp.c, 0);
        if (next === r) break;
        r = next;
      }
      if (cell(last, i, 5) !== r || r > task.d) ok = false;
    });
    // シミュレーション: 単位時間ごとに最高優先度の未完了ジョブを実行
    const jobs = [];
    tasks.forEach((task, prio) => {
      for (let release = 0; release < 60; release += task.t) {
        jobs.push({ prio, release, deadline: release + task.d, remaining: task.c });
      }
    });
    let missed = 0;
    for (let time = 0; time < 60; time++) {
      const ready = jobs.filter((j) => j.release <= time && j.remaining > 0).sort((a, b) => a.prio - b.prio);
      if (ready.length) ready[0].remaining--;
      for (const j of jobs) if (j.deadline === time + 1 && j.remaining > 0) missed++;
    }
    check("dm: 応答時間が再計算と一致し60時間シミュレーションでも締切超過なし", ok && missed === 0, `missed=${missed}`);
  }
  {
    let brute = 0;
    for (let x = 0; x <= DIGIT_DP_N; x++) {
      const sum = [...String(x)].reduce((s, ch) => s + Number(ch), 0);
      if (sum === DIGIT_DP_SUM) brute++;
    }
    const last = lastOf("digit-dp");
    const shown = cell(last, last.table.length - 2, DIGIT_DP_SUM) + cell(last, last.table.length - 1, DIGIT_DP_SUM);
    check("digit-dp: 答えが総当たりと一致", shown === brute, `brute=${brute}`);
  }
  {
    const scoreOf = (doc) => doc.tf.reduce((s, tf, ti) => {
      if (tf === 0) return s;
      const tfn = tf * Math.log2(1 + (DFR_C * DFR_AVG_LENGTH) / doc.length);
      const lambda = DFR_TERM_TOTALS[ti] / DFR_COLLECTION_SIZE;
      const info = Math.log2(lambda + 1) + tfn * Math.log2((lambda + 1) / lambda);
      return s + info * (1 - 1 / (tfn + 1));
    }, 0);
    const last = lastOf("divergence-from-randomness");
    const ok = DFR_DOCS.every((d, i) => approx(Number(cell(last, 5, i)), scoreOf(d), 1e-3));
    const scores = DFR_DOCS.map(scoreOf);
    const top = DFR_DOCS[scores.indexOf(Math.max(...scores))].id;
    check("dfr: 全スコアが再計算と一致し1位も一致", ok && last.description.includes(`${top}(`), `top=${top} query=${DFR_QUERY.join("/")}`);
  }
  {
    // Earley: CYK(文法を二分形に変換)で受理を独立確認
    // S→S X | T, X→P T, P→+, T→num
    const n = EARLEY_TOKENS.length;
    const table = Array.from({ length: n }, () => Array.from({ length: n }, () => new Set()));
    EARLEY_TOKENS.forEach((tok, i) => {
      if (tok === "num") { table[i][i].add("T"); table[i][i].add("S"); }
      if (tok === "+") table[i][i].add("P");
    });
    for (let len = 2; len <= n; len++) {
      for (let i = 0; i + len - 1 < n; i++) {
        const j = i + len - 1;
        for (let k = i; k < j; k++) {
          const left = table[i][k], right = table[k + 1][j];
          if (left.has("S") && right.has("X")) table[i][j].add("S");
          if (left.has("P") && right.has("T")) table[i][j].add("X");
        }
        if (table[i][j].has("T")) table[i][j].add("S");
      }
    }
    const cykAccepts = table[0][n - 1].has("S");
    const last = lastOf("earley-parser");
    const finalCol = last.table.map((row) => String(row[lastCol(last)].value ?? ""));
    check("earley: CYKの受理判定と一致し最終集合にS完了項目がある",
      cykAccepts && finalCol.some((v) => v.startsWith("S→") && v.includes("・ (0)") || v.includes("T ・ (0)")),
      `final=${finalCol.join(" | ")}`);
  }
}
