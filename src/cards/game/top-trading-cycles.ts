import { $, Graph, Table, circleXY, eq, fill, range, sorted, type Card, type int, type Marks } from "../kit.ts";

function tradingCycles(want: int[][]): int[] {
  const n = want.length, out = fill(n, -1);
  let left = n;
  while (left > 0) {
    const to = fill(n, -1);
    for (let i = 0; i < n; i++) {
      if (out[i] >= 0) continue;
      let k = 0;
      while (out[want[i][k]] >= 0) k++;
      to[i] = want[i][k];
    }
    const $e = range(n).filter((i) => to[i] >= 0 && to[i] !== i).map((i) => [i, to[i]] as [number, number]), $see = (m: Marks) => Graph("ほしい物の持ち主への矢印", n, $e, { d: range(n).filter((i) => out[i] >= 0 && !((m.c ?? []) as number[]).includes(i)), ...m }, {}, { dir: true, xy: circleXY(n) }), $t = () => Table("ほしい順", want, { d: range(n).filter((i) => out[i] >= 0).map((i) => [i, want[i].indexOf(out[i])]) }, range(n).map((i) => `${i} 番の人`));
    $("残っている全員が、いちばんほしい物の持ち主を指さす。", $see({}), $t());
    let v = 0;
    while (out[v] >= 0) v++;
    for (let i = 0; i < n; i++) v = to[v];
    const ring: int[] = [];
    while (out[v] < 0) {
      out[v] = to[v];
      ring.push(v);
      v = to[v];
      left--;
    }
    $(ring.length > 1 ? `${ring.join(" → ")} が輪になった。この中で交換する。` : `${ring[0]} 番は自分の物がいちばん。そのまま持って抜ける。`, $see({ c: ring }), $t());
  }
  return out;
}

export const card: Card = {
  id: "top-trading-cycles",
  name: "トップ・トレーディング・サイクル",
  category: "ゲーム",
  sub: "数理ゲーム理論",
  cost: "O(n²)",
  summary: "全員が「いま一番ほしい物の持ち主」を指さし、できた輪の中で交換することをくり返す。",
  about: [
    "お金を使わずに、部屋や腎臓の提供相手を取りかえたい。1974 年、シャプレーとスカーフが、ゲールの考えとしてこの方法を示した。だれも前より悪くならず、うそをついても得をしないことが証明されている。実際の腎臓の交換の仕組みにも応用され、2012 年のノーベル経済学賞につながった。",
  ],
  steps: [
    "全員が、残っている中で一番ほしい物の持ち主を指さす",
    "矢印をたどると、必ずどこかに輪がある",
    "輪の人どうしで交換して抜ける。残りの人でくり返す",
  ],
  traits: [
    "保証: 2 人以上が結託しても、これより得にはできない",
    "条件: 1 人が 1 つの物を持って参加すること",
  ],
  legend: { c: "輪になった人", d: "交換を終えた人" },
  input: () => [[[2, 1, 0, 3, 4], [0, 2, 1, 4, 3], [0, 3, 2, 1, 4], [4, 2, 0, 1, 3], [1, 3, 2, 4, 0]]],
  main: tradingCycles,
  check: (out: int[]) => eq(sorted(out), [0, 1, 2, 3, 4]) && out[0] === 2 && out[2] === 0,
};
