import type { StateColorKey } from "./design-tokens.ts";
import { lowbit, type ArrayTreeFrame, type ArrayTreeMeta } from "./arraytree.ts";

/**
 * arraytree 型のうち、BIT(Fenwick 木)で転倒数を数える 1 件。
 * 値を小さい順の順位 1..n に圧縮し、左から順に「自分より大きい前の要素の数 = 登録済みの数 − 順位が自分以下の数」を
 * BIT の累積和で求めてから、自分の順位を BIT に登録する。
 * ※ 相対importに拡張子(.ts)を付けているのは、Node の型除去実行(scripts/*.mjs)からも直接読めるようにするため。
 */

export const INVERSION_INPUT = [47, 12, 85, 33, 60, 21, 9, 54];

/** 値を小さい順の順位(1 始まり)に直す(同じ値がなければ 1..n の順列になる)。 */
export function compressRanks(values: readonly number[]): number[] {
  const sorted = [...new Set(values)].sort((a, b) => a - b);
  return values.map((v) => sorted.indexOf(v) + 1);
}

/** 総当たり O(n²) の転倒数(i < j かつ a[i] > a[j] の組の数)。 */
export function inversionsBruteForce(values: readonly number[]): number {
  let count = 0;
  for (let i = 0; i < values.length; i++) for (let j = i + 1; j < values.length; j++) if (values[i] > values[j]) count++;
  return count;
}

export type InversionRun = {
  frames: ArrayTreeFrame[];
  ranks: number[];
  /** 各要素の、自分より大きい前の要素の数。 */
  greater: number[];
  total: number;
  tree: number[];
};

