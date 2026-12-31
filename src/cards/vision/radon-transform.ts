import { $, Heat, Plane, fill, grid, range, sum, type Card, type int } from "../kit.ts";

function radon(img: int[][], turns: int): int[][] {
  const n = img.length, half = Math.floor(n / 2), out: int[][] = [];
  for (let k = 0; k < turns; k++) {
    const a = (Math.PI * k) / turns, row = fill(n, 0);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const t = Math.floor((x - half) * Math.cos(a) + (y - half) * Math.sin(a) + 0.5) + half;
        if (t >= 0 && t < n) row[t] += img[y][x];
      }
    }
    out.push(row);
    $(`${(180 / turns) * k} 度の向きから足し合わせた影。`, Plane("画像の点と、影を落とす向き", { box: [-4, -4, 4, 4], pt: { i: [[2, 1], [-1, -1]] }, seg: { c: [[-3.6 * Math.cos(a), 3.6 * Math.sin(a), 3.6 * Math.cos(a), -3.6 * Math.sin(a)]] }, circ: { i: [[0, 0, 3.6]] } }), Heat("並べた影(縦が角度)", [...out, ...grid(turns - out.length, n, 0)], { c: range(n).map((x) => [k, x]) }, 0, 6));
  }
  return out;
}

export const card: Card = {
  id: "radon-transform",
  name: "ラドン変換",
  category: "コンピュータビジョン",
  sub: "画像変換",
  cost: "O(画素数 × 角度の数)",
  summary: "画像をいろいろな角度から「影」にして並べる。CT スキャンの計算の土台。",
  about: [
    "1917 年、ラドンは「あらゆる向きの影が分かれば、もとの形を復元できる」ことを数学として示した。半世紀後、コーマックとハウンズフィールドが、X 線で体のまわりから撮った影から断面を作る CT を実現し、1979 年にノーベル賞を受けた。",
  ],
  steps: [
    "画像を、ある角度の線に沿って足し合わせる(影を作る)",
    "角度を少しずつ変えて、影を並べる(サイノグラム)",
    "逆に、影を引き伸ばして重ねると、もとの形が戻る",
  ],
  traits: [
    "計算量: 画素数 × 角度の数",
    "特徴: 1 つの点は、並べた影の中で波の形になる",
  ],
  legend: { c: "いまの角度の影" },
  input: () => [[[0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 5, 0], [0, 0, 0, 0, 0, 0, 0], [0, 0, 3, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0]], 12],
  main: radon,
  check: (out: int[][]) => out.every((r) => sum(r) === 8) && out[0][5] === 5 && out[0][2] === 3,
};
