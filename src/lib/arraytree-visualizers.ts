import type { StateColorKey } from "./design-tokens.ts";
import { lowbit, type ArrayTreeEdge, type ArrayTreeFrame, type ArrayTreeMeta } from "./arraytree.ts";

import { INVERSION_ARRAYTREE, INVERSION_ARRAYTREE_META } from "./arraytree-inversion.ts";

export type { ArrayTreeFrame, ArrayTreeMeta } from "./arraytree.ts";
export * from "./arraytree-inversion.ts";

/**
 * 配列と暗黙の木の型(kind = "arraytree")のレジストリ。
 * ※ 相対importに拡張子(.ts)を付けているのは、Node の型除去実行(scripts/*.mjs)からも直接読めるようにするため。
 */

// ---------------------------------------------------------------------------
// 二分ヒープ(最小ヒープ): 7 個を追加(上へ)→ 全部を取り出す(下へ)
// ---------------------------------------------------------------------------

export const HEAP_INPUT = [5, 3, 8, 1, 9, 2, 7];

export type HeapRun = {
  frames: ArrayTreeFrame[];
  /** 各操作(追加 1 回・取り出し 1 回)が終わった直後のフレームの番号。ここではヒープの条件が成り立つ。 */
  stable: number[];
  extracted: number[];
};

const parentOf = (i: number) => (i - 1) >> 1;

export function binaryHeapRun(): HeapRun {
  const cap = HEAP_INPUT.length;
  const heap: number[] = [];
  const extracted: number[] = [];
  const frames: ArrayTreeFrame[] = [];
  const stable: number[] = [];
  const out = () => ({ id: "out", label: "取り出した順", values: [...extracted, ...Array(cap - extracted.length).fill(null)] });
  const push = (
    description: string,
    states: Partial<Record<number, StateColorKey>> = {},
    edges: ArrayTreeEdge[] = [],
    readout: ArrayTreeFrame["readout"] = [],
    outStates: Partial<Record<number, StateColorKey>> = {},
  ) => {
    frames.push({
      description,
      values: [...heap, ...Array(cap - heap.length).fill(null)],
      states,
      heapSize: heap.length,
      edges,
      path: [],
      rows: [{ ...out(), states: outStates }],
      readout: [{ label: "要素の数", value: `${heap.length}` }, ...readout],
    });
  };

  push(`空のヒープ。${HEAP_INPUT.join(", ")} を順に入れ、そのあと最小値を全部取り出す(最小ヒープ: 親 ≦ 子)`);

  for (const value of HEAP_INPUT) {
    heap.push(value);
    let i = heap.length - 1;
    push(`${value} を末尾(添字 ${i})に置く`, { [i]: "pivot" }, [], [{ label: "置いた位置", value: `[${i}]` }]);
    while (i > 0) {
      const p = parentOf(i);
      const swap = heap[i] < heap[p];
      push(
        `上へ: 添字 ${i} の ${heap[i]} と親(添字 ${p} = (${i}−1)/2)の ${heap[p]} を比べる → ${swap ? "子のほうが小さいので入れ替える" : "親 ≦ 子なので止まる"}`,
        { [i]: "comparing", [p]: "comparing" },
        [{ parent: p, child: i, state: "comparing" }],
        [{ label: "比べる", value: `[${i}]=${heap[i]} と 親[${p}]=${heap[p]}` }],
      );
      if (!swap) break;
      [heap[i], heap[p]] = [heap[p], heap[i]];
      push(`${heap[p]} を親の位置(添字 ${p})へ上げた`, { [i]: "swapping", [p]: "swapping" }, [{ parent: p, child: i, state: "swapping" }], [{ label: "入れ替え", value: `[${i}] ⇄ [${p}]` }]);
      i = p;
    }
    stable.push(frames.length);
    push(`${value} の追加が終わった。根(添字 0)は今の最小値 ${heap[0]}`, { 0: "settled" }, [], [{ label: "最小値(根)", value: String(heap[0]) }]);
  }

  while (heap.length > 0) {
    const min = heap[0];
    extracted.push(min);
    const last = heap.pop() as number;
    if (heap.length === 0) {
      push(`最後の ${min} を取り出す`, {}, [], [{ label: "取り出した", value: String(min) }], { [extracted.length - 1]: "settled" });
      break;
    }
    heap[0] = last;
    push(
      `最小値 ${min}(根)を取り出し、末尾にあった ${last} を根(添字 0)へ移す`,
      { 0: "swapping" },
      [],
      [
        { label: "取り出した", value: String(min) },
        { label: "根へ移した", value: String(last) },
      ],
      { [extracted.length - 1]: "settled" },
    );
    let i = 0;
    for (;;) {
      const l = 2 * i + 1;
      const r = 2 * i + 2;
      if (l >= heap.length) break;
      const c = r < heap.length && heap[r] < heap[l] ? r : l;
      const swap = heap[c] < heap[i];
      const states: Partial<Record<number, StateColorKey>> = { [i]: "comparing", [l]: "comparing" };
      const edges: ArrayTreeEdge[] = [{ parent: i, child: l, state: "comparing" }];
      if (r < heap.length) {
        states[r] = "comparing";
        edges.push({ parent: i, child: r, state: "comparing" });
      }
      push(
        `下へ: 添字 ${i} の ${heap[i]} と子(添字 ${l}${r < heap.length ? `・${r}` : ""} = 2i+1${r < heap.length ? "・2i+2" : ""})を比べる。小さいほうの子は ${heap[c]} → ${swap ? "入れ替える" : "親 ≦ 子なので止まる"}`,
        states,
        edges,
        [{ label: "小さいほうの子", value: `[${c}]=${heap[c]}` }],
      );
      if (!swap) break;
      [heap[i], heap[c]] = [heap[c], heap[i]];
      push(`${heap[c]} を子の位置(添字 ${c})へ下げた`, { [i]: "swapping", [c]: "swapping" }, [{ parent: i, child: c, state: "swapping" }], [{ label: "入れ替え", value: `[${i}] ⇄ [${c}]` }]);
      i = c;
    }
    stable.push(frames.length);
    push(`取り出しが終わった。根は次の最小値 ${heap[0]}`, { 0: "settled" }, [], [{ label: "最小値(根)", value: String(heap[0]) }]);
  }

  stable.push(frames.length);
  push(
    `全部取り出した。取り出した順 ${extracted.join(", ")} は小さい順になっている(ヒープソートと同じ)`,
    {},
    [],
    [{ label: "取り出した順", value: extracted.join(", ") }],
    Object.fromEntries(extracted.map((_, k) => [k, "settled" as StateColorKey])),
  );
  return { frames, stable, extracted };
}

