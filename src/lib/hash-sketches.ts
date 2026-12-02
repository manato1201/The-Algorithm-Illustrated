import type { StateColorKey } from "./design-tokens.ts";
import { fmt } from "./figure-common.ts";
import { fmix32, fnv1a, topBits, type HashFrame, type HashKey, type HashMeta, type HashRow } from "./hash.ts";

/**
 * hash 型のうち、確率的なスケッチ 3 件(Count-Min Sketch・HyperLogLog・SimHash)。
 * どれも固定の入力・固定のハッシュで、実際の計算を 1 歩ずつフレームにする。
 * ※ 相対importに拡張子(.ts)を付けているのは、Node の型除去実行(scripts/*.mjs)からも直接読めるようにするため。
 */

// ---------------------------------------------------------------------------
// Count-Min Sketch: d 行 × w 列のカウンタ。追加は各行 1 つを +1、問い合わせは d 個の最小値
// ---------------------------------------------------------------------------

export const CMS_WIDTH = 7;
/** 行 r のハッシュ関数は h_r(x) = (a·x + b) mod w。 */
export const CMS_COEFFS: readonly (readonly [number, number])[] = [
  [1, 0],
  [3, 5],
  [4, 6],
];
export const CMS_DEPTH = CMS_COEFFS.length;
/** 流れてくる要素(3 は 3 回・7 は 2 回)。15 と 22 は、3 行すべてで同じカウンタに当たるように選んである。 */
export const CMS_STREAM = [3, 7, 3, 15, 3, 7, 22];
/** 問い合わせ。99 は一度も流れていないが、15・22 と 3 行とも同じカウンタに当たる。 */
export const CMS_QUERIES = [3, 7, 15, 22, 99];

export const cmsColumn = (row: number, x: number): number => (CMS_COEFFS[row][0] * x + CMS_COEFFS[row][1]) % CMS_WIDTH;
const cmsColumns = (x: number): number[] => CMS_COEFFS.map((_, r) => cmsColumn(r, x));
const cmsRowLabel = (r: number): string => {
  const [a, b] = CMS_COEFFS[r];
  return `行 ${r}  h${r}(x) = ${a === 1 ? "" : a}x${b ? ` + ${b}` : ""} mod ${CMS_WIDTH}`;
};

export type CmsRun = {
  frames: HashFrame[];
  /** table[row][col]。 */
  table: number[][];
  /** 問い合わせごとの、推定値(d 個の最小)と真の回数。 */
  answers: { item: number; estimate: number; truth: number }[];
};

