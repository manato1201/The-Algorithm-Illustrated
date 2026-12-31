import { $, Cells, Plane, eq, type Card, type int } from "../kit.ts";

function farey(n: int): int[][] {
  const out = [[0, 1], [1, n]];
  while (out[out.length - 1][0] < out[out.length - 1][1]) {
    const k = out.length, a = out[k - 2][0], b = out[k - 2][1], c = out[k - 1][0], d = out[k - 1][1];
    const t = Math.floor((n + b) / d);
    out.push([t * c - a, t * d - b]);
    $(`k = (${n} + ${b}) ÷ ${d} = ${t}。次は (${t} × ${c} − ${a}) / (${t} × ${d} − ${b}) = ${out[k][0]}/${out[k][1]}。`, Cells("分数の列", out.map(([p, q]) => `${p}/${q}`), { c: k, p: [k - 1, k - 2] }), Plane("分数の上に置いた円", { box: [0, 0, 1, 0.6], line: { i: [[[0, 0], [1, 0]]] }, circ: { d: out.slice(0, k).map(([p, q]) => [p / q, 0.5 / (q * q), 0.5 / (q * q)]), c: [[out[k][0] / out[k][1], 0.5 / out[k][1] ** 2, 0.5 / out[k][1] ** 2]] } }));
  }
  return out;
}

export const card: Card = {
  id: "farey-sequence",
  name: "ファレイ数列",
  category: "数論・暗号",
  sub: "合同算術・剰余系",
  cost: "O(項の数)",
  summary: "分母が n 以下の分数を、小さい順に 1 つずつ、前の 2 つだけから作り出す。",
  about: [
    "1816 年、地質学者のファレイは、分母に上限のある分数を並べると「真ん中の分数は、両どなりの上どうし・下どうしを足した形になる」と雑誌に書いた。証明は数学者のコーシーが付けた。前の 2 つがあれば次が計算でき、並べ替えも、約分もいらない。",
  ],
  steps: [
    "先頭は 0/1 と 1/n",
    "k = (n + 前の前の分母) ÷ 前の分母 の切り捨て",
    "次の分子 = k × 前の分子 − 前の前の分子(分母も同じ)",
    "1/1 になるまでくり返す",
  ],
  traits: [
    "となりの性質: b × c − a × d が、いつも 1 になる",
    "図で見ると: 分数の上に置いた円が、となりとちょうど接する",
  ],
  legend: { c: "いま作った分数", p: "前の 2 つ", d: "円" },
  input: () => [5],
  main: farey,
  check: (out: int[][]) => eq(out, [[0, 1], [1, 5], [1, 4], [1, 3], [2, 5], [1, 2], [3, 5], [2, 3], [3, 4], [4, 5], [1, 1]]),
};
