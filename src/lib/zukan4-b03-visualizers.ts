import type { DPCellState, DPFrame, DPTableMeta } from "./dp-visualizers.ts";
import { makeGrid, range, type Grid } from "./table-grid.ts";

/**
 * zukan4 バッチb03(dp型・20件)。
 * comparing = 参照している前段のセル / pivot = 今計算・確定したセル /
 * settled = 確定済み / swapping = 不一致・除外。
 * すべて小さい固定入力で実際の計算を行い、乱数は使わない。
 */

const mark = (ok: boolean): string => (ok ? "○" : "×");

// 目視改善用: 全セルを毎フレーム描き直し、確定済みは idle に落として
// pivot(計算中)と comparing(参照先)だけを光らせる。行単位の一括 settled は
// 粒子バーストが壁状に重なるため避け、1セルずつ進める。
type Pos = readonly [number, number];
const posKey = (r: number, c: number): string => `${r},${c}`;
function renderGrid(
  g: Grid,
  rows: number,
  cols: number,
  value: (r: number, c: number) => number | string | null,
  state: (r: number, c: number) => DPCellState,
  description: string,
): DPFrame {
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) g.put(r, c, value(r, c), state(r, c));
  return g.snap(description);
}
const stateOf = (pivot: Pos | null, comparing: Pos[]) => {
  const refs = new Set(comparing.map(([r, c]) => posKey(r, c)));
  return (r: number, c: number): DPCellState =>
    pivot && pivot[0] === r && pivot[1] === c ? "pivot" : refs.has(posKey(r, c)) ? "comparing" : "idle";
};


// ---------------------------------------------------------------------------
// 有界ナップサック
// ---------------------------------------------------------------------------
export const BOUNDED_ITEMS = [
  { name: "A", weight: 2, value: 3, count: 2 },
  { name: "B", weight: 3, value: 4, count: 2 },
  { name: "C", weight: 4, value: 5, count: 1 },
];
export const BOUNDED_CAPACITY = 7;

function boundedKnapsackSteps(): DPFrame[] {
  const cap = BOUNDED_CAPACITY;
  const rows = BOUNDED_ITEMS.length + 1;
  const cols = cap + 1;
  const g = makeGrid(rows, cols);
  const table: number[][] = [new Array<number>(cols).fill(0)];
  const choice: number[][] = [new Array<number>(cols).fill(0)];
  BOUNDED_ITEMS.forEach((item) => {
    const prev = table[table.length - 1];
    const row: number[] = [];
    const ch: number[] = [];
    for (let c = 0; c <= cap; c++) {
      let best = prev[c];
      let bestT = 0;
      for (let t = 1; t <= item.count && t * item.weight <= c; t++) {
        const cand = prev[c - t * item.weight] + t * item.value;
        if (cand > best) { best = cand; bestT = t; }
      }
      row.push(best); ch.push(bestT);
    }
    table.push(row); choice.push(ch);
  });
  const frames: DPFrame[] = [];
  frames.push(renderGrid(g, rows, cols,
    (r, c) => (r === 0 ? table[0][c] : null), stateOf(null, []),
    `初期状態: 行=処理した品物、列=容量0〜${cap}、セル=最大価値。A(重さ2・価値3・在庫2個) B(重さ3・価値4・在庫2個) C(重さ4・価値5・在庫1個)。品物なしの行は全て0`));
  BOUNDED_ITEMS.forEach((item, idx) => {
    const r = idx + 1;
    for (let c = 0; c <= cap; c++) {
      const refs: Pos[] = [];
      const cands: string[] = [];
      for (let t = 0; t <= item.count && t * item.weight <= c; t++) {
        refs.push([idx, c - t * item.weight]);
        cands.push(`${t}個:${table[idx][c - t * item.weight]}${t ? `+${t * item.value}` : ""}=${table[idx][c - t * item.weight] + t * item.value}`);
      }
      frames.push(renderGrid(g, rows, cols,
        (rr, cc) => (rr < r || (rr === r && cc <= c) ? table[rr][cc] : null),
        stateOf([r, c], refs),
        `${item.name}(在庫${item.count}個)・容量${c}: 前の行の参照セル(黄)から ${cands.join(" / ")} を比べ、最大の${table[r][c]}(${choice[r][c]}個入れる)を確定`));
    }
  });
  const path: Pos[] = [];
  const counts: number[] = [];
  let rest = cap;
  for (let r = BOUNDED_ITEMS.length; r >= 1; r--) {
    const t = choice[r][rest];
    counts.unshift(t);
    rest -= t * BOUNDED_ITEMS[r - 1].weight;
    path.push([r - 1, rest]);
  }
  frames.push(renderGrid(g, rows, cols,
    (r, c) => table[r][c],
    stateOf([BOUNDED_ITEMS.length, cap], path),
    `結論: 容量${cap}での最大価値は${table[BOUNDED_ITEMS.length][cap]}。黄の参照をたどると内訳は${BOUNDED_ITEMS.map((it, i) => `${it.name}を${counts[i]}個`).join("・")}(重さ${BOUNDED_ITEMS.reduce((sum, it, i) => sum + counts[i] * it.weight, 0)})で、在庫上限の中で容量を使い切る`));
  return frames;
}

// ---------------------------------------------------------------------------
// 硬貨交換II(組み合わせ数)
// ---------------------------------------------------------------------------
export const COIN_II_COINS = [1, 2, 5];
export const COIN_II_AMOUNT = 5;

function coinChangeIiSteps(): DPFrame[] {
  const amount = COIN_II_AMOUNT;
  const rows = COIN_II_COINS.length + 1;
  const cols = amount + 1;
  const g = makeGrid(rows, cols);
  const table: number[][] = [range(cols).map((a) => (a === 0 ? 1 : 0))];
  COIN_II_COINS.forEach((coin) => {
    const prev = table[table.length - 1];
    const row = [...prev];
    for (let a = coin; a <= amount; a++) row[a] += row[a - coin];
    table.push(row);
  });
  const frames: DPFrame[] = [];
  frames.push(renderGrid(g, rows, cols,
    (r, c) => (r === 0 ? table[0][c] : null), stateOf(null, []),
    `初期状態: 行=使える硬貨、列=金額0〜${amount}、セル=組み合わせ数。硬貨なしでは金額0だけ1通り(何も使わない)`));
  COIN_II_COINS.forEach((coin, idx) => {
    const r = idx + 1;
    for (let a = 0; a <= amount; a++) {
      const refs: Pos[] = [[idx, a]];
      if (a >= coin) refs.push([r, a - coin]);
      frames.push(renderGrid(g, rows, cols,
        (rr, cc) => (rr < r || (rr === r && cc <= a) ? table[rr][cc] : null),
        stateOf([r, a], refs),
        a >= coin
          ? `${coin}円まで・金額${a}: 使わない分(上の${table[idx][a]})+${coin}円を1枚使う分(左の${table[r][a - coin]})=${table[r][a]}通り`
          : `${coin}円まで・金額${a}: ${coin}円は使えないので上の行の${table[idx][a]}通りをそのまま引き継ぐ`));
    }
  });
  frames.push(renderGrid(g, rows, cols,
    (r, c) => table[r][c],
    stateOf([COIN_II_COINS.length, amount], [[COIN_II_COINS.length - 1, amount], [COIN_II_COINS.length, 0]]),
    `結論: 硬貨[${COIN_II_COINS.join(", ")}]で${amount}円は${table[COIN_II_COINS.length][amount]}通り(5、2+2+1、2+1+1+1、1×5)。硬貨を外側のループに置くので順序違いは数えない`));
  return frames;
}

