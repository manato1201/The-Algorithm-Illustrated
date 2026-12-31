import { $, Bars, Cells, fill, maxOf, type Card, type int } from "../kit.ts";

function lcis(a: int[], b: int[]): int {
  const n = b.length, len = fill(n, 0);
  for (let i = 0; i < a.length; i++) {
    let best = 0;
    let $at = -1;
    const $hit: number[] = [];
    for (let j = 0; j < n; j++) {
      if (b[j] === a[i] && best + 1 > len[j]) {
        len[j] = best + 1;
        const $q = $hit.push(j);
        $(`${b[j]} が両方にある。左にある、${a[i]} より小さい所の最良 ${best} に 1 を足して ${len[j]}。`, Cells("列 a", a, { c: i }), Cells("列 b", b, { c: j, p: $at }), Bars("b のこの数で終わる最長の長さ", len, { d: j, p: $at }));
      } else if (b[j] < a[i] && len[j] > best) {
        best = len[j];
        $at = j;
      }
    }
    if ($hit.length === 0) $(`${a[i]} は b に無い。`, Cells("列 a", a, { c: i }), Cells("列 b", b), Bars("b のこの数で終わる最長の長さ", len));
  }
  $(`いちばん長い共通の増加列は、長さ ${maxOf(len)}。`, Cells("列 a", a), Cells("列 b", b, { d: len.indexOf(maxOf(len)) }), Bars("b のこの数で終わる最長の長さ", len, { d: len.indexOf(maxOf(len)) }));
  return maxOf(len);
}

export const card: Card = {
  id: "longest-common-increasing-subsequence",
  name: "最長共通増加部分列",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(m × n)",
  summary: "2 つの数の列に共通していて、しかもだんだん大きくなる、いちばん長い部分列を、1 本の表だけで求める。",
  about: [
    "最長共通部分列と最長増加部分列を、別々に解いて組み合わせてもうまくいかない。2005 年ごろ、2 つの条件を同時に扱い、「いまの数より小さい、これまでの最良」を持ち歩くことで、2 重のくり返しだけで解く方法が知られるようになった。遺伝子の並びの比較などで使われる。",
  ],
  steps: [
    "表[j] = b の j 番目で終わる、共通で増加する列の最長",
    "a の数 x を 1 つ取り、b を左から見る",
    "b[j] が x より小さければ、使える最良として覚える",
    "b[j] が x と同じなら、最良 + 1 に書きかえる",
  ],
  traits: [
    "順番の意味: x より小さい所だけを通ってきたので、増加が保証される",
  ],
  legend: { c: "いま見ている数", p: "使える最良", d: "書きかえた所" },
  input: () => [[3, 4, 9, 1, 5, 6], [5, 3, 8, 4, 9, 1, 5, 6]],
  main: lcis,
  check: (out: int) => out === 4,
};
