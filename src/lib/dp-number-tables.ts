import type { DPFrame, DPTableMeta } from "./dp-visualizers.ts";
import { makeGrid, range } from "./table-grid.ts";
import { makeRng } from "./signal-math.ts";

/**
 * 数の表・値の表で見せる6つ(表の型 = dp。セルは「値+状態」): エラトステネスの篩・区間篩・SOS DP・Manacher・Alias 法・リザーバサンプリング。
 * 状態の使い方(表の型の共通語彙):
 *   idle = まだ見ていない・変わらないセル / comparing = いま読んでいる・印を付ける途中 / pivot = いま注目・書き込むセル
 *   swapping = 消された(取り消し線)・捨てた / settled = 確定したセル(素数・入力・結果)
 * 乱数を使うもの(Alias 法・リザーバサンプリング)は固定シード。
 */

const f2 = (v: number) => v.toFixed(2);

// ===========================================================================
// エラトステネスの篩(2〜50): 素数 p を見つけるたびに、p² 以上の p の倍数を消す
// ===========================================================================

export const SIEVE_N = 50;
export const SIEVE_COLS = 10;
const sieveCell = (n: number): [number, number] => [Math.floor((n - 1) / SIEVE_COLS), (n - 1) % SIEVE_COLS];

export type SieveRun = { frames: DPFrame[]; primes: number[]; crossedBy: Map<number, number> };

export function sieveRun(): SieveRun {
  const N = SIEVE_N;
  const g = makeGrid(Math.ceil(N / SIEVE_COLS), SIEVE_COLS);
  for (let n = 2; n <= N; n++) {
    const [r, c] = sieveCell(n);
    g.put(r, c, n, "idle");
  }
  const crossed = new Set<number>();
  /** 各合成数を最初に消した素数。 */
  const crossedBy = new Map<number, number>();
  const frames: DPFrame[] = [
    g.snap(
      `2〜${N} の整数の表(1 は素数でも合成数でもないので空欄)。上から順に「まだ消されていない最小の数 p」を素数として確定し、p² 以上の p の倍数を消す。p² が ${N} を超えたら、消されずに残った数がすべて素数`,
    ),
  ];
  const primes: number[] = [];
  const settleDone = () => primes.forEach((q) => g.mark(...sieveCell(q), "settled"));
  for (let p = 2; p * p <= N; p++) {
    if (crossed.has(p)) continue;
    const skipped: number[] = [];
    for (let q = (primes[primes.length - 1] ?? 1) + 1; q < p; q++) if (crossed.has(q)) skipped.push(q);
    g.mark(...sieveCell(p), "pivot");
    frames.push(
      g.snap(
        `p=${p}: ${skipped.length > 0 ? `${skipped.join("・")} は消されているので素数ではなく、飛ばす。` : ""}消されていない最小の数 ${p} は素数。${p}² = ${p * p} から ${p} ずつの倍数を消す(${p}² 未満の ${p} の倍数は、もっと小さい素数がすでに消している)`,
      ),
    );
    const fresh: number[] = [];
    const already: number[] = [];
    for (let m = p * p; m <= N; m += p) (crossed.has(m) ? already : fresh).push(m);
    for (const m of fresh) g.mark(...sieveCell(m), "comparing");
    frames.push(
      g.snap(
        `${p} の倍数 ${p * p}, ${p * p + p}, … を印(黄)。新しく消すのは ${fresh.join("・")}(${fresh.length}個)${already.length > 0 ? `。${already.join("・")} はすでに消えている` : ""}`,
      ),
    );
    for (const m of fresh) {
      crossed.add(m);
      crossedBy.set(m, p);
      g.mark(...sieveCell(m), "swapping");
    }
    primes.push(p);
    settleDone();
    frames.push(g.snap(`${fresh.join("・")} を合成数として消した(取り消し線)。${p} は素数として確定。ここまでに消した数は ${crossed.size}個`));
  }
  const all: number[] = [];
  for (let n = 2; n <= N; n++) if (!crossed.has(n)) all.push(n);
  for (const q of all) g.mark(...sieveCell(q), "settled");
  frames.push(
    g.snap(
      `完了: p² > ${N} になったので、消されずに残った ${all.length} 個がすべて素数: ${all.join(", ")}。消した合成数は ${crossedBy.size} 個(各合成数に最初に印を付けるのは、その最小の素因数 p のときで、p² 以上の倍数だけを調べれば足りる)`,
    ),
  );
  return { frames, primes: all, crossedBy };
}

