import { $, Cells, Tree, fill, range, type Card, type int } from "../kit.ts";

function place(a: int[], tree: int[], k: int, next: int): int {
  if (k >= tree.length) return next;
  const i = place(a, tree, 2 * k, next);
  tree[k] = a[i];
  $(`${a[i]} を ${k} 番に置く。`, Cells("整列した配列", a, { c: i }), Cells("置き直した並び", tree, { s: k }));
  return place(a, tree, 2 * k + 1, i + 1);
}
function eytzingerSearch(a: int[], x: int): int {
  const n = a.length, tree = fill(n + 1, 0);
  place(a, tree, 1, 0);
  const $par = range(n).map((i) => (i ? Math.floor((i + 1) / 2) - 1 : -1)), $go: int[] = [];
  let k = 1, best = -1;
  while (k <= n) {
    $go.push(k - 1);
    const right = tree[k] < x;
    $(`${tree[k]} は ${x} ${right ? "より小さいので、右の子へ" : "以上なので、候補にして左の子へ"}。`, Tree("木としての見え方", $par, { p: $go, c: k - 1 }, { names: tree.slice(1) }), Cells("置き直した並び", tree, { c: k }));
    if (right) k = 2 * k + 1;
    else {
      best = tree[k];
      k = 2 * k;
    }
  }
  $(`${x} 以上の最初の値は ${best}。`, Cells("置き直した並び", tree, { d: tree.indexOf(best) }));
  return best;
}

export const card: Card = {
  id: "eytzinger-binary-search",
  name: "アイツィンガー配置の探索",
  category: "探索",
  sub: "配列探索",
  cost: "O(log n)",
  summary: "二分探索の木を幅優先の順に配列へ並べ、キャッシュに乗りやすくした探索。",
  about: [
    "整列した配列の二分探索は、最初の数回で遠くへ飛ぶので、毎回キャッシュの外を読む。木を上の段から順に並べておくと、よく通る上の段が先頭に固まり、次に見る 2 つの候補も隣り合う。大きな配列で数倍速くなることがある。",
  ],
  steps: [
    "整列した値を、番号 k の子が 2k と 2k+1 になる並びに置き直す",
    "1 番から始め、小さければ 2k+1、そうでなければ 2k へ進む",
    "木の外に出たら、最後に左へ曲がった所が「以上」の最初の値",
  ],
  traits: [
    "計算量: 比較の回数は二分探索と同じ。読む場所の近さだけが違う",
    "名前: 家系図の番号の付け方(1590 年の書物)から",
    "弱い所: 値の追加には向かない。変わらない表に使う",
  ],
  input: () => [[2, 5, 8, 12, 17, 23, 31], 11],
  main: eytzingerSearch,
  check: (out: int, a: int[], x: int) => out === Math.min(...a.filter((v) => v >= x)),
};
