import { $, Cells, f, near, range, type Card, type int, type float } from "../kit.ts";

function jaccard(a: int[], b: int[]): float {
  let i = 0, j = 0, both = 0;
  const $h: number[] = [];
  while (i < a.length && j < b.length) {
    const $i = i, $j = j;
    let $s = "";
    if (a[i] === b[j]) {
      both++;
      const $a = $h.push(a[i]);
      $s = `どちらも ${a[i]}。重なりは ${both} 個。両方進める。`;
      i++;
      j++;
    } else if (a[i] < b[j]) {
      $s = `${a[i]} の方が小さい。集合 B にはない。A を進める。`;
      i++;
    } else {
      $s = `${b[j]} の方が小さい。集合 A にはない。B を進める。`;
      j++;
    }
    const $m = (v: number[], k: number) => ({ c: k, d: range(k).filter((q) => $h.includes(v[q])), p: range(k).filter((q) => !$h.includes(v[q])) });
    $($s, Cells("集合 A", a, $m(a, $i)), Cells("集合 B", b, $m(b, $j)), { 重なり: both });
  }
  const out = both / (a.length + b.length - both);
  $(`重なり ${both} ÷ 合わせた数 ${a.length + b.length - both} = ${f(out)}。`, Cells("集合 A", a, { d: range(a.length).filter((q) => $h.includes(a[q])) }), Cells("集合 B", b, { d: range(b.length).filter((q) => $h.includes(b[q])) }), { 重なり: both });
  return out;
}

export const card: Card = {
  id: "jaccard-set-similarity",
  name: "ジャカード係数(集合の似ている度合い)",
  category: "情報検索・ランキング",
  sub: "スコアリング",
  cost: "O(2 つの集合の大きさ)",
  summary: "2 つの集合の「重なりの数 ÷ 合わせた数」で似ている度合いを測る。並べた番号を両方から進めるだけで求まる。",
  about: [
    "1901 年、植物学者のジャカードが、アルプスの 2 つの場所に生える草花がどれくらい似ているかを表すために考えた。大きさの違う集合でも 0〜1 にそろうので、文書のそっくりさや、買った物の似た客を探すのに広く使われている。ミンハッシュは、この値を速く見積もるための工夫。",
  ],
  steps: [
    "両方の集合を、小さい順に並べる",
    "先頭を比べ、同じなら重なりを 1 増やして両方進める",
    "違えば、小さい方だけを進める",
    "重なり ÷ (合計の個数 − 重なり) が答え",
  ],
  traits: [
    "距離にすると: 1 − 係数 は、きちんと距離の性質を満たす",
  ],
  legend: { c: "いま比べている物", d: "重なった物", p: "見終わった物" },
  input: () => [[1, 3, 4, 7, 9, 12], [2, 3, 7, 8, 9, 10, 12]],
  main: jaccard,
  check: (out: float) => near(out, 4 / 9),
};
