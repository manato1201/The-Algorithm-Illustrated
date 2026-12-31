import { $, Bars, Graph, INF, eq, range, type Card, type int, type bool } from "../kit.ts";

function settle(people: int, shortcut: bool): int {
  // 道 0: 上(混む → 45 分)、道 1: 下(45 分 → 混む)、道 2: 混む → 近道 → 混む
  const on = [people, 0, 0];
  let moved = true, cost = 0;
  const $title = shortcut ? "近道あり" : "近道なし", $say = (t: string, late: number) => $(t, Graph($title, 4, shortcut ? [[0, 1], [1, 3], [0, 2], [2, 3], [1, 2]] : [[0, 1], [1, 3], [0, 2], [2, 3]], {}, { c: [0, 3], p: [1, 2], d: shortcut ? 4 : -1 }, { dir: true, names: ["家", "A", "B", "駅"], xy: [[0, 0.5], [0.5, 0], [0.5, 1], [1, 0.5]] }), Bars(`${$title}: 道ごとの人数(上、下、近道)`, on, { c: range(3) }), { "いちばん遅い人の時間": `${late} 分` });
  while (moved) {
    moved = false;
    for (let k = 0; k < 3; k++) {
      if (on[k] === 0) continue;
      let best = k, low = INF, now = 0;
      for (let j = 0; j < (shortcut ? 3 : 2); j++) {
        // j へ移ったあとの混み具合で、かかる時間を考える
        const to = [...on];
        to[k]--;
        to[j]++;
        const a = to[0] + to[2], b = to[1] + to[2];
        const t = j === 0 ? a + 45 : j === 1 ? 45 + b : a + b;
        if (j === k) now = t;
        if (t < low) {
          low = t;
          best = j;
        }
      }
      cost = now;
      if (low < now) {
        on[k]--;
        on[best]++;
        moved = true;
      }
    }
    if ((on[0] + on[2] * 3) % 9 === 0) $say("1 人ずつ、早い方の道へ移っていく。", cost);
  }
  $say(shortcut ? `全員が近道を通るようになり、全員が ${cost} 分かかる。` : `半分ずつに分かれて落ち着いた。全員が ${cost} 分。`, cost);
  return cost;
}
function braess(people: int): int[] {
  const a = settle(people, false), b = settle(people, true);
  $(`近道を足したのに、${a} 分から ${b} 分へ遅くなった。`, Bars("かかる時間(近道なし、近道あり)", [a, b], { d: 0, s: 1 }));
  return [a, b];
}

export const card: Card = {
  id: "braess-paradox",
  name: "ブライスのパラドックス",
  category: "ゲーム",
  sub: "数理ゲーム理論",
  cost: "1 回が O(人数 × 道の数)",
  summary: "全員が自分に最も早い道を選ぶと、近道を 1 本増やしたせいで、全員が遅くなることがある。",
  about: [
    "1968 年、ブライスは、道を増やすと渋滞がひどくなる例を示した。実際に、ソウルやニューヨークで道を閉じたら流れがよくなったことがある。だれも悪いことをしていないのに全体が損をする、という身近な例で、電気の回路やばねでも同じことが起こる。",
  ],
  steps: [
    "全員が、いまの混み具合で最も早い道へ 1 人ずつ移る",
    "だれも移りたくなくなるまでくり返す",
    "近道を足して、同じことをする",
  ],
  traits: [
    "結果: 近道がなければ 65 分で済むのに、あると全員が近道へ集まって 80 分になる",
    "考え方: みんなの得と、自分の得は一致しない",
  ],
  legend: { c: "混む道", p: "混まない道", d: "かかる時間", s: "遅くなった" },
  input: () => [40],
  main: braess,
  check: (out: int[]) => eq(out, [65, 80]),
};
