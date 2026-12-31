import { $, INF, Table, grid, nextRand, range, type Card, type int } from "../kit.ts";

function explore(n: int, steps: int): int[] {
  const out: int[] = [];
  for (const curious of [true, false]) {
    const seen = grid(n, n, 0);
    let y = 3, x = 3, kinds = 1, s = 5;
    seen[y][x] = 1;
    const $title = curious ? "訪れた回数(おまけあり)" : "訪れた回数(くじで歩く)";
    for (let t = 1; t <= steps; t++) {
      let by = y, bx = x, low = INF;
      s = nextRand(s);
      let turn = Math.floor(s / 512) % 4;
      const $near: number[][] = [];
      for (const [dy, dx] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
        const a = y + dy, b = x + dx;
        turn--;
        if (a < 0 || b < 0 || a >= n || b >= n) continue;
        $near.push([a, b]);
        const v = curious ? seen[a][b] : turn === -1 ? 0 : 1;
        if (v < low) {
          low = v;
          by = a;
          bx = b;
        }
      }
      y = by;
      x = bx;
      if (seen[y][x] === 0) kinds++;
      seen[y][x]++;
      if (t % 5 === 0) $(`${t} 歩目。${curious ? "訪れた回数の少ないとなりへ進む。" : "くじで選ぶと、同じ所へ何度も戻る。"}`, Table($title, seen.map((r) => r.map((v) => v || "")), { c: [[y, x]], p: $near.filter(([a, b]) => a !== y || b !== x), d: range(n * n).map((i) => [Math.floor(i / n), i % n]).filter(([a, b]) => seen[a][b] && !(a === y && b === x) && !$near.some((q) => q[0] === a && q[1] === b)) }), { 訪れたマス: `${kinds} / ${n * n}` });
    }
    out.push(kinds);
  }
  return out;
}

export const card: Card = {
  id: "count-based-exploration",
  name: "好奇心のおまけ(訪れた回数)",
  category: "強化学習",
  sub: "モデルベース・探索",
  cost: "1 歩が O(1)",
  summary: "訪れた回数の少ない場所ほど大きなおまけの得を与え、得のない広い場所でも、すみずみまで探させる。",
  about: [
    "ゴールまで何も得がない迷路では、でたらめに歩くと同じ所をうろうろするだけ。新しい場所に行くこと自体を得にすれば、自然に遠くへ進む。2016 年、この考えを画面の「珍しさ」に広げた方法が、それまで全く進めなかった有名なゲームの部屋を、次々に開けて話題になった。",
  ],
  steps: [
    "場所ごとに、訪れた回数を数える",
    "おまけ = 1 ÷ √回数 を、得に足す",
    "おまけの見こみがいちばん大きいとなりへ進む",
  ],
  traits: [
    "効果: くじで歩くより、ずっと早く全体を訪れる",
    "広い場所では: 似た場所をまとめて数える",
  ],
  legend: { c: "いまいる所", d: "訪れた所", p: "次に行ける所" },
  big: true,
  input: () => [7, 40],
  main: explore,
  check: (out: int[]) => out[0] > out[1],
};
