import { $, Graph, Lanes, fill, range, sum, type Card, type int, type Mark } from "../kit.ts";

function futures(cost: int[], need: int[][]): int {
  const n = cost.length, start = fill(n, -1), end = fill(n, -1);
  let t = 0, left = n;
  const $name = ["利用者", "商品の表", "住所", "おすすめ", "送料", "画面"];
  while (left > 0) {
    for (let i = 0; i < n; i++) {
      if (start[i] >= 0) continue;
      let ready = true;
      for (const [a, b] of need) {
        if (a === i && (end[b] < 0 || end[b] > t)) ready = false;
      }
      if (ready) {
        start[i] = t;
        end[i] = t + cost[i];
        left--;
      }
    }
    const $run = range(n).filter((i) => start[i] >= 0 && end[i] > t), $done = range(n).filter((i) => end[i] >= 0 && end[i] <= t);
    $(`時刻 ${t}。${$run.length ? `動いているのは ${$run.map((i) => $name[i]).join("・")}。` : ""}${$done.length ? `箱に入ったのは ${$done.map((i) => $name[i]).join("・")}。` : "どの箱も、まだ空。"}`, Lanes("仕事", $name.map((v, i) => [v, start[i] < 0 ? [] : [[start[i], Math.min(end[i], t + 1), "", end[i] <= t ? "d" : "c"]]] as [string, [number, number, string, Mark][]]), t), Graph("頼り合い", n, need.map(([a, b]) => [b, a] as [number, number]), { c: $run, d: $done, p: range(n).filter((i) => start[i] < 0) }, {}, { dir: true, names: $name, xy: [[0.1, 0.25], [0.1, 0.8], [0.38, 0.15], [0.5, 0.75], [0.66, 0.2], [0.92, 0.5]] }));
    t++;
  }
  let out = 0;
  for (const e of end) out = Math.max(out, e);
  $(`時刻 ${out}。最後の「画面」の箱に結果が入った。順番にやると ${sum(cost)} かかる。`, Lanes("仕事", $name.map((v, i) => [v, [[start[i], end[i], "", "d"]]] as [string, [number, number, string, Mark][]]), out), Graph("頼り合い", n, need.map(([a, b]) => [b, a] as [number, number]), { d: range(n) }, {}, { dir: true, names: $name, xy: [[0.1, 0.25], [0.1, 0.8], [0.38, 0.15], [0.5, 0.75], [0.66, 0.2], [0.92, 0.5]] }));
  return out;
}

export const card: Card = {
  id: "futures-promises",
  name: "後で届く結果の約束(フューチャー)",
  category: "並行処理・並列アルゴリズム",
  sub: "並列計算パターン",
  cost: "いちばん長い道の長さ",
  summary: "「結果が後で入る箱」を先に渡しておき、待たずに次の仕事を組み立て、必要な結果がそろった物から進める。",
  about: [
    "結果を待つたびに止まっていては、手が空いてしまう。1977 年、ベイカーとヒューイットは、まだ終わっていない計算を値のように持ち回る「フューチャー」を考えた。いまの多くの言葉にある async / await は、この箱を、ふつうの順番の文のように書けるようにした物。",
  ],
  steps: [
    "仕事を頼むと、すぐに空の箱が返る",
    "箱を使う仕事を、その箱に結び付けておく",
    "結果が入ったら、結び付けた仕事を始める",
    "最後の箱に入ったら終わり",
  ],
  traits: [
    "全体の時間: 仕事の合計ではなく、頼り合いのいちばん長い道",
    "注意: 2 つの箱が互いを待つと、永久に進まない",
  ],
  legend: { c: "いま動いている仕事", p: "待っている仕事", d: "結果が入った箱" },
  input: () => [[3, 4, 2, 3, 2, 1], [[2, 0], [3, 1], [3, 0], [4, 2], [5, 4], [5, 3]]],
  main: futures,
  check: (out: int) => out === 8,
};
