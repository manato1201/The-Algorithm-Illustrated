import { $, Cells, Lanes, fill, range, sortBy, type Card, type int } from "../kit.ts";

function attackTokens(n: int, tokens: int, ticks: int): int[] {
  const busy = fill(n, 0), rest = fill(n, 0), out = fill(n, 0);
  let free = tokens;
  const $log: [number, number][][] = range(n).map(() => []);
  for (let t = 0; t < ticks; t++) {
    const order = range(n);
    sortBy(order, (i) => out[i]);
    for (let i = 0; i < n; i++) {
      if (busy[i] > 0) {
        busy[i]--;
        if (busy[i] === 0) {
          free++;
          rest[i] = 4;
        }
      } else if (rest[i] > 0) rest[i]--;
    }
    for (const i of order) {
      if (free > 0 && busy[i] === 0 && rest[i] === 0) {
        free--;
        busy[i] = 3;
        out[i]++;
        $log[i].push([t, t + 3]);
      }
    }
    if (t % 3 === 0) $(`時刻 ${t}。札を持つ ${busy.filter((v) => v > 0).length} 体だけが攻撃し、ほかは待つ。`, Lanes("敵ごとの攻撃", $log.map((a, i) => [`敵 ${i}`, a.map(([s, e]) => [s, e, "攻撃", s <= t && t < e ? "c" : "i"])]), t), Cells("攻撃した回数", out, { c: range(n).filter((i) => busy[i] > 0), p: range(n).filter((i) => busy[i] === 0 && rest[i] === 0) }), { 残りの札: free });
  }
  return out;
}

export const card: Card = {
  id: "attack-token-system",
  name: "攻撃トークン(順番に襲う敵)",
  category: "キャラクターAI・空間AI",
  sub: "群衆・マルチエージェント",
  cost: "1 回が O(敵の数)",
  summary: "攻撃してよい札を 2 枚だけ用意し、札を持つ敵だけが襲うことで、囲まれても理不尽にならないようにする。",
  about: [
    "10 体の敵が同時に襲ってくると、どんなに上手でも避けられない。映画の立ち回りのように「1 人ずつ来る」仕組みとして、札を取り合わせる方法が広まった。札の枚数を変えるだけで、難しさを調整できる。待っている敵には、回りこむ動きをさせると自然に見える。",
  ],
  steps: [
    "攻撃したい敵が、札をもらいに行く",
    "札があれば攻撃し、終わったら返して少し休む",
    "なければ、にらみながら待つ",
  ],
  traits: [
    "調整: 難しさに合わせて札の枚数を変える",
    "工夫: 画面の外の敵には、札を渡さない",
  ],
  legend: { c: "攻撃中(札を持つ)", p: "待っている", i: "休んでいる", d: "札の数" },
  input: () => [6, 2, 24],
  main: attackTokens,
  check: (out: int[]) => out.every((v) => v >= 2) && Math.max(...out) - Math.min(...out) <= 2,
};