export function countMinSketchRun(): CmsRun {
  const table: number[][] = Array.from({ length: CMS_DEPTH }, () => Array(CMS_WIDTH).fill(0));
  const truth = new Map<number, number>();
  const keyState: StateColorKey[] = [...CMS_STREAM, ...CMS_QUERIES].map(() => "idle");
  const keyNote: (string | undefined)[] = [...CMS_STREAM.map(() => "流入"), ...CMS_QUERIES.map(() => "問い合わせ")];
  const rows = (marks: Partial<Record<string, { state: StateColorKey; note?: string }>> = {}): HashRow[] =>
    table.map((counters, r) => ({
      id: `r${r}`,
      label: cmsRowLabel(r),
      slots: counters.map((v, c) => {
        const mark = marks[`${r}:${c}`];
        return { value: v, state: mark?.state ?? (v > 0 ? "settled" : "idle"), note: mark?.note };
      }),
    }));
  const keys = (active = -1, cols: number[] = [], stateAt: (r: number) => StateColorKey = () => "pivot"): HashKey[] =>
    [...CMS_STREAM.map((x) => String(x)), ...CMS_QUERIES.map((x) => `${x} ?`)].map((key, i) => ({
      id: `k${i}`,
      key,
      state: keyState[i],
      note: keyNote[i],
      targets: i === active ? cols.map((c, r) => ({ row: `r${r}`, index: c, state: stateAt(r) })) : undefined,
    }));

  const frames: HashFrame[] = [
    {
      description: `${CMS_DEPTH} 行 × ${CMS_WIDTH} 列のカウンタをすべて 0 にする。流れてくる要素ごとに、各行のハッシュ関数が指す列のカウンタを 1 つずつ +1 する(要素そのものは覚えない)`,
      rows: rows(),
      keys: keys(),
      links: [],
      readout: [
        { label: "d × w", value: `${CMS_DEPTH} × ${CMS_WIDTH}` },
        { label: "流れる要素", value: String(CMS_STREAM.length) },
        { label: "問い合わせ", value: CMS_QUERIES.join("・") },
      ],
    },
  ];

  CMS_STREAM.forEach((item, ki) => {
    const cols = cmsColumns(item);
    truth.set(item, (truth.get(item) ?? 0) + 1);
    keyState[ki] = "pivot";
    keyNote[ki] = `列 ${cols.join(",")}`;
    const look: Record<string, { state: StateColorKey; note: string }> = {};
    cols.forEach((c, r) => {
      look[`${r}:${c}`] = { state: "pivot", note: `h${r}` };
    });
    frames.push({
      description: `要素 ${item} が流れてきた。各行のハッシュ関数が指す列は ${cols.map((c, r) => `行${r}→列${c}`).join("・")}`,
      rows: rows(look),
      keys: keys(ki, cols),
      links: [],
      readout: cols.map((c, r) => ({ label: `h${r}(${item})`, value: `${CMS_COEFFS[r][0]}×${item}${CMS_COEFFS[r][1] ? `+${CMS_COEFFS[r][1]}` : ""} mod ${CMS_WIDTH} = ${c}` })),
    });
    const before = cols.map((c, r) => table[r][c]);
    cols.forEach((c, r) => {
      table[r][c] += 1;
    });
    const bumped: Record<string, { state: StateColorKey; note: string }> = {};
    cols.forEach((c, r) => {
      bumped[`${r}:${c}`] = { state: "swapping", note: `${before[r]}→${table[r][c]}` };
    });
    keyState[ki] = "settled";
    // このカウンタに、同じ要素の前回までの分(truth−1)より多く入っていれば、ほかの要素が足した分がある
    const shared = cols.filter((_, r) => before[r] > truth.get(item)! - 1).length;
    frames.push({
      description: `${CMS_DEPTH} つのカウンタを +1 する(${before.map((v, r) => `${v}→${table[r][cols[r]]}`).join("・")})。${shared > 0 ? `そのうち ${shared} 個は、ほかの要素が足した分をすでに含んでいる(どの要素が足したかは残らない)` : "どのカウンタも、ほかの要素とは共有していない"}`,
      rows: rows(bumped),
      keys: keys(ki, cols, () => "swapping"),
      links: [],
      readout: [
        { label: "全カウンタの合計", value: `${table.flat().reduce((s, v) => s + v, 0)}(= d × 追加数 ${CMS_DEPTH} × ${ki + 1})` },
        { label: "追加した回数", value: String(ki + 1) },
      ],
    });
  });

  const answers: CmsRun["answers"] = [];
  CMS_QUERIES.forEach((item, qi) => {
    const ki = CMS_STREAM.length + qi;
    const cols = cmsColumns(item);
    const values = cols.map((c, r) => table[r][c]);
    const estimate = Math.min(...values);
    const real = truth.get(item) ?? 0;
    answers.push({ item, estimate, truth: real });
    keyState[ki] = "comparing";
    keyNote[ki] = `列 ${cols.join(",")}`;
    const look: Record<string, { state: StateColorKey; note: string }> = {};
    cols.forEach((c, r) => {
      look[`${r}:${c}`] = { state: "comparing", note: `h${r}` };
    });
    frames.push({
      description: `要素 ${item} の回数を問い合わせる。各行の ${cols.map((c, r) => `行${r}の列${c}`).join("・")} を読む → ${values.join("・")}`,
      rows: rows(look),
      keys: keys(ki, cols, () => "comparing"),
      links: [],
      readout: values.map((v, r) => ({ label: `行${r} 列${cols[r]}`, value: String(v) })),
    });
    const minRow = values.indexOf(estimate);
    const res: Record<string, { state: StateColorKey; note: string }> = {};
    cols.forEach((c, r) => {
      res[`${r}:${c}`] = r === minRow ? { state: "settled", note: "最小" } : { state: "comparing", note: String(values[r]) };
    });
    const over = estimate - real;
    keyState[ki] = over > 0 ? "swapping" : "settled";
    keyNote[ki] = `推定${estimate} 真${real}`;
    frames.push({
      description:
        over === 0
          ? `最小値 ${estimate} が推定の回数。真の回数 ${real} と一致した`
          : `最小値 ${estimate} が推定の回数。真の回数は ${real} なので ${over} 過大評価(ほかの要素が同じカウンタを足している。${real === 0 ? "一度も流れていない要素でも、3 行すべてが衝突すれば 0 でなくなる" : "過小評価は起きない"})`,
      rows: rows(res),
      keys: keys(ki, cols, () => "settled"),
      links: [],
      readout: [
        { label: "推定(最小)", value: String(estimate) },
        { label: "真の回数", value: String(real) },
        { label: "ずれ", value: over === 0 ? "0" : `+${over}` },
      ],
    });
  });

  const overAll = answers.filter((a) => a.estimate > a.truth).length;
  frames.push({
    description: `終了。${answers.length} 件の問い合わせのうち ${overAll} 件が過大評価で、過小評価は 0 件。推定は常に真の回数以上(カウンタは足すだけで減らないため)。行を増やすほど、全行が衝突する確率は下がる`,
    rows: rows(),
    keys: keys(),
    links: [],
    readout: answers.map((a) => ({ label: `要素 ${a.item}`, value: `推定 ${a.estimate} / 真 ${a.truth}` })),
  });
  return { frames, table, answers };
}

