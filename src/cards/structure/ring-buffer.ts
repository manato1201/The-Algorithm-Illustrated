import { $, Cells, Graph, circleXY, eq, fill, range, type Card, type int } from "../kit.ts";

function ring(a: int[], ops: int[], size: int): int[] {
  const buf = fill(size, 0), out: int[] = [];
  let head = 0, count = 0, k = 0;
  const $see = (c: number) => Graph("輪になった配列", size, range(size).map((i) => [i, (i + 1) % size]), { c: c, p: count && head !== c ? head : -1, d: range(count).map((i) => (head + i) % size).filter((i) => i !== head && i !== c) }, undefined, { dir: true, names: range(size).map((i) => (range(count).some((q) => (head + q) % size === i) ? buf[i] : "")), xy: circleXY(size), sub: range(size).map((i) => `${i}番`) });
  for (const op of ops) {
    if (op === 1) {
      const at = (head + count) % size;
      buf[at] = a[k];
      k++;
      count++;
      $(`${buf[at]} を ${at} 番に書く。`, $see(at), Cells("読んだ値", out), { 中身の数: count });
    } else {
      out.push(buf[head]);
      head = (head + 1) % size;
      count--;
      $(`${out.at(-1)} を読み、読む場所を ${head} 番へ進める。`, $see(-1), Cells("読んだ値", out, { d: out.length - 1 }), { 中身の数: count });
    }
  }
  return out;
}

export const card: Card = {
  id: "ring-buffer",
  name: "リングバッファ",
  category: "データ構造",
  sub: "確率的・キャッシュ構造",
  cost: "O(1)",
  summary: "配列の端と端をつなげて輪にし、先入れ先出しを場所を増やさずに行う。",
  about: [
    "音やキー入力のように流れてくるデータは、書く側と読む側の速さが違う。間に列を置きたいが、先頭を取るたびに全部詰め直すのは無駄。書く場所と読む場所の番号を回し続ければ、同じ配列を何度でも使える。",
  ],
  steps: [
    "書く番号と読む番号を持つ",
    "書いたら書く番号を、読んだら読む番号を 1 進める(端で 0 に戻る)",
    "中身の数で、空か、いっぱいかを見分ける",
  ],
  traits: [
    "計算量: どれも O(1)、場所は増えない",
    "いっぱいのとき: 待つか、古いものを上書きする",
    "長所: 書く人と読む人が 1 人ずつなら、鍵なしで動かせる",
  ],
  legend: { c: "書いた", p: "読む場所", d: "入っている値" },
  input: () => [[7, 3, 9, 4, 8, 1, 6], [1, 1, 1, 0, 1, 1, 0, 0, 1, 1], 4],
  main: ring,
  check: (out: int[]) => eq(out, [7, 3, 9]),
};
