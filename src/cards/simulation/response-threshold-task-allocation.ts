import { $, Bars, Plot, fill, nextRand, range, series, type Card, type int, type float } from "../kit.ts";

function allocate(n: int, steps: int, seed: int): float {
  const busy = fill(n, 0), limit: int[] = [];
  for (let i = 0; i < n; i++) limit.push(4 + i * 3);
  let work = 0.0, s = seed;
  const $w: number[] = [], $b: number[] = [], $d = fill(n, 0);
  for (let t = 0; t < steps; t++) {
    const grow = t < 40 ? 3.0 : 6.0;
    let hands = 0;
    for (let i = 0; i < n; i++) {
      s = nextRand(s);
      const luck = s / 2147483647;
      if (busy[i] === 0) {
        if (luck < (work * work) / (work * work + limit[i] * limit[i] + 0.001)) busy[i] = 1;
      } else if (luck < 0.2) busy[i] = 0;
      hands += busy[i];
    }
    work = Math.max(0.0, work + grow - hands);
    $w.push(work);
    $b.push(hands);
    const $z = busy.forEach((v, i) => ($d[i] += v));
    if (t % 5 === 4) $(t < 40 ? `時刻 ${t + 1}。敏感なハチから先に働き、${hands} 匹で足りている。` : `時刻 ${t + 1}。仕事が 2 倍に増えた。鈍いハチも働き始めて ${hands} 匹。`, Bars("気になり始める度合い", limit, { c: range(n).filter((i) => busy[i]) }), Bars("働いた回数の合計", $d, { c: range(n).filter((i) => busy[i]) }), Plot("たまった仕事と、働く数", { line: { p: [series($w)], d: [series($b)], i: [[[0, 0], [steps, 0]]] } }));
  }
  return work;
}

export const card: Card = {
  id: "response-threshold-task-allocation",
  name: "しきい値による仕事の分担",
  category: "シミュレーション・群知能",
  sub: "群れ行動シミュレーション",
  cost: "1 歩が O(数 × 仕事の数)",
  summary: "仕事のたまり具合が自分の「気になる度合い」を超えたら働く、という決まりで、命令なしに人手がそろう。",
  about: [
    "ハチの巣には命令する者がいない。1996 年、ボナボーたちは、1 匹ごとに気になり始める度合いが違えば、仕事が少し増えただけなら敏感なハチだけが働き、大きく増えれば全員が働くことを示した。働き手を減らしても、残りが自然に埋め合わせる。",
  ],
  steps: [
    "仕事は、放っておくとたまっていく",
    "たまり具合² ÷ (たまり具合² + 度合い²) の確率で働き始める",
    "働いた分だけ仕事が減る。ときどき休む",
  ],
  traits: [
    "長所: 一部が欠けても、全体は動き続ける",
    "応用: 工場の機械や、ロボットの群れの分担",
  ],
  legend: { c: "働いている", i: "休んでいる", p: "たまった仕事", d: "働く数" },
  big: true,
  input: () => [12, 80, 5],
  main: allocate,
  check: (out: float) => out > 0 && out < 60,
};