export const countMinSketchSteps = (): HashFrame[] => countMinSketchRun().frames;

// ---------------------------------------------------------------------------
// HyperLogLog: m = 2^p 個のレジスタ。ハッシュの上位 p ビットで選び、残りの先頭の 1 の位置(ρ)の最大値を持つ
// ---------------------------------------------------------------------------

export const HLL_P = 4;
export const HLL_M = 1 << HLL_P;
export const HLL_DISTINCT = 12;
/** 流れるのは 12 個の相異なる要素に、2 個の重複(同じ要素を 2 回目に見ても、レジスタは変わらない)を足した 14 個。 */
export const HLL_DUPLICATES = [2, 7];
export const HLL_ITEMS = Array.from({ length: HLL_DISTINCT }, (_, i) => `user-${i + 1}`);
export const HLL_STREAM = [...HLL_ITEMS, ...HLL_DUPLICATES.map((i) => HLL_ITEMS[i])];
/** 図に出すハッシュのビット数(上位 p ビット + 残り)。 */
export const HLL_SHOWN_BITS = 16;

export const hllHash = (item: string): number => fmix32(fnv1a(item));
/** 標準の定数 α_m(m = 16・32・64 は表の値、それ以上は 0.7213 / (1 + 1.079/m))。 */
export function hllAlpha(m: number): number {
  if (m === 16) return 0.673;
  if (m === 32) return 0.697;
  if (m === 64) return 0.709;
  return 0.7213 / (1 + 1.079 / m);
}
/** ハッシュ → レジスタ番号と ρ(上位 p ビットを除いた残りで、左から数えて最初の 1 の位置。1 始まり)。 */
export function hllSplit(hash: number, p = HLL_P): { index: number; rho: number } {
  const rest = (hash << p) >>> 0;
  return { index: hash >>> (32 - p), rho: Math.min(Math.clz32(rest), 32 - p) + 1 };
}

