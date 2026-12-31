import { $, Cells, Plane, eq, f, fill, range, sortBy, sorted, type Card, type int } from "../kit.ts";

function formation(men: int[][], slot: int[][], lead: int[]): int[] {
  const n = men.length, pair: int[][] = [], out = fill(n, -1), used = fill(n, false);
  const $s = slot.map(([x, y]) => [x + lead[0], y + lead[1]]);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const dx = slot[j][0] + lead[0] - men[i][0], dy = slot[j][1] + lead[1] - men[i][1];
      pair.push([dx * dx + dy * dy, i, j]);
    }
  }
  sortBy(pair, (p) => p[0]);
  const $see = () => Plane("人と席", { box: [0, 0, 8, 8], pt: { c: men, p: $s }, seg: { d: range(n).filter((k) => out[k] >= 0).map((k) => [...men[k], ...$s[out[k]]]) }, text: men.map((q, k) => [q[0] + 0.3, q[1] + 0.3, String(k)]) });
  $("くさび形の席を、先頭の位置に合わせて置く。", $see(), Cells("着く席", out.map((v) => (v < 0 ? null : v))));
  for (const [d, i, j] of pair) {
    if (out[i] >= 0 || used[j]) continue;
    out[i] = j;
    used[j] = true;
    $(`残りの中で最も近い組。${i} 番の人が席 ${j} へ(距離 ${f(Math.sqrt(d), 1)})。`, $see(), Cells("着く席", out.map((v) => (v < 0 ? null : v)), { d: i }));
  }
  return out;
}

export const card: Card = {
  id: "formation-slot-assignment",
  name: "隊列の席への割り当て",
  category: "キャラクターAI・空間AI",
  sub: "群衆・マルチエージェント",
  cost: "O(人数²)",
  summary: "隊列の形を「席」の集まりとして先頭に付け、近い人から順に席へ付かせて、ぶつかり合わずに並ばせる。",
  about: [
    "並んで歩く兵士を 1 人ずつ動かすと、角を曲がるたびに形が崩れる。席の位置を先頭の人から見た場所で決めておけば、先頭が向きを変えるだけで、全部の席が一緒に回る。だれがどの席に着くかを近さで決めると、道が交差しないので、すぐに形が整う。",
  ],
  steps: [
    "席の位置を、先頭の向きに合わせて回す",
    "まだの席と人の組を、近い順に決めていく",
    "それぞれが自分の席へ向かう",
  ],
  traits: [
    "計算量: 組を並べ替えて O(n² log n)",
    "よりよい割り当て: 合計の距離を最小にするハンガリー法",
  ],
  legend: { c: "人", p: "席", d: "決まった組" },
  input: () => [[[1, 1], [2, 5], [6, 1], [7, 6], [3, 3]], [[0, 0], [-1, -1], [1, -1], [-2, -2], [2, -2]], [4, 7]],
  main: formation,
  check: (out: int[]) => eq(sorted(out), [0, 1, 2, 3, 4]),
};
