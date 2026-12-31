import { $, Plane, Table, type Card, type int, type Pt } from "../kit.ts";

function triples(limit: int): int[][] {
  const out: int[][] = [];
  for (let m = 2; m * m + 1 <= limit; m++) {
    for (let n = 1; n < m; n++) {
      if ((m - n) % 2 === 0) continue;
      let x = m, y = n;
      while (y > 0) {
        const t = x % y;
        x = y;
        y = t;
      }
      const a = m * m - n * n, b = 2 * m * n, c = m * m + n * n;
      const good = x === 1 && c <= limit;
      if (good) out.push([a, b, c]);
      const $n = out.length;
      $(good ? `m = ${m}, n = ${n} から ${a}・${b}・${c}。${a}² + ${b}² = ${c}²。` : `m = ${m}, n = ${n} は${x > 1 ? "公約数があるので" : `斜めの辺が ${c} で大きすぎるので`}捨てる。`, Plane("直角三角形", { box: [0, 0, 48, 42], poly: { d: out.slice(0, good ? $n - 1 : $n).map(([p, q]) => [[0, 0], [p, 0], [0, q]] as Pt[]), [good ? "c" : "s"]: [[[0, 0], [Math.min(a, 48), 0], [0, Math.min(b, 42)]]] } }), Table("見つかった組", $n ? out.map((r) => [...r]) : [["", "", ""]], good ? { c: [0, 1, 2].map((k) => [$n - 1, k]) } : {}, undefined, ["a", "b", "c"]));
    }
  }
  return out;
}

export const card: Card = {
  id: "pythagorean-triples",
  name: "ピタゴラス数の作り方",
  category: "数論・暗号",
  sub: "合同算術・剰余系",
  cost: "O(見つかる数)",
  summary: "3・4・5 のように、直角三角形の 3 辺が全部整数になる組を、2 つの数 m と n から漏れなく作る。",
  about: [
    "3800 年前のバビロニアの粘土板に、すでに大きな組がいくつも刻まれていた。どうやって見つけたのか。紀元前 300 年ごろのユークリッドの本には、m と n から作る式が載っている。互いに素で、片方だけが奇数という条件を付ければ、同じ形の拡大版は出てこない。",
  ],
  steps: [
    "m > n で、片方だけが奇数の組を選ぶ",
    "最大公約数が 1 でなければ捨てる",
    "a = m² − n²、b = 2mn、c = m² + n²",
    "c が上限を超えたら終わり",
  ],
  traits: [
    "漏れがない: 縮められない組は、必ずこの形で 1 回だけ出てくる",
    "別の作り方: 3・4・5 から 3 つの行列で木のようにも作れる",
  ],
  legend: { c: "いま作った三角形", d: "見つかった組", s: "捨てた組" },
  input: () => [50],
  main: triples,
  check: (out: int[][]) => out.length === 7 && out.every(([a, b, c]) => a * a + b * b === c * c),
};