// ---------------------------------------------------------------------------
// 整数分割の最大積
// ---------------------------------------------------------------------------
export const INTEGER_BREAK_N = 10;

function integerBreakSteps(): DPFrame[] {
  const n = INTEGER_BREAK_N;
  const g = makeGrid(2, n + 1);
  const dp = new Array<number>(n + 1).fill(0);
  const parts: string[][] = Array.from({ length: n + 1 }, () => []);
  dp[1] = 1;
  parts[1] = ["1"];
  g.put(0, 1, 1, "settled");
  g.put(1, 1, "1", "settled");
  const frames = [g.snap(`初期状態: 列=i、上の行= iを2つ以上に分けた最大積dp[i]、下の行=その分け方。dp[1]=1は補助的な値`)];
  for (let i = 2; i <= n; i++) {
    let best = 0;
    let bestParts: string[] = [];
    for (let j = 1; j < i; j++) {
      const rest = i - j;
      const useSplit = dp[rest] > rest;
      const cand = j * Math.max(rest, dp[rest]);
      const candParts = [String(j), ...(useSplit ? parts[rest] : [String(rest)])];
      if (cand > best || (cand === best && candParts.length < bestParts.length)) {
        best = cand;
        bestParts = candParts;
      }
    }
    dp[i] = best;
    parts[i] = bestParts;
    g.put(0, i, best, "pivot");
    g.put(1, i, bestParts.join("+"), "comparing");
    frames.push(g.snap(`dp[${i}]=${best}: 最初の切り分けを1〜${i - 1}まで試し、${bestParts.join("+")} の積${bestParts.join("×")}=${best}が最大だった`));
    g.mark(0, i, "settled");
    g.mark(1, i, "settled");
  }
  g.mark(0, n, "pivot");
  g.mark(1, n, "pivot");
  frames.push(g.snap(`結論: ${n}の最大積は${dp[n]}で、分け方は${parts[n].join("+")}。3を多く使う形が最適になることが表から読み取れる`));
  return frames;
}

// ---------------------------------------------------------------------------
// 平方数の和の最小個数
// ---------------------------------------------------------------------------
export const PERFECT_SQUARES_N = 12;

function perfectSquaresSteps(): DPFrame[] {
  const n = PERFECT_SQUARES_N;
  const g = makeGrid(2, n + 1);
  const dp = new Array<number>(n + 1).fill(Number.MAX_SAFE_INTEGER);
  const last = new Array<number>(n + 1).fill(0);
  dp[0] = 0;
  g.put(0, 0, 0, "settled");
  g.put(1, 0, "—", "settled");
  const frames = [g.snap(`初期状態: 列=i、上の行=iを表す平方数の最小個数dp[i]、下の行=最後に使う平方数。dp[0]=0から小さい順に埋める`)];
  for (let i = 1; i <= n; i++) {
    for (let s = 1; s * s <= i; s++) {
      if (dp[i - s * s] + 1 < dp[i]) {
        dp[i] = dp[i - s * s] + 1;
        last[i] = s * s;
      }
    }
    g.put(0, i, dp[i], "pivot");
    g.put(1, i, last[i], "comparing");
    frames.push(g.snap(`dp[${i}]=${dp[i]}: ${i}以下の平方数(1, 4, 9のうち使えるもの)を1個使う場合を比べ、最後に${last[i]}を使うと残り${i - last[i]}の最適値${dp[i - last[i]]}に1を足して${dp[i]}個が最小だった`));
    g.mark(0, i, "settled");
    g.mark(1, i, "settled");
  }
  g.mark(0, n, "pivot");
  frames.push(g.snap(`結論: ${n}は最小${dp[n]}個の平方数で表せる(4+4+4)。貪欲に9を使うと9+1+1+1の4個になり最適を逃す`));
  return frames;
}

// ---------------------------------------------------------------------------
// デコード方法の数
// ---------------------------------------------------------------------------
export const DECODE_S = "22612";

function decodeWaysSteps(): DPFrame[] {
  const s = DECODE_S;
  const n = s.length;
  const g = makeGrid(3, n + 1);
  const dp = new Array<number>(n + 1).fill(0);
  dp[0] = 1;
  g.put(0, 0, "空", "settled");
  g.put(1, 0, 1, "settled");
  g.put(2, 0, "起点", "settled");
  const frames = [g.snap(`初期状態: 数字列「${s}」を1〜26の文字コードとして読む。列=先頭からの文字数、行は対象の接頭辞・読み方の数dp・遷移の内訳。空文字列は1通りと数える`)];
  for (let i = 1; i <= n; i++) {
    const notes: string[] = [];
    if (s[i - 1] !== "0") {
      dp[i] += dp[i - 1];
      notes.push(`1桁「${s[i - 1]}」で+${dp[i - 1]}`);
    }
    if (i >= 2) {
      const two = Number(s.slice(i - 2, i));
      if (two >= 10 && two <= 26) {
        dp[i] += dp[i - 2];
        notes.push(`2桁「${two}」で+${dp[i - 2]}`);
      }
    }
    g.put(0, i, s.slice(0, i), "comparing");
    g.put(1, i, dp[i], "pivot");
    g.put(2, i, notes.join(" / ") || "読めない");
    frames.push(g.snap(`先頭${i}文字「${s.slice(0, i)}」: ${notes.join("、")}。合計dp[${i}]=${dp[i]}通り`));
    g.mark(0, i, "settled");
    g.mark(1, i, "settled");
  }
  g.mark(1, n, "pivot");
  frames.push(g.snap(`結論: 「${s}」の読み方は${dp[n]}通り。2桁として読める箇所(22、26、12など)が分岐を生んでいる`));
  return frames;
}

// ---------------------------------------------------------------------------
// 格子上の最小経路和
// ---------------------------------------------------------------------------
export const MIN_PATH_GRID = [
  [1, 3, 1],
  [1, 5, 1],
  [4, 2, 1],
];