export const binaryHeapSteps = (): ArrayTreeFrame[] => binaryHeapRun().frames;

// ---------------------------------------------------------------------------
// Fenwick 木(BIT): 8 個を 1 つずつ足して作る → 1 点を更新 → 区間の和を 2 つの累積和で求める
// ---------------------------------------------------------------------------

export const FENWICK_DATA = [3, 2, -1, 6, 5, 4, -3, 3];
/** 1 点の更新: a[FENWICK_UPDATE.index] に delta を足す(添字は 1 始まり)。 */
export const FENWICK_UPDATE = { index: 3, delta: 4 };
/** 区間 [l, r] の和 = 累積和(r) − 累積和(l−1)。 */
export const FENWICK_RANGE = { l: 3, r: 7 };

export type FenwickRun = {
  frames: ArrayTreeFrame[];
  tree: number[];
  data: number[];
  prefix: { upTo: number; sum: number }[];
  rangeSum: number;
};

export function fenwickRun(): FenwickRun {
  const n = FENWICK_DATA.length;
  const tree = Array(n + 1).fill(0);
  const data = Array(n).fill(0);
  const frames: ArrayTreeFrame[] = [];
  const pos = (i: number) => i - 1;
  const push = (description: string, states: Partial<Record<number, StateColorKey>>, path: number[], readout: ArrayTreeFrame["readout"], dataStates: Partial<Record<number, StateColorKey>> = {}) =>
    frames.push({
      description,
      values: tree.slice(1),
      states,
      edges: [],
      path: path.map(pos),
      rows: [{ id: "a", label: "元の a[i]", values: [...data], states: dataStates }],
      readout,
    });

  push(
    `T をすべて 0 にする。添字 i(1 始まり)の T[i] は、区間 (i − lowbit(i), i] の a の和を受け持つ(帯の幅)。a[1..${n}] = ${FENWICK_DATA.join(", ")} を 1 つずつ足していく`,
    {},
    [],
    [{ label: "lowbit(i)", value: "i & −i(一番下の 1 のビット)" }],
  );

  const update = (index: number, delta: number, label: string) => {
    data[index - 1] += delta;
    const path: number[] = [];
    for (let i = index; i <= n; i += lowbit(i)) {
      tree[i] += delta;
      path.push(i);
      const states: Partial<Record<number, StateColorKey>> = {};
      path.slice(0, -1).forEach((p) => {
        states[pos(p)] = "comparing";
      });
      states[pos(i)] = "swapping";
      const next = i + lowbit(i);
      push(
        `${label}: T[${i}] に ${delta} を足す(区間 (${i - lowbit(i)}, ${i}] が a[${index}] を含む)。次は i + lowbit(i) = ${i} + ${lowbit(i)} = ${next}${next > n ? `(${n} を超えたので終わり)` : ""}`,
        states,
        path,
        [
          { label: "i(2 進数)", value: `${i} (${i.toString(2).padStart(4, "0")})` },
          { label: "lowbit(i)", value: String(lowbit(i)) },
          { label: `T[${i}]`, value: String(tree[i]) },
        ],
        { [index - 1]: "pivot" },
      );
    }
  };

  FENWICK_DATA.forEach((v, k) => update(k + 1, v, `a[${k + 1}] = ${v} を足す`));
  push(`T ができた。どの T[i] も、受け持つ区間の a の和になっている`, Object.fromEntries(tree.slice(1).map((_, k) => [k, "settled" as StateColorKey])), [], [{ label: "T", value: tree.slice(1).join(", ") }]);

  const { index: ui, delta: ud } = FENWICK_UPDATE;
  update(ui, ud, `更新 a[${ui}] += ${ud}`);

  const prefix: FenwickRun["prefix"] = [];
  const query = (upTo: number, label: string) => {
    let sum = 0;
    const path: number[] = [];
    const terms: string[] = [];
    for (let i = upTo; i > 0; i -= lowbit(i)) {
      sum += tree[i];
      path.push(i);
      terms.push(`T[${i}]`);
      const states: Partial<Record<number, StateColorKey>> = {};
      path.slice(0, -1).forEach((p) => {
        states[pos(p)] = "comparing";
      });
      states[pos(i)] = "pivot";
      const next = i - lowbit(i);
      push(
        `${label}: T[${i}] = ${tree[i]} を足す(区間 (${next}, ${i}])。次は i − lowbit(i) = ${i} − ${lowbit(i)} = ${next}${next === 0 ? "(0 になったので終わり)" : ""}`,
        states,
        path,
        [
          { label: "i(2 進数)", value: `${i} (${i.toString(2).padStart(4, "0")})` },
          { label: "足した", value: terms.join(" + ") },
          { label: "ここまでの和", value: String(sum) },
        ],
        Object.fromEntries(Array.from({ length: upTo }, (_, k) => [k, (k >= next ? "pivot" : "idle") as StateColorKey]).filter(([, s]) => s !== "idle")),
      );
    }
    if (upTo === 0) {
      push(`${label}: 累積和(0) は 0(何も足さない)`, {}, [], [{ label: "ここまでの和", value: "0" }]);
    }
    prefix.push({ upTo, sum });
    return sum;
  };

  const { l, r } = FENWICK_RANGE;
  const sr = query(r, `累積和(${r})`);
  const sl = query(l - 1, `累積和(${l - 1})`);
  const rangeSum = sr - sl;
  push(
    `a[${l}..${r}] の和 = 累積和(${r}) − 累積和(${l - 1}) = ${sr} − ${sl} = ${rangeSum}。どの操作も辿る添字は高々 ⌊log₂${n}⌋+1 = ${Math.floor(Math.log2(n)) + 1} 個`,
    {},
    [],
    [
      { label: `累積和(${r})`, value: String(sr) },
      { label: `累積和(${l - 1})`, value: String(sl) },
      { label: `a[${l}..${r}] の和`, value: String(rangeSum) },
    ],
    Object.fromEntries(Array.from({ length: r - l + 1 }, (_, k) => [l - 1 + k, "settled" as StateColorKey])),
  );
  return { frames, tree: tree.slice(1), data, prefix, rangeSum };
}