export const sieveOfEratosthenesSteps = (): DPFrame[] => sieveRun().frames;

// ===========================================================================
// 区間篩(51〜100): √100 以下の素数を先に求め、その倍数だけを区間の表から消す
// ===========================================================================

export const SEG_L = 51;
export const SEG_R = 100;
const SEG_COLS = 10;
const SEG_BASE_MAX = Math.floor(Math.sqrt(SEG_R)); // 10
/** 表の行: 0 = 基礎(1〜10)、1.. = 区間(51〜60, 61〜70, …)。 */
const segCell = (n: number): [number, number] => [1 + Math.floor((n - SEG_L) / SEG_COLS), (n - SEG_L) % SEG_COLS];
const baseCell = (n: number): [number, number] => [0, n - 1];

export type SegmentedRun = { frames: DPFrame[]; basePrimes: number[]; primes: number[]; starts: Map<number, number> };

export function segmentedSieveRun(): SegmentedRun {
  const L = SEG_L;
  const R = SEG_R;
  const rows = 1 + Math.ceil((R - L + 1) / SEG_COLS);
  const g = makeGrid(rows, SEG_COLS);
  for (let n = 2; n <= SEG_BASE_MAX; n++) g.put(...baseCell(n), n, "idle");
  for (let n = L; n <= R; n++) g.put(...segCell(n), n, "idle");
  const frames: DPFrame[] = [
    g.snap(
      `区間 [${L}, ${R}] の素数だけを求める。区間の合成数は √${R} = ${SEG_BASE_MAX} 以下の素因数を必ず持つ。そこでまず ${SEG_BASE_MAX} 以下の素数を、いちばん上の「基礎」の行(1〜${SEG_BASE_MAX})で小さな篩にかけて求め、その倍数だけを区間の表から消す(区間の幅と基礎の表だけのメモリで済む)`,
    ),
  ];
  // 基礎の篩(2〜10)
  const baseCrossed = new Set<number>();
  const basePrimes: number[] = [];
  for (let p = 2; p * p <= SEG_BASE_MAX; p++) {
    if (baseCrossed.has(p)) continue;
    const ms: number[] = [];
    for (let m = p * p; m <= SEG_BASE_MAX; m += p) if (!baseCrossed.has(m)) ms.push(m);
    g.mark(...baseCell(p), "pivot");
    for (const m of ms) g.mark(...baseCell(m), "comparing");
    frames.push(g.snap(`基礎の篩 p=${p}: 基礎の行で ${p}² = ${p * p} 以上の ${p} の倍数 ${ms.join("・")} に印(黄)を付ける`));
    for (const m of ms) {
      baseCrossed.add(m);
      g.mark(...baseCell(m), "swapping");
    }
    g.mark(...baseCell(p), "settled");
    frames.push(g.snap(`${ms.join("・")} を消した(取り消し線)`));
  }
  for (let n = 2; n <= SEG_BASE_MAX; n++) if (!baseCrossed.has(n)) basePrimes.push(n);
  for (const q of basePrimes) g.mark(...baseCell(q), "settled");
  frames.push(g.snap(`基礎の素数が決まった: ${basePrimes.join("・")}(${SEG_BASE_MAX} 以下の素数)。これで区間 [${L}, ${R}] の合成数を消すのに必要な素数がそろった`));

  const crossed = new Set<number>();
  const starts = new Map<number, number>();
  for (const p of basePrimes) {
    const start = Math.max(p * p, Math.ceil(L / p) * p);
    starts.set(p, start);
    g.mark(...baseCell(p), "pivot");
    g.mark(...segCell(start), "pivot");
    frames.push(
      g.snap(
        `素数 ${p}: 区間内の最初の倍数は max(${p}² = ${p * p}, ⌈${L}/${p}⌉×${p} = ${Math.ceil(L / p) * p}) = ${start}。区間に ${p} 自身が入っていても消さないよう、${p}² 以上から始める`,
      ),
    );
    const ms: number[] = [];
    for (let m = start; m <= R; m += p) ms.push(m);
    for (const m of ms) if (!crossed.has(m)) g.mark(...segCell(m), "comparing");
    frames.push(g.snap(`${p} の倍数 ${ms.join("・")}(${ms.length}個)に印(黄)を付ける。すでに消えている数は取り消し線のまま`));
    for (const m of ms) {
      crossed.add(m);
      g.mark(...segCell(m), "swapping");
    }
    g.mark(...baseCell(p), "settled");
    frames.push(g.snap(`${p} の倍数を合成数として消した(取り消し線)。区間で消えた数は ${crossed.size}個`));
  }
  const primes: number[] = [];
  for (let n = L; n <= R; n++) if (!crossed.has(n)) primes.push(n);
  for (const q of primes) g.mark(...segCell(q), "settled");
  frames.push(g.snap(`完了: 区間 [${L}, ${R}] で消されずに残った ${primes.length} 個が素数: ${primes.join(", ")}。区間の外(2〜${L - 1})の表は作っていない`));
  return { frames, basePrimes, primes, starts };
}