export type HllRun = {
  frames: HashFrame[];
  registers: number[];
  raw: number;
  zeros: number;
  estimate: number;
  corrected: boolean;
};

export function hyperLogLogRun(): HllRun {
  const m = HLL_M;
  const regs: number[] = Array(m).fill(0);
  const keyState: StateColorKey[] = HLL_STREAM.map(() => "idle");
  const keyNote: (string | undefined)[] = HLL_STREAM.map((_, i) => (i >= HLL_DISTINCT ? "重複" : undefined));
  let bits: number[] | null = null;
  let rhoPos = -1;
  const rows = (
    regMarks: Partial<Record<number, { state: StateColorKey; note?: string }>> = {},
    hashState: "none" | "show" = "none",
  ): HashRow[] => [
    {
      id: "hash",
      label: `ハッシュ上位 ${HLL_SHOWN_BITS} ビット(左 ${HLL_P} = 番号)`,
      slots: Array.from({ length: HLL_SHOWN_BITS }, (_, i) => {
        if (hashState === "none" || !bits) return { value: null, state: "idle" as StateColorKey };
        const state: StateColorKey = i < HLL_P ? "pivot" : i === HLL_P + rhoPos - 1 ? "swapping" : "idle";
        const note = i < HLL_P ? (i === 0 ? "番号" : undefined) : i === HLL_P + rhoPos - 1 ? `ρ=${rhoPos}` : undefined;
        return { value: bits[i], state, note };
      }),
    },
    {
      id: "reg",
      label: `レジスタ M[0..${m - 1}](最大の ρ)`,
      slots: regs.map((v, j) => ({ value: v, state: regMarks[j]?.state ?? (v > 0 ? "settled" : "idle"), note: regMarks[j]?.note })),
    },
  ];
  const keys = (active = -1, index = -1, state: StateColorKey = "pivot"): HashKey[] =>
    HLL_STREAM.map((item, i) => ({
      id: `k${i}`,
      key: item,
      state: keyState[i],
      note: keyNote[i],
      targets: i === active ? [{ row: "reg", index, state }] : undefined,
    }));

  const frames: HashFrame[] = [
    {
      description: `${m} 個のレジスタ(p=${HLL_P} → m=2^${HLL_P})をすべて 0 にする。${HLL_STREAM.length} 個の要素(相異なるものは ${HLL_DISTINCT} 個、重複 ${HLL_DUPLICATES.length} 個)を流し、各要素の 32 ビットのハッシュで 1 つのレジスタを選ぶ`,
      rows: rows(),
      keys: keys(),
      links: [],
      readout: [
        { label: "m", value: `2^${HLL_P} = ${m}` },
        { label: "流れる要素", value: `${HLL_STREAM.length}(相異なる ${HLL_DISTINCT})` },
        { label: "α_m", value: String(fmt(hllAlpha(m), 4)) },
      ],
    },
  ];

  const seen = new Set<string>();
  HLL_STREAM.forEach((item, ki) => {
    const hash = hllHash(item);
    const { index, rho } = hllSplit(hash);
    bits = topBits(hash, HLL_SHOWN_BITS);
    rhoPos = rho;
    const dup = seen.has(item);
    seen.add(item);
    keyState[ki] = "pivot";
    keyNote[ki] = `M[${index}] ρ=${rho}`;
    const hashText = `${bits.slice(0, HLL_P).join("")}|${bits.slice(HLL_P).join("")}`;
    frames.push({
      description: `「${item}」${dup ? "(2 回目)" : ""}のハッシュの上位 ${HLL_P} ビット ${bits.slice(0, HLL_P).join("")} = ${index} なのでレジスタ M[${index}] を使う。残りの先頭の 1 は ${rho} 番目 → ρ = ${rho}`,
      rows: rows({ [index]: { state: "pivot", note: `ρ=${rho}` } }, "show"),
      keys: keys(ki, index),
      links: [],
      readout: [
        { label: "ハッシュの上位", value: hashText },
        { label: "レジスタ番号", value: String(index) },
        { label: "ρ", value: String(rho) },
      ],
    });
    const old = regs[index];
    const updated = rho > old;
    if (updated) regs[index] = rho;
    keyState[ki] = "settled";
    frames.push({
      description: updated
        ? `ρ=${rho} は M[${index}]=${old} より大きい → M[${index}] を ${rho} に更新(レジスタは最大値だけを持つ)`
        : `ρ=${rho} は M[${index}]=${old} 以下 → 変えない${dup ? "(同じ要素を見ても、レジスタは動かない)" : "(最大値だけを持つので、小さい ρ は捨てる)"}`,
      rows: rows({ [index]: updated ? { state: "swapping", note: `${old}→${rho}` } : { state: "comparing", note: `${old}≧${rho}` } }, "show"),
      keys: keys(ki, index, updated ? "swapping" : "comparing"),
      links: [],
      readout: [
        { label: `M[${index}]`, value: updated ? `${old} → ${rho}` : `${old}(そのまま)` },
        { label: "0 のレジスタ", value: `${regs.filter((v) => v === 0).length} / ${m}` },
      ],
    });
  });

  bits = null;
  const sum = regs.reduce((s, v) => s + 2 ** -v, 0);
  const alpha = hllAlpha(m);
  const raw = (alpha * m * m) / sum;
  const zeros = regs.filter((v) => v === 0).length;
  const histogram: string[] = [];
  for (let v = 0; v <= Math.max(...regs); v++) {
    const count = regs.filter((r) => r === v).length;
    if (count > 0) histogram.push(`${v}×${count}`);
  }
  frames.push({
    description: `全部流し終えた。レジスタの調和平均から素の推定を出す: E = α·m² / Σ 2^(−M[j]) = ${fmt(alpha, 3)} × ${m}² / ${fmt(sum, 4)} = ${fmt(raw, 2)}`,
    rows: rows(Object.fromEntries(regs.map((_, j) => [j, { state: "settled" as StateColorKey }]))),
    keys: keys(),
    links: [],
    readout: [
      { label: "レジスタの値(値×個数)", value: histogram.join("  ") },
      { label: "Σ 2^(−M[j])", value: fmt(sum, 4) },
      { label: "素の推定 E", value: fmt(raw, 2) },
    ],
  });
  const small = raw <= 2.5 * m && zeros > 0;
  const estimate = small ? m * Math.log(m / zeros) : raw;
  const err = ((estimate - HLL_DISTINCT) / HLL_DISTINCT) * 100;
  frames.push({
    description: small
      ? `E = ${fmt(raw, 2)} は 2.5m = ${2.5 * m} 以下の小さな範囲で、0 のレジスタが ${zeros} 個ある → 線形カウンティング m·ln(m/V) = ${m}·ln(${m}/${zeros}) = ${fmt(estimate, 2)} に切り替える。真の相異なる数 ${HLL_DISTINCT} に対して誤差 ${err >= 0 ? "+" : ""}${fmt(err, 1)}%`
      : `E = ${fmt(raw, 2)} は 2.5m = ${2.5 * m} を超えるので、素の推定をそのまま使う。真の相異なる数 ${HLL_DISTINCT} に対して誤差 ${err >= 0 ? "+" : ""}${fmt(err, 1)}%`,
    rows: rows(Object.fromEntries(regs.map((_, j) => [j, { state: "settled" as StateColorKey }]))),
    keys: keys(),
    links: [],
    readout: [
      { label: "素の推定 E", value: fmt(raw, 2) },
      { label: "0 のレジスタ V", value: String(zeros) },
      { label: small ? "線形カウンティング" : "採用した推定", value: fmt(estimate, 2) },
      { label: "真の相異なる数", value: String(HLL_DISTINCT) },
    ],
  });
  return { frames, registers: regs, raw, zeros, estimate, corrected: small };
}

