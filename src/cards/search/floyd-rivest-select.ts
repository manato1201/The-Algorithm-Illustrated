import { $, Bars, range, sortAsc, sorted, type Card, type int } from "../kit.ts";

function sampledSelect(a: int[], k: int): int {
  let lo = 0, hi = a.length - 1;
  while (hi - lo > 4) {
    const size = hi - lo + 1, step = Math.floor(size / 5), sample: int[] = [];
    for (let i = lo; i <= hi && sample.length < 5; i += step) sample.push(a[i]);
    $("範囲から、等間隔に 5 個の標本を取る。", Bars("配列", a, { c: range(a.length).filter((x) => x >= lo && x <= hi), s: range(a.length).filter((x) => sample.includes(a[x])) }));
    sortAsc(sample);
    // k の割合に合う標本を基準にする
    const pivot = sample[Math.min(4, Math.floor(((k - lo) * 5) / size))];
    let l = lo, r = hi;
    while (l <= r) {
      while (a[l] < pivot) l++;
      while (a[r] > pivot) r--;
      if (l <= r) {
        [a[l], a[r]] = [a[r], a[l]];
        l++;
        r--;
      }
    }
    if (k <= r) hi = r;
    else if (k >= l) lo = l;
    else return a[k];
    $(`標本から選んだ ${pivot} で分け、${k} 番がある側だけを残した。`, Bars("配列", a, { c: range(a.length).filter((x) => x >= lo && x <= hi), p: a.indexOf(pivot) }), { 残り: hi - lo + 1 });
  }
  const rest = a.slice(lo, hi + 1);
  sortAsc(rest);
  $(`残った ${rest.length} 個を並べて答える。${rest[k - lo]}。`, Bars("配列", a, { c: range(a.length).filter((x) => x >= lo && x <= hi), d: a.indexOf(rest[k - lo]) }));
  return rest[k - lo];
}

export const card: Card = {
  id: "floyd-rivest-select",
  name: "フロイド・リベスト選択",
  category: "探索",
  sub: "配列探索",
  cost: "平均 O(n)(比較 n + min(k, n−k) ほど)",
  summary: "小さな標本で k 番目のありかを見積もり、基準をその近くに取る選択。",
  about: [
    "クイックセレクトの基準は 1 個の当てずっぽう。標本を取り、その中で「だいたい k 番目」にあたる値を基準にすれば、1 回でほとんどが片づく。1975 年の発表で、比較の回数の平均は理論の下限にとても近い。",
  ],
  steps: [
    "k の割合に合わせて、範囲の一部を標本に取る",
    "標本の中で、k 番目にあたりそうな値を基準に選ぶ",
    "基準で分け、k がある側だけを残す",
    "残りが少なくなったら、並べて答える",
  ],
  traits: [
    "比較の回数: およそ 1.5n(中央値のとき)。クイックセレクトは約 3.4n",
    "弱い所: 同じ値が多いときは工夫が要る",
    "考え方: 選挙の出口調査のように、標本から全体の位置を当てる",
  ],
  legend: { s: "標本", p: "基準", c: "残った範囲", d: "答え" },
  model: "ここでは標本を「等間隔に 5 個」と簡単にしている。本来は標本の大きさと、少しずらす量を式で決める",
  input: () => [[14, 3, 9, 20, 7, 11, 1, 17, 5, 13, 2, 19, 8, 16, 6], 4],
  main: sampledSelect,
  check: (out: int, a: int[], k: int) => out === sorted(a)[k],
};