export const segmentedSieveSteps = (): DPFrame[] => segmentedSieveRun().frames;

// ===========================================================================
// SOS DP(3ビット・8マスク): f[S] = S の部分集合 T すべての a[T] の合計
// ===========================================================================

export const SOS_BITS = 3;
export const SOS_INPUT = [3, 1, 4, 1, 5, 9, 2, 6];

export type SosRun = { frames: DPFrame[]; stages: number[][] };

export function sosDpRun(): SosRun {
  const n = SOS_BITS;
  const size = 1 << n;
  const bin = (m: number) => m.toString(2).padStart(n, "0");
  const g = makeGrid(n + 1, size);
  SOS_INPUT.forEach((v, m) => g.put(0, m, v, "settled"));
  const f = [...SOS_INPUT];
  const stages: number[][] = [[...f]];
  const frames: DPFrame[] = [
    g.snap(
      `${n}ビット(マスク 000〜111)の入力 a[S]。f[S] を「S の部分集合 T すべてにわたる a[T] の合計」にしたい。部分集合を全部たどると 3^${n} = ${3 ** n} 回の加算になるが、ビットを1本ずつ処理すれば ${n}×${size / 2} = ${(n * size) / 2} 回で済む。1行目が入力、2行目以降が各ビットを処理した後の f`,
    ),
  ];
  for (let i = 0; i < n; i++) {
    const row = i + 1;
    for (let m = 0; m < size; m++) g.put(row, m, f[m], "idle");
    frames.push(
      g.snap(
        `ビット${i}(右から${i + 1}番目)の処理を始める。前の行をそのまま写し、このビットが1のマスク S だけ、ビットを0にしたマスクの値を足す(ビット${i}が0のマスクは変わらない)`,
      ),
    );
    for (let mask = 0; mask < size; mask++) {
      if (!(mask & (1 << i))) continue;
      const from = mask ^ (1 << i);
      const before = f[mask];
      f[mask] += f[from];
      g.put(row, mask, f[mask], "pivot");
      g.mark(row - 1, from, "comparing");
      frames.push(g.snap(`f[${bin(mask)}] += f[${bin(from)}]: ${before} + ${f[from]} = ${f[mask]}(${bin(mask)} の ビット${i} を 0 にした ${bin(from)} の部分集合の和を足す)`));
      g.mark(row - 1, from, "settled");
      g.mark(row, mask, "settled");
    }
    stages.push([...f]);
    for (let m = 0; m < size; m++) g.mark(row, m, "settled");
    frames.push(g.snap(`ビット${i} の処理が終わった。各 f[S] は「ビット0〜${i} だけが S と違ってよい部分集合」の a の合計になっている`));
  }
  frames.push(
    g.snap(
      `完了: 最後の行がすべての f[S]。f[${bin(size - 1)}] = ${f[size - 1]} は全要素の合計、f[${bin(0)}] = ${f[0]} は空集合だけ。計算は ${n}ビット × ${size / 2}回 = ${(n * size) / 2}回の加算`,
    ),
  );
  return { frames, stages };
}

