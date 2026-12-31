import { $, Bars, Table, fill, grid, range, sortBy, type Card, type int } from "../kit.ts";

function swiss(power: int[], rounds: int): int[] {
  const n = power.length, win = fill(n, 0), met = grid(n, n, 0);
  for (let r = 0; r < rounds; r++) {
    const order = range(n), used = fill(n, false);
    sortBy(order, (i) => -win[i]);
    const $old = [...win];
    for (const a of order) {
      if (used[a]) continue;
      for (const b of order) {
        if (used[b] || a === b || met[a][b] === 1) continue;
        used[a] = true;
        used[b] = true;
        met[a][b] = 1;
        met[b][a] = 1;
        const w = power[a] > power[b] ? a : b;
        win[w]++;
        $(`${r + 1} 回戦: ${$old[a]} 勝の ${a} 番と ${$old[b]} 勝の ${b} 番。${w} 番の勝ち。`, Bars("勝ち数", win, { d: w, c: w === a ? b : a }), Table("当たった相手", met.map((q, i) => q.map((v, j) => (i === j ? "-" : v ? "済" : ""))), { c: [[a, b], [b, a]] }, range(n).map(String), range(n).map(String)));
        break;
      }
    }
  }
  return win;
}

export const card: Card = {
  id: "swiss-system-pairing",
  name: "スイス式トーナメントの組み合わせ",
  category: "ゲーム/競技プログラミング",
  sub: "ゲームバランス・乱数制御",
  cost: "1 回戦が O(n²)",
  summary: "勝ち数の近い人どうしを、まだ当たっていない相手から選んで組ませ、少ない回数で順位を決める。",
  about: [
    "総当たりは公平だが、100 人いたら 99 試合もかかる。勝ち抜き戦は速いが、1 回負けたら帰るしかない。1895 年にスイスのチェス大会で使われたこの方式では、全員が最後まで戦い、勝っている人どうしが当たっていくので、数回で上位がはっきりする。",
  ],
  steps: [
    "勝ち数の多い順に並べる",
    "上から順に、まだ当たっていない最も近い人と組ませる",
    "結果を加えて、次の回へ",
  ],
  traits: [
    "回数の目安: log₂ n 回で、全勝が 1 人になる",
    "順位が並んだら: 対戦した相手の勝ち数の合計で比べる",
  ],
  legend: { c: "いまの組", d: "勝った人", p: "勝ち数" },
  input: () => [[70, 55, 90, 40, 85, 60, 30, 75], 3],
  main: swiss,
  check: (out: int[]) => out[2] === 3,
};
