import { $, Cells, Table, grid, range, type Card, type int } from "../kit.ts";

function predictMoves(moves: int[]): int {
  const count = grid(9, 3, 0), $n = ["グー", "チョキ", "パー"];
  let hit = 0;
  const $ok: number[] = [];
  for (let i = 2; i < moves.length; i++) {
    const row = moves[i - 2] * 3 + moves[i - 1];
    let guess = 0;
    for (let k = 1; k < 3; k++) {
      if (count[row][k] > count[row][guess]) guess = k;
    }
    const good = guess === moves[i];
    if (good) hit++;
    $ok.push(good ? 1 : 0);
    $(`直前は「${$n[moves[i - 2]]}・${$n[moves[i - 1]]}」。次は「${$n[guess]}」と予想。実際は「${$n[moves[i]]}」で、${good ? "当たり" : "外れ"}。`, Cells("相手の手", moves.slice(0, i + 1).map((m) => $n[m][0]), { c: [i - 2, i - 1], [good ? "d" : "s"]: i }), Table("続いた手を数えた表", count, { c: range(3).filter((k) => k !== guess).map((k) => [row, k]), p: [[row, guess]] }, range(9).map((r) => `${$n[Math.floor(r / 3)][0]}・${$n[r % 3][0]}`), $n), { 当たり: `${hit} / ${i - 1}` });
    count[row][moves[i]]++;
  }
  return hit;
}

export const card: Card = {
  id: "ngram-move-prediction",
  name: "N グラムによる相手の手の予測",
  category: "ゲーム",
  sub: "ゲームAI・意思決定",
  cost: "1 手が O(1)",
  summary: "直前の 2 手のあとに何が続いたかを数えておき、くせを読んで次の手を当てる。",
  about: [
    "人は、でたらめに手を出しているつもりでも、必ずくせが出る。1950 年代、シャノンたちは、直前の結果だけを覚える小さな機械が、人とのじゃんけんのような遊びに勝ち続けることを示した。格闘ゲームの「こちらの動きを読む敵」も、数を数えるだけで作れる。",
  ],
  steps: [
    "直前の 2 手を手がかりにして、表の行を選ぶ",
    "その行で最も多かった手を、次の手と予想する",
    "実際の手を見て、表の数を 1 増やす",
  ],
  traits: [
    "計算量: 表を引くだけ",
    "調整: 直前の 3 手、2 手、1 手の表を合わせると、覚えの早さと正確さが両立する",
  ],
  legend: { c: "使った行", p: "予想した手", d: "当たった", s: "外れた" },
  input: () => [[0, 1, 2, 0, 1, 1, 0, 1, 2, 0, 1, 2, 0, 1, 1, 0, 1, 2]],
  main: predictMoves,
  check: (out: int) => out >= 7,
};
