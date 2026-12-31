import { $, Cells, eq, range, type Card, type int } from "../kit.ts";

function monotone(d: int[]): int[] {
  const n = d.length;
  let mark = n;
  for (let i = n - 1; i > 0; i--) {
    const bad = d[i - 1] > d[i];
    if (bad) {
      d[i - 1]--;
      mark = i;
    }
    $(bad ? `${d[i - 1] + 1} は ${d[i]} より大きい。${d[i - 1]} に減らし、ここから右は 9 にする。` : `${d[i - 1]} と ${d[i]} は、減っていないのでそのまま。`, Cells("桁", d, bad ? { s: i - 1, c: i } : { c: [i - 1, i] }), { "9 にする場所": mark === n ? "なし" : `${mark} 番から` });
  }
  for (let i = mark; i < n; i++) d[i] = 9;
  $("印から右を全部 9 にした。", Cells("桁", d, { d: range(n).filter((i) => i >= mark) }));
  return d;
}

export const card: Card = {
  id: "monotone-increasing-digits",
  name: "桁が増えていく最大の数",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(桁数)",
  summary: "n 以下で、左から右へ桁が減らない数のうち、最大のものを求める。",
  about: [
    "332 なら 299。桁が減っている場所を見つけたら、その前の桁を 1 減らし、後ろは全部 9 にすればよい。右から見ていくと、減らしたことで前の桁との関係が崩れても、続けて直していける。",
  ],
  steps: [
    "右から左へ、隣り合う桁を比べる",
    "前の桁の方が大きければ、前の桁を 1 減らし、そこから右に印を付ける",
    "印から右を全部 9 にする",
  ],
  traits: [
    "計算量: 桁の数だけ",
    "右から見る理由: 直した影響が左へ伝わるから",
  ],
  legend: { c: "比べた 2 桁", s: "1 減らした桁", d: "9 にした桁" },
  input: () => [[6, 6, 8, 4, 2, 7]],
  main: monotone,
  check: (out: int[]) => eq(out, [6, 6, 7, 9, 9, 9]),
};
