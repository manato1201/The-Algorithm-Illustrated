import { $, Bars, Cells, f, range, type Card, type int, type float } from "../kit.ts";

function pcf(map: int[], depth: int, r: int): float[] {
  const n = map.length, out: float[] = [];
  for (let i = 0; i < n; i++) {
    let hid = 0, all = 0;
    for (let k = i - r; k <= i + r; k++) {
      if (k < 0 || k >= n) continue;
      all++;
      if (map[k] < depth) hid++;
    }
    out.push(hid / all);
    $(`${i} 番の点。まわりの ${all} 点のうち ${hid} 点が隠れている。影の濃さは ${f(hid / all)}。`, Bars("影の地図(光から、いちばん近い物までの距離)", map, { c: range(Math.max(0, i - r), Math.min(n, i + r + 1)) }), Cells("1 点だけ調べた影", range(i + 1).map((k) => (map[k] < depth ? "影" : "光")), { s: range(i + 1).filter((k) => map[k] < depth), d: range(i + 1).filter((k) => map[k] >= depth) }), Bars("影の濃さ(%)", range(n).map((k) => Math.round((out[k] ?? 0) * 100)), { s: range(i + 1).filter((k) => out[k] === 1), p: range(i + 1).filter((k) => out[k] > 0 && out[k] < 1) }));
  }
  return out;
}

export const card: Card = {
  id: "percentage-closer-filtering",
  name: "PCF(影の縁をぼかす)",
  category: "CG・3Dレンダリング",
  sub: "ライティング・シェーディング",
  cost: "1 点が O(調べる数)",
  summary: "影の地図で「奥行き」ではなく「影かどうか」を何点も調べ、その割合で影の濃さを決める。",
  about: [
    "影の地図は画素が粗いので、影の縁がぎざぎざになる。奥行きの絵をぼかしてから比べても、縁は二択のままで直らない。1987 年、リーヴスたちは「先に比べて、後で平均する」と順番を逆にすればよいと示した。いまの描画の回路には、この計算が最初から入っている。",
  ],
  steps: [
    "点を光から見た位置と奥行きに直す",
    "影の地図の、まわりの何点かで「隠れているか」を調べる",
    "隠れていた割合を、影の濃さにする",
  ],
  traits: [
    "計算量: 3 × 3 なら 9 回読む",
    "応用: 遮る物からの距離で広げると、本物らしい半影になる",
  ],
  legend: { s: "影の中", d: "光が当たる", c: "調べる範囲", p: "縁の中間の濃さ" },
  input: () => [[9, 9, 9, 3, 3, 3, 3, 9, 9, 9, 9, 9], 7, 1],
  main: pcf,
  check: (out: float[]) => out[0] === 0 && out[4] === 1 && out[2] > 0 && out[2] < 1,
};
