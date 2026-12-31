import { $, Plot, f, near, type Card, type int, type float } from "../kit.ts";

function value(x: float, y: float): float {
  return (x - 1) * (x - 1) + 2 * (y - 2) * (y - 2) + 2 * (x - 1) * (y - 2);
}
// 直線の上では 2 次式なので、3 点の値から頂点が分かる
function lineMin(x: float, y: float, dx: float, dy: float): float {
  const a = value(x - dx, y - dy), b = value(x, y), c = value(x + dx, y + dy);
  return a - 2 * b + c === 0 ? 0 : (a - c) / (2 * (a - 2 * b + c));
}
function powell(start: int[], rounds: int): float[] {
  let x = start[0] + 0.0, y = start[1] + 0.0;
  const dir: float[][] = [[1.0, 0.0], [0.0, 1.0]];
  const $path: number[][] = [[x, y]], $see = (s: number[][][]) => Plot("通った道", { line: { p: [$path as [number, number][]], s: s as [number, number][][] }, pt: { c: [[x, y]], d: [[1, 2]] } });
  for (let k = 0; k < rounds; k++) {
    const x0 = x, y0 = y;
    for (let i = 0; i < 2; i++) {
      const dx = dir[i][0], dy = dir[i][1];
      const t = lineMin(x, y, dx, dy);
      x += t * dx;
      y += t * dy;
      $path.push([x, y]);
      $(`向き (${f(dx, 2)}, ${f(dy, 2)}) の直線の上で、いちばん低い所へ。`, $see([]), { 値: f(value(x, y), 3) });
    }
    const ux = x - x0, uy = y - y0, len = Math.sqrt(ux * ux + uy * uy);
    if (len < 1e-6) break;
    dir[0] = dir[1];
    dir[1] = [ux / len, uy / len];
    const go = lineMin(x, y, ux / len, uy / len);
    x += go * (ux / len);
    y += go * (uy / len);
    $path.push([x, y]);
    $(`1 周で進んだ全体の向き (${f(ux / len, 2)}, ${f(uy / len, 2)}) を新しい向きにして、その上でも下る。`, $see([[[x0, y0], [x, y]]]), { 値: f(value(x, y), 3) });
  }
  return [x, y];
}

export const card: Card = {
  id: "powell-method",
  name: "パウエル法",
  category: "最適化・確率的手法",
  sub: "局所探索",
  cost: "1 回が 変数の数 × 直線探索",
  summary: "微分を使わず、直線の上の探索だけで谷を下り、進む向きも学んでいく。",
  about: [
    "測定の結果のように、式が分からず微分できない関数もある。軸の向きに順番に下ると、斜めの谷で細かく折れ曲がる。1 周で進んだ全体の向きを新しい向きに加えると、谷に沿ってまっすぐ進めるようになる。1964 年の方法。",
  ],
  steps: [
    "いまの向きの組で、1 本ずつ直線の上の最小へ動く",
    "1 周の始まりから終わりへの向きを、新しい向きにする",
    "新しい向きの上でも最小へ動き、古い向きと入れ替えてくり返す",
  ],
  traits: [
    "長所: 微分がいらない。2 次の谷なら、変数の数だけ周れば着く",
    "弱点: 変数が多いと、直線の探索の回数が増える",
  ],
  legend: { c: "いまの場所", p: "通った道", s: "学んだ向き" },
  input: () => [[-4, -2], 3],
  main: powell,
  check: (out: float[]) => near(out[0], 1, 0.02) && near(out[1], 2, 0.02),
};
