import { $, Cells, Table, eq, range, type Card, type int, type CellMarks } from "../kit.ts";

function unrolled(a: int[], adds: int[][], cap: int): int[] {
  let node: int[][] = [];
  for (let i = 0; i < a.length; i += cap) node.push(a.slice(i, Math.min(a.length, i + cap)));
  const $see = (m: CellMarks) => Table("節(上から順につながる)", node.map((b) => range(cap).map((k) => b[k] ?? null)), m, node.map((_, i) => `節${i}`));
  $("4 個ずつ節に詰めた。", $see({}));
  for (const [i, v] of adds) {
    let n = 0, at = i;
    while (at > node[n].length) {
      at -= node[n].length;
      n++;
    }
    if (node[n].length === cap) {
      const half = Math.floor(cap / 2), next: int[][] = [];
      for (let q = 0; q < node.length; q++) {
        if (q === n) {
          next.push(node[q].slice(0, half));
          next.push(node[q].slice(half, cap));
        } else {
          next.push(node[q]);
        }
      }
      node = next;
      $(`節 ${n} がいっぱいなので、半分を新しい節に分けた。`, $see({ p: range(half).map((k) => [n + 1, k]) }));
      if (at > half) {
        at -= half;
        n++;
      }
    }
    node[n].push(v);
    for (let k = node[n].length - 1; k > at; k--) [node[n][k - 1], node[n][k]] = [node[n][k], node[n][k - 1]];
    $(`${i} 番目に ${v} を入れる。節 ${n} の ${at} 番にずらして入れた。`, $see({ s: [[n, at]], c: range(n).map((q) => [q, 0]) }));
  }
  const out: int[] = [];
  for (const b of node) {
    for (const v of b) out.push(v);
  }
  $("節を順に読むと、入れた後の列になる。", Cells("読んだ列", out, { d: range(out.length) }));
  return out;
}

export const card: Card = {
  id: "unrolled-linked-list",
  name: "展開連結リスト",
  category: "データ構造",
  sub: "確率的・キャッシュ構造",
  cost: "O(n / 塊の大きさ)",
  summary: "1 つの節に何個も値を詰め、連結リストの途中挿入のよさと、配列の速さを合わせる。",
  about: [
    "連結リストは途中に入れるのが得意だが、値ごとに次の場所を覚えるので場所を取り、メモリを飛び飛びに読む。節に小さな配列を持たせると、飛ぶ回数が減る。いっぱいになったら半分に割るのは、B 木と同じ考え。",
  ],
  steps: [
    "節ごとに飛ばしながら、入れる場所のある節を探す",
    "節の配列の中にずらして入れる",
    "いっぱいなら、半分を新しい節に移してつなぐ",
  ],
  traits: [
    "計算量: 探すのに n ÷ 塊の大きさ",
    "場所: 「次」を指す分が、塊の大きさ分の 1 になる",
  ],
  legend: { c: "通った節", s: "入れた値", p: "分かれてできた節" },
  input: () => [[1, 2, 3, 4, 5, 6, 7], [[2, 90], [3, 91], [8, 92]], 4],
  main: unrolled,
  check: (out: int[], a: int[], adds: int[][]) => eq(out, (() => { const b = [...a]; for (const [i, v] of adds) b.splice(i, 0, v); return b; })()),
};
