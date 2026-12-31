import { $, Bars, Table, f, type Card, type int, type float } from "../kit.ts";

function hardyWeinberg(groups: int[][]): float[] {
  const out: float[] = [];
  for (const [aa, ab, bb] of groups) {
    const n = aa + ab + bb, p = (2 * aa + ab) / (2 * n), q = 1 - p;
    const hope = [p * p * n, 2 * p * q * n, q * q * n], seen = [aa, ab, bb];
    const $see = (say: string, k: number) => $(say, Table("人数", [seen, hope.map((v) => Math.round(v))], { c: k < 0 ? [] : [[0, k]], p: k < 0 ? [] : [[1, k]] }, ["実際", "見込み"], ["AA", "Aa", "aa"]), Bars("ずれの点数(10 倍、38 が境目)", out.map((v) => Math.round(v * 10)), { d: out.flatMap((v, i) => (v < 3.84 ? [i] : [])), s: out.flatMap((v, i) => (v >= 3.84 ? [i] : [])) }));
    let chi = 0.0;
    $see(`集団 ${out.length}。型 A の割合は (2 × ${aa} + ${ab}) ÷ ${2 * n} = ${f(p, 3)}。`, 0);
    for (let k = 0; k < 3; k++) chi += ((seen[k] - hope[k]) * (seen[k] - hope[k])) / hope[k];
    $see(`混ざった型の見込みは 2 × ${f(p, 2)} × ${f(q, 2)} × ${n} = ${Math.round(hope[1])} 人。実際は ${ab} 人。`, 1);
    out.push(chi);
    $see(`ずれの点数は ${f(chi)}。${chi < 3.84 ? "たまたまの範囲。" : "たまたまとは言いにくい。混ざった型が少なすぎる。"}`, -1);
  }
  return out;
}

export const card: Card = {
  id: "hardy-weinberg-test",
  name: "ハーディ・ワインベルグの検定",
  category: "バイオインフォマティクス",
  sub: "系統樹・クラスタリング",
  cost: "O(1)",
  summary: "型の割合から、かたよりなく結ばれたときの組の人数を見込み、実際の人数とのずれがたまたまかどうかを調べる。",
  about: [
    "強い型が、放っておいても広まるのではないかという疑問に、1908 年、数学者のハーディと医師のワインベルグが別々に答えた。だれとでも同じように結ばれるなら、割合は p²・2pq・q² のまま変わらない。ずれていれば、好みや移住、読み取りの間違いなど、何かが起きている印になる。",
  ],
  steps: [
    "型 A の割合 p を数える",
    "見込みの人数 p²・2pq・q² × 全体 を出す",
    "ずれの 2 乗 ÷ 見込み を足す(カイ二乗)",
    "3.84 より大きければ、たまたまとは言いにくい",
  ],
  traits: [
    "使い道: 遺伝子の読み取りの、品質の確かめ",
  ],
  legend: { p: "見込みの人数", c: "実際の人数", d: "たまたまの範囲", s: "たまたまとは言いにくい" },
  input: () => [[[298, 489, 213], [380, 340, 280], [90, 420, 490]]],
  main: hardyWeinberg,
  check: (out: float[]) => out[0] < 3.84 && out[1] > 3.84 && out[2] < 3.84,
};