export const sosDpSteps = (): DPFrame[] => sosDpRun().frames;

// ===========================================================================
// Manacher: 文字の間に # を入れた文字列で、各位置を中心とする回文の半径 P[i] を O(n) で求める
// ===========================================================================

export const MANACHER_TEXT = "ababa";
export const manacherTransform = (s: string) => `#${s.split("").join("#")}#`;

export type ManacherRun = { frames: DPFrame[]; t: string; p: number[]; mirrorUsed: boolean[]; expansions: number };

export function manacherRun(): ManacherRun {
  const t = manacherTransform(MANACHER_TEXT);
  const n = t.length;
  const P = Array<number>(n).fill(0);
  const g = makeGrid(6, n);
  for (let i = 0; i < n; i++) g.put(0, i, t[i], "idle");
  const frames: DPFrame[] = [
    g.snap(
      `文字列 "${MANACHER_TEXT}" の文字の間と両端に # を入れて "${t}" にする(奇数長・偶数長の回文を同じ扱いにするため)。各位置 i を中心とする回文の半径 P[i] を、これまでに見つけた「右端 R が最も右にある回文」(中心 C)を使い回して求める`,
    ),
  ];
  let C = 0;
  let R = 0;
  let expansions = 0;
  const mirrorUsed: boolean[] = [];
  for (let i = 0; i < n; i++) {
    g.mark(0, i, "pivot");
    let init = 0;
    let note: string;
    if (i < R) {
      const mirror = 2 * C - i;
      init = Math.min(R - i, P[mirror]);
      g.put(1, i, mirror, "comparing");
      g.mark(3, mirror, "comparing");
      g.put(2, i, init, "comparing");
      note = `i=${i} < R=${R} なので、C=${C} について対称な位置 i′ = 2×${C}−${i} = ${mirror} の半径 P[${mirror}]=${P[mirror]} が使える。右端までは R−i = ${R - i} しか保証されないので、初期値は min(${R - i}, ${P[mirror]}) = ${init}`;
      mirrorUsed.push(true);
    } else {
      g.put(1, i, "–", "idle");
      g.put(2, i, 0, "comparing");
      note = `i=${i} ≥ R=${R}: これまでの回文の外なので、使い回せるものがなく、初期値 0 から広げる`;
      mirrorUsed.push(false);
    }
    frames.push(g.snap(note));
    let p = init;
    while (i - p - 1 >= 0 && i + p + 1 < n && t[i - p - 1] === t[i + p + 1]) {
      p++;
      expansions++;
    }
    P[i] = p;
    if (i < R) g.mark(3, 2 * C - i, "settled");
    g.put(3, i, p, "pivot");
    const grew = i + p > R;
    if (grew) {
      C = i;
      R = i + p;
    }
    g.put(4, i, C, grew ? "pivot" : "idle");
    g.put(5, i, R, grew ? "pivot" : "idle");
    const edge =
      i - p - 1 < 0 || i + p + 1 >= n ? "端に届いた" : `両側の ${t[i - p - 1]} と ${t[i + p + 1]} が違うので止まる`;
    frames.push(
      g.snap(
        `位置 ${i}(${t[i]})を中心に、初期値 ${init} から左右を比べて広げる: ${p - init}回広がって P[${i}] = ${p}(${edge})。${grew ? `i+P[i] = ${i + p} が R を超えたので、C=${C}・R=${R} に更新` : `i+P[i] = ${i + p} は R=${R} を超えないので、C=${C}・R=${R} のまま`}`,
      ),
    );
    g.mark(0, i, "idle");
    g.mark(1, i, "idle");
    g.mark(2, i, "idle");
    g.mark(4, i, "idle");
    g.mark(5, i, "idle");
    g.mark(3, i, "settled");
  }
  const best = Math.max(...P);
  const center = P.indexOf(best);
  const start = (center - best) / 2;
  const longest = MANACHER_TEXT.slice(start, start + best);
  frames.push(
    g.snap(
      `完了: P[i] の最大は P[${center}] = ${best}。中心 ${center} のまわりの # を除くと、最長の回文は "${longest}"(長さ ${best}、開始位置 ${start})。各位置で右端 R が戻ることはなく、比べた回数は延べ ${expansions} 回(文字数 ${n} に比例)`,
    ),
  );
  return { frames, t, p: P, mirrorUsed, expansions };
}

