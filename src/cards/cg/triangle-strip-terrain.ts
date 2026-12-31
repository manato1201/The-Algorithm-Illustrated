import { $, Cells, Plane, range, type Card, type int } from "../kit.ts";

function strips(w: int, h: int): int {
  const order: int[] = [];
  let tris = 0;
  const $t: number[][][] = [], $p = (i: number) => [i % w, h - 1 - Math.floor(i / w)];
  for (let y = 0; y + 1 < h; y++) {
    if (y > 0) {
      order.push(order[order.length - 1]);
      order.push(y * w);
      $("行の終わり。同じ番号を 2 度書いて、面積 0 の三角形で次の行へつなぐ。", Plane("上から見た格子", { box: [-0.4, -0.4, 3.4, 2.5], poly: { d: [...$t] }, pt: { i: range(w * h).map($p) }, text: range(w * h).map((i) => [$p(i)[0] + 0.08, $p(i)[1] + 0.1, String(i)]) }), Cells("頂点の番号の列", order, { p: [order.length - 2, order.length - 1] }), { 三角形: tris });
    }
    for (let x = 0; x < w; x++) {
      for (const v of [y * w + x, (y + 1) * w + x]) {
        order.push(v);
        const n = order.length;
        if (n < 3) continue;
        const a = order[n - 3], b = order[n - 2];
        if (a === b || b === v || a === v) continue;
        tris++;
        $(`番号 ${v} を 1 つ足すと、${a}・${b}・${v} の三角形が増える。`, Plane("上から見た格子", { box: [-0.4, -0.4, 3.4, 2.5], poly: { d: [...$t], c: [[a, b, v].map($p)] }, pt: { i: range(w * h).map($p) }, text: range(w * h).map((i) => [$p(i)[0] + 0.08, $p(i)[1] + 0.1, String(i)]) }), Cells("頂点の番号の列", order, { p: [n - 3, n - 2], c: n - 1 }), { 三角形: tris });
        $t.push([a, b, v].map($p));
      }
    }
  }
  return tris;
}

export const card: Card = {
  id: "triangle-strip-terrain",
  name: "高さの地図から面を作る(三角形の帯)",
  category: "CG・3Dレンダリング",
  sub: "ジオメトリ処理",
  cost: "O(マスの数)",
  summary: "格子の高さを、向きのそろった三角形の帯として並べ、頂点の番号をくり返し使って少ない記憶で地形を描く。",
  about: [
    "地形を三角形で作ると、1 マスに 2 枚、頂点は 6 個も要る。しかし、となりのマスは頂点を共有している。帯のように並べれば、1 つ頂点を足すたびに三角形が 1 枚増えるので、番号の数はおよそ 3 分の 1 で済む。1980 年代から、描画の機械に送る量を減らすために使われてきた。",
  ],
  steps: [
    "上の行と下の行の頂点を、交互に並べる",
    "3 つ続きの番号が、1 枚の三角形になる",
    "行の終わりでは、同じ番号を 2 度書いて次の行へつなぐ",
  ],
  traits: [
    "番号の数: 三角形の数 + 2(1 本の帯)",
    "つなぎの三角形: 面積が 0 なので描かれない",
  ],
  legend: { c: "いまの三角形", d: "できた三角形", p: "頂点の番号" },
  input: () => [4, 3],
  main: strips,
  check: (out: int) => out === 2 * (4 - 1) * (3 - 1),
};