function minPathSumSteps(): DPFrame[] {
  const grid = MIN_PATH_GRID;
  const m = grid.length;
  const n = grid[0].length;
  const g = makeGrid(m, n);
  const dp = Array.from({ length: m }, () => new Array<number>(n).fill(0));
  const parent: (Pos | null)[][] = Array.from({ length: m }, () => new Array<Pos | null>(n).fill(null));
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
    if (i === 0 && j === 0) dp[i][j] = grid[i][j];
    else if (i === 0) { dp[i][j] = dp[i][j - 1] + grid[i][j]; parent[i][j] = [i, j - 1]; }
    else if (j === 0) { dp[i][j] = dp[i - 1][j] + grid[i][j]; parent[i][j] = [i - 1, j]; }
    else if (dp[i - 1][j] <= dp[i][j - 1]) { dp[i][j] = dp[i - 1][j] + grid[i][j]; parent[i][j] = [i - 1, j]; }
    else { dp[i][j] = dp[i][j - 1] + grid[i][j]; parent[i][j] = [i, j - 1]; }
  }
  const shown = (done: (i: number, j: number) => boolean) => (i: number, j: number) =>
    done(i, j) ? `${grid[i][j]}→${dp[i][j]}` : `${grid[i][j]}`;
  const frames: DPFrame[] = [];
  frames.push(renderGrid(g, m, n, shown(() => false), stateOf(null, []),
    `初期状態: 左上から右下へ右と下だけに進む。セルは元の値で、計算すると「値→そこまでの最小合計」に変わる`));
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
    const refs: Pos[] = [];
    if (i > 0) refs.push([i - 1, j]);
    if (j > 0) refs.push([i, j - 1]);
    const from = i === 0 && j === 0 ? "出発点なので合計は値そのもの"
      : i === 0 ? `左の合計${dp[i][j - 1]}に値${grid[i][j]}を足す`
      : j === 0 ? `上の合計${dp[i - 1][j]}に値${grid[i][j]}を足す`
      : `上${dp[i - 1][j]}と左${dp[i][j - 1]}(黄)の小さい方に値${grid[i][j]}を足す`;
    frames.push(renderGrid(g, m, n,
      shown((a, b) => a < i || (a === i && b <= j)),
      stateOf([i, j], refs),
      `マス(${i},${j}): ${from}。最小合計は${dp[i][j]}`));
  }
  const path: Pos[] = [];
  let cur: Pos | null = parent[m - 1][n - 1];
  while (cur) { path.push(cur); cur = parent[cur[0]][cur[1]]; }
  frames.push(renderGrid(g, m, n,
    (i, j) => (i === m - 1 && j === n - 1 ? dp[i][j] : `${grid[i][j]}→${dp[i][j]}`),
    stateOf([m - 1, n - 1], path),
    `結論: 右下までの最小合計は${dp[m - 1][n - 1]}。黄の経路1→3→1→1→1が中央の5を避ける`));
  return frames;
}

// ---------------------------------------------------------------------------
// 三角形の最小経路和
// ---------------------------------------------------------------------------
export const TRIANGLE = [[2], [3, 4], [6, 5, 7], [4, 1, 8, 3]];

function triangleSteps(): DPFrame[] {
  const tri = TRIANGLE;
  const rows = tri.length;
  const g = makeGrid(rows, rows);
  const dp: number[][] = tri.map((row) => [...row]);
  for (let i = rows - 2; i >= 0; i--) for (let j = 0; j <= i; j++) {
    dp[i][j] = tri[i][j] + Math.min(dp[i + 1][j], dp[i + 1][j + 1]);
  }
  const done = new Set<string>();
  const shown = (i: number, j: number) =>
    j > i ? "·" : done.has(posKey(i, j)) ? `${tri[i][j]}→${dp[i][j]}` : `${tri[i][j]}`;
  const frames: DPFrame[] = [];
  frames.push(renderGrid(g, rows, rows, shown, stateOf(null, []),
    `初期状態: 頂点${tri[0][0]}から底辺へ真下か右下だけを通って降りる。セルは元の値で、計算すると「値→底辺までの最小合計」に変わる。下の行から畳み込む`));
  for (let j = 0; j < rows; j++) {
    done.add(posKey(rows - 1, j));
    frames.push(renderGrid(g, rows, rows, shown,
      stateOf([rows - 1, j], []),
      `最下行の${tri[rows - 1][j]}: 下へ進まないので、底辺までの合計は値そのもの${dp[rows - 1][j]}`));
  }
  for (let i = rows - 2; i >= 0; i--) for (let j = 0; j <= i; j++) {
    done.add(posKey(i, j));
    frames.push(renderGrid(g, rows, rows, shown,
      stateOf([i, j], [[i + 1, j], [i + 1, j + 1]]),
      `行${i}の値${tri[i][j]}: 真下${dp[i + 1][j]}と右下${dp[i + 1][j + 1]}(黄)の小さい方を足して${dp[i][j]}`));
  }
  const path: Pos[] = [];
  let j = 0;
  for (let i = 1; i < rows; i++) {
    if (dp[i][j + 1] < dp[i][j]) j++;
    path.push([i, j]);
  }
  frames.push(renderGrid(g, rows, rows,
    (i, jj) => (jj > i ? "·" : i === 0 && jj === 0 ? dp[0][0] : `${tri[i][jj]}→${dp[i][jj]}`),
    stateOf([0, 0], path),
    `結論: 頂点から底辺までの最小合計は${dp[0][0]}。黄の経路2→3→5→1をたどる`));
  return frames;
}

// ---------------------------------------------------------------------------
// ダンジョンゲーム
// ---------------------------------------------------------------------------
export const DUNGEON_GRID = [
  [-2, -3, 3],
  [-5, -10, 1],
  [10, 30, -5],
];

function dungeonSteps(): DPFrame[] {
  const grid = DUNGEON_GRID;
  const m = grid.length;
  const n = grid[0].length;
  const g = makeGrid(m, n);
  const dp = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(Number.MAX_SAFE_INTEGER));
  dp[m][n - 1] = 1;
  dp[m - 1][n] = 1;
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) {
    dp[i][j] = Math.max(1, Math.min(dp[i + 1][j], dp[i][j + 1]) - grid[i][j]);
  }
  const done = new Set<string>();
  const shown = (i: number, j: number) =>
    done.has(posKey(i, j)) ? `効${grid[i][j]}・要${dp[i][j]}` : `効${grid[i][j]}`;
  const frames: DPFrame[] = [];
  frames.push(renderGrid(g, m, n, shown, stateOf(null, []),
    `初期状態: セルはマスの効果(負=ダメージ、正=回復)。右と下だけに進み体力1以上で右下へ着くため、ゴール側から逆向きに「入る時点で必要な最小体力」を書き加える`));
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) {
    done.add(posKey(i, j));
    const refs: Pos[] = [];
    if (i + 1 < m) refs.push([i + 1, j]);
    if (j + 1 < n) refs.push([i, j + 1]);
    const next = Math.min(dp[i + 1][j], dp[i][j + 1]);
    const nextDesc = i === m - 1 && j === n - 1
      ? "ゴールでは体力1を残せばよい"
      : `次(黄)の必要体力の小さい方は${next}`;
    frames.push(renderGrid(g, m, n, shown, stateOf([i, j], refs),
      `マス(${i},${j})効果${grid[i][j]}: ${nextDesc}。ここでは${next}−(${grid[i][j]})=${next - grid[i][j]}、最低1で切り上げて必要体力${dp[i][j]}`));
  }
  const path: Pos[] = [];
  let i = 0;
  let j = 0;
  while (i < m - 1 || j < n - 1) {
    if (j < n - 1 && (i === m - 1 || dp[i][j + 1] <= dp[i + 1][j])) j++;
    else i++;
    path.push([i, j]);
  }
  frames.push(renderGrid(g, m, n,
    (a, b) => (a === 0 && b === 0 ? dp[0][0] : `効${grid[a][b]}・要${dp[a][b]}`),
    stateOf([0, 0], path),
    `結論: 開始時点で必要な最小体力は${dp[0][0]}。黄の経路を右→右→下→下と進むと体力は5→2→5→6→1と推移して生き延びる`));
  return frames;
}

