import { $, Cells, Table, sum, type Card, type int } from "../kit.ts";

function chainCode(img: int[][]): int[] {
  const dy = [0, 1, 1, 1, 0, -1, -1, -1], dx = [1, 1, 0, -1, -1, -1, 0, 1];
  let sy = 0, sx = 0;
  while (img[sy][sx] === 0) {
    sx++;
    if (sx === img[0].length) {
      sx = 0;
      sy++;
    }
  }
  const out: int[] = [], $path = [[sy, sx]];
  let y = sy, x = sx, dir = 0;
  $("左上から探して、最初に見つけた点から始める。", Table("図形", img, { d: [[sy, sx]] }), Cells("向きの番号(0: 右、2: 下、4: 左、6: 上)", []));
  while (true) {
    // 来た向きの左後ろから、時計回りに探す
    let k = (dir + 5) % 8;
    while (img[y + dy[k]][x + dx[k]] === 0) k = (k + 1) % 8;
    y += dy[k];
    x += dx[k];
    dir = k;
    out.push(k);
    $(`${["右", "右下", "下", "左下", "左", "左上", "上", "右上"][k]}へ進む。番号 ${k} を書く。`, Table("図形", img, { d: [[sy, sx]], p: $path.filter((q) => q[0] !== sy || q[1] !== sx), c: y === sy && x === sx ? [] : [[y, x]] }), Cells("向きの番号(0: 右、2: 下、4: 左、6: 上)", out, { c: out.length - 1 }));
    $path.push([y, x]);
    if (y === sy && x === sx) break;
  }
  return out;
}

export const card: Card = {
  id: "chain-code-freeman",
  name: "フリーマンのチェインコード",
  category: "コンピュータビジョン",
  sub: "エッジ・特徴検出",
  cost: "O(輪郭の長さ)",
  summary: "輪郭を 1 周しながら進んだ向きの番号を並べ、形を短い数字の列で表す。",
  about: [
    "1961 年、フリーマンは線や輪郭を短く記録する方法を考えた。座標を全部覚えるかわりに、となりへ進む向きは 8 通りしかないので、3 ビットの番号で書ける。並びの差を取れば、回転しても変わらない形の特徴にもなる。",
  ],
  steps: [
    "輪郭の左上の点から始める",
    "まわりを順に見て、次の輪郭の点への向きを番号で書く",
    "始めの点に戻ったら終わり",
  ],
  traits: [
    "計算量: 輪郭の長さに比例",
    "使いどころ: 図形の見分け、手書き文字の認識",
  ],
  legend: { c: "いまの点", p: "たどった輪郭", d: "始めの点" },
  input: () => [[[0, 0, 0, 0, 0, 0, 0], [0, 0, 1, 1, 1, 0, 0], [0, 1, 1, 1, 1, 1, 0], [0, 1, 1, 1, 1, 1, 0], [0, 0, 1, 1, 1, 0, 0], [0, 0, 0, 1, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0]]],
  main: chainCode,
  check: (out: int[]) => (() => { const dy = [0, 1, 1, 1, 0, -1, -1, -1], dx = [1, 1, 0, -1, -1, -1, 0, 1]; return sum(out.map((k) => dy[k])) === 0 && sum(out.map((k) => dx[k])) === 0 && out.length === 10; })(),
};
