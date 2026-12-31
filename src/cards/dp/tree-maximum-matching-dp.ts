import { $, Tree, fill, range, type Card, type int } from "../kit.ts";

function matching(parent: int[]): int {
  const n = parent.length, open = fill(n, 0), used = fill(n, -100), pick = fill(n, -1);
  for (let v = n - 1; v >= 0; v--) {
    let all = 0;
    for (let c = v + 1; c < n; c++) {
      if (parent[c] === v) all += Math.max(open[c], used[c]);
    }
    open[v] = all;
    for (let c = v + 1; c < n; c++) {
      if (parent[c] !== v) continue;
      const got = all - Math.max(open[c], used[c]) + open[c] + 1;
      if (got > used[v]) {
        used[v] = got;
        pick[v] = c;
      }
    }
    $(pick[v] < 0 ? `${v} には子がいない。空きのままで 0 組。` : `${v} が空きなら ${open[v]} 組。${pick[v]} と組めば ${used[v]} 組。`, Tree("木(下の数は、空き / 使う)", parent, { c: v, p: pick[v] }, { sub: range(n).map((x) => (x < v ? "" : `${open[x]}/${used[x] < 0 ? "―" : used[x]}`)) }));
  }
  const $p: number[] = [], $go = (v: number, free: boolean) => { const u = free && used[v] > open[v]; if (u) $p.push(v, pick[v]); for (let c = 0; c < n; c++) if (parent[c] === v) $go(c, !(u && c === pick[v])); };
  const $z = $go(0, true);
  $(`いちばん多くて ${Math.max(open[0], used[0])} 組。${range($p.length / 2).map((i) => `${$p[i * 2]}-${$p[i * 2 + 1]}`).join("、")}。`, Tree("木(下の数は、空き / 使う)", parent, { d: $p }, { sub: range(n).map((x) => `${open[x]}/${used[x] < 0 ? "―" : used[x]}`) }));
  return Math.max(open[0], used[0]);
}

export const card: Card = {
  id: "tree-maximum-matching-dp",
  name: "木の最大マッチング",
  category: "動的計画法",
  sub: "ナップサック・組合せ最適化",
  cost: "O(点)",
  summary: "となりどうしの組を、だれも 2 度使わずにできるだけ多く作る。木なら、葉から「自分を使う・使わない」の 2 つを覚えるだけで求まる。",
  about: [
    "一般の図で組をいちばん多く作るのは、1965 年のエドモンズの方法など、とても手の込んだ計算が要る。だが、つながりが木の形なら、葉から順に決めていける。「自分が空いているか」だけを上に伝えればよいからだ。会社の上司と部下で 2 人組を作る、といった問題に当たる。",
  ],
  steps: [
    "空き = 自分を使わない: 子の良い方を全部足す",
    "使う = 子の 1 人と組む: その子だけ「空き」に替えて 1 を足す",
    "いちばん得な子を選ぶ",
    "根の大きい方が答え",
  ],
  traits: [
    "欲張りでもよい: 葉から順に、空いていれば親と組むだけでも最大になる",
    "重みがあるとき: 欲張りは失敗するが、この表なら解ける",
  ],
  legend: { c: "いま決めた人", p: "組む相手", d: "できた組" },
  input: () => [[-1, 0, 0, 1, 1, 2, 3, 3, 5, 5]],
  main: matching,
  check: (out: int) => out === 4,
};
