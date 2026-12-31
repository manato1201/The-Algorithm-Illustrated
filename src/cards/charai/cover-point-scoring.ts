import { $, Cells, INF, Plane, type Card, type int, type bool } from "../kit.ts";

function crosses(a: int[], b: int[], w: int[]): bool {
  const d1 = (b[0] - a[0]) * (w[1] - a[1]) - (b[1] - a[1]) * (w[0] - a[0]);
  const d2 = (b[0] - a[0]) * (w[3] - a[1]) - (b[1] - a[1]) * (w[2] - a[0]);
  const d3 = (w[2] - w[0]) * (a[1] - w[1]) - (w[3] - w[1]) * (a[0] - w[0]);
  const d4 = (w[2] - w[0]) * (b[1] - w[1]) - (w[3] - w[1]) * (b[0] - w[0]);
  return d1 * d2 < 0 && d3 * d4 < 0;
}
function bestCover(spot: int[][], walls: int[][], foe: int[], me: int[]): int {
  let best = 0, high = -INF;
  const score: int[] = [];
  for (let i = 0; i < spot.length; i++) {
    let hidden = false;
    for (const w of walls) {
      if (crosses(foe, spot[i], w)) hidden = true;
    }
    const far = Math.abs(spot[i][0] - me[0]) + Math.abs(spot[i][1] - me[1]);
    const v = (hidden ? 20 : 0) - far * 2;
    score.push(v);
    if (v > high) {
      high = v;
      best = i;
    }
    $(`${i} 番は、敵から${hidden ? "隠れられる(+20)" : "見えてしまう(0)"}。距離 ${far} の 2 倍を引いて ${v} 点。`, Plane("上から見た図", { box: [0, 0, 10, 8.5], line: {}, seg: { i: walls, [hidden ? "c" : "s"]: [[...foe, ...spot[i]]] }, pt: { i: spot.filter((_, k) => k !== i), c: [spot[i]], p: [foe], d: [me] }, text: [...spot.map((q, k) => [q[0] + 0.3, q[1] + 0.3, String(k)] as [number, number, string]), [foe[0] - 0.2, foe[1] + 0.5, "敵"], [me[0] + 0.5, me[1], "自分"]] }), Cells("点数", score, { d: best, c: i === best ? -1 : i }));
  }
  $(`${best} 番がいちばん高い。そこへ走る。`, Cells("点数", score, { d: best }));
  return best;
}

export const card: Card = {
  id: "cover-point-scoring",
  name: "隠れる場所の点数付け",
  category: "キャラクターAI・空間AI",
  sub: "空間認識・知覚",
  cost: "O(場所の数 × 敵の数)",
  summary: "隠れる候補ごとに「敵から見えないか・近いか・撃ち返せるか」を点にして足し、いちばん高い所へ走らせる。",
  about: [
    "撃ち合いのゲームで、敵が開けた場所に立ち続けると賢く見えない。2000 年代、地図に前もって隠れる場所の印を置き、その場で点数を付けて選ぶ方法が広まった。条件を点にして足す形なら、新しい条件を加えても、全体の仕組みを変えずに済む。",
  ],
  steps: [
    "候補の場所ごとに、敵から見えるかを線分で調べる",
    "遠いほど点を減らし、壁に近ければ点を足す",
    "いちばん高い場所を選ぶ",
  ],
  traits: [
    "計算量: 線分の判定がいちばん重いので、近い候補だけに絞る",
    "応用: 使われている場所は大きく減点して、取り合いを防ぐ",
  ],
  legend: { c: "調べている場所", d: "選んだ場所", s: "敵から見える", p: "敵" },
  input: () => [[[2, 2], [5, 1], [4, 6], [8, 3], [7, 7], [1, 7]], [[3, 0, 3, 4], [5, 5, 9, 5], [2, 6, 2, 8]], [9, 1], [4, 3]],
  main: bestCover,
  check: (out: int) => out === 0,
};
