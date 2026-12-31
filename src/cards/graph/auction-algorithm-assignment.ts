import { $, Bars, INF, Table, f, fill, perms, range, type Card, type int, type float } from "../kit.ts";

function auction(value: int[][]): int[] {
  const n = value.length, price: float[] = fill(n, 0.0), owner = fill(n, -1), item = fill(n, -1);
  const eps = 0.2;
  while (item.includes(-1)) {
    const i = item.indexOf(-1);
    let first = -1, second = -1.0 * INF, best = -1.0 * INF;
    for (let j = 0; j < n; j++) {
      const gain = value[i][j] - price[j];
      if (gain > best) {
        second = best;
        best = gain;
        first = j;
      } else if (gain > second) second = gain;
    }
    price[first] += best - second + eps;
    const lost = owner[first];
    if (lost >= 0) item[lost] = -1;
    owner[first] = i;
    item[i] = first;
    $(`買い手${i} が品${first} を ${f(price[first])} で落札。${lost >= 0 ? `買い手${lost} は品を失う` : ""}`, Table("価値", value, { c: [[i, first]], d: item.map((j, k) => [k, j]).filter(([k, j]) => j >= 0 && k !== i), s: lost >= 0 ? [[lost, first]] : [] }, value.map((_, k) => `買い手${k}`), value.map((_, k) => `品${k}`)), Bars("値段", price.map((x) => Number(f(x))), { c: first }));
  }
  $("全員が品を手に入れた。", Table("価値", value, { d: item.map((j, k) => [k, j]) }, value.map((_, k) => `買い手${k}`), value.map((_, k) => `品${k}`)));
  return item;
}

export const card: Card = {
  id: "auction-algorithm-assignment",
  name: "オークション法",
  category: "グラフ",
  sub: "最大流・マッチング",
  cost: "O(n³ C) 以下",
  summary: "買い手が値をつり上げて競ることで、価値の合計が最大の割り当てに近づく。",
  about: [
    "1 対 1 の割り当てを、せりの形で解く。買い手は「価値 − 値段」が最も良い品に、2 番目との差だけ高い値を付ける。買い手ごとの計算が独立しているので、並列にしやすい。1979 年に Bertsekas が発表した。",
  ],
  steps: [
    "まだ品のない買い手を 1 人選ぶ",
    "「価値 − 値段」が 1 番と 2 番の品を調べる",
    "1 番の品の値段を「1 番と 2 番の差 + ε」だけ上げて手に入れる",
    "前の持ち主は、品を失って買い手に戻る",
  ],
  traits: [
    "正しさ: 価値が整数で ε < 1/n なら、答えは最適になる",
    "ε の役目: 差が 0 のとき、値が上がらずに止まるのを防ぐ",
    "終わり方: 全員が品を持ったら終わり",
  ],
  legend: { c: "入札した人と品", d: "持ち主が決まった品", s: "品を失った人" },
  input: () => [[[10, 9, 4, 3], [9, 8, 3, 6], [8, 7, 5, 4], [9, 5, 6, 2]]],
  main: auction,
  check: (out: int[], value: int[][]) => out.reduce((s, j, i) => s + value[i][j], 0) === Math.max(...perms(range(4)).map((p) => p.reduce((s, j, i) => s + value[i][j], 0))),
};
