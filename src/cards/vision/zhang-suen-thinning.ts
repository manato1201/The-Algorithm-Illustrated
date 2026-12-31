import { $, Heat, copy2, range, sum, type Card, type int } from "../kit.ts";

function thinning(img: int[][]): int[][] {
  const h = img.length, w = img[0].length, a = copy2(img);
  const dy = [-1, -1, 0, 1, 1, 1, 0, -1], dx = [0, 1, 1, 1, 0, -1, -1, -1];
  $("太さ 3 の L 字。", Heat("画像", a, undefined, 0, 1));
  let step = 0, quiet = 0;
  while (quiet < 2) {
    const gone: int[][] = [];
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        if (a[y][x] === 0) continue;
        let count = 0, turn = 0;
        const p: int[] = [];
        for (let k = 0; k < 8; k++) p.push(a[y + dy[k]][x + dx[k]]);
        for (let k = 0; k < 8; k++) {
          count += p[k];
          if (p[k] === 0 && p[(k + 1) % 8] === 1) turn++;
        }
        const u = step % 2 === 0 ? p[0] * p[2] * p[4] : p[0] * p[2] * p[6];
        const v = step % 2 === 0 ? p[2] * p[4] * p[6] : p[0] * p[4] * p[6];
        if (count >= 2 && count <= 6 && turn === 1 && u === 0 && v === 0) gone.push([y, x]);
      }
    }
    $(gone.length ? `${step % 2 ? "左上" : "右下"}のふちで、消しても切れない画素が ${gone.length} 個ある。` : `${step % 2 ? "左上" : "右下"}のふちには、もう消せる画素がない。`, Heat("画像", a, { s: gone }, 0, 1), { 回: step + 1 });
    for (const p of gone) a[p[0]][p[1]] = 0;
    quiet = gone.length === 0 ? quiet + 1 : 0;
    step++;
  }
  $("太さ 1 の骨組みが残った。つながりは切れていない。", Heat("画像", a, { d: range(h).flatMap((y) => range(w).filter((x) => a[y][x]).map((x) => [y, x])) }, 0, 1));
  return a;
}

export const card: Card = {
  id: "zhang-suen-thinning",
  name: "細線化(Zhang-Suen 法)",
  category: "コンピュータビジョン",
  sub: "画像変換",
  cost: "O(回数 × 画素数)",
  summary: "太い線を、つながりを切らずに外側から削り、太さ 1 の骨組みにする。",
  about: [
    "手書きの文字は、ペンの太さで見た目が変わる。太さをなくして骨組みだけにすれば、形を比べやすい。むやみに削ると線が切れるので、1984 年にチャンとスエンは、まわり 8 画素を見て「消しても切れない」ときだけ消す条件を決めた。",
  ],
  steps: [
    "白い画素のまわりが、2〜6 個の白で、白黒の切り替わりが 1 回だけかを調べる",
    "右下のふちと左上のふちを、交互に消していく",
    "消える画素がなくなるまでくり返す",
  ],
  traits: [
    "条件の意味: 端を短くせず、つながりも切らない",
    "使いどころ: 文字認識、指紋、道路の地図作り",
  ],
  legend: { s: "今回消す画素", d: "残った骨組み" },
  input: () => [[[0, 0, 0, 0, 0, 0, 0, 0, 0, 0], [0, 1, 1, 1, 0, 0, 0, 0, 0, 0], [0, 1, 1, 1, 0, 0, 0, 0, 0, 0], [0, 1, 1, 1, 0, 0, 0, 0, 0, 0], [0, 1, 1, 1, 1, 1, 1, 1, 1, 0], [0, 1, 1, 1, 1, 1, 1, 1, 1, 0], [0, 1, 1, 1, 1, 1, 1, 1, 1, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]]],
  main: thinning,
  check: (out: int[][], img: int[][]) => sum(out.flat()) < 14 && sum(out.flat()) > 6 && out.every((r, y) => r.every((v, x) => v <= img[y][x])),
};
