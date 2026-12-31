import { $, Bars, code, fill, str, type Card, type int } from "../kit.ts";

function crackShift(secret: str, usual: int[]): int {
  const count = fill(26, 0);
  for (const c of secret) count[code(c) - code('A')]++;
  $("暗号文の A〜Z を数えた。", Bars("暗号文の回数", count), Bars("英語でふだん出る割合(千分率)", usual));
  let best = 0, top = -1;
  const $s: number[] = [];
  for (let shift = 0; shift < 26; shift++) {
    let score = 0;
    for (let i = 0; i < 26; i++) score += count[(i + shift) % 26] * usual[i];
    $s.push(score);
    if (score > top) {
      top = score;
      best = shift;
    }
    if (shift < 6 || shift === 25) $(`${shift} ずらしたと考えると、重なりは ${score}。最もよいのは ${best}。`, Bars("ずらし方ごとの重なり", $s, { c: shift === best ? -1 : shift, s: best }), { いまの候補: best });
  }
  return best;
}

export const card: Card = {
  id: "frequency-analysis",
  name: "頻度分析",
  category: "数論・暗号",
  sub: "暗号・鍵交換",
  cost: "O(n)",
  summary: "文字の出る回数を手がかりに、ずらした数を当てる解読法。",
  about: [
    "英語では E がいちばん多く出る。文字を置きかえても、多い・少ないの形はそのまま残る。9 世紀のアラビアの学者キンディーが書き残した、暗号を解く学問の始まり。形の重なりをいちばんよくするずらし方が、鍵の候補になる。",
  ],
  steps: [
    "暗号文の文字を数える",
    "ずらし方を 26 通り試し、ふだんの出やすさとの重なりを計算する",
    "重なりが最も大きいずらし方が、鍵の候補",
  ],
  traits: [
    "効く相手: 1 文字ずつの置きかえ全般",
    "効かない相手: ヴィジュネル暗号や、いまの暗号",
    "必要な長さ: 文が短いと、ふだんの出やすさに近づかない",
  ],
  legend: { c: "試したずらし方", s: "最もよく重なった" },
  input: () => ["WKHHDJOHVOHHSVLQWKHWUHH", [82, 15, 28, 43, 127, 22, 20, 61, 70, 2, 8, 40, 24, 67, 75, 19, 1, 60, 63, 91, 28, 10, 24, 2, 20, 1]],
  main: crackShift,
  check: (out: int) => out === 3,
};
