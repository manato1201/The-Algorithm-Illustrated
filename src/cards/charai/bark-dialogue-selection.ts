import { $, Cells, Table, eq, fill, popcount, range, type Card, type int, type CellMarks } from "../kit.ts";

function pickBark(need: int[], scene: int[], bits: int): int[] {
  const last = fill(need.length, -9), out: int[] = [];
  const $f = ["敵がいる", "近い", "夜", "弾切れ", "ボス"], $t = ["敵だ!", "近いぞ!", "暗くて見えない", "弾がない!", "あれがボスか", "夜のボスは手強い"];
  for (let t = 0; t < scene.length; t++) {
    let best = -1;
    for (let i = 0; i < need.length; i++) {
      if ((need[i] & scene[t]) !== need[i] || t - last[i] < 3) continue;
      if (best < 0 || popcount(need[i]) >= popcount(need[best])) best = i;
    }
    const $m = (m: CellMarks) => Table("台詞の条件", need.map((q) => range(bits).map((b) => ((q >> b) & 1 ? "要" : ""))), m, $t, $f);
    $(`いまの状況: ${$f.filter((_, b) => (scene[t] >> b) & 1).join("・")}。条件が全部そろう台詞を探す。`, $m({ c: need.flatMap((q, i) => range(bits).filter((b) => (q >> b) & 1 && (scene[t] >> b) & 1).map((b) => [i, b])), s: need.flatMap((q, i) => range(bits).filter((b) => (q >> b) & 1 && !((scene[t] >> b) & 1)).map((b) => [i, b])) }), Cells("言った台詞", out.map((i) => $t[i])));
    last[best] = t;
    out.push(best);
    $(`条件が ${popcount(need[best])} つで最も多い「${$t[best]}」を言う。`, $m({ d: range(bits).filter((b) => (need[best] >> b) & 1).map((b) => [best, b]) }), Cells("言った台詞", out.map((i) => $t[i]), { d: out.length - 1 }));
  }
  return out;
}

export const card: Card = {
  id: "bark-dialogue-selection",
  name: "条件の多いものを選ぶ会話の選択",
  category: "キャラクターAI・空間AI",
  sub: "メタAI・ペーシング制御",
  cost: "O(台詞の数 × 条件の数)",
  summary: "いまの状況に合う台詞のうち、条件がいちばん多く書かれたものを選び、場面にぴったりの一言を言わせる。",
  about: [
    "「敵だ」としか言わない仲間は、すぐに飽きられる。2012 年、ある開発会社が、台詞に条件を好きなだけ書き、当てはまる中で最も条件の多いものを選ぶ仕組みを発表した。台詞を足すほど自然に細かくなり、順番や優先度を手で書く必要がない。",
  ],
  steps: [
    "いまの状況を、印の集まりとして持つ",
    "条件が全部当てはまる台詞だけを残す",
    "条件の数が最も多いものを選び、しばらく使わない",
  ],
  traits: [
    "計算量: 前もって条件の数の多い順に並べると、最初の当たりで止められる",
    "長所: 台詞を書く人が、仕組みを知らなくても足せる",
  ],
  legend: { c: "当てはまった条件", s: "足りない条件", d: "選んだ台詞" },
  input: () => [[1, 3, 5, 9, 17, 20], [7, 21, 7, 25], 5],
  main: pickBark,
  check: (out: int[]) => eq(out, [2, 5, 1, 4]),
};
