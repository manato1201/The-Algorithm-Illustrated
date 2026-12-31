import { $, Cells, Table, keys, range, str, type Card, type int } from "../kit.ts";

function qgram(a: str, b: str, q: int): int {
  const count = new Map<str, int>();
  const $keys: string[] = [], $see = (say: string, s: string, i: number, k: string, end = false) => $(say, Cells("いま見ている文字列", [...s], { c: i < 0 ? [] : range(q).map((j) => i + j) }), Table("切れ端の個数(1 つ目 − 2 つ目)", $keys.length ? $keys.map((v) => [v, count.get(v)!]) : [["", ""]], end ? { d: $keys.flatMap((v, j) => (count.get(v)! !== 0 ? [[j, 1]] : [])), p: $keys.flatMap((v, j) => (count.get(v)! === 0 ? [[j, 1]] : [])) } : { c: [[$keys.indexOf(k), 1]] }, undefined, ["切れ端", "個数"]));
  for (let i = 0; i + q <= a.length; i++) {
    const g = a.slice(i, i + q);
    count.set(g, (count.has(g) ? count.get(g)! : 0) + 1);
    const $a = $keys.includes(g) ? 0 : $keys.push(g);
    $see(`「${g}」を 1 つ足す。`, a, i, g);
  }
  for (let i = 0; i + q <= b.length; i++) {
    const g = b.slice(i, i + q);
    count.set(g, (count.has(g) ? count.get(g)! : 0) - 1);
    const $a = $keys.includes(g) ? 0 : $keys.push(g);
    $see(`2 つ目の「${g}」を 1 つ引く。`, b, i, g);
  }
  let out = 0;
  for (const g of keys(count)) out += Math.abs(count.get(g)!);
  $see(`残った数の合計は ${out}。編集距離は、少なくとも ${out} ÷ ${2 * q} 以上と分かる。`, b, -1, "", true);
  return out;
}

export const card: Card = {
  id: "q-gram-distance",
  name: "q グラム距離",
  category: "文字列",
  sub: "パターンマッチング",
  cost: "O(文字数)",
  summary: "文字列を q 文字ずつの切れ端に分け、切れ端の個数の違いだけで似ている度合いを測る。編集距離よりずっと速い。",
  about: [
    "編集距離は正確だが、長さの積に比例する手間がかかり、何百万件とは比べられない。1992 年、ウッコネンは、1 文字の違いは多くても 2q 個の切れ端しか変えないことから、切れ端の数の差が「編集距離はこれ以上」という下の限りになることを示した。候補をしぼるふるいとして使われる。",
  ],
  steps: [
    "片方の文字列を q 文字ずつずらして切る",
    "切れ端ごとの個数を足す",
    "もう片方の切れ端を引く",
    "残った数の大きさを足す",
  ],
  traits: [
    "関係: 編集距離は、q グラム距離 ÷ 2q 以上",
    "弱点: 並び方が違っても、切れ端が同じなら 0 になる",
  ],
  legend: { c: "いま数えた切れ端", d: "残った違い", p: "打ち消し合った切れ端" },
  input: () => ["banana", "bandana", 2],
  main: qgram,
  check: (out: int) => out === 3,
};
