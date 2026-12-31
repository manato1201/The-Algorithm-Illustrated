import { $, Tree, fill, type Card, type int } from "../kit.ts";

function spin(v: int, near: int[], far: int[], size: int[]): int {
  // near 側の子を持ち上げる
  const up = near[v];
  near[v] = far[up];
  far[up] = v;
  size[v] = 1 + (near[v] < 0 ? 0 : size[near[v]]) + (far[v] < 0 ? 0 : size[far[v]]);
  size[up] = 1 + (near[up] < 0 ? 0 : size[near[up]]) + size[v];
  return up;
}
function insert(v: int, x: int, left: int[], right: int[], size: int[], fixed: int[]): int {
  if (v < 0) return x;
  if (x < v) left[v] = insert(left[v], x, left, right, size, fixed);
  else right[v] = insert(right[v], x, left, right, size, fixed);
  const l = left[v] < 0 ? 0 : size[left[v]], r = right[v] < 0 ? 0 : size[right[v]];
  size[v] = 1 + l + r;
  if (l + r < 2) return v;
  if (r > 3 * l) {
    fixed.push(v);
    const c = right[v], a = left[c] < 0 ? 0 : size[left[c]], b = right[c] < 0 ? 0 : size[right[c]];
    if (a >= 2 * b) right[v] = spin(c, left, right, size);
    return spin(v, right, left, size);
  }
  if (l > 3 * r) {
    fixed.push(v);
    const c = left[v], a = right[c] < 0 ? 0 : size[right[c]], b = left[c] < 0 ? 0 : size[left[c]];
    if (a >= 2 * b) left[v] = spin(c, right, left, size);
    return spin(v, left, right, size);
  }
  return v;
}
function weightBalanced(a: int[], k: int): int {
  // 点の番号 = 値。大きさは size に入れる
  const left = fill(20, -1), right = fill(20, -1), size = fill(20, 1);
  let root = -1;
  const $see = (say: string, m: { c?: number; d?: number; p?: number[] }) => { const id: number[] = [], par: number[] = []; const go = (v: number, p: number) => { if (v < 0) return; const q = id.length; id.push(v); par.push(p); go(left[v], q); go(right[v], q); }; go(root, -1); $(say, Tree("木(下の数は大きさ)", par, { c: m.c === undefined ? -1 : id.indexOf(m.c), d: m.d === undefined ? -1 : id.indexOf(m.d), p: (m.p ?? []).filter((v) => v !== m.c && v !== m.d).map((v) => id.indexOf(v)) }, { names: id.map(String), sub: id.map((v) => `${size[v]}`) })); };
  for (const x of a) {
    const fixed: int[] = [];
    root = insert(root, x, left, right, size, fixed);
    $see(fixed.length > 0 ? `${x} を入れると、${fixed.join("・")} の片側が 3 倍を超えた。回して直す。` : `${x} を入れる。つりあいは崩れない。`, { c: x, p: fixed });
  }
  let v = root, need = k;
  while (true) {
    const l = left[v] < 0 ? 0 : size[left[v]];
    $see(`${k} 番目(0 から数える)を探す。左に ${l} 個ある。${need === l ? "ちょうどこの点。" : need < l ? "左へ。" : `右へ行き、残りは ${need - l - 1} 番目。`}`, need === l ? { d: v } : { c: v });
    if (need === l) return v;
    if (need < l) v = left[v];
    else {
      need -= l + 1;
      v = right[v];
    }
  }
}

export const card: Card = {
  id: "weight-balanced-tree",
  name: "重みつりあい木",
  category: "データ構造",
  sub: "木構造",
  cost: "O(log n)",
  summary: "部分木の「点の数」だけを見てつりあいを保つ二分探索木。数を持っているので、何番目かもすぐ分かる。",
  about: [
    "高さや色を覚える木は、その数がほかの役に立たない。1972 年、ニーバーグとラインゴールドは、部分木の大きさでつりあいを取る木を考えた。大きさは「k 番目は何か」「何番目か」にそのまま使える。いまも、関数型の言語の標準の辞書によく使われている。",
  ],
  steps: [
    "ふつうの二分探索木と同じ所に入れる",
    "戻りながら、大きさを数え直す",
    "片方がもう片方の 3 倍を超えたら回転する",
    "内側が重いときは 2 回回す",
  ],
  traits: [
    "長所: 集合どうしを合わせる計算がとても速い",
    "覚える数: 大きさだけ",
  ],
  legend: { c: "いま入れた値", p: "つりあいを直した点", d: "k 番目の値" },
  input: () => [[1, 2, 3, 4, 5, 6, 7, 8], 3],
  main: weightBalanced,
  check: (out: int) => out === 4,
};
