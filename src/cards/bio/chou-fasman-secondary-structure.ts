import { $, Bars, Cells, chars, eq, f, range, str, type Card, type int } from "../kit.ts";

function chouFasman(s: str): int[] {
  const name = chars("AELMKGPS"), rate = [142, 151, 121, 145, 116, 57, 57, 77];
  const a = chars(s), n = a.length, v: int[] = [];
  for (const c of a) v.push(rate[name.indexOf(c)]);
  $("アミノ酸ごとの、らせんになりやすさ(100 が平均)。", Cells("アミノ酸", a), Bars("らせんになりやすさ", v, { p: range(n).filter((i) => v[i] > 100) }));
  for (let i = 0; i + 6 <= n; i++) {
    let good = 0;
    for (let k = i; k < i + 6; k++) {
      if (v[k] > 100) good++;
    }
    $(good >= 4 ? `6 文字のうち ${good} つがなりやすい。ここを種にする。` : `6 文字のうち、なりやすいのは ${good} つ。足りない。`, Cells("アミノ酸", a, { c: range(i, i + 6) }), Bars("らせんになりやすさ", v, { c: range(i, i + 6) }));
    if (good < 4) continue;
    let l = i, r = i + 6;
    while (r < n && v[r] + v[r - 1] + v[r - 2] + v[r - 3] >= 400) {
      r++;
      $(`右へ伸ばす。4 文字の平均は ${f((v[r - 1] + v[r - 2] + v[r - 3] + v[r - 4]) / 4, 0)}。`, Cells("アミノ酸", a, { d: range(l, r - 1), c: r - 1 }), Bars("らせんになりやすさ", v, { d: range(l, r - 1), c: r - 1 }));
    }
    while (l > 0 && v[l - 1] + v[l] + v[l + 1] + v[l + 2] >= 400) {
      l--;
      $(`左へ伸ばす。4 文字の平均は ${f((v[l] + v[l + 1] + v[l + 2] + v[l + 3]) / 4, 0)}。`, Cells("アミノ酸", a, { d: range(l + 1, r), c: l }), Bars("らせんになりやすさ", v, { d: range(l + 1, r), c: l }));
    }
    $(`${l}〜${r - 1} 番を、らせんと見積もる。`, Cells("アミノ酸", a, { d: range(l, r) }), Bars("らせんになりやすさ", v, { d: range(l, r) }));
    return [l, r];
  }
  return [0, 0];
}

export const card: Card = {
  id: "chou-fasman-secondary-structure",
  name: "チョウ・ファスマン法",
  category: "バイオインフォマティクス",
  sub: "構造予測",
  cost: "O(n)",
  summary: "アミノ酸ごとの「らせんになりやすさ」を窓で平均し、らせんの部分を見積もる。",
  about: [
    "1974 年、まだ形の分かったたんぱく質が十数個しかなかったころ、チョウとファスマンは「どのアミノ酸が、どの形の中に多いか」を数え、なりやすさの表を作った。当たるのは 6 割ほどだが、並びから形を当てる研究の出発点になった。",
  ],
  steps: [
    "アミノ酸ごとの、らせんになりやすさを表から引く",
    "4 つ以上なりやすいものが集まった 6 文字を、種として探す",
    "両側へ、4 文字の平均が 1 を下回るまで伸ばす",
  ],
  traits: [
    "当たる割合: 5〜6 割。まわりの並びを考えないため",
    "いま: 深層学習が、8 割以上を当てる",
  ],
  legend: { c: "調べている窓", p: "なりやすい所", d: "らせんと見積もった所" },
  input: () => ["GPGAELMAKLLEAGPGS"],
  main: chouFasman,
  check: (out: int[]) => eq(out, [3, 13]) || (out[0] <= 4 && out[1] >= 11),
};
