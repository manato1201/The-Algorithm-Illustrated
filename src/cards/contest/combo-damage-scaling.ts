import { $, Plot, Table, series, sum, type Card, type int } from "../kit.ts";

function comboDamage(hits: int[], rate: int, least: int): int {
  let scale = 100, total = 0;
  const $a = [0], $b = [0], $d: number[] = [];
  for (let i = 0; i < hits.length; i++) {
    const d = Math.floor((hits[i] * scale) / 100);
    total += d;
    $a.push($a[i] + hits[i]);
    $b.push(total);
    $d.push(d);
    $(`${i + 1} 発目: 重さ ${hits[i]} × ${scale}% = ${d}。`, Table("1 発ごと", [hits, hits.map((_, k) => $d[k] ?? null)], { c: [[1, i]] }, ["もとの重さ", "補正した重さ"]), Plot("合計(横は何発目)", { line: { s: [series($a)], d: [series($b)] } }), { 次の割合: `${Math.max(least, Math.floor((scale * rate) / 100))}%`, 合計: total });
    scale = Math.max(least, Math.floor((scale * rate) / 100));
  }
  return total;
}

export const card: Card = {
  id: "combo-damage-scaling",
  name: "コンボ補正",
  category: "ゲーム/競技プログラミング",
  sub: "ゲームバランス・乱数制御",
  cost: "1 発が O(1)",
  summary: "つながった攻撃ほど 1 発の重さを減らし、長いコンボが気持ちよくても、試合が一瞬で終わらないようにする。",
  about: [
    "格闘ゲームでは、つながる攻撃を見つけるのが楽しい。しかし、つながった分がそのまま加わると、最初の 1 発で試合が決まってしまう。1990 年代の後半から、つながるほど軽くする「補正」が広まった。割合を掛けていくので合計には上限ができ、長くつなぐほど得が小さくなる。",
  ],
  steps: [
    "いまの割合を攻撃の重さに掛けて、体力から引く",
    "割合に決まった倍率を掛けて下げる(下限あり)",
    "つながりが切れたら、割合を元に戻す",
  ],
  traits: [
    "合計の上限: 重さが同じなら、重さ ÷ (1 − 倍率)",
    "調整: 下限があると、最後まで少しは減る",
  ],
  legend: { s: "補正なし", d: "補正あり", c: "いまの 1 発" },
  input: () => [[30, 30, 40, 40, 50, 50, 60, 60], 80, 20],
  main: comboDamage,
  check: (out: int, hits: int[]) => out < sum(hits) && out > 100,
};
