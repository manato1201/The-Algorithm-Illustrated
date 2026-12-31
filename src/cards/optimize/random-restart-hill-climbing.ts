import { $, Bars, Cells, nextRand, type Card, type int } from "../kit.ts";

function restart(h: int[], tries: int, seed: int): int {
  let s = seed, best = 0;
  const $top: number[] = [];
  for (let t = 0; t < tries; t++) {
    s = nextRand(s);
    let at = s % h.length;
    $(`${t + 1} 回目は ${at} 番から始める。`, Bars("山の高さ", h, { c: at, p: $top.filter((v) => h[v] !== best), d: best ? h.indexOf(best) : -1 }), Cells("これまでに着いた高さ", $top.map((v) => h[v])), { いちばん高い: best });
    while (true) {
      let next = at;
      if (at > 0 && h[at - 1] > h[next]) next = at - 1;
      if (at + 1 < h.length && h[at + 1] > h[next]) next = at + 1;
      if (next === at) break;
      at = next;
    }
    best = Math.max(best, h[at]);
    $top.push(at);
    $(`高い方へ登り、${at} 番(高さ ${h[at]})で止まった。`, Bars("山の高さ", h, { c: h[at] === best ? -1 : at, p: $top.filter((v) => h[v] !== best && v !== at), d: h.indexOf(best) }), Cells("これまでに着いた高さ", $top.map((v) => h[v]), { c: $top.length - 1 }), { いちばん高い: best });
  }
  return best;
}

export const card: Card = {
  id: "random-restart-hill-climbing",
  name: "多点スタート山登り法",
  category: "最適化・確率的手法",
  sub: "局所探索",
  cost: "回数 × 山登り",
  summary: "いろいろな場所から山登りを何度もやり直し、いちばん高い頂上を取る。",
  about: [
    "山登り法は、最初に登り始めた山の頂上で止まる。その山が一番高いとは限らない。なら、違う場所から何度も登ればよい。いちばん高い山のふもとに 1 回でも落ちればよいので、単純だが、とても強い。",
  ],
  steps: [
    "でたらめな場所から始める",
    "となりの方が高ければ移る。頂上に着いたら止まる",
    "場所を変えてやり直し、いちばん高い頂上を覚える",
  ],
  traits: [
    "当たる確率: いちばん高い山のふもとの広さ × 回数",
    "長所: 何台もの計算機で同時にできる",
  ],
  legend: { c: "登っている所", p: "着いた頂上", d: "いちばん高い頂上" },
  big: true,
  input: () => [[3, 5, 8, 6, 4, 2, 5, 9, 12, 15, 13, 10, 6, 3, 7, 11, 9, 4], 5, 9],
  main: restart,
  check: (out: int) => out === 15,
};
