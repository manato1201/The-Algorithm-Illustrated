import { $, INF, Seq, Table, f, type Card, type int, type float, type Mark } from "../kit.ts";

function cristian(gap: int, delay: int[][]): float {
  // gap = 本当のずれ(ミリ秒)。delay = [行き, 帰り]
  let now = 100, best = INF, guess = 0.0;
  const $r: (string | number)[][] = [], $m: [number, number, string, Mark][] = [];
  for (const [go, back] of delay) {
    const t0 = now, server = now + go + gap, t1 = now + go + back;
    const trip = t1 - t0;
    const g = server + trip / 2 - t1;
    const $a = $m.push([0, 1, `いま何時?(自分の ${t0})`, "c"], [1, 0, `${server} です`, "p"]), $b = $r.push([`${trip}`, f(g, 1), f(Math.abs(g - gap), 1)]);
    if (trip < best) {
      best = trip;
      guess = g;
    }
    $(`行き帰りに ${trip} ミリ秒。半分の ${trip / 2} を足すと、ずれの見積もりは ${f(g, 1)}。`, Seq("やりとり", ["自分", "時計のサーバー"], $m), Table("それぞれの答え", $r, { d: [0, 1, 2].map((j) => [$r.findIndex((r) => r[0] === `${best}`), j]) }, undefined, ["行き帰り", "見積もり", "まちがい"]), { "使う見積もり": f(guess, 1), "本当のずれ": gap });
    now = t1 + 50;
  }
  return guess;
}

export const card: Card = {
  id: "cristian-clock-synchronization",
  name: "クリスチャンの時刻合わせ",
  category: "分散システム",
  sub: "障害検出・選出",
  cost: "1 回が O(1)",
  summary: "時計のサーバーに聞き、行き帰りにかかった時間の半分を足して、自分の時計を合わせる。",
  about: [
    "時刻を聞いても、答えが届くころには少し古くなっている。1989 年、クリスチャンは、行きと帰りがほぼ同じ時間だと考えて半分を足し、さらに「行き帰りの速かった答えほど正確」だと示した。いまのインターネットの時刻合わせ(NTP)にも、同じ考えが使われている。",
  ],
  steps: [
    "自分の時計で、送った時刻 t0 を書いておく",
    "サーバーの時刻 T と、届いた時刻 t1 を受け取る",
    "T + (t1 − t0) ÷ 2 を、いまの時刻とみなす",
    "何度か聞いて、いちばん速かった答えを使う",
  ],
  traits: [
    "ずれの上限: (行き帰りの時間 ÷ 2) − いちばん短い片道",
    "弱点: 行きと帰りの遅れが違うと、その差の半分だけずれる",
  ],
  legend: { c: "聞いた知らせ", p: "返事", d: "いちばん速かった答え" },
  input: () => [37, [[12, 30], [6, 9], [25, 10], [4, 5], [18, 7], [9, 3]]],
  main: cristian,
  check: (out: float) => Math.abs(out - 37) <= 1,
};
