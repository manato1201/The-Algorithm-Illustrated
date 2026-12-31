import { $, Cells, eq, sorted, type Card, type int } from "../kit.ts";

function aliquot(n: int): int[] {
  const seen: int[] = [n];
  let v = n;
  while (true) {
    let total = 1;
    const $d = [1];
    for (let d = 2; d * d <= v; d++) {
      if (v % d === 0) {
        total += d;
        if (d * d !== v) total += Math.floor(v / d);
        $d.push(d, v / d);
      }
    }
    if (v === 1) total = 0;
    $(`${v} の、自分以外の約数を集めた。`, Cells("数の列", seen, { c: seen.length - 1 }), Cells("約数", sorted([...new Set($d)])));
    const back = seen.includes(total);
    seen.push(total);
    $(`足すと ${total}。${back ? "前に出た数に戻ったので、輪になる" : ""}`, Cells("数の列", seen, back ? { s: [seen.indexOf(total), seen.length - 1] } : { c: seen.length - 1 }));
    if (back || total <= 1) return seen;
    v = total;
  }
  return seen;
}

export const card: Card = {
  id: "aliquot-sequence",
  name: "約数の和の列",
  category: "数論・暗号",
  sub: "素数判定・素因数分解",
  cost: "O(段数 × √n)",
  summary: "「自分以外の約数の和」を取り続けて、完全数や友愛数を見つける。",
  about: [
    "6 の約数 1・2・3 の和は 6 に戻る(完全数)。220 と 284 は互いの和になる(友愛数)。古代から知られる遊びだが、276 から始めた列が止まるのかどうかは、いまも分かっていない。",
  ],
  steps: [
    "自分以外の約数の和を求める",
    "その和について、同じことを繰り返す",
    "1 に着く、または前に出た数に戻ったら終わり",
  ],
  traits: [
    "1 に着くとき: 途中で素数になった(素数の約数の和は 1)",
    "輪になるとき: 長さ 1 が完全数、2 が友愛数、3 以上が社交数",
    "速くする: 約数は √n までの組で見つかる",
  ],
  legend: { c: "いまの数", s: "前に出た数に戻った" },
  input: () => [562],
  main: aliquot,
  check: (out: int[]) => eq(out, [562, 284, 220, 284]),
};
