import { $, Tree, range, type Card, type int, type Marks } from "../kit.ts";

function merge(key: int[], left: int[], right: int[], dist: int[], a: int, b: int): int {
  if (a < 0) return b;
  if (b < 0) return a;
  const $draw = (m: Marks) => { const ids = range(key.length).filter((v) => key[v] >= 0), par = ids.map((v) => { const q = ids.findIndex((u) => left[u] === v || right[u] === v); return q; }); return Tree("ヒープ(数字は値)", par, { c: [m.c].flat().map((v) => ids.indexOf(v as number)), s: [m.s].flat().map((v) => (v === undefined ? -1 : ids.indexOf(v as number))) }, { names: ids.map((v) => key[v]), sub: ids.map((v) => `距離${dist[v]}`) }); };
  const top = key[a] <= key[b] ? a : b, low = top === a ? b : a;
  $(`${key[a]} と ${key[b]} を比べ、小さい ${key[top]} を根にする。`, $draw({ c: [a, b] }));
  right[top] = merge(key, left, right, dist, right[top], low);
  const l = left[top], r = right[top];
  if ((l < 0 ? 0 : dist[l]) < (r < 0 ? 0 : dist[r])) {
    left[top] = r;
    right[top] = l;
  }
  dist[top] = 1 + (right[top] < 0 ? 0 : dist[right[top]]);
  $(left[top] === r && r !== l ? `${key[top]} は右の方が深いので、左右を入れ替えた。` : `${key[top]} の右の子につないだ。左の方が深いままでよい。`, $draw(left[top] === r ? { s: top } : { c: top }));
  return top;
}
function leftist(a: int[], b: int[]): int {
  const key: int[] = [], left: int[] = [], right: int[] = [], dist: int[] = [];
  let root = -1, other = -1;
  for (const v of a) {
    key.push(v);
    left.push(-1);
    right.push(-1);
    dist.push(1);
  }
  for (const v of b) {
    key.push(v);
    left.push(-1);
    right.push(-1);
    dist.push(1);
  }
  // 1 つ目は 3 を根、2 つ目は 6 を根とする、手で作った左偏の木
  left[0] = 1;
  right[0] = 2;
  left[1] = 3;
  right[1] = 4;
  left[2] = 5;
  left[6] = 7;
  right[6] = 8;
  left[7] = 9;
  left[8] = 10;
  dist[0] = 2;
  dist[1] = 2;
  dist[6] = 2;
  root = 0;
  other = 6;
  root = merge(key, left, right, dist, root, other);
  return key[root];
}

export const card: Card = {
  id: "leftist-heap",
  name: "左偏ヒープ",
  category: "データ構造",
  sub: "木構造",
  cost: "合併 O(log n)",
  summary: "2 つのヒープを素早く 1 つに合わせられるように、左側を深くしておく木。",
  about: [
    "配列の二分ヒープは速いが、2 つを合わせるには作り直しになる。右の道をいつも短く保っておけば、右側だけをたどって合わせることができ、log n 回で済む。1972 年に考えられた、合わせられるヒープの最初の例。",
  ],
  steps: [
    "2 つの根を比べ、小さい方を全体の根にする",
    "その右の子と、もう一方のヒープを合わせる",
    "左より右が深くなったら、左右を入れ替える",
  ],
  traits: [
    "計算量: 合併・追加・取り出しが O(log n)",
    "深さの測り方: いちばん近い空きまでの距離を使う",
    "仲間: 距離も持たない、もっと簡単なねじれヒープ",
  ],
  legend: { c: "比べた根", s: "左右を入れ替えた", d: "合わせ終わった" },
  input: () => [[3, 10, 8, 21, 14, 17], [6, 12, 7, 18, 24]],
  main: leftist,
  check: (out: int) => out === 3,
};
