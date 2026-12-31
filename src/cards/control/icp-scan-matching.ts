import { $, Plane, f, type Card, type int, type float } from "../kit.ts";

function icp(base: int[][], turn: float, times: int): float {
  const n = base.length;
  const p: float[][] = [];
  for (const b of base) p.push([b[0] * Math.cos(turn) - b[1] * Math.sin(turn) + 0.6, b[0] * Math.sin(turn) + b[1] * Math.cos(turn) - 0.5]);
  let bad = 0.0;
  const $box: [number, number, number, number] = [-1, -1.2, 4.6, 4.4];
  $("2 回測った点の集まり。向きも場所もずれている。", Plane("点の集まり", { box: $box, pt: { i: base, c: p } }));
  for (let t = 0; t < times; t++) {
    const pair: int[] = [];
    let ax = 0.0, ay = 0.0, bx = 0.0, by = 0.0;
    for (const q of p) {
      let k = 0;
      for (let j = 1; j < n; j++) {
        if (Math.hypot(base[j][0] - q[0], base[j][1] - q[1]) < Math.hypot(base[k][0] - q[0], base[k][1] - q[1])) k = j;
      }
      pair.push(k);
      ax += q[0] / n;
      ay += q[1] / n;
      bx += base[k][0] / n;
      by += base[k][1] / n;
    }
    if (t < 3) $(`${t + 1} 回目: いちばん近い点を、仮の相手とする。`, Plane("点の集まり", { box: $box, pt: { i: base, c: p }, seg: { p: p.map((q, i) => [q[0], q[1], base[pair[i]][0], base[pair[i]][1]]) } }));
    let s = 0.0, c = 0.0;
    for (let i = 0; i < n; i++) {
      const x = p[i][0] - ax, y = p[i][1] - ay, u = base[pair[i]][0] - bx, v = base[pair[i]][1] - by;
      c += x * u + y * v;
      s += x * v - y * u;
    }
    const w = Math.atan2(s, c);
    bad = 0.0;
    for (let i = 0; i < n; i++) {
      const x = p[i][0] - ax, y = p[i][1] - ay;
      p[i] = [x * Math.cos(w) - y * Math.sin(w) + bx, x * Math.sin(w) + y * Math.cos(w) + by];
      bad += Math.hypot(p[i][0] - base[pair[i]][0], p[i][1] - base[pair[i]][1]) / n;
    }
    $(`組がいちばん重なるように動かす。平均のずれは ${f(bad, 3)}。`, Plane("点の集まり", { box: $box, pt: { i: base, [bad < 0.02 ? "d" : "c"]: p } }));
    if (bad < 0.001) break;
  }
  return bad;
}

export const card: Card = {
  id: "icp-scan-matching",
  name: "ICP(点群の位置合わせ)",
  category: "制御・ロボティクス",
  sub: "状態推定",
  cost: "1 回が O(n²)",
  summary: "近い点どうしを仮に組にして重ね、組を作り直すことをくり返し、2 回の測定のずれを求める。",
  about: [
    "ロボットが動く前と後で測った点の集まりを重ねれば、どれだけ動いたかが分かる。しかし、どの点がどの点に対応するかは分からない。1992 年、ベスルとマッケイは「いちばん近い点を相手とみなし、合わせて、またやり直す」だけで合っていくことを示した。",
  ],
  steps: [
    "それぞれの点から、相手の中でいちばん近い点を探して組にする",
    "組のずれが最も小さくなる回転と移動を求める",
    "動かして、ずれが減らなくなるまでくり返す",
  ],
  traits: [
    "計算量: 近い点を木で探せば、1 回が O(n log n)",
    "弱点: 初めのずれが大きいと、違う形に落ち着く",
  ],
  legend: { i: "前の測定", c: "後の測定", p: "仮の組", d: "重なった" },
  input: () => [[[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [3, 2], [3, 3], [0, 1]], 0.35, 7],
  main: icp,
  check: (out: float) => out < 0.02,
};
