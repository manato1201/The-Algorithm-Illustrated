import { $, Cells, Plane, chr, code, range, str, text, type Card, type int, type ch } from "../kit.ts";

function affine(plain: str, a: int, b: int): str {
  const out: ch[] = [];
  const $x = range(26), $pl = { box: [0, 0, 25, 25] as [number, number, number, number], pt: { i: $x.map((v) => [v, (a * v + b) % 26] as [number, number]) } };
  $(`番号 x を ${a}x + ${b} に変える。どの x も、違う場所に行く。`, Cells("もとの文", [...plain]), Plane("x(横)と変えた後の番号(縦)", $pl));
  for (const c of plain) {
    const x = code(c) - code('A'), y = (a * x + b) % 26;
    out.push(chr(code('A') + y));
    $(`${c} は ${x} 番。${a} × ${x} + ${b} = ${a * x + b}、26 で割った余りは ${y} で ${out.at(-1)}。`, Cells("もとの文", [...plain], { c: out.length - 1 }), Plane("x(横)と変えた後の番号(縦)", { ...$pl, pt: { ...$pl.pt, c: [[x, y]] } }), Cells("暗号文", out, { d: range(out.length) }));
  }
  return text(out);
}

export const card: Card = {
  id: "affine-cipher",
  name: "アフィン暗号",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "O(n)",
  summary: "文字の番号 x を ax + b に変えて 26 で割る、シーザー暗号を広げた暗号。",
  about: [
    "足すだけのシーザー暗号に掛け算を加えると、鍵が 312 通りに増える。ただし a が 26 と互いに素でないと、違う文字が同じ文字に重なって戻せなくなる。余りの世界の逆数が必要になる、よい例題。",
  ],
  steps: [
    "鍵 a は 26 と互いに素な数を選ぶ",
    "番号 x を ax + b に変え、26 で割った余りを取る",
    "解くときは b を引いて、a の逆数を掛ける",
  ],
  traits: [
    "鍵の数: 12 × 26 = 312 通り",
    "弱点: 2 文字の対応が分かれば、連立方程式で鍵が解ける",
    "b だけならシーザー暗号、a だけなら乗法暗号",
  ],
  legend: { c: "いま変える文字", d: "変え終わった文字" },
  input: () => ["CIPHER", 5, 8],
  main: affine,
  check: (out: str) => out === "SWFRCP",
};
