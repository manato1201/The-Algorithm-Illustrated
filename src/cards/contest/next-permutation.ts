import { $, Cells, eq, perms, range, type Card, type int } from "../kit.ts";

function nextPermutation(start: int[], times: int): int[] {
  const a = [...start], n = a.length;
  const $h = [a.join("")];
  for (let t = 0; t < times; t++) {
    let i = n - 2;
    while (i >= 0 && a[i] >= a[i + 1]) i--;
    if (i < 0) break;
    let j = n - 1;
    while (a[j] <= a[i]) j--;
    $(`右から見て、${a[i]} < ${a[i + 1]} で初めて崩れる。${a[i]} より大きい右端の ${a[j]} と入れ替える。`, Cells("並び", a, { c: i, p: j }), Cells("作った並び", $h));
    [a[i], a[j]] = [a[j], a[i]];
    let l = i + 1, r = n - 1;
    while (l < r) {
      [a[l], a[r]] = [a[r], a[l]];
      l++;
      r--;
    }
    $h.push(a.join(""));
    $("その右側を裏返すと、すぐ次の並びになる。", Cells("並び", a, { d: range(i + 1, n) }), Cells("作った並び", $h, { d: $h.length - 1 }));
  }
  return a;
}

export const card: Card = {
  id: "next-permutation",
  name: "次の順列",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "1 回が O(n)",
  summary: "いまの並びの次に大きい並びを、右端から崩れる場所を探し、入れ替えて裏返すだけで作る。",
  about: [
    "全部の並び方を順に試すとき、いくつ試したかを覚えていなくても、いまの並びだけから次が作れると便利だ。14 世紀のインドの数学者ナーラーヤナが、すでにこの手順を書いている。C++ の標準ライブラリにも同じ名前で入っている。",
  ],
  steps: [
    "右から見て、初めて「左 < 右」になる場所を探す",
    "その左の数より大きい数を、右端から探して入れ替える",
    "その場所より右を裏返す",
  ],
  traits: [
    "計算量: 1 回 O(n)、全部を並べるとならして 1 回あたり一定",
    "終わり: 全部が大きい順なら、次はない",
  ],
  legend: { c: "変える場所", p: "入れ替える相手", d: "裏返した所" },
  input: () => [[2, 4, 1, 3], 7],
  main: nextPermutation,
  check: (out: int[]) => eq(out, perms([1, 2, 3, 4]).sort((a, b) => Number(a.join("")) - Number(b.join("")))[perms([1, 2, 3, 4]).map((p) => p.join("")).sort().indexOf("2413") + 7]),
};
