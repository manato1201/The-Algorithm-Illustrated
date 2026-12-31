import { $, Table, eq, fill, type Card, type int } from "../kit.ts";

function amicable(n: int): int[][] {
  const s = fill(n + 1, 0), out: int[][] = [];
  for (let d = 1; d <= n; d++) {
    for (let m = 2 * d; m <= n; m += d) s[m] += d;
    if ([1, 2, 4, 5, 10, 11, 20, 110].includes(d)) $(`約数 ${d} を、その倍数 ${2 * d}, ${3 * d}, … に足す。220 の約数の和は、いま ${s[220]}。`, Table("約数の和(途中)", [6, 28, 220, 284, 496].map((v) => [v, s[v]]), { [d === 110 ? "p" : "c"]: [6, 28, 220, 284, 496].map((v, i) => [v, i]).filter(([v]) => v % d === 0 && v > d).map(([, i]) => [i, 1]) }, undefined, ["数", "約数の和"]), Table("見つかった組", [["", ""]]));
  }
  for (let a = 2; a <= n; a++) {
    const b = s[a];
    if (b > a && b <= n && s[b] === a) {
      out.push([a, b]);
      $(`${a} の約数の和は ${b}。${b} の約数の和は ${s[b]} で、元に戻る。友愛数。`, Table("約数の和(途中)", [[a, b], [b, s[b]]], { c: [[0, 0]], p: [[0, 1]], d: [[1, 1]] }, undefined, ["数", "約数の和"]), Table("見つかった組", out.map((r) => [...r]), { d: [[out.length - 1, 0], [out.length - 1, 1]] }));
    } else if (b === a) $(`${a} の約数の和は ${a} 自身。これは完全数。`, Table("約数の和(途中)", [[a, b]], { c: [[0, 0]], p: [[0, 1]] }, undefined, ["数", "約数の和"]), Table("見つかった組", out.length ? out.map((r) => [...r]) : [["", ""]]));
  }
  return out;
}

export const card: Card = {
  id: "amicable-numbers",
  name: "友愛数を探す",
  category: "数論・暗号",
  sub: "素数判定・素因数分解",
  cost: "O(n log n)",
  summary: "自分以外の約数を足すと、互いに相手の数になる 2 つの数の組を、約数の和の表から見つける。",
  about: [
    "220 と 284 は、ピタゴラスの時代から「友情の数」として知られていた。9 世紀にサービト・イブン・クッラが作り方の式を見つけ、18 世紀のオイラーは 60 組以上も見つけた。ところが 2 番目に小さい 1184 と 1210 は長い間見落とされ、1866 年に 16 歳の少年パガニーニが見つけた。",
  ],
  steps: [
    "約数の数 d ごとに、その倍数へ d を足していく(ふるいと同じ)",
    "数 a の約数の和を b とする",
    "b の約数の和が a に戻り、a と b が違えば友愛数",
  ],
  traits: [
    "自分に戻るとき: 完全数(6、28、496 など)",
    "もっと長い輪: 何回かたどって戻る「社交数」もある",
  ],
  legend: { c: "いま調べた数", p: "約数の和", d: "見つかった組" },
  input: () => [1300],
  main: amicable,
  check: (out: int[][]) => eq(out, [[220, 284], [1184, 1210]]),
};
