import { $, Cells, Graph, circleXY, eq, fill, range, type Card, type int, type Marks } from "../kit.ts";

function ringBuffer(turn: int[], size: int): int[] {
  // 1 = 書く人の番、0 = 読む人の番
  const box = fill(size, 0), out: int[] = [];
  let head = 0, tail = 0, value = 1;
  const $see = (m: Marks) => Graph("輪の形の箱", size, [], m, {}, { xy: circleXY(size), names: box.map((v) => (v ? String(v) : "")), sub: range(size).map((i) => `${i === tail ? "書" : ""}${i === head ? "読" : ""}`) });
  for (const t of turn) {
    if (t === 1) {
      const next = (tail + 1) % size;
      if (next === head) {
        $("書く人: 次の場所が読む位置に当たる。満員なので待つ。", $see({ s: tail }), Cells("読んだデータ", out));
        continue;
      }
      box[tail] = value;
      const $at = tail;
      value++;
      tail = next;
      $(`書く人: ${box[$at]} を入れて、書く位置を進める。`, $see({ c: $at }), Cells("読んだデータ", out));
    } else {
      if (head === tail) {
        $("読む人: 書く位置と同じ。空なので待つ。", $see({ s: head }), Cells("読んだデータ", out));
        continue;
      }
      out.push(box[head]);
      box[head] = 0;
      const $at = head;
      head = (head + 1) % size;
      $(`読む人: ${out.at(-1)} を取って、読む位置を進める。`, $see({ d: $at }), Cells("読んだデータ", out, { d: out.length - 1 }));
    }
  }
  return out;
}

export const card: Card = {
  id: "ring-buffer-spsc",
  name: "1 対 1 のリングバッファ",
  category: "並行処理・並列アルゴリズム",
  sub: "ロックフリー構造・分散協調",
  cost: "O(1)",
  summary: "書く人は書く位置だけ、読む人は読む位置だけを進めることで、鍵なしでデータを渡す。",
  about: [
    "音の再生のように、絶対に待たされたくない仕事では、鍵を使えない。1977 年、ランポートは、書く人と読む人が 1 人ずつなら、2 つの位置をそれぞれ片方だけが書きかえるようにすれば、鍵がなくても安全に渡せることを証明した。",
  ],
  steps: [
    "書く人: 次の場所が読む位置でなければ、書いてから位置を進める",
    "読む人: 書く位置と同じでなければ、読んでから位置を進める",
    "端まで来たら、初めに戻る",
  ],
  traits: [
    "条件: 書く人と読む人が、1 人ずつのとき",
    "こつ: 満員と空を見分けるため、1 つは空けておく",
  ],
  legend: { c: "書いた", d: "読んだ", s: "待たされた" },
  input: () => [[1, 1, 0, 1, 1, 1, 0, 0, 0, 0, 0, 1], 4],
  main: ringBuffer,
  check: (out: int[]) => eq(out, [1, 2, 3, 4, 5].slice(0, out.length)),
};
