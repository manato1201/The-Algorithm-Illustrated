import { $, Lanes, Plot, curve, f, near, type Card, type int, type float } from "../kit.ts";

function amdahl(serial: int, shared: int, cpu: int[]): float[] {
  const out: float[] = [];
  for (const p of cpu) {
    const time = serial + shared / p;
    out.push((serial + shared) / time);
    $(`${p} 台: ${serial} + ${shared} ÷ ${p} = ${f(time, 1)}。${f(out.at(-1)!, 1)} 倍速い。`, Lanes("かかる時間", [["1 人だけ", [[0, serial, "", "s"]]], [`${p} 台で`, [[serial, time, `${f(shared / p, 1)}`, "c"]]], ["もとの長さ", [[0, serial + shared, "", "i"]]]], time), Plot("台数(横)と、速さの倍率(縦)", { line: { i: [[[1, (serial + shared) / serial], [64, (serial + shared) / serial]]], d: [curve((x) => (serial + shared) / (serial + shared / x), 1, p, 40)] }, pt: { d: out.map((v, i) => [cpu[i], v]) } }), { 上限: `${(serial + shared) / serial} 倍` });
  }
  return out;
}

export const card: Card = {
  id: "amdahls-law",
  name: "アムダールの法則",
  category: "並行処理・並列アルゴリズム",
  sub: "並列計算パターン",
  cost: "O(1)",
  summary: "分けられない仕事が少しでもあると、計算機を何台に増やしても、速さには上限があることを表す。",
  about: [
    "1967 年、小さな計算機をたくさん並べれば大型機に勝てる、という主張に対して、アムダールは「1 人でしかできない部分」が残ることを指摘した。5% でも残れば、何万台使っても 20 倍までしか速くならない。並列化の前に、まず確かめる計算として知られる。",
  ],
  steps: [
    "全体を、分けられる部分とそうでない部分に分ける",
    "分けられる部分だけが、台数で割った時間になる",
    "速さの倍率は 1 ÷ (残り + 分けられる部分 ÷ 台数)",
  ],
  traits: [
    "上限: 1 ÷ 分けられない割合",
    "反対の見方: 問題も大きくすれば効く(グスタフソンの法則)",
  ],
  legend: { s: "分けられない部分", c: "分けて行った部分", d: "速さの倍率" },
  input: () => [10, 90, [1, 2, 4, 8, 16, 64]],
  main: amdahl,
  check: (out: float[]) => near(out[5], 100 / (10 + 90 / 64)) && out.every((v) => v < 10),
};
