import { $, Plot, f, near, type Card, type int, type float } from "../kit.ts";

function shoot(slope: float, steps: int): float {
  let y = 0.0, v = slope;
  const h = 2 / steps;
  for (let i = 0; i < steps; i++) {
    v -= h * (4 + 0.3 * v * Math.abs(v));
    y += h * v;
  }
  return y;
}
function shooting(first: float, steps: int): float {
  const goal = 3;
  let a = first, b = first + 2, ya = shoot(a, steps), yb = shoot(b, steps);
  const $way = (s: number) => { const p: [number, number][] = [[0, 0]]; let y = 0, v = s; const h = 2 / steps; for (let i = 0; i < steps; i++) { v -= h * (4 + 0.3 * v * Math.abs(v)); y += h * v; p.push([(i + 1) * h, y]); } return p; }, $old = [$way(a)];
  $(`傾き ${a} で打ち出すと、終わりは ${f(ya)}。目標の 3 に届くかを見る。`, Plot("打ち出した道", { line: { c: [$way(a)] }, pt: { d: [[2, goal]] } }), { ずれ: f(ya - goal) });
  $(`傾き ${b} では ${f(yb)}。`, Plot("打ち出した道", { line: { p: [...$old], c: [$way(b)] }, pt: { d: [[2, goal]] } }), { ずれ: f(yb - goal) });
  for (let t = 0; t < 10; t++) {
    if (Math.abs(yb - goal) < 1e-9) break;
    const next = b - ((yb - goal) * (b - a)) / (yb - ya);
    a = b;
    ya = yb;
    $old.push($way(b));
    b = next;
    yb = shoot(b, steps);
    $(`2 つのずれから、傾きを ${f(b, 4)} に直した。終わりは ${f(yb, 4)}。`, Plot("打ち出した道", { line: { p: [...$old], c: [$way(b)] }, pt: { d: [[2, goal]] } }), { ずれ: f(yb - goal, 5) });
  }
  $("目標にちょうど届いた。", Plot("打ち出した道", { line: { d: [$way(b)] }, pt: { d: [[2, goal]] } }));
  return b;
}

export const card: Card = {
  id: "shooting-method",
  name: "シューティング法",
  category: "数値計算",
  sub: "数値積分・微分方程式",
  cost: "回数 × 積分 1 回",
  summary: "的に当たるまで打ち出しの角度を直すように、両端の決まった問題を解く。",
  about: [
    "橋のたわみのように、始まりと終わりの両方の値が決まっている問題は、片端から順に計算できない。始まりの傾きを仮に決めて計算し、終わりの値のずれを見て傾きを直す。大砲を撃っては角度を直すのと同じなので、この名前が付いた。",
  ],
  steps: [
    "始まりの傾きを仮に決め、終わりまで計算する",
    "終わりの値と、目標とのずれを見る",
    "割線法で傾きを直して、くり返す",
  ],
  traits: [
    "長所: ふつうの微分方程式の解き方がそのまま使える",
    "弱点: 傾きのわずかな差で大きく変わる問題では、当てにくい",
  ],
  legend: { s: "外れた道", c: "いまの道", d: "目標", p: "前の道" },
  input: () => [8, 40],
  main: shooting,
  check: (out: float) => (() => { let y = 0, v = out; const h = 2 / 40; for (let i = 0; i < 40; i++) { v -= h * (4 + 0.3 * v * Math.abs(v)); y += h * v; } return near(y, 3, 1e-6); })(),
};