export const manacherSteps = (): DPFrame[] => manacherRun().frames;

// ===========================================================================
// Alias 法(Vose): 確率の表と別名の表を作り、2回の乱数で O(1) に抽選する
// ===========================================================================

export const ALIAS_PROBABILITIES = [0.05, 0.1, 0.15, 0.2, 0.2, 0.3];
export const ALIAS_NAMES = ["A", "B", "C", "D", "E", "F"];
export const ALIAS_SEED = 11;
export const ALIAS_DRAWS = 16;

/** Vose の構築。prob[i] = 列 i を選んだときに i 自身を返す確率、alias[i] = そうでないときに返す相手。 */
export function aliasBuild(p: readonly number[]): { prob: number[]; alias: number[] } {
  const n = p.length;
  const scaled = p.map((x) => Math.round(x * n * 1e12) / 1e12);
  const prob = Array<number>(n).fill(1);
  const alias = Array.from({ length: n }, (_, i) => i);
  const small: number[] = [];
  const large: number[] = [];
  scaled.forEach((x, i) => (x < 1 ? small : large).push(i));
  while (small.length > 0 && large.length > 0) {
    const s = small.pop()!;
    const l = large.pop()!;
    prob[s] = scaled[s];
    alias[s] = l;
    scaled[l] = Math.round((scaled[l] + scaled[s] - 1) * 1e12) / 1e12;
    (scaled[l] < 1 ? small : large).push(l);
  }
  return { prob, alias };
}

/** 抽選: 列 j を一様に選び(乱数1)、乱数2 < prob[j] なら j、そうでなければ alias[j]。 */
export function aliasDraw(prob: readonly number[], alias: readonly number[], u1: number, u2: number): { column: number; result: number } {
  const column = Math.floor(u1 * prob.length);
  return { column, result: u2 < prob[column] ? column : alias[column] };
}

export type AliasRun = {
  frames: DPFrame[];
  prob: number[];
  alias: number[];
  draws: { u1: number; u2: number; column: number; result: number }[];
};

