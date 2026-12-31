import { $, Heat, copy2, f, minOf, near, type Card, type int, type float } from "../kit.ts";

function inpaint(img: float[][], rounds: int): float[][] {
  const n = img.length, a = copy2(img), hole: int[][] = [];
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (a[r][c] < 0) {
        hole.push([r, c]);
        a[r][c] = 0;
      }
    }
  }
  const $see = (say: string, d: boolean) => $(say, Heat("写真", a.map((r) => r.map((v) => +v.toFixed(1))), { [d ? "d" : "c"]: hole.map((h) => [...h]) }, 0, 8));
  $see(`傷の ${hole.length} 画素に印を付け、0 にしておく。`, false);
  for (let t = 1; t <= rounds; t++) {
    let most = 0.0;
    for (const [r, c] of hole) {
      const v = (a[r - 1][c] + a[r + 1][c] + a[r][c - 1] + a[r][c + 1]) / 4;
      most = Math.max(most, Math.abs(v - a[r][c]));
      a[r][c] = v;
    }
    if (t <= 5 || t === 10) $see(`${t} 回目。上下左右の平均で置きかえる。いちばん大きな変化は ${f(most, 2)}。`, false);
    if (most < 0.001) break;
  }
  $see("変わらなくなった。まわりの色が、なめらかにつながった。", true);
  return a;
}

export const card: Card = {
  id: "diffusion-inpainting",
  name: "欠けた所の修復(まわりからしみこませる)",
  category: "コンピュータビジョン",
  sub: "画像変換",
  cost: "O(回数 × 欠けた画素)",
  summary: "写真の傷や消したい文字の所を、まわりの画素の平均で何度も置きかえ、外側の色をなめらかにしみこませて埋める。",
  about: [
    "絵の修復家は、傷の外側から内側へ向かって、色と線を延ばしていく。2000 年、ベルタルミオたちは、その手つきを、熱が広がるような式にして写真の修復に使った。いまの「消しゴム」機能の出発点。小さな傷にはこれで十分で、広い所には、似た模様を写してくる方法を使う。",
  ],
  steps: [
    "欠けた画素に印を付ける",
    "欠けた画素を、上下左右の平均で置きかえる",
    "変わらなくなるまでくり返す",
  ],
  traits: [
    "苦手: 広い穴は、模様のない、ぼやけた色で埋まる",
  ],
  legend: { c: "直している画素", d: "埋まった画素" },
  input: () => [[[2, 2, 3, 4, 5, 6], [2, -1, -1, 4, 5, 6], [2, 3, -1, -1, 5, 6], [2, 3, 3, -1, -1, 7], [3, 3, 4, 5, -1, 7], [3, 4, 4, 5, 6, 7]], 60],
  main: inpaint,
  check: (out: float[][]) => near(out[2][3], (out[1][3] + out[3][3] + out[2][2] + out[2][4]) / 4, 0.01) && minOf(out.flat()) >= 2,
};
