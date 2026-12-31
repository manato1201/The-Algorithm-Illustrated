import { $, Cells, eq, perms, range, type Card, type int } from "../kit.ts";

function kthPermutation(items: int[], index: int): int[] {
  const left = [...items], out: int[] = [];
  let k = index, fact = 1;
  for (let i = 1; i < items.length; i++) fact *= i;
  $(`${items.length} つの並びのうち、${index} 番目(0 から)を求める。`, Cells("残りの数", left), Cells("決まった並び", out));
  while (left.length > 0) {
    const q = Math.floor(k / fact);
    $(`${k} ÷ ${fact} = ${q} 余り ${k % fact}。残りの ${q} 番目の ${left[q]} が次に来る。`, Cells("残りの数", left, { c: q }), Cells("決まった並び", out), { 番号: k, 先頭が同じ数: fact });
    out.push(left[q]);
    left.splice(q, 1);
    k %= fact;
    if (left.length > 0) fact = Math.floor(fact / left.length);
  }
  $("すべて決まった。", Cells("残りの数", left), Cells("決まった並び", out, { d: range(out.length) }));
  return out;
}

export const card: Card = {
  id: "kth-permutation-factoradic",
  name: "k 番目の順列(階乗進法)",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n²)",
  summary: "順番の番号を階乗の位で割っていき、途中を作らずに k 番目の並びを直接求める。",
  about: [
    "4 つの並びは 24 通りあり、先頭が同じものは 6 通りずつ固まっている。だから番号を 6 で割れば先頭が決まる。1888 年、レイサンが示したこの「階乗の位で数える」方法を使うと、順列を番号 1 つで表せるので、並びをそのまま表の添え字に使える。",
  ],
  steps: [
    "残りの数の個数を m として、番号を (m−1)! で割る",
    "商の番目の数を取り出して並べる",
    "余りを次の番号として、くり返す",
  ],
  traits: [
    "計算量: 取り出しを木で行えば O(n log n)",
    "逆: 並びから番号も同じ考えで求められる",
  ],
  legend: { c: "取り出す数", d: "決まった並び" },
  input: () => [[1, 2, 3, 4, 5], 86],
  main: kthPermutation,
  check: (out: int[], items: int[], index: int) => eq(out, perms(items).map((p) => p.join("")).sort()[index].split("").map(Number)),
};
