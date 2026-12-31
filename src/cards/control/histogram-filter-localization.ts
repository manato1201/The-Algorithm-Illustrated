import { $, Bars, Cells, fill, near, range, sum, type Card, type int, type float, type Marks } from "../kit.ts";

function localize(map: int[], see: int[]): float[] {
  const n = map.length;
  let p = fill(n, 1.0 / n);
  const $bar = (m: Marks) => Bars("いそうな度合い(%)", p.map((v) => Math.round(v * 100)), m), $best = () => p.indexOf(Math.max(...p));
  $("初めは、どこにいるか全く分からない。", Cells("通路(1 = ドア)", map), $bar({}));
  for (let t = 0; t < see.length; t++) {
    if (t > 0) {
      const q = fill(n, 0.0);
      for (let i = 0; i < n; i++) {
        // 1 マス進むつもりでも、1 割は動けず、1 割は 2 マス進む
        q[(i + 1) % n] += p[i] * 0.8;
        q[i] += p[i] * 0.1;
        q[(i + 2) % n] += p[i] * 0.1;
      }
      p = q;
      $("1 マス右へ動く。全体がずれ、少しぼける。", Cells("通路(1 = ドア)", map), $bar({}));
    }
    let total = 0.0;
    for (let i = 0; i < n; i++) {
      p[i] *= map[i] === see[t] ? 0.9 : 0.1;
      total += p[i];
    }
    for (let i = 0; i < n; i++) p[i] /= total;
    $(`${see[t] ? "ドア" : "壁"}が見えた。合うマスの確率を上げる。いちばんいそうなのは ${$best()} 番。`, Cells("通路(1 = ドア)", map, { p: range(n).filter((i) => map[i] === see[t]) }), $bar({ c: $best() }));
  }
  return p;
}

export const card: Card = {
  id: "histogram-filter-localization",
  name: "ヒストグラムフィルタによる自己位置推定",
  category: "制御・ロボティクス",
  sub: "状態推定",
  cost: "1 回が O(マスの数)",
  summary: "「どこにいそうか」をマスごとの確率で持ち、見る・動くたびに書きかえて、居場所をしぼる。",
  about: [
    "ロボットは、測った値も動いた距離も少しずつ間違える。1 か所に決めつけず、全部のマスに「いそうな度合い」を持たせれば、間違いを受け止められる。1990 年代の博物館の案内ロボットで使われ、パーティクルフィルタへと発展した。",
  ],
  steps: [
    "初めは、どのマスも同じ確率にする",
    "見えたものと合うマスの確率を上げ、合計を 1 に直す(見る)",
    "動いた分だけ全体をずらし、ずれの分だけぼかす(動く)",
  ],
  traits: [
    "長所: いくつかの候補を同時に持てる",
    "弱点: マスの数が多いと重い",
  ],
  legend: { c: "いちばんいそうなマス", p: "見えた色と合うマス" },
  input: () => [[1, 0, 0, 1, 0, 1, 0, 0, 0, 1], [1, 0, 0, 1]],
  main: localize,
  check: (out: float[]) => near(sum(out), 1) && out.indexOf(Math.max(...out)) === 3,
};
