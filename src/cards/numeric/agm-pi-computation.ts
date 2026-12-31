import { $, Plot, Table, f, near, series, type Card, type int, type float } from "../kit.ts";

function agmPi(n: int): float {
  let a = 1.0, b = 1 / Math.sqrt(2), t = 0.25, w = 1.0, pi = 0.0;
  const $a = [a], $b = [b], $r: string[][] = [];
  $("1 と 1/√2 から始める。", Plot("a と b(横は回数)", { line: { c: [series($a)], p: [series($b)], i: [[[0, 0.7], [n, 0.7]]] }, pt: { c: [[0, a]], p: [[0, b]] } }), Table("円周率の見積もり", [["", ""]], {}, undefined, ["見積もり", "まちがい"]));
  for (let k = 1; k <= n; k++) {
    const m = (a + b) / 2;
    $(`${k} 回目。足して 2 で割ると ${f(m, 9)}。`, Plot("a と b(横は回数)", { line: { c: [series([...$a, m])], p: [series($b)], i: [[[0, 0.7], [n, 0.7]]] }, pt: { c: [[k, m]], p: [[k - 1, b]] } }));
    b = Math.sqrt(a * b);
    t -= w * (a - m) * (a - m);
    a = m;
    w *= 2;
    pi = ((a + b) * (a + b)) / (4 * t);
    $a.push(a);
    $b.push(b);
    $r.push([pi.toFixed(12), Math.abs(pi - Math.PI).toExponential(1)]);
    $(`掛けて平方根を取ると ${f(b, 9)}。円周率の見積もりは ${pi.toFixed(12)}。`, Plot("a と b(横は回数)", { line: { c: [series($a)], p: [series($b)], i: [[[0, 0.7], [n, 0.7]]] }, pt: { c: [[k, a]], p: [[k, b]] } }), Table("円周率の見積もり", $r, { d: [[k - 1, 0]] }, undefined, ["見積もり", "まちがい"]));
  }
  return pi;
}

export const card: Card = {
  id: "agm-pi-computation",
  name: "算術幾何平均で円周率を求める",
  category: "数値計算",
  sub: "求根アルゴリズム",
  cost: "くり返しは O(log 桁数) 回",
  summary: "2 つの数の「足して 2 で割る」と「掛けて平方根」をくり返すと一瞬で同じ数に近づく。その途中の差から円周率が出る。",
  about: [
    "18 世紀の終わり、若いガウスはこの 2 つの平均がすばやく出会うことに気付き、楕円の長さの計算と結び付けた。1976 年、ブレントとサラミンが、これを円周率の計算に使えることをそれぞれ示した。1 回ごとに正しい桁数が約 2 倍になり、長い間、世界記録の計算に使われた。",
  ],
  steps: [
    "a = 1、b = 1/√2 から始める",
    "a と b を、足して 2 で割った値と、掛けて平方根を取った値に替える",
    "差の 2 乗に 2ⁿ を掛けて、t から引いていく",
    "(a + b)² ÷ 4t が円周率",
  ],
  traits: [
    "速さ: 3 回で 19 桁、4 回で 41 桁ほど正しくなる",
    "いまの記録: 別の級数の方法が使われることが多い",
  ],
  legend: { c: "足して 2 で割った a", p: "掛けて平方根の b", d: "円周率" },
  input: () => [3],
  main: agmPi,
  check: (out: float) => near(out, Math.PI, 1e-12),
};
