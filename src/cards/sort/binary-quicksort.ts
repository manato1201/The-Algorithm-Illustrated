import { $, Bars, Cells, eq, maxOf, range, sorted, type Card, type int } from "../kit.ts";

function split(a: int[], lo: int, hi: int, bit: int): void {
  if (lo >= hi || bit < 0) return;
  let i = lo, j = hi;
  while (i <= j) {
    if (((a[i] >> bit) & 1) === 0) i++;
    else {
      [a[i], a[j]] = [a[j], a[i]];
      j--;
    }
  }
  $(`${lo}〜${hi} を、下から ${bit + 1} 番目のビットで分けた。${i} 番より左が 0、右が 1。`, Bars("配列", a, { p: range(a.length).filter((k) => k >= lo && k < i), c: range(a.length).filter((k) => k >= i && k <= hi) }), Cells("2 進数", a.map((x) => x.toString(2).padStart(4, "0")), { p: range(a.length).filter((k) => k >= lo && k < i), c: range(a.length).filter((k) => k >= i && k <= hi) }));
  split(a, lo, i - 1, bit - 1);
  split(a, i, hi, bit - 1);
}
function radixExchangeSort(a: int[]): int[] {
  const b = [...a];
  let top = 0;
  while (maxOf(b) >> (top + 1) > 0) top++;
  split(b, 0, b.length - 1, top);
  $("すべてのビットまで分けた。", Bars("配列", b, { d: range(b.length) }));
  return b;
}

export const card: Card = {
  id: "binary-quicksort",
  name: "基数交換ソート",
  category: "ソート",
  sub: "非比較ベース",
  cost: "O(n · ビット数)",
  summary: "いちばん上のビットが 0 か 1 かで左右に分け、1 ビットずつ下がるソート。",
  about: [
    "クイックソートの「基準の値」を「ビットの 0 と 1」に置きかえたもの。値どうしを比べず、ビットを見るだけで分けられる。上の桁から行う基数ソートの中で、余分な配列を使わない形。",
  ],
  steps: [
    "最上位のビットに注目する",
    "左から 1 を、右から 0 を探して入れ替え、0 の組と 1 の組に分ける",
    "それぞれの組を、次のビットで同じように分ける",
  ],
  traits: [
    "計算量: 値が b ビットなら O(nb)。n が大きく b が小さいほど有利",
    "場所: 入れ替えだけなので、配列をもう 1 本使わない",
    "安定性: 安定ではない(下の桁から行う基数ソートは安定)",
  ],
  legend: { c: "見ているビットが 1", p: "見ているビットが 0", d: "決まった" },
  input: () => [[5, 3, 14, 9, 1, 12, 7, 10]],
  main: radixExchangeSort,
  check: (out: int[], a: int[]) => eq(out, sorted(a)),
};