// ---------------------------------------------------------------------------
// ワイルドカード照合
// ---------------------------------------------------------------------------
export const WILDCARD_S = "adceb";
export const WILDCARD_P = "*a*b";

function wildcardSteps(): DPFrame[] {
  const s = WILDCARD_S;
  const p = WILDCARD_P;
  const m = s.length;
  const n = p.length;
  const g = makeGrid(m + 1, n + 1);
  const dp = Array.from({ length: m + 1 }, () => new Array<boolean>(n + 1).fill(false));
  dp[0][0] = true;
  for (let j = 1; j <= n; j++) if (p[j - 1] === "*") dp[0][j] = dp[0][j - 1];
  dp[0].forEach((v, j) => g.put(0, j, mark(v), v ? "settled" : "swapping"));
  const frames = [g.snap(`初期状態: 文字列「${s}」とパターン「${p}」(?は任意の1文字、*は任意の長さ)。行=文字列の先頭からの文字数、列=パターンの先頭からの文字数、○=一致。空文字列には先頭の*だけが一致する`)];
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (p[j - 1] === "*") dp[i][j] = dp[i][j - 1] || dp[i - 1][j];
      else if (p[j - 1] === "?" || p[j - 1] === s[i - 1]) dp[i][j] = dp[i - 1][j - 1];
    }
    dp[i].forEach((v, j) => g.put(i, j, mark(v), j === n && v ? "pivot" : v ? "settled" : "swapping"));
    frames.push(g.snap(`文字列の先頭${i}文字「${s.slice(0, i)}」の行を計算: パターン全体「${p}」との一致は${mark(dp[i][n])}。*のセルは左(空として使う)と上(1文字担わせる)のどちらかが○なら○になる`));
  }
  g.mark(m, n, "pivot");
  frames.push(g.snap(`結論: 「${s}」は「${p}」に${dp[m][n] ? "一致する" : "一致しない"}。最初の*が空、aが一致、次の*が「dce」を担い、最後のbが一致する`));
  return frames;
}

// ---------------------------------------------------------------------------
// 正規表現照合(.と*)
// ---------------------------------------------------------------------------
export const REGEX_S = "aab";
export const REGEX_P = "c*a*b";

function regexSteps(): DPFrame[] {
  const s = REGEX_S;
  const p = REGEX_P;
  const m = s.length;
  const n = p.length;
  const g = makeGrid(m + 1, n + 1);
  const dp = Array.from({ length: m + 1 }, () => new Array<boolean>(n + 1).fill(false));
  dp[0][0] = true;
  for (let j = 2; j <= n; j++) if (p[j - 1] === "*") dp[0][j] = dp[0][j - 2];
  dp[0].forEach((v, j) => g.put(0, j, mark(v), v ? "settled" : "swapping"));
  const frames = [g.snap(`初期状態: 文字列「${s}」と正規表現「${p}」(.は任意の1文字、*は直前の要素の0回以上の繰り返し)。行=文字列の先頭からの文字数、列=パターンの先頭からの文字数、○=一致。空文字列にはc*やa*の並びが一致する`)];
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (p[j - 1] === "*") {
        dp[i][j] = dp[i][j - 2] || ((p[j - 2] === "." || p[j - 2] === s[i - 1]) && dp[i - 1][j]);
      } else if (p[j - 1] === "." || p[j - 1] === s[i - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      }
    }
    dp[i].forEach((v, j) => g.put(i, j, mark(v), j === n && v ? "pivot" : v ? "settled" : "swapping"));
    frames.push(g.snap(`文字列の先頭${i}文字「${s.slice(0, i)}」の行を計算: パターン全体「${p}」との一致は${mark(dp[i][n])}。*のセルは2列左(直前の要素を0回使う)と、文字が合えば上(1回分使う)を見る`));
  }
  g.mark(m, n, "pivot");
  frames.push(g.snap(`結論: 「${s}」は「${p}」に${dp[m][n] ? "一致する" : "一致しない"}。c*は0回、a*は「aa」の2回、最後のbが一致する`));
  return frames;
}

// ---------------------------------------------------------------------------
// インターリービング文字列
// ---------------------------------------------------------------------------
export const INTERLEAVE_S1 = "aabcc";
export const INTERLEAVE_S2 = "dbbca";
export const INTERLEAVE_S3 = "aadbbcbcac";

function interleavingSteps(): DPFrame[] {
  const s1 = INTERLEAVE_S1;
  const s2 = INTERLEAVE_S2;
  const s3 = INTERLEAVE_S3;
  const m = s1.length;
  const n = s2.length;
  const rows = m + 1;
  const cols = n + 1;
  const g = makeGrid(rows, cols);
  const dp = Array.from({ length: rows }, () => new Array<boolean>(cols).fill(false));
  dp[0][0] = true;
  for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) {
    if (i > 0 && s1[i - 1] === s3[i + j - 1]) dp[i][j] = dp[i][j] || dp[i - 1][j];
    if (j > 0 && s2[j - 1] === s3[i + j - 1]) dp[i][j] = dp[i][j] || dp[i][j - 1];
  }
  const done = new Set<string>([posKey(0, 0)]);
  const shown = (i: number, j: number) => (done.has(posKey(i, j)) ? mark(dp[i][j]) : null);
  const frames: DPFrame[] = [];
  frames.push(renderGrid(g, rows, cols, shown, stateOf([0, 0], []),
    `初期状態: s1=「${s1}」とs2=「${s2}」を順序を保って混ぜてs3=「${s3}」が作れるか。行=s1から取った数、列=s2から取った数、○=そこまで作れる。左上から1セルずつ進める`));
  for (let i = 0; i <= m; i++) for (let j = 0; j <= n; j++) {
    if (i === 0 && j === 0) continue;
    done.add(posKey(i, j));
    const want = s3[i + j - 1];
    const refs: Pos[] = [];
    const reasons: string[] = [];
    if (i > 0 && s1[i - 1] === want) { refs.push([i - 1, j]); reasons.push(`上からs1の「${want}」`); }
    if (j > 0 && s2[j - 1] === want) { refs.push([i, j - 1]); reasons.push(`左からs2の「${want}」`); }
    frames.push(renderGrid(g, rows, cols, shown, stateOf([i, j], refs),
      reasons.length
        ? `s1から${i}文字・s2から${j}文字: s3の${i + j}文字目「${want}」は${reasons.join("と")}(黄)で取れる。参照先が○ならここも○で、結果は${mark(dp[i][j])}`
        : `s1から${i}文字・s2から${j}文字: s3の${i + j}文字目「${want}」は${i > 0 ? `s1の${i}文字目「${s1[i - 1]}」` : "s1側(なし)"}とも${j > 0 ? `s2の${j}文字目「${s2[j - 1]}」` : "s2側(なし)"}とも合わず×`));
  }
  const path: Pos[] = [];
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    if (i > 0 && s1[i - 1] === s3[i + j - 1] && dp[i - 1][j]) i--;
    else j--;
    path.push([i, j]);
  }
  frames.push(renderGrid(g, rows, cols, shown, stateOf([m, n], path),
    `結論: s3=「${s3}」は${dp[m][n] ? "作れる" : "作れない"}。黄の経路はs1からaa、s2からdbbc、s1からbc、s2からa、s1からcの順に取る取り方`));
  return frames;
}

