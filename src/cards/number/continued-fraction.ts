import { $, Cells, Plot, eq, f, range, type Card, type int } from "../kit.ts";

function continuedFraction(p: int, q: int): int[] {
  const out: int[] = [];
  let a = p, b = q, h0 = 0, h1 = 1, k0 = 1, k1 = 0;
  $(`${p}/${q} = ${f(p / q, 5)} を開く。`, Cells("係数", out), Plot("途中の分数の近さ", { line: { p: [[[0, p / q], [4, p / q]]] } }), { 残り: `${p}/${q}` });
  while (b !== 0) {
    const c = Math.floor(a / b), r = a - c * b;
    out.push(c);
    const h = c * h1 + h0, k = c * k1 + k0;
    h0 = h1;
    h1 = h;
    k0 = k1;
    k1 = k;
    $(`整数の部分は ${c}。${r ? `残りの ${r}/${b} をひっくり返す` : "割り切れた"}。途中の分数は ${h1}/${k1} = ${f(h1 / k1, 5)}。`, Cells("係数", out, { c: out.length - 1, d: range(out.length - 1) }), Plot("途中の分数の近さ", { line: { p: [[[0, p / q], [4, p / q]]] }, pt: { s: [[out.length, h1 / k1]] } }), { 残り: r ? `${b}/${r}` : "なし", 誤差: Math.abs(h1 / k1 - p / q).toFixed(6) });
    a = b;
    b = r;
  }
  $("係数の並びが、もとの分数を表している。", Cells("係数", out, { d: range(out.length) }));
  return out;
}

export const card: Card = {
  id: "continued-fraction",
  name: "連分数展開",
  category: "数論・暗号",
  sub: "合同算術・剰余系",
  cost: "O(log 分母)",
  summary: "分数を「整数 + 1/(整数 + 1/(…))」の形に開き、よい近似の分数を作る。",
  about: [
    "415/93 のような半端な分数を、少ない桁で言い表したい。ユークリッドの互除法の商を並べると連分数になり、途中で切った分数は、同じ大きさの分母の中で最も近い近似になる。円周率の 22/7 や 355/113 もこうして出る。",
  ],
  steps: [
    "整数の部分を取り出し、残りをひっくり返す",
    "割り切れるまで続ける(互除法の商の列と同じ)",
    "係数を前から使い、途中の分数を作る",
  ],
  traits: [
    "近さ: 途中の分数 p/q の誤差は 1/q² より小さい",
    "使いどころ: 歯車の比、暦のうるう年、RSA への攻撃(ウィーナーの攻撃)",
  ],
  legend: { c: "取り出した係数", d: "前の係数", s: "途中の分数" },
  input: () => [415, 93],
  main: continuedFraction,
  check: (out: int[]) => eq(out, [4, 2, 6, 7]),
};