export function aliasRun(): AliasRun {
  const p = ALIAS_PROBABILITIES;
  const n = p.length;
  const names = ALIAS_NAMES;
  const g = makeGrid(5, n);
  p.forEach((x, i) => {
    g.put(0, i, f2(x), "settled");
    g.put(1, i, f2(x * n), "idle");
  });
  const frames: DPFrame[] = [
    g.snap(
      `確率 p(1行目)の離散分布から、O(1) で抽選できる表を作る。まず n=${n} 倍した値 n·p(2行目)を見る。1 未満の列は「足りない」、1 より大きい列は「余っている」。余っている列から足りない列へ分け与えて、全部の列をちょうど 1 にそろえる`,
    ),
  ];
  const scaled = p.map((x) => Math.round(x * n * 1e12) / 1e12);
  const prob = Array<number>(n).fill(1);
  const alias = Array.from({ length: n }, (_, i) => i);
  const small: number[] = [];
  const large: number[] = [];
  scaled.forEach((x, i) => (x < 1 ? small : large).push(i));
  while (small.length > 0 && large.length > 0) {
    const s = small.pop()!;
    const l = large.pop()!;
    g.mark(1, s, "pivot");
    g.mark(1, l, "comparing");
    const give = 1 - scaled[s];
    frames.push(
      g.snap(
        `足りない列 ${names[s]}(${f2(scaled[s])})に、余っている列 ${names[l]}(${f2(scaled[l])})から ${f2(give)} を分けてもらう。列 ${names[s]} は確率 ${f2(scaled[s])} で自分、残りは ${names[l]} を返す表にする`,
      ),
    );
    prob[s] = scaled[s];
    alias[s] = l;
    scaled[l] = Math.round((scaled[l] - give) * 1e12) / 1e12;
    g.put(2, s, f2(prob[s]), "settled");
    g.put(3, s, names[l], "settled");
    g.mark(1, s, "idle");
    g.put(1, l, f2(scaled[l]), "comparing");
    frames.push(g.snap(`列 ${names[s]} の確率 ${f2(prob[s])}・別名 ${names[l]} を確定(緑)。列 ${names[l]} の残りは ${f2(scaled[l])} に減った`));
    g.mark(1, l, "idle");
    (scaled[l] < 1 ? small : large).push(l);
  }
  for (const rest of [...small, ...large]) {
    prob[rest] = 1;
    g.put(2, rest, f2(1), "settled");
    g.put(3, rest, names[rest], "settled");
    g.put(1, rest, f2(scaled[rest]), "idle");
  }
  frames.push(g.snap(`表が完成した。残った列は ちょうど 1 なので、確率 1 で自分を返す(別名は自分)。各結果 k の確率は、全列の「選ばれる確率 1/n × (k 自身を返す確率 + 別名が k の列の 1−prob)」の合計で、元の p とぴったり一致する`));

  // 抽選のデモ
  const rng = makeRng(ALIAS_SEED);
  const counts = Array<number>(n).fill(0);
  for (let c = 0; c < n; c++) g.put(4, c, 0, "idle");
  const draws: AliasRun["draws"] = [];
  frames.push(g.snap(`抽選のデモ(固定シード ${ALIAS_SEED}・${ALIAS_DRAWS}回)。乱数1で列を一様に選び、乱数2を prob と比べて「自分」か「別名」を返す。下の行が出た回数`));
  for (let t = 0; t < ALIAS_DRAWS; t++) {
    const u1 = rng();
    const u2 = rng();
    const { column, result } = aliasDraw(prob, alias, u1, u2);
    draws.push({ u1, u2, column, result });
    counts[result]++;
    g.mark(2, column, "comparing");
    g.mark(3, column, "comparing");
    g.put(4, result, counts[result], "pivot");
    const own = result === column;
    frames.push(
      g.snap(
        `${t + 1}回目: 乱数1=${f2(u1)} → 列 ${names[column]}。乱数2=${f2(u2)} ${u2 < prob[column] ? "<" : "≥"} prob ${f2(prob[column])} → ${own ? "自分" : `別名`} ${names[result]} を返す(${names[result]} は ${counts[result]}回目)`,
      ),
    );
    g.mark(2, column, "settled");
    g.mark(3, column, "settled");
    g.mark(4, result, "idle");
  }
  for (let c = 0; c < n; c++) g.mark(4, c, "settled");
  frames.push(
    g.snap(
      `完了: ${ALIAS_DRAWS}回の抽選の出た回数は ${names.map((nm, i) => `${nm}=${counts[i]}`).join("・")}(期待 ${names.map((nm, i) => `${nm}=${(ALIAS_DRAWS * p[i]).toFixed(1)}`).join("・")})。回数が少ないのでばらつくが、表自体は p をぴったり表している。何回引いても乱数は2回だけで、1回あたり O(1)`,
    ),
  );
  return { frames, prob, alias, draws };
}

export const aliasMethodSteps = (): DPFrame[] => aliasRun().frames;

// ===========================================================================
// リザーバサンプリング(Algorithm R): 流れてくる n 個から、k 個を等確率で残す
// ===========================================================================

export const RESERVOIR_ITEMS = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];
export const RESERVOIR_K = 3;
export const RESERVOIR_SEED = 6;

export type ReservoirRun = {
  frames: DPFrame[];
  /** 各要素のあとの枠の中身(長さ = n)。 */
  slots: string[][];
  /** i 番目(0始まり)の要素で引いた j(i < k のときは null)。 */
  js: (number | null)[];
  /** 各要素のあとの置き換え先の枠(置き換えなし = null)。 */
  replaced: (number | null)[];
};