export const hyperLogLogSteps = (): HashFrame[] => hyperLogLogRun().frames;

// ---------------------------------------------------------------------------
// SimHash: 語ごとの 16 ビットのハッシュを、重み付きで足して符号をとる。指紋のハミング距離が文書の近さ
// ---------------------------------------------------------------------------

export const SIMHASH_BITS = 16;
export type SimhashDoc = { id: "A" | "B" | "C"; name: string; tokens: readonly (readonly [string, number])[] };
export const SIMHASH_DOCS: readonly SimhashDoc[] = [
  { id: "A", name: "文書 A", tokens: [["graph", 3], ["sort", 2], ["tree", 1], ["search", 2]] },
  { id: "B", name: "文書 B(A と 1 語だけ違う)", tokens: [["graph", 3], ["sort", 2], ["heap", 1], ["search", 2]] },
  { id: "C", name: "文書 C(別の話題)", tokens: [["shader", 3], ["mesh", 2], ["texture", 1], ["light", 2]] },
];

/** 語の 16 ビットのハッシュ(FNV-1a を混ぜた 32 ビットの上位 16 ビット)。左のビットが先頭。 */
export const simhashTokenBits = (token: string): number[] => topBits(fmix32(fnv1a(token)), SIMHASH_BITS);

/** 文書のビットごとの重み付き合計(1 のビットは +重み、0 のビットは −重み)。 */
export function simhashSums(tokens: SimhashDoc["tokens"]): number[] {
  const sums = Array<number>(SIMHASH_BITS).fill(0);
  for (const [token, weight] of tokens) simhashTokenBits(token).forEach((bit, b) => (sums[b] += bit === 1 ? weight : -weight));
  return sums;
}
/** 合計が正のビットだけ 1(0 になったビットは 0 とする)。 */
export const simhashFingerprint = (sums: readonly number[]): number[] => sums.map((s) => (s > 0 ? 1 : 0));
export const hamming = (a: readonly number[], b: readonly number[]): number => a.filter((v, i) => v !== b[i]).length;