// ---------------------------------------------------------------------------
// 異なる部分列の数
// ---------------------------------------------------------------------------
export const DISTINCT_S = "rabbbit";
export const DISTINCT_T = "rabbit";

function distinctSubseqSteps(): DPFrame[] {
  const s = DISTINCT_S;
  const t = DISTINCT_T;
  const m = s.length;
  const n = t.length;
  const rows = m + 1;
  const cols = n + 1;
  const g = makeGrid(rows, cols);
  const dp = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = 1;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
    dp[i][j] = dp[i - 1][j] + (s[i - 1] === t[j - 1] ? dp[i - 1][j - 1] : 0);
  }
  const done = new Set<string>();
  for (let i = 0; i <= m; i++) done.add(posKey(i, 0));
  for (let j = 0; j <= n; j++) done.add(posKey(0, j));
  const shown = (i: number, j: number) => (done.has(posKey(i, j)) ? dp[i][j] : null);
  const frames: DPFrame[] = [];
  frames.push(renderGrid(g, rows, cols, shown, stateOf(null, []),
    `初期状態: s=「${s}」の部分列としてt=「${t}」が現れる方法の数。行=sの先頭からの文字数、列=tの先頭からの文字数。空のtは1通り、空のsから空でないtは0通り`));
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
    done.add(posKey(i, j));
    const match = s[i - 1] === t[j - 1];
    const refs: Pos[] = match ? [[i - 1, j], [i - 1, j - 1]] : [[i - 1, j]];
    frames.push(renderGrid(g, rows, cols, shown, stateOf([i, j], refs),
      match
        ? `sの${i}文字目「${s[i - 1]}」=tの${j}文字目「${t[j - 1]}」: 使わない分(上${dp[i - 1][j]})+使う分(左上${dp[i - 1][j - 1]})=${dp[i][j]}通り`
        : `sの${i}文字目「${s[i - 1]}」≠tの${j}文字目「${t[j - 1]}」: 使えないので上の${dp[i - 1][j]}通りをそのまま引き継ぐ`));
  }
  frames.push(renderGrid(g, rows, cols, shown,
    stateOf([m, n], [[m - 1, n], [m - 1, n - 1]]),
    `結論: 「${s}」から「${t}」を作る方法は${dp[m][n]}通り。3つ並んだbのうちどれを残すかで3通りに分かれる`));
  return frames;
}

// ---------------------------------------------------------------------------
// ロシア人形封筒
// ---------------------------------------------------------------------------
export const ENVELOPES: [number, number][] = [[5, 4], [6, 4], [6, 7], [2, 3]];

function russianDollSteps(): DPFrame[] {
  const env = [...ENVELOPES].sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const g = makeGrid(4, env.length);
  const tails: number[] = [];
  const frames = [g.snap(`初期状態: 封筒[${ENVELOPES.map((e) => `${e[0]}×${e[1]}`).join(", ")}]を幅の昇順・同幅では高さの降順に並べると[${env.map((e) => `${e[0]}×${e[1]}`).join(", ")}]。幅は非減少で同幅は高さ降順に並ぶので、高さの最長増加部分列を求めればよい。行は封筒・高さ・tails・現在の長さ`)];
  env.forEach(([w, h], idx) => {
    let lo = 0;
    let hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tails[mid] < h) lo = mid + 1;
      else hi = mid;
    }
    if (lo === tails.length) tails.push(h);
    else tails[lo] = h;
    g.put(0, idx, `${w}×${h}`, "comparing");
    g.put(1, idx, h, "comparing");
    g.put(2, idx, `[${tails.join(",")}]`, "pivot");
    g.put(3, idx, tails.length, "settled");
    frames.push(g.snap(`封筒${w}×${h}: 高さ${h}をtailsの位置${lo}に入れ、tails=[${tails.join(", ")}](長さ${tails.length}の増加列の末尾の最小値を保持)。幅6の封筒が2つあるが、高さ降順のおかげで同幅同士は数えられない`));
  });
  g.mark(3, env.length - 1, "pivot");
  frames.push(g.snap(`結論: 最大で${tails.length}重に入れ子にできる(2×3 → 5×4 → 6×7)。tailsの長さ${tails.length}がそのまま答えになる`));
  return frames;
}

// ---------------------------------------------------------------------------
// 重み付き仕事スケジューリング
// ---------------------------------------------------------------------------
export const JOB_STARTS = [1, 2, 4, 6, 5];
export const JOB_ENDS = [3, 5, 6, 7, 8];
export const JOB_PROFITS = [50, 20, 70, 60, 30];

function weightedJobSteps(): DPFrame[] {
  const n = JOB_STARTS.length;
  const g = makeGrid(5, n);
  const dp = new Array<number>(n + 1).fill(0);
  const frames = [g.snap(`初期状態: 仕事は終了時刻順に${range(n).map((i) => `${JOB_STARTS[i]}-${JOB_ENDS[i]}時・利益${JOB_PROFITS[i]}`).join("、")}。行は時間帯・利益・重ならない最後の仕事p・dp・判定。dp[j]=最初のj件での最大利益`)];
  for (let j = 1; j <= n; j++) {
    let p = j - 1;
    while (p > 0 && JOB_ENDS[p - 1] > JOB_STARTS[j - 1]) p--;
    const take = dp[p] + JOB_PROFITS[j - 1];
    dp[j] = Math.max(dp[j - 1], take);
    g.put(0, j - 1, `${JOB_STARTS[j - 1]}-${JOB_ENDS[j - 1]}`, "comparing");
    g.put(1, j - 1, JOB_PROFITS[j - 1], "comparing");
    g.put(2, j - 1, p === 0 ? "なし" : `仕事${p}`);
    g.put(3, j - 1, dp[j], "pivot");
    g.put(4, j - 1, take >= dp[j - 1] ? "受ける" : "受けない", take >= dp[j - 1] ? "settled" : "swapping");
    frames.push(g.snap(`仕事${j}(${JOB_STARTS[j - 1]}-${JOB_ENDS[j - 1]}時・利益${JOB_PROFITS[j - 1]}): 重ならない最後の仕事は${p === 0 ? "なし" : `仕事${p}`}。受ける場合${take}、受けない場合${dp[j - 1]}で、dp[${j}]=${dp[j]}`));
  }
  g.mark(3, n - 1, "pivot");
  frames.push(g.snap(`結論: 最大利益は${dp[n]}。仕事1(利益50)→仕事3(利益70)→仕事4(利益60)の組み合わせで、利益20の仕事2を受けると仕事3と重なって損をする`));
  return frames;
}

