import { $, Plane, Table, f, near, range, type Card, type float, type Pt } from "../kit.ts";

function greatCircle(city: float[][]): float[] {
  const out: float[] = [], rad = Math.PI / 180;
  const $n = ["東京", "ロンドン", "ニューヨーク", "シドニー"], $r: (string | number)[][] = [], $lines: Pt[][] = [];
  for (let i = 0; i < city.length; i++) {
    for (let j = i + 1; j < city.length; j++) {
      const a = city[i][0] * rad, b = city[j][0] * rad;
      const u = Math.sin((b - a) / 2), v = Math.sin(((city[j][1] - city[i][1]) * rad) / 2);
      const h = u * u + Math.cos(a) * Math.cos(b) * v * v;
      const d = 2 * 6371 * Math.asin(Math.sqrt(h));
      out.push(d);
      const $xyz = (c: number[]) => [Math.cos(c[0] * rad) * Math.cos(c[1] * rad), Math.cos(c[0] * rad) * Math.sin(c[1] * rad), Math.sin(c[0] * rad)], $p = $xyz(city[i]), $q = $xyz(city[j]), $w = d / 6371;
      const $path = range(41).map((k) => { const s = Math.sin((1 - k / 40) * $w), t = Math.sin((k / 40) * $w), z = [0, 1, 2].map((m) => (s * $p[m] + t * $q[m]) / Math.sin($w)); return [Math.atan2(z[1], z[0]) / rad, Math.asin(z[2]) / rad] as Pt; });
      const $cut: Pt[][] = [[]], $z = $path.forEach((q, k) => { if (k > 0 && Math.abs(q[0] - $path[k - 1][0]) > 180) $cut.push([]); $cut[$cut.length - 1].push(q); }), $k = $r.push([`${$n[i]}〜${$n[j]}`, f(h, 3), Math.round(d)]);
      $(`${$n[i]}と${$n[j]}。h = ${f(h, 3)} なので、距離は ${Math.round(d)} km。`, Plane("地図(横 = 経度、縦 = 緯度)", { box: [-180, -90, 180, 90], line: { i: [[[-180, 0], [180, 0]]], p: $lines.slice(), c: $cut.filter((q) => q.length > 1) }, pt: { d: city.map((c) => [c[1], c[0]] as Pt) } }), Table("距離", $r, { c: [[$r.length - 1, 2]] }, undefined, ["区間", "h", "km"]));
      const $y = $lines.push(...$cut.filter((q) => q.length > 1));
    }
  }
  return out;
}

export const card: Card = {
  id: "haversine-great-circle",
  name: "大円距離(ハーバーサインの公式)",
  category: "計算幾何",
  sub: "凸包・多角形",
  cost: "O(1)",
  summary: "地球の上の 2 点の間の、いちばん短い道の長さを、緯度と経度だけから求める。",
  about: [
    "地図の上で定規を当てても、丸い地球の本当の距離にはならない。船乗りは三角関数の表を使って計算していたが、近い 2 点では、ふつうの式だと桁が足りなくなった。1805 年ごろから、差の半分の角の 2 乗を使う「ハーバーサイン」の表が作られ、近くても遠くても正しく出せるようになった。",
  ],
  steps: [
    "緯度と経度の差の、半分を出す",
    "h = sin²(緯度の差 ÷ 2) + cos × cos × sin²(経度の差 ÷ 2)",
    "距離 = 2 × 半径 × arcsin(√h)",
  ],
  traits: [
    "地図で見ると: 最短の道が、北へふくらんだ曲線に見える",
    "もっと正確に: 地球が少しつぶれた形であることも考える方法がある",
  ],
  legend: { c: "いま求めた道", d: "場所", i: "地図の上のまっすぐな線" },
  model: "地球を半径 6371 km の球とみなしている。",
  input: () => [[[35.7, 139.7], [51.5, -0.1], [40.7, -74], [-33.9, 151.2]]],
  main: greatCircle,
  check: (out: float[]) => near(out[0], 9560, 40),
};
