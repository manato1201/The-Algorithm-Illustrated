import { $, Plane, f, near, type Card, type int, type float } from "../kit.ts";

function babylonian(a: int, start: float): float {
  let x = start;
  for (let t = 0; t < 20; t++) {
    const y = a / x;
    const same = Math.abs(x - y) < 1e-10;
    $(same ? `縦も横も ${f(x, 8)}。正方形になった。` : `面積 ${a} の長方形。横 ${f(x, 5)}、縦 ${f(y, 5)}。答えはこの間にある。`, Plane(`面積 ${a} の長方形`, { box: [0, 0, 9, 9], poly: { [same ? "d" : "c"]: [[[0, 0], [x, 0], [x, y], [0, y]]] } }), { 横: f(x, 8), 縦: f(y, 8) });
    if (same) break;
    x = (x + y) / 2;
  }
  return x;
}

export const card: Card = {
  id: "babylonian-square-root",
  name: "バビロニアの平方根",
  category: "数値計算",
  sub: "求根アルゴリズム",
  cost: "O(log 桁数)",
  summary: "大きすぎる値と小さすぎる値の平均を取り続けて、平方根を求める。",
  about: [
    "約 3700 年前の粘土板に、√2 が小数で 6 桁近く正しく刻まれている。x が平方根より大きければ a ÷ x は小さい。真の値は必ず間にあるので、平均を取れば近づく。じつは、2000 年以上後のニュートン法と同じ計算になっている。",
  ],
  steps: [
    "適当な x を選ぶ。x と a ÷ x の間に答えがある",
    "2 つの平均を、新しい x にする",
    "変わらなくなるまでくり返す",
  ],
  traits: [
    "図で見ると: 面積 a の長方形を、正方形に近づけている",
    "速さ: 正しい桁が 1 回で 2 倍になる",
  ],
  legend: { c: "長方形", d: "正方形になった" },
  input: () => [20, 8],
  main: babylonian,
  check: (out: float, a: int) => near(out * out, a, 1e-9),
};