// ---------------------------------------------------------------------------
// 家の塗装
// ---------------------------------------------------------------------------
export const PAINT_COSTS = [
  [17, 2, 17],
  [16, 16, 5],
  [14, 3, 19],
];

function paintHouseSteps(): DPFrame[] {
  const costs = PAINT_COSTS;
  const houses = costs.length;
  const g = makeGrid(3, houses);
  let dp = [...costs[0]];
  const frames = [g.snap(`初期状態: ${houses}軒を赤・青・緑の3色で塗り、隣同士は同じ色にできない。行=色、列=家、セル=その家をその色で塗ったときの最小合計`)];
  dp.forEach((v, c) => g.put(c, 0, v, "settled"));
  frames.push(g.snap(`1軒目(コスト[${costs[0].join(", ")}]): 直前がないので、各色の最小合計はコストそのもの[${dp.join(", ")}]`));
  for (let i = 1; i < houses; i++) {
    const prev = dp;
    dp = [
      costs[i][0] + Math.min(prev[1], prev[2]),
      costs[i][1] + Math.min(prev[0], prev[2]),
      costs[i][2] + Math.min(prev[0], prev[1]),
    ];
    dp.forEach((v, c) => g.put(c, i, v, "comparing"));
    frames.push(g.snap(`${i + 1}軒目(コスト[${costs[i].join(", ")}]): 各色について直前は残り2色の安い方を選ぶ。最小合計は赤${dp[0]}・青${dp[1]}・緑${dp[2]}`));
    dp.forEach((v, c) => g.put(c, i, v, "settled"));
  }
  const best = Math.min(...dp);
  g.mark(dp.indexOf(best), houses - 1, "pivot");
  frames.push(g.snap(`結論: 最小合計は${best}。青(2)→緑(5)→青(3)と塗る組み合わせで、隣同士の色は重なっていない`));
  return frames;
}

// ---------------------------------------------------------------------------
// 家荒らし
// ---------------------------------------------------------------------------
export const ROB_NUMS = [2, 7, 9, 3, 1];

function houseRobberSteps(): DPFrame[] {
  const nums = ROB_NUMS;
  const g = makeGrid(3, nums.length);
  const dp = new Array<number>(nums.length + 1).fill(0);
  const frames = [g.snap(`初期状態: 金額[${nums.join(", ")}]の家が一列に並び、隣同士は両方選べない。行は金額・その家を選ぶ場合の合計・dp(そこまでの最大合計)`)];
  nums.forEach((x, idx) => {
    const i = idx + 1;
    const take = (i >= 2 ? dp[i - 2] : 0) + x;
    dp[i] = Math.max(dp[i - 1], take);
    g.put(0, idx, x, "comparing");
    g.put(1, idx, take);
    g.put(2, idx, dp[i], "pivot");
    frames.push(g.snap(`${i}軒目(金額${x}): 選ぶ場合${take}(2軒前までの最適${i >= 2 ? dp[i - 2] : 0}+${x})、選ばない場合${dp[i - 1]}。dp[${i}]=${dp[i]}`));
    g.mark(2, idx, "settled");
  });
  g.mark(2, nums.length - 1, "pivot");
  frames.push(g.snap(`結論: 最大合計は${dp[nums.length]}。1軒目(2)・3軒目(9)・5軒目(1)を選ぶ組み合わせ`));
  return frames;
}

// ---------------------------------------------------------------------------
// 削除して稼ぐ
// ---------------------------------------------------------------------------
export const DELETE_EARN_NUMS = [2, 2, 3, 3, 3, 4];

function deleteAndEarnSteps(): DPFrame[] {
  const nums = DELETE_EARN_NUMS;
  const maxV = Math.max(...nums);
  const points = new Array<number>(maxV + 1).fill(0);
  nums.forEach((x) => {
    points[x] += x;
  });
  const g = makeGrid(3, maxV);
  const dp = new Array<number>(maxV + 1).fill(0);
  const frames = [g.snap(`初期状態: 数列[${nums.join(", ")}]から値vを選ぶとvの分だけ得点が入り、v−1とv+1が消える。同じ値はまとめて取るのが得なので、値ごとの合計点points=[${points.slice(1).join(", ")}](v=1〜${maxV})に対する家荒らし問題になる。行はpoints・取る場合・dp`)];
  for (let v = 1; v <= maxV; v++) {
    const take = (v >= 2 ? dp[v - 2] : 0) + points[v];
    dp[v] = Math.max(dp[v - 1], take);
    g.put(0, v - 1, points[v], "comparing");
    g.put(1, v - 1, take);
    g.put(2, v - 1, dp[v], "pivot");
    frames.push(g.snap(`値${v}(points=${points[v]}): 取る場合${take}、取らない場合${dp[v - 1]}。dp[${v}]=${dp[v]}`));
    g.mark(2, v - 1, "settled");
  }
  g.mark(2, maxV - 1, "pivot");
  frames.push(g.snap(`結論: 最大得点は${dp[maxV]}。3を3個まとめて取る(9点)方が、2を2個と4を1個取る(4+4=8点)より得になる`));
  return frames;
}

// ---------------------------------------------------------------------------
// 最長等差部分列
// ---------------------------------------------------------------------------
export const ARITH_NUMS = [9, 4, 7, 2, 10];

function longestArithSteps(): DPFrame[] {
  const nums = ARITH_NUMS;
  const n = nums.length;
  const g = makeGrid(4, n);
  const dp: Map<number, number>[] = Array.from({ length: n }, () => new Map());
  let ans = 1;
  const frames = [g.snap(`初期状態: 数列[${nums.join(", ")}]の等差部分列の最大長を求める。状態は「終わりの位置と公差」で、各位置について公差ごとの最長を辞書で保持する。行は値・その位置で終わる最長・その公差・全体の最大`)];
  for (let i = 0; i < n; i++) {
    let bestLen = 1;
    let bestDiff = 0;
    for (let j = 0; j < i; j++) {
      const d = nums[i] - nums[j];
      const len = (dp[j].get(d) ?? 1) + 1;
      dp[i].set(d, Math.max(dp[i].get(d) ?? 0, len));
      if (len > bestLen) {
        bestLen = len;
        bestDiff = d;
      }
    }
    ans = Math.max(ans, bestLen);
    g.put(0, i, nums[i], "comparing");
    g.put(1, i, bestLen, "pivot");
    g.put(2, i, i === 0 ? "—" : bestDiff);
    g.put(3, i, ans, "settled");
    frames.push(g.snap(`位置${i}の値${nums[i]}: 前の全要素との公差を試し、${i === 0 ? "長さ1の列が起点" : `公差${bestDiff}で長さ${bestLen}が最長`}。全体の最大は${ans}`));
  }
  g.mark(3, n - 1, "pivot");
  frames.push(g.snap(`結論: 最長等差部分列の長さは${ans}。4→7→10(公差3)がその例で、状態に公差を含めることで初めて数えられる`));
  return frames;
}