export function reservoirRun(): ReservoirRun {
  const items = RESERVOIR_ITEMS;
  const n = items.length;
  const k = RESERVOIR_K;
  const rng = makeRng(RESERVOIR_SEED);
  const g = makeGrid(n, 2 + k);
  const slots: string[][] = [];
  const js: (number | null)[] = [];
  const replaced: (number | null)[] = [];
  const frames: DPFrame[] = [
    g.snap(
      `長さが分からない流れ(ここでは ${n} 個: ${items.join("・")})から、${k} 個を等確率で残す(Algorithm R)。最初の ${k} 個は枠に入れ、i 番目(i > ${k})は 0〜i−1 の乱数 j を引いて、j < ${k} なら枠 j の中身と入れ替える。行 = 要素が流れた順、列 = 要素・乱数 j・${k}つの枠(固定シード ${RESERVOIR_SEED})`,
    ),
  ];
  const reservoir: string[] = [];
  for (let i = 0; i < n; i++) {
    const x = items[i];
    g.put(i, 0, x, "comparing");
    if (i < k) {
      g.put(i, 1, "–", "idle");
      for (let s = 0; s < k; s++) {
        const prev = i > 0 ? (slots[i - 1][s] ?? null) : null;
        if (s < i) g.put(i, 2 + s, prev, "idle");
      }
      reservoir.push(x);
      g.put(i, 2 + i, x, "pivot");
      js.push(null);
      replaced.push(i);
      frames.push(g.snap(`${i + 1}個目 ${x}: まだ枠が空いている(${i + 1}/${k})ので、そのまま枠${i}に入れる`));
    } else {
      const j = Math.floor(rng() * (i + 1));
      js.push(j);
      g.put(i, 1, j, "comparing");
      for (let s = 0; s < k; s++) g.put(i, 2 + s, reservoir[s], "idle");
      frames.push(
        g.snap(
          `${i + 1}個目 ${x}: 0〜${i} の乱数 j = ${j} を引く。j < ${k} のときだけ入れ替える(その確率は ${k}/${i + 1} = ${(k / (i + 1)).toFixed(2)})。${j < k ? `j=${j} < ${k} なので枠${j}の ${reservoir[j]} を ${x} に置き換える` : `j=${j} ≥ ${k} なので ${x} は捨てる`}`,
        ),
      );
      if (j < k) {
        const evicted = reservoir[j];
        reservoir[j] = x;
        g.put(i, 2 + j, x, "pivot");
        replaced.push(j);
        frames.push(g.snap(`枠${j} の ${evicted} を ${x} に置き換えた。ほかの枠はそのまま`));
      } else {
        g.mark(i, 0, "swapping");
        replaced.push(null);
        frames.push(g.snap(`${x} は捨てた(取り消し線)。枠はそのまま: ${reservoir.join("・")}`));
      }
    }
    slots.push([...reservoir]);
    // 次の行へ進む前に、この行の注目を外す(捨てた要素だけ取り消し線のまま残す)
    const slot = replaced[i];
    g.mark(i, 0, i >= k && slot === null ? "swapping" : "idle");
    g.mark(i, 1, "idle");
    if (slot !== null) g.mark(i, 2 + slot, "idle");
  }
  for (let s = 0; s < k; s++) g.mark(n - 1, 2 + s, "settled");
  frames.push(
    g.snap(
      `完了: 最後の枠は ${reservoir.join("・")}。どの要素も、最後まで残る確率は ちょうど k/n = ${k}/${n}(i 番目が入る確率 k/i × その後に追い出されない確率の積が約分されて、全員が同じになる)`,
    ),
  );
  return { frames, slots, js, replaced };
}

export const reservoirSamplingSteps = (): DPFrame[] => reservoirRun().frames;

// ===========================================================================
// 登録(dp-visualizers.ts がまとめて取り込む)
// ===========================================================================

export const NUMBER_TABLE_VISUALIZERS: Record<string, () => DPFrame[]> = {
  "sieve-of-eratosthenes": sieveOfEratosthenesSteps,
  "segmented-sieve": segmentedSieveSteps,
  "sos-dp": sosDpSteps,
  manacher: manacherSteps,
  "alias-method": aliasMethodSteps,
  "reservoir-sampling": reservoirSamplingSteps,
};

