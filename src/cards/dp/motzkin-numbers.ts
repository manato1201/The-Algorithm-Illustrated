import { $, Table, eq, grid, range, type Card, type int } from "../kit.ts";

function motzkin(n: int): int[] {
  const t = grid(n + 1, n + 1, 0), out = [1];
  t[0][0] = 1;
  for (let i = 1; i <= n; i++) {
    for (let h = 0; h <= n; h++) {
      t[i][h] = t[i - 1][h];
      if (h > 0) t[i][h] += t[i - 1][h - 1];
      if (h < n) t[i][h] += t[i - 1][h + 1];
      if (h <= i && h < 2) $(`${i} 歩で高さ ${h}。前の歩の高さ ${h ? `${h - 1}・` : ""}${h}・${h + 1} から来た数を足して ${t[i][h]}。`, Table("道の数(縦 = 歩数、横 = 高さ)", t.map((r, y) => r.slice(0, 6).map((v, x) => (y < i || (y === i && x <= h) ? v || "" : ""))), { c: [[i, h]], p: [h - 1, h, h + 1].filter((x) => x >= 0).map((x) => [i - 1, x]), d: range(i).filter((y) => y < i - 1).map((y) => [y, 0]) }, range(n + 1).map(String), range(6).map(String)));
    }
    out.push(t[i][0]);
  }
  return out;
}

export const card: Card = {
  id: "motzkin-numbers",
  name: "モツキン数",
  category: "動的計画法",
  sub: "数列・部分列",
  cost: "O(n²)",
  summary: "円の上の点を、交わらない線で結ぶ方法の数。「右上・右・右下」の 3 つの動きで、地面にもぐらず 0 に戻る道の数でもある。",
  about: [
    "1948 年、モツキンが、円の上の点を交わらない線で結ぶ方法を数えた。カタラン数の「上と下」だけの道に、「まっすぐ」を加えた物と考えると、同じ表の形で数えられる。RNA のように、折れ曲がって自分とくっつく分子の形の数え方にも現れる。",
  ],
  steps: [
    "表[歩数][高さ] に、道の数を入れる",
    "下・同じ・上 の 3 つから来た数を足す",
    "高さは 0 より下にならない",
    "高さ 0 に戻った数が答え",
  ],
  traits: [
    "式: M(n) = M(n−1) + Σ M(k) M(n−2−k)",
  ],
  legend: { c: "いま計算するマス", p: "足した前のマス", d: "高さ 0 の数" },
  input: () => [7],
  main: motzkin,
  check: (out: int[]) => eq(out, [1, 1, 2, 4, 9, 21, 51, 127]),
};