/** values を渡すと、別の並びでも同じ手順で数える(verify が全順列で総当たりと突き合わせる)。図に出すのは既定の INVERSION_INPUT。 */
export function inversionCountBitRun(input: readonly number[] = INVERSION_INPUT): InversionRun {
  const n = input.length;
  const ranks = compressRanks(input);
  const tree = Array<number>(n + 1).fill(0);
  const registered = Array<number | null>(n).fill(0);
  const greater: (number | null)[] = Array(n).fill(null);
  const frames: ArrayTreeFrame[] = [];
  let total = 0;
  const pos = (j: number) => j - 1;
  // 添える行: 順位ごとの登録済みか(T と同じ列) / 処理の順の入力 / その順位 / 転倒の数
  const rows = (cur: number, cntStates: Partial<Record<number, StateColorKey>> = {}): ArrayTreeFrame["rows"] => {
    const done = (i: number): StateColorKey | undefined => (i < cur ? "settled" : i === cur ? "pivot" : undefined);
    const mark = (): Partial<Record<number, StateColorKey>> => Object.fromEntries(input.map((_, i) => [i, done(i)]).filter(([, s]) => s !== undefined));
    return [
      { id: "cnt", label: "順位 r が登録済みか(T と同じ列)", values: [...registered], states: cntStates },
      { id: "a", label: "入力 a(左から処理)", values: [...input], states: mark() },
      { id: "rank", label: "順位 r(小さい順に 1..n)", values: [...ranks], states: mark() },
      { id: "inv", label: "自分より大きい前の要素の数", values: [...greater], states: Object.fromEntries(greater.map((g, i) => [i, g === null ? undefined : "settled"]).filter(([, s]) => s !== undefined)) },
    ];
  };
  const push = (description: string, states: Partial<Record<number, StateColorKey>>, path: number[], readout: ArrayTreeFrame["readout"], cur: number, cntStates: Partial<Record<number, StateColorKey>> = {}) =>
    frames.push({ description, values: tree.slice(1), states, edges: [], path: path.map(pos), rows: rows(cur, cntStates), readout });

  push(
    `並び ${input.join(", ")} の転倒数(左にあって自分より大きい要素の数の合計)を数える。値を小さい順の順位 ${ranks.join(", ")} に圧縮し、順位ごとの個数を BIT(Fenwick 木)で持つ。左から 1 つずつ「いま登録済みのうち順位が自分以下の数」を累積和で求め、自分を登録する`,
    {},
    [],
    [
      { label: "要素の数 n", value: String(n) },
      { label: "順位", value: ranks.join(", ") },
      { label: "総当たりなら", value: `${(n * (n - 1)) / 2} 組を比べる` },
    ],
    -1,
  );

  input.forEach((x, i) => {
    const r = ranks[i];
    // 問い合わせ: 登録済みのうち、順位が r 以下の数 = 累積和(r)
    let seen = 0;
    const path: number[] = [];
    const terms: string[] = [];
    for (let j = r; j > 0; j -= lowbit(j)) {
      seen += tree[j];
      path.push(j);
      terms.push(`T[${j}]`);
      const states: Partial<Record<number, StateColorKey>> = {};
      path.slice(0, -1).forEach((p) => {
        states[pos(p)] = "comparing";
      });
      states[pos(j)] = "pivot";
      const next = j - lowbit(j);
      push(
        `${i + 1} 個目の ${x}(順位 ${r}): 順位が ${r} 以下のものを数える。T[${j}] = ${tree[j]} を足す(区間 (${next}, ${j}])。次は j − lowbit(j) = ${j} − ${lowbit(j)} = ${next}${next === 0 ? "(0 になったので終わり)" : ""}`,
        states,
        path,
        [
          { label: "j(2 進数)", value: `${j} (${j.toString(2).padStart(4, "0")})` },
          { label: "足した", value: terms.join(" + ") },
          { label: "順位 ≦ r の数(ここまで)", value: String(seen) },
        ],
        i,
        Object.fromEntries(Array.from({ length: j - next }, (_, k) => [next + k, "pivot" as StateColorKey])),
      );
    }
    const larger = i - seen;
    total += larger;
    greater[i] = larger;
    push(
      `${x} より大きい前の要素 = 登録済み ${i} 個 − 順位が ${r} 以下の ${seen} 個 = ${larger} 個 → 転倒数の合計 ${total}${i === 0 ? "(最初の要素は、前に何もない)" : ""}`,
      { [pos(r)]: "pivot" },
      [],
      [
        { label: "登録済み", value: `${i} 個` },
        { label: "順位 ≦ r", value: `${seen} 個` },
        { label: "大きい前の要素", value: `${i} − ${seen} = ${larger}` },
        { label: "転倒数の合計", value: String(total) },
      ],
      i,
    );
    // 更新: 順位 r の個数を +1
    registered[r - 1] = 1;
    const upath: number[] = [];
    for (let j = r; j <= n; j += lowbit(j)) {
      tree[j] += 1;
      upath.push(j);
      const states: Partial<Record<number, StateColorKey>> = {};
      upath.slice(0, -1).forEach((p) => {
        states[pos(p)] = "comparing";
      });
      states[pos(j)] = "swapping";
      const next = j + lowbit(j);
      push(
        `${x}(順位 ${r})を BIT に登録: T[${j}] に 1 を足す(区間 (${j - lowbit(j)}, ${j}] に順位 ${r} が入っている)。次は j + lowbit(j) = ${j} + ${lowbit(j)} = ${next}${next > n ? `(${n} を超えたので終わり)` : ""}`,
        states,
        upath,
        [
          { label: "j(2 進数)", value: `${j} (${j.toString(2).padStart(4, "0")})` },
          { label: `T[${j}]`, value: String(tree[j]) },
          { label: "転倒数の合計", value: String(total) },
        ],
        i,
        { [pos(r)]: "pivot" },
      );
    }
  });

  const brute = inversionsBruteForce(input);
  push(
    `終了。転倒数は ${total}(総当たり ${(n * (n - 1)) / 2} 組を数えても ${brute} で一致)。BIT なら各要素の問い合わせ・更新が O(log n) なので、全体は O(n log n) で数えられる`,
    Object.fromEntries(tree.slice(1).map((_, k) => [k, "settled" as StateColorKey])),
    [],
    [
      { label: "転倒数(BIT)", value: String(total) },
      { label: "転倒数(総当たり O(n²))", value: String(brute) },
      { label: "各要素の数", value: greater.join(" + ") },
    ],
    n,
    {},
  );
  return { frames, ranks, greater: greater as number[], total, tree: tree.slice(1) };
}

export const inversionCountBitSteps = (): ArrayTreeFrame[] => inversionCountBitRun().frames;

// ---------------------------------------------------------------------------

export const INVERSION_ARRAYTREE: Record<string, () => ArrayTreeFrame[]> = {
  "inversion-count-bit": inversionCountBitSteps,
};

export const INVERSION_ARRAYTREE_META: Record<string, ArrayTreeMeta> = {
  "inversion-count-bit": {
    chips: [`n = ${INVERSION_INPUT.length}`, "値を順位 1..n に圧縮", "問い合わせ: j −= j & −j", "更新: j += j & −j", "転倒 = 前にある、自分より大きい要素"],
    layout: "fenwick",
    arrayLabel: "T[r](区間 (r − lowbit, r] の登録済みの数)",
    indexBase: 1,
    legend: [
      { key: "swapping", label: "登録で +1 する T[r]" },
      { key: "pivot", label: "読んでいる T[r]・いま処理する要素" },
      { key: "comparing", label: "この操作ですでに辿った添字" },
      { key: "settled", label: "処理済みの要素・でき上がった木" },
    ],
  },
};