// ---------------------------------------------------------------------------
// ビット数の数え上げ
// ---------------------------------------------------------------------------
export const COUNT_BITS_N = 10;

function countingBitsSteps(): DPFrame[] {
  const n = COUNT_BITS_N;
  const g = makeGrid(3, n + 1);
  const ans = new Array<number>(n + 1).fill(0);
  g.put(0, 0, "0", "settled");
  g.put(1, 0, 0, "settled");
  g.put(2, 0, "起点", "settled");
  const frames = [g.snap(`初期状態: 0〜${n}の各数の二進表記に含まれる1の個数を求める。行は二進表記・1の個数・参照した値。ans[i]=ans[i>>1]+(i&1)で、右シフトした数の答えを再利用する`)];
  for (let i = 1; i <= n; i++) {
    ans[i] = ans[i >> 1] + (i & 1);
    g.put(0, i, i.toString(2), "comparing");
    g.put(1, i, ans[i], "pivot");
    g.put(2, i, `ans[${i >> 1}]+${i & 1}`);
    frames.push(g.snap(`i=${i}(${i.toString(2)}): ans[${i}]=ans[${i >> 1}]+${i & 1}=${ans[i >> 1]}+${i & 1}=${ans[i]}`));
    g.mark(1, i, "settled");
  }
  g.mark(1, n, "pivot");
  frames.push(g.snap(`結論: 0〜${n}の1の個数は[${ans.join(", ")}]。各数を最初から数え直さず、半分の数の答えを再利用して全体でO(n)になった`));
  return frames;
}

// ---------------------------------------------------------------------------
// 醜い数II
// ---------------------------------------------------------------------------
export const UGLY_N = 10;

function uglyNumberSteps(): DPFrame[] {
  const n = UGLY_N;
  const g = makeGrid(4, n);
  const ugly = new Array<number>(n).fill(1);
  let i2 = 0;
  let i3 = 0;
  let i5 = 0;
  g.put(0, 0, 1, "settled");
  g.put(1, 0, 2, "comparing");
  g.put(2, 0, 3, "comparing");
  g.put(3, 0, 5, "comparing");
  const frames = [g.snap(`初期状態: 素因数が2・3・5だけの数(醜い数)を小さい順に${n}個生成する。行は醜い数・2倍候補・3倍候補・5倍候補。先頭は1で、候補は2・3・5`)];
  for (let k = 1; k < n; k++) {
    const c2 = ugly[i2] * 2;
    const c3 = ugly[i3] * 3;
    const c5 = ugly[i5] * 5;
    const nxt = Math.min(c2, c3, c5);
    ugly[k] = nxt;
    const moved: string[] = [];
    if (nxt === c2) { i2++; moved.push("2倍"); }
    if (nxt === c3) { i3++; moved.push("3倍"); }
    if (nxt === c5) { i5++; moved.push("5倍"); }
    g.put(0, k, nxt, "pivot");
    g.put(1, k, ugly[i2] * 2, "comparing");
    g.put(2, k, ugly[i3] * 3, "comparing");
    g.put(3, k, ugly[i5] * 5, "comparing");
    frames.push(g.snap(`${k + 1}番目は候補(${c2}, ${c3}, ${c5})の最小値${nxt}。一致した${moved.join("・")}のポインタを進め、次の候補は(${ugly[i2] * 2}, ${ugly[i3] * 3}, ${ugly[i5] * 5})${moved.length > 1 ? "。複数が一致したので全て進めて重複を防いだ" : ""}`));
    g.mark(0, k, "settled");
  }
  g.mark(0, n - 1, "pivot");
  frames.push(g.snap(`結論: 醜い数の列は[${ugly.join(", ")}]で、${n}番目は${ugly[n - 1]}。各整数を判定するのではなく、既に生成した列から次の候補を作る生成型DPになっている`));
  return frames;
}

// ---------------------------------------------------------------------------
// レジストリとメタ情報
// ---------------------------------------------------------------------------
export const ZUKAN4_B03_VISUALIZERS: Record<string, () => DPFrame[]> = {
  "bounded-knapsack": boundedKnapsackSteps,
  "coin-change-ii": coinChangeIiSteps,
  "integer-break-dp": integerBreakSteps,
  "perfect-squares-dp": perfectSquaresSteps,
  "decode-ways-dp": decodeWaysSteps,
  "minimum-path-sum-dp": minPathSumSteps,
  "triangle-minimum-path-dp": triangleSteps,
  "dungeon-game-dp": dungeonSteps,
  "wildcard-matching-dp": wildcardSteps,
  "regular-expression-matching-dp": regexSteps,
  "interleaving-string-dp": interleavingSteps,
  "distinct-subsequences-dp": distinctSubseqSteps,
  "russian-doll-envelopes-dp": russianDollSteps,
  "weighted-job-scheduling-dp": weightedJobSteps,
  "paint-house-dp": paintHouseSteps,
  "house-robber-dp": houseRobberSteps,
  "delete-and-earn-dp": deleteAndEarnSteps,
  "longest-arithmetic-subsequence-dp": longestArithSteps,
  "counting-bits-dp": countingBitsSteps,
  "ugly-number-ii": uglyNumberSteps,
};

const cols = (n: number): string[] => range(n).map(String);