export type SimhashRun = {
  frames: HashFrame[];
  sums: Record<string, number[]>;
  fingerprints: Record<string, number[]>;
  distances: { AB: number; AC: number };
};

export function simhashRun(): SimhashRun {
  const tokenList = [...new Map(SIMHASH_DOCS.flatMap((d) => d.tokens.map(([t]) => [t, t] as const))).keys()];
  const sums: Record<string, number[]> = {};
  const fps: Record<string, number[]> = {};
  const keyState = new Map<string, StateColorKey>(tokenList.map((t) => [t, "idle"]));
  const keyNote = (token: string): string =>
    SIMHASH_DOCS.filter((d) => d.tokens.some(([t]) => t === token))
      .map((d) => `${d.id}:${d.tokens.find(([t]) => t === token)![1]}`)
      .join(" ");
  let tokRow: HashRow["slots"] = Array.from({ length: SIMHASH_BITS }, () => ({ value: null, state: "idle" as StateColorKey }));
  let tokLabel = "いまの語のハッシュ";
  let sumRow: HashRow["slots"] = Array.from({ length: SIMHASH_BITS }, () => ({ value: null, state: "idle" as StateColorKey }));
  const bitRow = (id: string): HashRow["slots"] =>
    fps[id]
      ? fps[id].map((b, i) => {
          const diff = id !== "A" && fps.A && fps.A[i] !== b;
          return { value: b, state: diff ? ("swapping" as StateColorKey) : b === 1 ? "settled" : "idle", note: diff ? "≠A" : undefined };
        })
      : Array.from({ length: SIMHASH_BITS }, () => ({ value: null, state: "idle" as StateColorKey }));
  const rows = (): HashRow[] => [
    { id: "tok", label: tokLabel, slots: tokRow },
    { id: "sum", label: "重み付き合計(正 → 1)", slots: sumRow },
    { id: "fpA", label: "指紋 A", slots: bitRow("A") },
    { id: "fpB", label: "指紋 B(1 語だけ違う)", slots: bitRow("B") },
    { id: "fpC", label: "指紋 C(別の話題)", slots: bitRow("C") },
  ];
  const keys = (): HashKey[] =>
    tokenList.map((t) => ({ id: `t-${t}`, key: t, state: keyState.get(t) ?? "idle", note: keyNote(t) }));
  const resetKeys = (doc: SimhashDoc) => {
    for (const t of tokenList) keyState.set(t, doc.tokens.some(([x]) => x === t) ? "comparing" : "idle");
  };

  const frames: HashFrame[] = [
    {
      description: `文書を重み付きの語に分け、語ごとの ${SIMHASH_BITS} ビットのハッシュを、ビットごとに「1 なら +重み、0 なら −重み」で足す。合計の符号が指紋のビット。近い文書は指紋も近い(ハミング距離が小さい)`,
      rows: rows(),
      keys: keys(),
      links: [],
      readout: [
        { label: "指紋のビット数", value: String(SIMHASH_BITS) },
        { label: "文書", value: SIMHASH_DOCS.map((d) => `${d.id}(${d.tokens.map(([t, w]) => `${t}:${w}`).join(" ")})`).join(" / ") },
      ],
    },
  ];

  for (const doc of SIMHASH_DOCS) {
    resetKeys(doc);
    const running = Array<number>(SIMHASH_BITS).fill(0);
    sumRow = Array.from({ length: SIMHASH_BITS }, () => ({ value: 0, state: "idle" as StateColorKey }));
    for (const [token, weight] of doc.tokens) {
      const tb = simhashTokenBits(token);
      tb.forEach((bit, b) => (running[b] += bit === 1 ? weight : -weight));
      keyState.set(token, "pivot");
      tokLabel = `語「${token}」(重み ${weight})のハッシュ`;
      tokRow = tb.map((bit) => ({ value: bit, state: bit === 1 ? ("comparing" as StateColorKey) : "idle", note: bit === 1 ? `+${weight}` : `−${weight}` }));
      sumRow = running.map((v) => ({ value: v, state: "pivot" as StateColorKey }));
      frames.push({
        description: `${doc.name}: 語「${token}」(重み ${weight})のハッシュ ${tb.join("")}。1 のビットに +${weight}、0 のビットに −${weight} を足す`,
        rows: rows(),
        keys: keys(),
        links: [],
        readout: [
          { label: "語のハッシュ", value: tb.join("") },
          { label: "合計(ここまで)", value: running.join(" ") },
        ],
      });
      keyState.set(token, "settled");
    }
    sums[doc.id] = running;
    fps[doc.id] = simhashFingerprint(running);
    tokRow = Array.from({ length: SIMHASH_BITS }, () => ({ value: null, state: "idle" as StateColorKey }));
    tokLabel = "いまの語のハッシュ";
    sumRow = running.map((v) => ({ value: v, state: v > 0 ? ("settled" as StateColorKey) : "idle", note: v > 0 ? "→1" : "→0" }));
    const dist = doc.id === "A" ? null : hamming(fps.A, fps[doc.id]);
    frames.push({
      description:
        dist === null
          ? `${doc.name}の指紋 = 合計の符号 → ${fps[doc.id].join("")}`
          : `${doc.name}の指紋 ${fps[doc.id].join("")}。A の指紋 ${fps.A.join("")} と違うビットは ${dist} 個 → ハミング距離 ${dist}(${SIMHASH_BITS} ビット中)`,
      rows: rows(),
      keys: keys(),
      links: [],
      readout:
        dist === null
          ? [
              { label: "合計", value: running.join(" ") },
              { label: "指紋 A", value: fps.A.join("") },
            ]
          : [
              { label: "指紋 A", value: fps.A.join("") },
              { label: `指紋 ${doc.id}`, value: fps[doc.id].join("") },
              { label: `ハミング距離 d(A,${doc.id})`, value: `${dist} / ${SIMHASH_BITS}` },
            ],
    });
  }

  const distances = { AB: hamming(fps.A, fps.B), AC: hamming(fps.A, fps.C) };
  for (const t of tokenList) keyState.set(t, "settled");
  frames.push({
    description: `終了。1 語だけ違う B は A とのハミング距離が ${distances.AB}、別の話題の C は ${distances.AC}(無関係な 16 ビットなら平均 ${SIMHASH_BITS / 2})。距離が小さいほど文書の内容が近いので、全文を比べずに近い文書を探せる`,
    rows: rows(),
    keys: keys(),
    links: [],
    readout: [
      { label: "d(A, B)", value: `${distances.AB} / ${SIMHASH_BITS}` },
      { label: "d(A, C)", value: `${distances.AC} / ${SIMHASH_BITS}` },
    ],
  });
  return { frames, sums, fingerprints: fps, distances };
}

