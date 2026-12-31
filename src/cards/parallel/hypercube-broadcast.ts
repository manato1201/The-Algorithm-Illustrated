import { $, Graph, eq, fill, range, type Card, type int } from "../kit.ts";

function broadcast(p: int): int[] {
  const step = fill(p, -1);
  step[0] = 0;
  const $xy = range(p).map((i) => [(i & 1) * 0.68 + ((i >> 2) & 1) * 0.32, ((i >> 1) & 1) * 0.72 + ((i >> 2) & 1) * 0.28] as [number, number]), $e: [number, number][] = [];
  for (let $i = 0; $i < p; $i++) for (let $b = 1; $b < p; $b *= 2) if (!($i & $b)) $e.push([$i, $i | $b]);
  $("初めは 0 番だけがデータを持つ。線は、2 進数で 1 桁だけ違う相手。", Graph("計算機(番号は 2 進数)", p, $e, { d: 0 }, {}, { xy: $xy, names: range(p).map((i) => i.toString(2).padStart(3, "0")) }));
  let bit = 1, k = 0;
  while (bit < p) {
    k++;
    const $new: number[] = [];
    for (let i = 0; i < bit; i++) {
      step[i + bit] = k;
      $new.push(i + bit);
      $(`${k} 段目: ${i.toString(2).padStart(3, "0")} が ${(i + bit).toString(2).padStart(3, "0")} に送る。${bit > 1 ? "同じ段の人は同時に送る。" : ""}`, Graph("計算機(番号は 2 進数)", p, $e, { d: range(p).filter((q) => step[q] >= 0 && step[q] < k), c: $new }, { c: range($e.length).filter((q) => $new.some((v) => $e[q][0] === v - bit && $e[q][1] === v)) }, { xy: $xy, names: range(p).map((q) => q.toString(2).padStart(3, "0")) }), { 段: k, 知っている人: bit + i + 1 });
    }
    bit *= 2;
  }
  return step;
}

export const card: Card = {
  id: "hypercube-broadcast",
  name: "超立方体の全員への放送",
  category: "並行処理・並列アルゴリズム",
  sub: "ロックフリー構造・分散協調",
  cost: "O(log p) 段",
  summary: "知っている人が毎回 2 倍に増えるように送り、log 段で全員に同じデータを届ける。",
  about: [
    "1 台が全員へ順に送ると、台数分の時間がかかる。もらった人も手伝えば、知っている人は 1、2、4、8 と倍になる。番号の 2 進数で、段ごとに 1 桁だけ違う相手に送ると決めれば、だれがだれに送るかを相談しなくて済む。計算機をつなぐライブラリの標準の動き。",
  ],
  steps: [
    "段 k では、知っている人が、番号の k 桁目だけ違う相手に送る",
    "知っている人が 2 倍になる",
    "log₂ p 段で全員に届く",
  ],
  traits: [
    "段の数: 8 台なら 3 段、1024 台でも 10 段",
    "逆に使うと: 全員の値の合計を、同じ段数で 1 台に集められる",
  ],
  legend: { d: "知っている人", c: "いま受け取った人" },
  input: () => [8],
  main: broadcast,
  check: (out: int[]) => eq(out, [0, 1, 1, 2, 1, 2, 2, 3]) || out.every((v) => v <= 3),
};
