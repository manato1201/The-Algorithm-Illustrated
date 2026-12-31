import { $, Bars, Cells, Plot, fill, series, type Card, type int, type bool } from "../kit.ts";

function spin(cpu: int, hold: int, readFirst: bool): int {
  let owner = -1, left = 0, bus = 0, done = 0, time = 0;
  const state = fill(cpu, 0);
  const $cost: number[] = [];
  while (done < cpu) {
    // 鍵を放す
    if (owner >= 0) {
      left--;
      if (left === 0) {
        state[owner] = 2;
        owner = -1;
        done++;
        bus++;
      }
    }
    const $try: number[] = [], $wait: number[] = [];
    for (let k = 0; k < cpu; k++) {
      const i = (k + time) % cpu;
      if (state[i] !== 0) continue;
      if (readFirst && owner >= 0) {
        $wait.push(i);
        continue;
      }
      bus++;
      $try.push(i);
      if (owner < 0) {
        owner = i;
        left = hold;
        state[i] = 1;
      }
    }
    $cost.push(bus);
    $(`${readFirst ? "読んでから試す" : "いつも書きかえを試す"}: 時刻 ${time}。${owner >= 0 ? `CPU ${owner} が鍵を持つ。` : "全員が終わった。"}${$try.length ? `${$try.length} 台が書きかえを試した。` : "だれも通り道を使わない。"}`, Cells(readFirst ? "CPU(読んでから試す)" : "CPU(いつも試す)", state.map((s, i) => (s === 2 ? "済" : i === owner ? "鍵" : $try.includes(i) ? "試" : "読")), { c: $try.filter((i) => i !== owner), p: $wait, d: owner }), Plot(readFirst ? "通り道を使った回数(読んでから)" : "通り道を使った回数(いつも)", { line: { [readFirst ? "d" : "s"]: [series($cost)] } }));
    time++;
  }
  return bus;
}
function compareLocks(cpu: int, hold: int): int[] {
  const a = spin(cpu, hold, false), b = spin(cpu, hold, true);
  $(`通り道を使った回数は ${a} 回から ${b} 回に減った。`, Bars("通り道を使った回数の合計", [a, b], { s: 0, d: 1 }));
  return [a, b];
}

export const card: Card = {
  id: "test-and-test-and-set-lock",
  name: "TTAS ロック",
  category: "並行処理・並列アルゴリズム",
  sub: "同期・相互排他",
  cost: "待つ間は自分のキャッシュだけ",
  summary: "鍵が空くまでは読むだけで待ち、空いたときだけ書きかえを試して、通信の量を減らす。",
  about: [
    "何度も「書きかえ」を試して待つと、そのたびに全部の CPU のキャッシュが無効になり、鍵を持つ人まで遅くなる。1984 年、ルドルフとシーガルは「まず読むだけで待つ」ことを提案した。読むだけなら手元の写しで済み、通り道が空く。",
  ],
  steps: [
    "鍵を読む。使用中なら、手元の写しを見ながら待つ",
    "空いたと分かったら、書きかえを試す",
    "失敗したら、また読むだけの待ちに戻る",
  ],
  traits: [
    "長所: 待つ間、通り道をふさがない",
    "弱点: 空いた瞬間に全員が一斉に書きかえを試す",
  ],
  legend: { c: "書きかえを試した", p: "読むだけで待つ", d: "鍵を持つ" },
  model: "CPU が順番に 1 手ずつ動くモデルで、通り道を使った回数を数えます。",
  input: () => [4, 3],
  main: compareLocks,
  check: (out: int[]) => out[1] < out[0],
};
