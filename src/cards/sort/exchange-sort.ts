import { $, Bars, eq, range, sorted, type Card, type int } from "../kit.ts";

function exchangeSort(a: int[]): int[] {
  const n = a.length;
  for (let i = 0; i < n - 1; i++) {
    for (let j = i + 1; j < n; j++) {
      const flip = a[j] < a[i];
      if (flip) [a[i], a[j]] = [a[j], a[i]];
      $(flip ? `より小さい ${a[i]} が見つかったので、場所 ${i} と入れ替えた。` : `${a[j]} は ${a[i]} 以上。場所 ${i} はそのまま。`, Bars("配列", a, flip ? { d: range(i), s: [i, j] } : { d: range(i), p: i, c: j }));
    }
  }
  $("すべての場所が決まった。", Bars("配列", a, { d: range(n) }));
  return a;
}

export const card: Card = {
  id: "exchange-sort",
  name: "交換ソート",
  category: "ソート",
  sub: "比較ベース",
  cost: "O(n²)",
  summary: "前から 1 か所ずつ決めていき、後ろにもっと小さい値があれば、その場で交換するソート。",
  about: [
    "選択ソートと似ているが、最小の位置を覚えておかず、見つけるたびに交換してしまう。バブルソートと混同されやすいが、比べる相手は隣ではなく「いま決めたい場所」の値。変数が少なく、最も短く書けるソートの一つ。",
  ],
  steps: [
    "場所 i を先頭から順に選ぶ",
    "i より後ろの値を順に見て、i の値より小さければその場で入れ替える",
    "最後まで見ると、i に残った値が残りの中の最小になる",
  ],
  traits: [
    "計算量: 比較は必ず n(n−1)/2 回",
    "交換の回数: 選択ソート(多くても n−1 回)より、ずっと多くなる",
    "安定性: 離れた値を入れ替えるので、安定ではない",
  ],
  input: () => [[5, 2, 8, 1, 9, 4]],
  main: exchangeSort,
  check: (out: int[], a: int[]) => eq(out, sorted(a)),
};
