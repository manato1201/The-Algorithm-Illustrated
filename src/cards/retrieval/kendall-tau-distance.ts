import { $, Cells, pairs, range, type Card, type int } from "../kit.ts";

function kendall(rank: int[]): int {
  const n = rank.length;
  const a: int[] = [];
  for (const v of rank) a.push(v);
  let swaps = 0;
  for (let w = 1; w < n; w *= 2) {
    for (let lo = 0; lo < n; lo += 2 * w) {
      const mid = Math.min(lo + w, n), hi = Math.min(lo + 2 * w, n);
      const out: int[] = [];
      let i = lo, j = mid;
      while (i < mid || j < hi) {
        if (j === hi || (i < mid && a[i] <= a[j])) {
          out.push(a[i]);
          i++;
        } else {
          out.push(a[j]);
          swaps += mid - i;
          $(`右の ${a[j]} が、左の残り ${mid - i} 個(${a.slice(i, mid).join("・")})を飛び越す。`, Cells("もう片方での順位", a, { c: j, p: range(mid - i).map((k) => i + k) }), Cells("合わせた所", out, { d: range(out.length) }), { 逆転の数: swaps });
          j++;
        }
      }
      for (let k = lo; k < hi; k++) a[k] = out[k - lo];
    }
    $(`幅 ${w * 2} まで並んだ。`, Cells("もう片方での順位", a, { d: range(n) }), Cells("合わせた所", []), { 逆転の数: swaps });
  }
  return swaps;
}

export const card: Card = {
  id: "kendall-tau-distance",
  name: "ケンドールの順位の距離",
  category: "情報検索・ランキング",
  sub: "スコアリング",
  cost: "O(n log n)",
  summary: "2 つの順位表で「前後が入れ替わっている組」の数を数え、順位どうしがどれだけ食い違うかを測る。",
  about: [
    "1938 年、統計学者のケンドールは、点数の大きさではなく「どちらが上か」だけで 2 つの順位を比べる方法を示した。入れ替わった組の数は、となりどうしを入れ替えて同じ並びにするのに必要な最小の回数と同じになる。併合ソートの途中で数えれば、全部の組を見なくて済む。",
  ],
  steps: [
    "片方の順に並べ、もう片方での順位を書く",
    "併合ソートをしながら、右から先に取った回数を足す",
    "右を取るとき、左に残っている数だけ逆転がある",
  ],
  traits: [
    "範囲: 0(全く同じ)から n(n−1)/2(ちょうど逆)まで",
    "相関にするには: τ = 1 − 2 × 距離 ÷ 全部の組",
  ],
  legend: { c: "取り出した値", p: "飛び越された値", d: "並んだ所" },
  input: () => [[3, 1, 4, 2, 7, 5, 8, 6]],
  main: kendall,
  check: (out: int) => out === pairs(8).filter(([i, j]) => [3, 1, 4, 2, 7, 5, 8, 6][i] > [3, 1, 4, 2, 7, 5, 8, 6][j]).length,
};
