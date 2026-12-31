import { $, Cells, Lanes, eq, fill, range, type Card, type int, type Mark } from "../kit.ts";

function heartbeat(beats: int[][], steps: int, limit: int): int[][] {
  const n = beats.length, last = fill(n, 0), dead = fill(n, 0);
  const out: int[][] = [];
  const $bar: [number, number, string, Mark][][] = beats.map(() => []);
  for (let t = 0; t < steps; t++) {
    const $come: number[] = [];
    let $say = "";
    for (let i = 0; i < n; i++) {
      if (beats[i].includes(t)) {
        last[i] = t;
        const $q = $come.push(i);
        if (dead[i] === 1) {
          dead[i] = 0;
          $say = `台 ${"ABC"[i]} からまた届いた。早合点だったので、取り消す。`;
        }
      } else if (dead[i] === 0 && t - last[i] > limit) {
        dead[i] = 1;
        out.push([i, t]);
        $say = `台 ${"ABC"[i]} は ${t - last[i]} 秒も知らせがない。止まったとみなす。`;
      }
    }
    const $z = range(n).forEach((i) => $bar[i].push([t, t + 1, $come.includes(i) ? "♥" : "", dead[i] ? "s" : $come.includes(i) ? "d" : "p"]));
    $($say || `時刻 ${t}。${$come.map((i) => "ABC"[i]).join("・")} から知らせが届いた。`, Lanes("届いた知らせ", $bar.map((b, i) => [`台 ${"ABC"[i]}`, b]), t + 1), Cells("最後に届いてからの時間", last.map((v) => t - v), { c: $come, s: range(n).filter((i) => dead[i]) }));
  }
  return out;
}

export const card: Card = {
  id: "heartbeat-failure-detector",
  name: "ハートビートと時間切れ",
  category: "分散システム",
  sub: "障害検出・選出",
  cost: "1 回が O(台数)",
  summary: "「生きているよ」の知らせを決まった間隔で送り、しばらく来なければ止まったとみなす、最も基本の故障の見つけ方。",
  about: [
    "離れた機械が「止まった」のか「遅いだけ」なのかは、外からは区別できない。そこで、一定の時間だけ知らせがなければ止まったと決める。待つ時間が短いと早合点が増え、長いと気付くのが遅れる。この釣り合いを自動で調整する方法が、のちに生まれた。",
  ],
  steps: [
    "それぞれの台が、決まった間隔で知らせを送る",
    "見張り役は、最後に届いた時刻を覚える",
    "いまの時刻 − 最後の時刻 が上限を超えたら、止まったとみなす",
    "また届いたら、取り消す",
  ],
  traits: [
    "長所: とても単純で、軽い",
    "弱点: 遅れと故障を取り違えることがある",
  ],
  legend: { d: "届いている", p: "まだ待っている", s: "止まったとみなした", c: "いま届いた" },
  input: () => [[[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], [0, 1, 2, 3], [0, 1, 2, 6, 7, 8, 9, 10, 11]], 12, 2],
  main: heartbeat,
  check: (out: int[][]) => eq(out, [[2, 5], [1, 6]]),
};
