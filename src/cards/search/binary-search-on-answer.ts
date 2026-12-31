import { $, Bars, INF, Lanes, maxOf, sum, type Card, type int } from "../kit.ts";

function daysNeeded(weights: int[], limit: int): int {
  let days = 1, load = 0;
  for (const w of weights) {
    if (load + w > limit) {
      days++;
      load = 0;
    }
    load += w;
  }
  return days;
}
function smallestShip(weights: int[], days: int): int {
  let lo = maxOf(weights), hi = sum(weights);
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2), need = daysNeeded(weights, mid);
    const $cut: int[] = [];
    let $load = INF;
    for (let $i = 0; $i < weights.length; $i++) { $load += weights[$i]; if ($load > mid) { $cut.push($i); $load = weights[$i]; } }
    $(`積載量 ${mid} なら ${need} 日。${days} 日以内に${need <= days ? "できるので、減らしてみる" : "できないので、増やす"}。`, Bars("荷物の重さ", weights, { c: $cut }), Lanes("答えの範囲", [["積載量", [[lo, hi, `${lo}〜${hi}`, "p"]]]], mid), { 日数: need });
    if (need <= days) hi = mid;
    else lo = mid + 1;
  }
  $(`最小の積載量は ${lo}。`, Lanes("答えの範囲", [["積載量", [[lo - 0.3, lo + 0.3, "", "d"]]]], lo), { 答え: lo });
  return lo;
}

export const card: Card = {
  id: "binary-search-on-answer",
  name: "答えで二分探索",
  category: "探索",
  sub: "配列探索",
  cost: "O(n log 答えの幅)",
  summary: "「答えが x なら条件を満たすか」を判定しながら、答えそのものを二分探索する。",
  about: [
    "「最大を最小にせよ」という問題は、直接解くのは難しくても、「x 以下でできるか」の判定なら簡単なことが多い。できる・できないの境目は 1 か所なので、その境目を二分探索で見つける。ここでは、荷物を順番に k 日で運ぶための、船の最小の積載量を求める。",
  ],
  steps: [
    "答えのありうる範囲を決める(最も重い荷物〜全部の合計)",
    "真ん中の積載量で、何日かかるかを数える",
    "k 日以内なら減らし、超えるなら増やす",
    "できる最小の値で止まる",
  ],
  traits: [
    "条件: 「x でできるなら x+1 でもできる」こと(単調)が必要",
    "計算量: 判定が O(n)、二分探索が log(幅) 回",
    "ほかの例: 本を読み終える速さ、牛舎の間隔、切り出せる木材の長さ",
  ],
  legend: { c: "1 日にのせる荷物の始まり", p: "調べる積載量", d: "答え" },
  input: () => [[3, 2, 2, 4, 1, 4, 5, 3], 4],
  main: smallestShip,
  check: (out: int, weights: int[], days: int) => (() => { const need = (c: number) => { let d = 1, s = 0; for (const w of weights) { if (s + w > c) { d++; s = 0; } s += w; } return d; }; return need(out) <= days && (out === Math.max(...weights) || need(out - 1) > days); })(),
};
