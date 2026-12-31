import { $, Plot, f, series, type Card, type int, type float } from "../kit.ts";

function clone(demo: float[][], rounds: int): float[] {
  let a = 0.0, b = 0.0;
  const n = demo.length;
  for (let t = 0; t < rounds; t++) {
    let ga = 0.0, gb = 0.0, err = 0.0;
    for (const [x, u] of demo) {
      const d = a * x + b - u;
      ga += (2 * d * x) / n;
      gb += (2 * d) / n;
      err += (d * d) / n;
    }
    a -= 0.35 * ga;
    b -= 0.35 * gb;
    if (t < 3 || t % 5 === 4) { const $x = [1.2]; for (let $i = 0; $i < 14; $i++) $x.push($x[$i] + 0.7 * (a * $x[$i] + b)); $(`${t + 1} 回目。お手本とのずれの 2 乗は ${f(err, 4)}。学んだ動きでは、道の真ん中へ${Math.abs($x[14]) < 0.2 ? "戻れる" : "なかなか戻れない"}。`, Plot("ずれ(横)とハンドル(縦)", { pt: { i: demo }, line: { d: [[[-1.2, -1.2 * a + b], [1.2, 1.2 * a + b]]] } }), Plot("走らせたときの、真ん中からのずれ", { line: { d: [series($x)], p: [[[0, 0], [14, 0]]] } })); }
  }
  return [a, b];
}

export const card: Card = {
  id: "behavioral-cloning",
  name: "行動の模倣(お手本のまね)",
  category: "強化学習",
  sub: "方策勾配法",
  cost: "1 回が O(お手本の数)",
  summary: "人の動きの記録を「場所 → 行動」の問題集とみなし、ふつうの教師あり学習でそのまま覚える。",
  about: [
    "得の決め方が難しい運転では、上手な人をまねるのが早い。1989 年のアルビンは、運転手のハンドルの記録だけで道を走った。ただし、少しずれると記録にない場所に出て、ますますずれる。集めた後でずれた場所のお手本を足していく工夫が、のちに生まれた。",
  ],
  steps: [
    "人の動きから、場所と行動の組を集める",
    "場所から行動を当てる式を、記録に合わせて直す",
    "学んだ式で動かしてみる",
  ],
  traits: [
    "長所: 得の決め方を考えなくてよい",
    "弱点: 記録にない場所へ出ると、どう動くか分からない",
  ],
  legend: { i: "お手本", c: "ずれの大きい点", d: "学んだ動き", p: "道の真ん中" },
  model: "道の真ん中からのずれに対して、ハンドルを切る量を 1 次式で学びます。",
  input: () => [[[-1, 0.52], [-0.6, 0.27], [-0.2, 0.12], [0.1, -0.03], [0.5, -0.27], [0.9, -0.44], [1.1, -0.57]], 30],
  main: clone,
  check: (out: float[]) => Math.abs(out[0] + 0.5) < 0.08 && Math.abs(out[1]) < 0.06,
};
