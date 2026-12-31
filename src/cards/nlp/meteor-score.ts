import { $, Bars, Cells, f, fill, str, type Card, type float } from "../kit.ts";

function meteor(got: str[], want: str[]): float {
  const at = fill(got.length, -1), used = fill(want.length, false);
  for (let i = 0; i < got.length; i++) {
    // 前の単語の続きに当たる場所を優先する
    if (i > 0 && at[i - 1] >= 0) {
      const j = at[i - 1] + 1;
      if (j < want.length && !used[j] && want[j] === got[i]) at[i] = j;
    }
    for (let j = 0; j < want.length; j++) {
      if (at[i] < 0 && !used[j] && want[j] === got[i]) at[i] = j;
    }
    if (at[i] >= 0) used[at[i]] = true;
    $(at[i] >= 0 ? `「${got[i]}」は、お手本の ${at[i]} 番と合う。` : `「${got[i]}」はお手本にない。`, Cells("翻訳", got, { [at[i] >= 0 ? "c" : "s"]: i }), Cells("お手本", want, { c: at[i] }), Cells("対応する番号", at.map((v) => (v < 0 ? "" : v))));
  }
  let hit = 0, chunk = 0;
  const $edge: number[] = [];
  for (let i = 0; i < got.length; i++) {
    if (at[i] < 0) continue;
    hit++;
    if (i === 0 || at[i - 1] < 0 || at[i] !== at[i - 1] + 1) {
      chunk++;
      $edge.push(i);
    }
  }
  $(`続けて合うかたまりは ${chunk} 個。少ないほど、並び順がよい。`, Cells("翻訳", got, { d: $edge }), Cells("対応する番号", at.map((v) => (v < 0 ? "" : v)), { d: $edge }));
  if (hit === 0) return 0;
  const p = hit / got.length, r = hit / want.length;
  const mean = (10 * p * r) / (r + 9 * p), penalty = 0.5 * Math.pow(chunk / hit, 3);
  $(`合った割合の平均は ${f(mean)}、並びの減点は ${f(penalty)}。点数は ${f(mean * (1 - penalty), 3)}。`, Bars("点数の内訳(×100)", [mean, penalty, mean * (1 - penalty)].map((v) => Math.round(v * 100)), { d: 2 }), { 翻訳側: f(p), お手本側: f(r) });
  return mean * (1 - penalty);
}

export const card: Card = {
  id: "meteor-score",
  name: "METEOR スコア",
  category: "自然言語処理",
  sub: "要約・訂正",
  cost: "O(単語の数)",
  summary: "翻訳とお手本の単語を対応させ、合った割合に並び順の乱れの罰を加えて採点する。",
  about: [
    "BLEU は「合った語のつながり」だけを見るので、お手本の言葉がどれだけ抜けているかを直接には見ない。2005 年の METEOR は、お手本側の割合を重く見て、さらに並び順の乱れを罰することで、人の採点により近づけた。",
  ],
  steps: [
    "翻訳とお手本の、同じ単語を 1 対 1 で対応させる",
    "合った割合を両側から求め、お手本側を 9 倍重く見て平均する",
    "続けて合うかたまりの数が多いほど、並びが乱れているとして減点する",
  ],
  traits: [
    "本来の版: 語形の違いや同じ意味の語も対応させる",
    "計算量: 単語の数に比例(対応づけを除く)",
  ],
  legend: { c: "対応させた単語", d: "続けて合ったかたまり", s: "合わなかった単語" },
  input: () => [["on", "the", "mat", "sat", "the", "cat"], ["the", "cat", "sat", "on", "the", "mat"]],
  main: meteor,
  check: (out: float) => out > 0.3 && out < 1,
};
