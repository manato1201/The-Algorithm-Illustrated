import { $, Bars, Cells, eq, range, sum, type Card, type int } from "../kit.ts";

function equilibrium(a: int[]): int[] {
  const out: int[] = [];
  let all = 0, left = 0;
  for (const x of a) all += x;
  for (let i = 0; i < a.length; i++) {
    const right = all - left - a[i];
    if (left === right) out.push(i);
    $(`場所 ${i}。左は ${left}、右は ${all} − (${left}) − (${a[i]}) = ${right}。${left === right ? "つり合った。" : ""}`, Cells("数", a, { [left === right ? "d" : "c"]: i, p: range(i), s: range(a.length - 1 - i).map((k) => i + 1 + k) }), Bars("左の合計と、右の合計", [left, right], { p: 0, s: 1 }));
    left += a[i];
  }
  return out;
}

export const card: Card = {
  id: "equilibrium-index",
  name: "左右がつり合う場所",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(n)",
  summary: "左の合計と右の合計が同じになる場所を、全体の合計を先に求めておき、左から 1 回見るだけで見つける。",
  about: [
    "場所ごとに左右を足し直すと 2 乗の手間になる。全体の合計が分かっていれば、右の合計は「全体 − 左 − 自分」で出る。1 つを知れば、もう 1 つは引き算で分かる、という累積和の考えの、いちばん短い例。てんびんを支える場所を探すのと似ている。",
  ],
  steps: [
    "全体の合計を求める",
    "左の合計を足しながら進む",
    "右 = 全体 − 左 − 自分",
    "左 = 右 なら、その場所が答え",
  ],
  traits: [
    "仲間: 左の積と右の積を掛ける「自分以外の積」",
  ],
  legend: { c: "調べている場所", p: "左の数", s: "右の数", d: "つり合う場所" },
  input: () => [[-7, 1, 5, 2, -4, 3, 0]],
  main: equilibrium,
  check: (out: int[], a: int[]) => eq(out, range(7).filter((i) => sum(a.slice(0, i)) === sum(a.slice(i + 1)))),
};