export const simhashSteps = (): HashFrame[] => simhashRun().frames;

// ---------------------------------------------------------------------------

export const SKETCH_HASH: Record<string, () => HashFrame[]> = {
  "count-min-sketch": countMinSketchSteps,
  hyperloglog: hyperLogLogSteps,
  simhash: simhashSteps,
};

export const SKETCH_HASH_META: Record<string, HashMeta> = {
  "count-min-sketch": {
    chips: [`d × w = ${CMS_DEPTH} × ${CMS_WIDTH}`, "h_r(x) = (a·x + b) mod w", `流れる要素 ${CMS_STREAM.length} 個`, `問い合わせ ${CMS_QUERIES.length} 個`],
    keysTitle: "要素",
    legend: [
      { key: "pivot", label: "追加する要素のカウンタ(各行 1 つ)" },
      { key: "swapping", label: "+1 したカウンタ・過大評価の要素" },
      { key: "comparing", label: "問い合わせで読むカウンタ" },
      { key: "settled", label: "推定に採った最小のカウンタ・使用済み" },
    ],
  },
  hyperloglog: {
    chips: [`m = 2^${HLL_P} = ${HLL_M}`, "32 ビットのハッシュ(FNV-1a + 混ぜ)", `相異なる ${HLL_DISTINCT} 個 + 重複 ${HLL_DUPLICATES.length} 個`, `α = ${hllAlpha(HLL_M)}`, "小さな範囲は線形カウンティング"],
    keysTitle: "流れる要素",
    legend: [
      { key: "pivot", label: "レジスタ番号に使う上位ビット・選んだレジスタ" },
      { key: "swapping", label: "ρ(最初の 1 の位置)・更新したレジスタ" },
      { key: "comparing", label: "更新しなかったレジスタ(ρ ≦ 現在の値)" },
      { key: "settled", label: "0 でないレジスタ・処理済みの要素" },
    ],
  },
  simhash: {
    chips: [`${SIMHASH_BITS} ビットの指紋`, "語のハッシュ: FNV-1a + 混ぜの上位 16 ビット", "1 → +重み・0 → −重み", "文書 3 つ(A・B・C)"],
    keysTitle: "語",
    legend: [
      { key: "pivot", label: "いま足している語・合計" },
      { key: "comparing", label: "ハッシュのビット 1・この文書の語" },
      { key: "swapping", label: "A の指紋と違うビット" },
      { key: "settled", label: "指紋のビット 1・処理済みの語" },
    ],
  },
};
