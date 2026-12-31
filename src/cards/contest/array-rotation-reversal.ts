import { $, Cells, eq, range, type Card, type int } from "../kit.ts";

function flip(a: int[], from: int, to: int): void {
  let l = from, r = to - 1;
  while (l < r) {
    [a[l], a[r]] = [a[r], a[l]];
    l++;
    r--;
  }
}
function rotateRight(data: int[], k: int): int[] {
  const a = [...data], n = a.length;
  $(`右へ ${k} 回したい。後ろの ${k} 個が前に来ればよい。`, Cells("列", a, { p: range(n - k), c: range(n - k, n) }));
  flip(a, 0, n - k);
  $("前の部分を裏返す。", Cells("列", a, { p: range(n - k), c: range(n - k, n) }));
  flip(a, n - k, n);
  $("後ろの部分を裏返す。", Cells("列", a, { p: range(n - k), c: range(n - k, n) }));
  flip(a, 0, n);
  $("全体を裏返す。前後が入れ替わり、それぞれの向きは元に戻った。", Cells("列", a, { c: range(k), p: range(k, n) }));
  $("これで回転が終わった。", Cells("列", a, { d: range(n) }));
  return a;
}

export const card: Card = {
  id: "array-rotation-reversal",
  name: "3 回の反転による回転",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n)",
  summary: "列を k だけ回すとき、前・後ろ・全体の順に裏返すだけで、余分な場所を使わずに済む。",
  about: [
    "文章を編集するとき、大きな塊を別の場所へ動かしたい。写しを置く場所がなくても、2 つの部分をそれぞれ裏返し、全体をもう一度裏返せば入れ替わる。1970 年代のテキストエディタで使われ、「手のひらを裏返してみれば分かる」と説明された有名な工夫。",
  ],
  steps: [
    "前の n − k 個を裏返す",
    "後ろの k 個を裏返す",
    "全体を裏返す",
  ],
  traits: [
    "計算量: どの要素も 2 回動くだけ。余分な場所はいらない",
    "なぜ正しい: 全体を裏返すと前後が入れ替わり、中の向きは 2 回の裏返しで元に戻る",
  ],
  legend: { p: "前の部分", c: "後ろの部分", d: "できあがり" },
  input: () => [[1, 2, 3, 4, 5, 6, 7, 8], 3],
  main: rotateRight,
  check: (out: int[], data: int[], k: int) => eq(out, [...data.slice(-k), ...data.slice(0, -k)]),
};
