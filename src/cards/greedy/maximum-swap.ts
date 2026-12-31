import { $, Cells, eq, fill, range, type Card, type int } from "../kit.ts";

function maxSwap(a: int[]): int[] {
  const v = [...a], last = fill(10, -1);
  for (let i = 0; i < v.length; i++) last[v[i]] = i;
  $("数字ごとに、最後に出る場所を書いておく。", Cells("数", v, {}), Cells("最後の場所(数字 0〜9)", last.map((x) => (x < 0 ? "" : x)), { p: range(10) }));
  for (let i = 0; i < v.length; i++) {
    let to = -1;
    for (let d = 9; d > v[i]; d--) {
      if (last[d] > i) {
        to = d;
        break;
      }
    }
    $(to < 0 ? `${v[i]} より大きい数字は、後ろにない。` : `${v[i]} より大きい ${to} が、後ろの場所 ${last[to]} にある。`, Cells("数", v, { c: i, p: to < 0 ? -1 : last[to] }), Cells("最後の場所(数字 0〜9)", last.map((x) => (x < 0 ? "" : x)), { p: to }));
    if (to < 0) continue;
    const k = last[to];
    v[k] = v[i];
    v[i] = to;
    $(`入れ替えて、${v.join("")} になる。`, Cells("数", v, { d: [i, k] }), Cells("最後の場所(数字 0〜9)", last.map((x) => (x < 0 ? "" : x)), {}));
    break;
  }
  return v;
}

export const card: Card = {
  id: "maximum-swap",
  name: "1 回の入れ替えで最大の数にする",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(桁数)",
  summary: "数の 2 つの桁を 1 回だけ入れ替えて、できるだけ大きな数にする。各数字が最後に出る場所を覚えておく。",
  about: [
    "全部の組を試すと桁数の 2 乗の手間がかかる。大きくするには、できるだけ左の桁を、それより大きい数字に替えたい。替える相手は、同じ数字なら右にある方が、小さい数字を後ろへ追いやれる。この 2 つの理由から、1 回見るだけで決まる。",
  ],
  steps: [
    "0〜9 の数字ごとに、最後に出る場所を覚える",
    "左の桁から、9 から順に、より大きい数字が後ろにあるか調べる",
    "見つかれば入れ替えて終わり",
  ],
  traits: [
    "見つからなければ: 初めから大きい順なので、そのままが最大",
  ],
  legend: { c: "調べている桁", p: "探している数字の場所", d: "入れ替えた桁" },
  input: () => [[9, 9, 7, 3, 6, 8, 1, 8]],
  main: maxSwap,
  check: (out: int[]) => eq(out, [9, 9, 8, 3, 6, 8, 1, 7]),
};