export const fenwickTreeSteps = (): ArrayTreeFrame[] => fenwickRun().frames;

// ---------------------------------------------------------------------------

export const ARRAYTREE_VISUALIZERS: Record<string, () => ArrayTreeFrame[]> = {
  "binary-heap": binaryHeapSteps,
  "fenwick-tree": fenwickTreeSteps,
  ...INVERSION_ARRAYTREE,
};

export const ARRAYTREE_META: Record<string, ArrayTreeMeta> = {
  "binary-heap": {
    chips: ["最小ヒープ", `入力 ${HEAP_INPUT.join(", ")}`, "子 = 2i+1・2i+2", "親 = ⌊(i−1)/2⌋"],
    layout: "heap",
    arrayLabel: "配列 heap[i]",
    indexBase: 0,
    legend: [
      { key: "pivot", label: "末尾に置いた要素" },
      { key: "comparing", label: "比べている親と子" },
      { key: "swapping", label: "入れ替えた要素(上へ・下へ)" },
      { key: "settled", label: "根(最小値)・取り出した値" },
    ],
  },
  "fenwick-tree": {
    chips: [`n = ${FENWICK_DATA.length}`, "更新: i += i & −i", "累積和: i −= i & −i", `更新 a[${FENWICK_UPDATE.index}] += ${FENWICK_UPDATE.delta}`, `区間 [${FENWICK_RANGE.l}, ${FENWICK_RANGE.r}] の和`],
    layout: "fenwick",
    arrayLabel: "T[i]",
    indexBase: 1,
    legend: [
      { key: "swapping", label: "更新で足し込む T[i]" },
      { key: "pivot", label: "問い合わせで読む T[i]・対象の a" },
      { key: "comparing", label: "この操作ですでに辿った添字" },
      { key: "settled", label: "でき上がった木・求めた区間" },
    ],
  },
  ...INVERSION_ARRAYTREE_META,
};
