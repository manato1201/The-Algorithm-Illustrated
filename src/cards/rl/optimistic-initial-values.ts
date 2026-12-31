import { $, Bars, Cells, f, fill, range, type Card, type int } from "../kit.ts";

function optimistic(real: int[], steps: int): int {
  const n = real.length, q = fill(n, 20.0), times = fill(n, 0);
  let k = 0;
  for (let t = 0; t < steps; t++) {
    k = 0;
    for (let i = 1; i < n; i++) {
      if (q[i] > q[k]) k = i;
    }
    // 得は、本当のよさのまわりで 1 だけ揺れる
    const r = real[k] + (t % 3) - 1;
    const $old = q[k];
    q[k] += 0.4 * (r - q[k]);
    times[k]++;
    $(`いちばん高い腕 ${k} を選ぶ。得は ${r}。点が ${f($old, 1)} から ${f(q[k], 1)} へ下がる。`.replace(q[k] > $old ? "下がる" : "\0", "上がる"), Bars("腕の点", q.map((v) => Math.round(v * 10) / 10), { c: k, d: range(n).filter((i) => i !== k) }), Cells("本当のよさ(学ぶ側は知らない)", real, { p: real.indexOf(Math.max(...real)) }), Cells("選んだ回数", times, { c: k }), { 回数: t + 1 });
  }
  return k;
}

export const card: Card = {
  id: "optimistic-initial-values",
  name: "楽観的な初期値",
  category: "強化学習",
  sub: "モデルベース・探索",
  cost: "1 回が O(腕の数)",
  summary: "まだ試していない腕の点を高すぎる値で始め、いちばん高い腕を選ぶだけで、全部を試させる。",
  about: [
    "探すためにわざと損なくじを混ぜるのは、もったいない。初めの点をありえないほど高くしておけば、試した腕は必ずがっかりして点が下がり、まだの腕がいちばん高くなる。くじを一度も使わないのに、ひと通り試してからよい腕に落ち着く、うまい工夫。",
  ],
  steps: [
    "全部の腕の点を、ありえないほど高くする",
    "いちばん点の高い腕を選ぶ",
    "もらった得へ少し近づける。くり返す",
  ],
  traits: [
    "長所: くじを使わないので、動きがいつも同じ",
    "弱点: 腕のよさが途中で変わると、もう探しに行かない",
  ],
  legend: { c: "選んだ腕", d: "腕の点", p: "本当のよさ" },
  input: () => [[3, 6, 4, 8, 5], 22],
  main: optimistic,
  check: (out: int) => out === 3,
};