export const ZUKAN4_B03_TABLE_META: Record<string, DPTableMeta> = {
  "bounded-knapsack": {
    chips: ["A: 重さ2・価値3・在庫2個", "B: 重さ3・価値4・在庫2個", "C: 重さ4・価値5・在庫1個", `容量${BOUNDED_CAPACITY}`],
    cornerLabel: "品物 ＼ 容量",
    rowHeaders: ["なし", "A後", "B後", "C後"],
    colHeaders: cols(BOUNDED_CAPACITY + 1),
  },
  "coin-change-ii": {
    chips: [`硬貨[${COIN_II_COINS.join(", ")}]`, `目的金額${COIN_II_AMOUNT}`, "硬貨を外側のループに置き順序違いを数えない"],
    cornerLabel: "硬貨 ＼ 金額",
    rowHeaders: ["なし", "1円", "2円", "5円"],
    colHeaders: cols(COIN_II_AMOUNT + 1),
  },
  "integer-break-dp": {
    chips: [`n=${INTEGER_BREAK_N}`, "dp[i]=iを2つ以上に分けた最大積"],
    cornerLabel: "項目 ＼ i",
    rowHeaders: ["最大積dp[i]", "分け方"],
    colHeaders: cols(INTEGER_BREAK_N + 1),
    compact: true,
  },
  "perfect-squares-dp": {
    chips: [`n=${PERFECT_SQUARES_N}`, "使える平方数は1, 4, 9"],
    cornerLabel: "項目 ＼ i",
    rowHeaders: ["最小個数dp[i]", "最後の平方数"],
    colHeaders: cols(PERFECT_SQUARES_N + 1),
    compact: true,
  },
  "decode-ways-dp": {
    chips: [`数字列「${DECODE_S}」`, "1〜26が1文字に対応"],
    cornerLabel: "項目 ＼ 接頭辞の長さ",
    rowHeaders: ["接頭辞", "読み方の数", "遷移の内訳"],
    colHeaders: cols(DECODE_S.length + 1),
  },
  "minimum-path-sum-dp": {
    chips: ["右と下だけに進む", "セル=値→最小合計"],
    cornerLabel: "＼",
    rowHeaders: cols(MIN_PATH_GRID.length),
    colHeaders: cols(MIN_PATH_GRID[0].length),
  },
  "triangle-minimum-path-dp": {
    chips: ["真下か右下だけを通る", "セル=値→底までの最小合計", "下の行から畳み込む"],
    cornerLabel: "＼",
    rowHeaders: cols(TRIANGLE.length),
    colHeaders: cols(TRIANGLE.length),
  },
  "dungeon-game-dp": {
    chips: ["右と下だけに進む", "セル=効果・必要体力", "ゴール側から逆向きに計算"],
    cornerLabel: "＼",
    rowHeaders: cols(DUNGEON_GRID.length),
    colHeaders: cols(DUNGEON_GRID[0].length),
  },
  "wildcard-matching-dp": {
    chips: [`文字列「${WILDCARD_S}」`, `パターン「${WILDCARD_P}」`, "?=任意の1文字、*=任意の長さ"],
    cornerLabel: "文字列 ＼ パターン",
    rowHeaders: ["空", ...[...WILDCARD_S].map((_c, i) => `${WILDCARD_S.slice(0, i + 1)}`)],
    colHeaders: ["空", ...[...WILDCARD_P].map((_c, j) => `${WILDCARD_P.slice(0, j + 1)}`)],
    compact: true,
    swappingLabel: "一致しない",
  },
  "regular-expression-matching-dp": {
    chips: [`文字列「${REGEX_S}」`, `正規表現「${REGEX_P}」`, ".=任意の1文字、*=直前の要素の0回以上"],
    cornerLabel: "文字列 ＼ パターン",
    rowHeaders: ["空", ...[...REGEX_S].map((_c, i) => `${REGEX_S.slice(0, i + 1)}`)],
    colHeaders: ["空", ...[...REGEX_P].map((_c, j) => `${REGEX_P.slice(0, j + 1)}`)],
    compact: true,
    swappingLabel: "一致しない",
  },
  "interleaving-string-dp": {
    chips: [`s1=「${INTERLEAVE_S1}」`, `s2=「${INTERLEAVE_S2}」`, `s3=「${INTERLEAVE_S3}」`],
    cornerLabel: "s1 ＼ s2",
    rowHeaders: ["0", ...[...INTERLEAVE_S1].map((c, i) => `${i + 1}${c}`)],
    colHeaders: ["0", ...[...INTERLEAVE_S2].map((c, j) => `${j + 1}${c}`)],
  },
  "distinct-subsequences-dp": {
    chips: [`s=「${DISTINCT_S}」`, `t=「${DISTINCT_T}」`, "位置の選び方の違いまで数える"],
    cornerLabel: "s ＼ t",
    rowHeaders: ["空", ...[...DISTINCT_S].map((c, i) => `${i + 1}${c}`)],
    colHeaders: ["空", ...[...DISTINCT_T].map((c, j) => `${j + 1}${c}`)],
  },
  "russian-doll-envelopes-dp": {
    chips: [`封筒[${ENVELOPES.map((e) => `${e[0]}×${e[1]}`).join(", ")}]`, "幅昇順・同幅は高さ降順に整列して高さのLIS"],
    cornerLabel: "項目 ＼ 整列後の順",
    rowHeaders: ["封筒(幅×高さ)", "高さ", "tails", "現在の長さ"],
    colHeaders: range(ENVELOPES.length).map((i) => `${i + 1}番目`),
  },
  "weighted-job-scheduling-dp": {
    chips: ["仕事は終了時刻順", "受けるか受けないかの二択を処理"],
    cornerLabel: "項目 ＼ 仕事",
    rowHeaders: ["時間帯", "利益", "重ならない最後", "dp(最大利益)", "判定"],
    colHeaders: range(JOB_STARTS.length).map((i) => `仕事${i + 1}`),
    swappingLabel: "受けない方が得",
  },
  "paint-house-dp": {
    chips: [`コスト ${PAINT_COSTS.map((r) => `[${r.join(",")}]`).join(" ")}`, "隣同士は同じ色にできない"],
    cornerLabel: "色 ＼ 家",
    rowHeaders: ["赤", "青", "緑"],
    colHeaders: range(PAINT_COSTS.length).map((i) => `${i + 1}軒目`),
    compact: true,
  },
  "house-robber-dp": {
    chips: [`金額[${ROB_NUMS.join(", ")}]`, "隣同士は両方選べない"],
    cornerLabel: "項目 ＼ 家",
    rowHeaders: ["金額", "選ぶ場合", "dp(最大合計)"],
    colHeaders: range(ROB_NUMS.length).map((i) => `${i + 1}軒目`),
    compact: true,
  },
  "delete-and-earn-dp": {
    chips: [`数列[${DELETE_EARN_NUMS.join(", ")}]`, "値ごとの合計点に対する家荒らしに帰着"],
    cornerLabel: "項目 ＼ 値",
    rowHeaders: ["points", "取る場合", "dp(最大得点)"],
    colHeaders: range(Math.max(...DELETE_EARN_NUMS)).map((i) => `値${i + 1}`),
    compact: true,
  },
  "longest-arithmetic-subsequence-dp": {
    chips: [`数列[${ARITH_NUMS.join(", ")}]`, "状態は終わりの位置と公差"],
    cornerLabel: "項目 ＼ 位置",
    rowHeaders: ["値", "終わる最長", "その公差", "全体の最大"],
    colHeaders: cols(ARITH_NUMS.length),
    compact: true,
  },
  "counting-bits-dp": {
    chips: [`0〜${COUNT_BITS_N}`, "ans[i]=ans[i>>1]+(i&1)"],
    cornerLabel: "項目 ＼ i",
    rowHeaders: ["二進表記", "1の個数", "参照"],
    colHeaders: cols(COUNT_BITS_N + 1),
    compact: true,
  },
  "ugly-number-ii": {
    chips: [`素因数が2・3・5だけの数を${UGLY_N}個生成`, "候補の最小値を次に採用し、一致したポインタを全て進める"],
    cornerLabel: "項目 ＼ 番目",
    rowHeaders: ["醜い数", "2倍候補", "3倍候補", "5倍候補"],
    colHeaders: range(UGLY_N).map((i) => `${i + 1}番目`),
    compact: true,
  },
};
