import { $, Cells, Plane, range, str, type Card, type int, type float } from "../kit.ts";

function geohash(lon: float, lat: float, len: int): str {
  const letters = "0123456789bcdefghjkmnpqrstuvwxyz";
  let x0 = -180.0, x1 = 180.0, y0 = -90.0, y1 = 90.0, out = "";
  const bits: int[] = [];
  for (let i = 0; i < len * 5; i++) {
    let on = 0;
    if (i % 2 === 0) {
      const m = (x0 + x1) / 2;
      if (lon >= m) {
        on = 1;
        x0 = m;
      } else x1 = m;
    } else {
      const m = (y0 + y1) / 2;
      if (lat >= m) {
        on = 1;
        y0 = m;
      } else y1 = m;
    }
    bits.push(on);
    if (bits.length % 5 === 0) {
      let v = 0;
      for (let k = bits.length - 5; k < bits.length; k++) v = v * 2 + bits[k];
      out += letters[v];
    }
    $(`${i % 2 === 0 ? `経度を半分に。${on ? "右" : "左"}` : `緯度を半分に。${on ? "上" : "下"}`}なので ${on}。${(i + 1) % 5 === 0 ? `5 桁たまって「${out[out.length - 1]}」。` : ""}`, Plane("地図(横 = 経度、縦 = 緯度)", { box: [-180, -90, 180, 90], poly: { i: [[[-180, -90], [180, -90], [180, 90], [-180, 90]]], c: [[[x0, y0], [x1, y0], [x1, y1], [x0, y1]]] }, pt: { d: [[lon, lat]] } }), Cells("0 と 1 の列", bits, { p: range(bits.length - 1), c: bits.length - 1 }), { 文字: out });
  }
  return out;
}

export const card: Card = {
  id: "geohash-encoding",
  name: "ジオハッシュ",
  category: "データ構造",
  sub: "空間分割構造",
  cost: "O(桁数)",
  summary: "緯度と経度を半分ずつに分けた答えを、交互に並べて短い文字にし、「先頭が同じなら近い」場所の名前を作る。",
  about: [
    "2 つの数の組のままでは、ふつうの索引で「近くの店」を探せない。2008 年、ニーマイヤーは、場所を短い文字にするサイトを公開した。先頭の文字が同じ物を集めるだけで、同じ四角の中の場所が全部見つかる。いまも、地図を使うデータベースで広く使われる。",
  ],
  steps: [
    "経度の範囲を半分に分け、右なら 1、左なら 0",
    "緯度の範囲を半分に分け、上なら 1、下なら 0",
    "交互にくり返して、0 と 1 の列を作る",
    "5 桁ずつ、32 種類の文字に直す",
  ],
  traits: [
    "長くすると: 1 文字ごとに、四角が 32 分の 1 になる",
    "注意: 境目をはさむと、すぐ近くでも先頭が違う",
  ],
  legend: { c: "選んだ半分", d: "場所", p: "できた桁" },
  input: () => [139.77, 35.68, 3],
  main: geohash,
  check: (out: str) => out === "xn7",
};