const SIEVE_ROW_HEADERS = range(Math.ceil(SIEVE_N / SIEVE_COLS)).map((r) => `${r * SIEVE_COLS} +`);

export const NUMBER_TABLE_META: Record<string, DPTableMeta> = {
  "sieve-of-eratosthenes": {
    chips: [`2〜${SIEVE_N}`, `√${SIEVE_N} ≒ ${Math.sqrt(SIEVE_N).toFixed(2)} 以下の素数で篩う`, "各素数 p は p² から p ずつ消す", "表は 1 行に 10 個"],
    cornerLabel: "行 + 列",
    rowHeaders: SIEVE_ROW_HEADERS,
    colHeaders: range(SIEVE_COLS).map((c) => String(c + 1)),
    compact: true,
    swappingLabel: "消した合成数(取り消し線)",
  },
  "segmented-sieve": {
    chips: [`区間 [${SEG_L}, ${SEG_R}]`, `√${SEG_R} = ${SEG_BASE_MAX} 以下の素数を先に求める`, "各素数 p は max(p², ⌈L/p⌉×p) から p ずつ消す"],
    cornerLabel: "基準 + 列",
    rowHeaders: ["0 + (基礎)", ...range(Math.ceil((SEG_R - SEG_L + 1) / SEG_COLS)).map((r) => `${SEG_L - 1 + r * SEG_COLS} +`)],
    colHeaders: range(SEG_COLS).map((c) => String(c + 1)),
    compact: true,
    swappingLabel: "消した合成数(取り消し線)",
  },
  "sos-dp": {
    chips: [`${SOS_BITS}ビット(8マスク)`, `入力 a = [${SOS_INPUT.join(", ")}]`, "f[S] = Σ(T ⊆ S) a[T]", "各ビットで f[S] += f[S xor bit](bit が立つ S だけ)"],
    cornerLabel: "段 \\ マスク S",
    rowHeaders: ["入力 a[S]", ...range(SOS_BITS).map((i) => `ビット${i}の後`)],
    colHeaders: range(1 << SOS_BITS).map((m) => m.toString(2).padStart(SOS_BITS, "0")),
    compact: true,
  },
  manacher: {
    chips: [`文字列 "${MANACHER_TEXT}"`, `区切りを入れた T = "${manacherTransform(MANACHER_TEXT)}"`, "P[i] = i を中心とする回文の半径", "C = 右端が最も右の回文の中心・R = その右端"],
    cornerLabel: "行 \\ 位置 i",
    rowHeaders: ["T[i]", "鏡像 i′", "初期 P", "P[i]", "C", "R"],
    colHeaders: range(manacherTransform(MANACHER_TEXT).length).map(String),
    compact: true,
  },
  "alias-method": {
    chips: [`確率 p = ${ALIAS_PROBABILITIES.map(f2).join(", ")}`, `結果 ${ALIAS_NAMES.join("・")}(${ALIAS_PROBABILITIES.length}個)`, "構築: 足りない列に余りを分ける(Vose)", `抽選デモ ${ALIAS_DRAWS}回(固定シード ${ALIAS_SEED})`],
    cornerLabel: "行 \\ 列",
    rowHeaders: ["確率 p", "n·p(残り)", "prob(自分)", "alias(別名)", "出た回数"],
    colHeaders: ALIAS_NAMES,
    compact: true,
  },
  "reservoir-sampling": {
    chips: [`流れ ${RESERVOIR_ITEMS.length}個(${RESERVOIR_ITEMS.join("")})`, `枠 k=${RESERVOIR_K}`, `固定シード ${RESERVOIR_SEED}`, "i 番目は j ∈ [0, i−1] を引き、j < k なら枠 j と入れ替え"],
    cornerLabel: "流れた順 \\ 列",
    rowHeaders: RESERVOIR_ITEMS.map((_, i) => `${i + 1}個目`),
    colHeaders: ["要素", "乱数 j", ...range(RESERVOIR_K).map((s) => `枠${s}`)],
    swappingLabel: "捨てた要素(取り消し線)",
  },
};
