import { $, Cells, range, type Card, type int } from "../kit.ts";

function removeDigits(num: int[], k: int): int[] {
  const keep: int[] = [];
  let left = k;
  const $gone: number[] = [], $at: number[] = [];
  for (let i = 0; i < num.length; i++) {
    while (left > 0 && keep.length > 0 && keep[keep.length - 1] > num[i]) {
      $gone.push($at.pop()!);
      keep.pop();
      left--;
      $(`${num[i]} の方が小さいので、前の ${num[$gone.at(-1)!]} を消す。`, Cells("もとの桁", num, { c: i, s: $gone }), Cells("残した桁", keep, { d: range(keep.length) }), { あと消せる数: left });
    }
    keep.push(num[i]);
    $at.push(i);
    $(`${num[i]} を積む。`, Cells("もとの桁", num, { c: i, s: $gone }), Cells("残した桁", keep, { d: range(keep.length) }), { あと消せる数: left });
  }
  while (left > 0) {
    keep.pop();
    left--;
  }
  return keep;
}

export const card: Card = {
  id: "remove-k-digits",
  name: "k 桁を消して最小に",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(n)",
  summary: "数から k 桁を消して、残る数をいちばん小さくする。",
  about: [
    "上の桁ほど数の大きさに効く。左から見て、次の桁の方が小さければ、いまの桁を消した方が必ず小さくなる。後から小さい桁が来たときに、前の大きい桁を取り消せるよう、スタックに積みながら進む。",
  ],
  steps: [
    "左から桁を見て、スタックに積む",
    "積む前に、上にある大きい桁を(消せる数だけ)取り除く",
    "消す数が余ったら、最後の桁から消す",
  ],
  traits: [
    "計算量: どの桁も 1 回積まれて 1 回消えるだけの O(n)",
    "形: 小さいものを残す単調スタック",
    "仲間: 同じ文字を 1 つにして、辞書順で最小にする問題",
  ],
  legend: { c: "いまの桁", d: "残した桁", s: "消した桁" },
  input: () => [[1, 4, 3, 2, 2, 1, 9], 3],
  main: removeDigits,
  check: (out: int[]) => out.join("") === "1219",
};
