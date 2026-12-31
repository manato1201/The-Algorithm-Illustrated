import { $, Plane, eq, fill, range, sum, type Card, type int } from "../kit.ts";

function hexRings(most: int): int[] {
  const out = fill(most + 1, 0);
  const $h = (q: number, r: number) => { const x = 1.732 * (q + r / 2), y = -1.5 * r; return range(6).map((k) => [x + 0.94 * Math.sin((k * Math.PI) / 3), y + 0.94 * Math.cos((k * Math.PI) / 3)]); }, $all: number[][] = [];
  for (let $q = -most; $q <= most; $q++) for (let $r = Math.max(-most, -$q - most); $r <= Math.min(most, -$q + most); $r++) $all.push([$q, $r]);
  const $d = ([q, r]: number[]) => Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
  for (let n = 0; n <= most; n++) {
    for (let q = -n; q <= n; q++) {
      for (let r = Math.max(-n, -q - n); r <= Math.min(n, -q + n); r++) {
        const s = -q - r;
        if (Math.max(Math.abs(q), Math.max(Math.abs(r), Math.abs(s))) === n) out[n]++;
      }
    }
    $(n ? `中心から距離 ${n} のマスは ${out[n]} 個。1 周で 6 × ${n}。` : "中心のマス。q = r = s = 0。", Plane("六角形のマス(数字は中心からの距離)", { box: [-7, -6.5, 7, 6.5], poly: { i: $all.filter((a) => $d(a) > n).map(([q, r]) => $h(q, r)), p: $all.filter((a) => $d(a) < n).map(([q, r]) => $h(q, r)), [n ? "d" : "c"]: $all.filter((a) => $d(a) === n).map(([q, r]) => $h(q, r)) }, text: $all.map(([q, r]) => [1.732 * (q + r / 2) - 0.2, -1.5 * r - 0.2, String($d([q, r]))]) }), { 合計: sum(out) });
  }
  const $go = [[0, 0], [1, 0], [2, -1], [3, -2]];
  $("(0, 0) から (3, −2) までの距離は、差 3・2・1 の最大で 3。", Plane("六角形のマス(数字は中心からの距離)", { box: [-7, -6.5, 7, 6.5], poly: { i: $all.filter(([q, r]) => !$go.some((g) => g[0] === q && g[1] === r)).map(([q, r]) => $h(q, r)), d: $go.map(([q, r]) => $h(q, r)) }, text: $all.map(([q, r]) => [1.732 * (q + r / 2) - 0.2, -1.5 * r - 0.2, String($d([q, r]))]) }), { 合計: sum(out) });
  return out;
}

export const card: Card = {
  id: "hexagonal-grid-distance",
  name: "六角形マスの距離と範囲",
  category: "ゲーム",
  sub: "手続き型コンテンツ生成",
  cost: "1 組が O(1)",
  summary: "六角形のマスを「足すと 0 になる 3 つの数」で表すと、距離も範囲も簡単な式になる。",
  about: [
    "四角いマスでは、斜めに動くと距離が 1.4 倍になってしまう。六角形なら、どのとなりも同じ遠さになるので、戦争や探検のゲームで好まれてきた。並びがずれていて計算が面倒だが、立方体を斜めに切った面とみなせば、3 つの座標の足し引きだけで済む。",
  ],
  steps: [
    "マスを q, r, s(q + r + s = 0)で表す",
    "距離は、3 つの差の大きさのうち最大のもの",
    "距離 n 以下のマスは、q と r の範囲を決めて列挙する",
  ],
  traits: [
    "距離 n 以下のマスの数: 3n(n + 1) + 1",
    "動き方: 6 つの向きは、3 つの数の 1 つを +1、別の 1 つを −1 する",
  ],
  legend: { c: "中心", d: "いまの距離のマス", p: "それより近いマス" },
  input: () => [3],
  main: hexRings,
  check: (out: int[]) => eq(out, [1, 6, 12, 18]),
};
