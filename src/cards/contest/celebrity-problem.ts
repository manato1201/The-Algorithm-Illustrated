import { $, Cells, Table, range, type Card, type int } from "../kit.ts";

function celebrity(knows: int[][]): int {
  const n = knows.length;
  let who = 0;
  const $out: number[] = [];
  const $g = (x: number, y: number, done: boolean, say: string) => $(say, Table("知っているか(縦の人が横の人を)", knows.map((r, i) => r.map((v, j) => (i === j ? "-" : v ? "○" : "×"))), { [done ? "d" : "c"]: done ? range(n).flatMap((k) => [[k, y], [y, k]]) : [[x, y]] }, range(n).map(String), range(n).map(String)), Cells("人", range(n), { s: $out, [done ? "d" : "c"]: who }));
  for (let i = 1; i < n; i++) {
    const yes = knows[who][i] === 1;
    const $old = who;
    if (yes) who = i;
    $out.push(yes ? $old : i);
    $g($old, i, false, `${$old} 番は ${i} 番を知っているか → ${yes ? `はい。${$old} 番は有名人ではない。` : `いいえ。${i} 番は有名人ではない。`}`);
  }
  for (let i = 0; i < n; i++) {
    if (i !== who && (knows[who][i] === 1 || knows[i][who] === 0)) return -1;
  }
  $g(0, who, true, `${who} 番は、だれも知らず、全員に知られている。有名人だった。`);
  return who;
}

export const card: Card = {
  id: "celebrity-problem",
  name: "有名人を探す",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n)",
  summary: "「A は B を知っているか」と 1 回聞くたびに 1 人を候補から外し、全員に知られ、だれも知らない人を見つける。",
  about: [
    "有名人とは、全員から知られているのに、自分はだれも知らない人のこと。全部の組に聞くと n² 回かかる。しかし 1 回聞くだけで、知っていれば聞かれた側だけが残り、知らなければ相手が消える。n−1 回で候補は 1 人になり、あとは確かめるだけ。",
  ],
  steps: [
    "候補を 0 番とする",
    "次の人を知っているかと候補に聞き、知っていれば候補を次の人に変える",
    "残った候補が本当に有名人か、全員について確かめる",
  ],
  traits: [
    "質問の数: 3n 回以下",
    "考え方: 質問の答えがどちらでも、必ず 1 人減らせる",
  ],
  legend: { c: "いまの候補", p: "聞いた相手", s: "外れた人", d: "有名人" },
  input: () => [[[0, 1, 1, 1, 0, 0], [0, 0, 1, 1, 0, 1], [1, 0, 0, 1, 0, 0], [0, 0, 0, 0, 0, 0], [1, 0, 0, 1, 0, 1], [0, 1, 0, 1, 1, 0]]],
  main: celebrity,
  check: (out: int) => out === 3,
};
