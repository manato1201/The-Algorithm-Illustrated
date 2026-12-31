import { $, Plane, Table, f, near, range, type Card, type float, type Pt } from "../kit.ts";

function lookAt(eye: float[], target: float[], pts: float[][]): float[][] {
  let fx = target[0] - eye[0], fy = target[1] - eye[1], fz = target[2] - eye[2];
  const l = Math.sqrt(fx * fx + fy * fy + fz * fz);
  fx /= l;
  fy /= l;
  fz /= l;
  // 上を (0, 1, 0) として、右 = 前 × 上
  let rx = -fz, rz = fx;
  const m = Math.sqrt(rx * rx + rz * rz);
  rx /= m;
  rz /= m;
  const ux = -rz * fy, uy = rz * fx - rx * fz, uz = rx * fy;
  const $rows = [["右", f(rx), "0", f(rz)], ["上", f(ux), f(uy), f(uz)], ["前", f(fx), f(fy), f(fz)]], out: float[][] = [];
  const $see = (say: string, r: number, now: number, seg: number[][]) => $(say, Plane("上から見た世界(横 = x、縦 = z)", { box: [-1, -1, 9, 9], pt: { p: [[eye[0], eye[2]]], i: pts.filter((_, i) => i !== now).map((q) => [q[0], q[2]] as Pt), c: now >= 0 ? [[pts[now][0], pts[now][2]]] : [] }, seg: { c: seg } }), Table("3 本の軸", $rows.map((v, k) => (k <= r ? v : [v[0], "", "", ""])), { c: now < 0 ? range(4).map((c) => [r, c]) : [] }, undefined, ["", "x", "y", "z"]), Plane("カメラから見た点(横 = 右、縦 = 上)", { box: [-3, -3, 3, 3], pt: { d: out.map((q) => [q[0], q[1]] as Pt) }, seg: { i: [[-3, 0, 3, 0], [0, -3, 0, 3]] } }));
  $see(`前 = 見る先 − 場所。長さ ${f(l)} で割って、長さ 1 にする。`, 2 - 2, -1, [[eye[0], eye[2], eye[0] + fx * 3, eye[2] + fz * 3]]);
  $see("右 = 前 × 上。前と真上の、どちらとも直角な向き。", 1, -1, [[eye[0], eye[2], eye[0] + rx * 2, eye[2] + rz * 2]]);
  $see("本当の上 = 右 × 前。これで 3 本とも直角にそろう。", 2, -1, [[eye[0], eye[2], eye[0] + ux * 2, eye[2] + uz * 2]]);
  for (let i = 0; i < pts.length; i++) {
    const x = pts[i][0] - eye[0], y = pts[i][1] - eye[1], z = pts[i][2] - eye[2];
    out.push([x * rx + z * rz, x * ux + y * uy + z * uz, x * fx + y * fy + z * fz]);
    $see(`点 (${pts[i].join(", ")})。場所を引いて、3 つの軸と内積を取る。右へ ${f(out[i][0])}、上へ ${f(out[i][1])}、奥へ ${f(out[i][2])}。`, 2, i, []);
  }
  return out;
}

export const card: Card = {
  id: "look-at-view-matrix",
  name: "見る向きの行列(ルックアット)",
  category: "CG・3Dレンダリング",
  sub: "可視性・最適化",
  cost: "O(1)",
  summary: "カメラの場所と見る先と「上」の 3 つから、外積 2 回で、右・上・前の 3 本の軸を作り、世界をカメラから見た座標に直す。",
  about: [
    "画面に描くには、世界の物を「カメラが原点で、まっすぐ前を向いている」座標に直さなければならない。角度を 3 つ決めて回すと、真上を向いたときに困る。見る先の点から軸を直接組み立てれば、角度を考えずに済み、逆行列も置きかえるだけで求まる。",
  ],
  steps: [
    "前 = 見る先 − 場所 を、長さ 1 にする",
    "右 = 前 × 上 を、長さ 1 にする",
    "本当の上 = 右 × 前",
    "点からカメラの場所を引き、3 つの軸との内積を取る",
  ],
  traits: [
    "注意: 真上か真下を見ると、前と上が重なって右が決まらない",
  ],
  legend: { c: "いま作った軸", p: "カメラ", d: "写した点", i: "世界の点" },
  input: () => [[6, 4, 7], [1, 1, 1], [[1, 1, 1], [3, 1, 1], [1, 3, 1], [1, 1, 3], [3, 3, 3]]],
  main: lookAt,
  check: (out: float[][], eye: float[], _target: float[], pts: float[][]) => near(out[0][0], 0) && near(out[0][1], 0) && out.every((q, i) => near(Math.hypot(...q), Math.hypot(...pts[i].map((v, k) => v - eye[k])), 1e-6)),
};
