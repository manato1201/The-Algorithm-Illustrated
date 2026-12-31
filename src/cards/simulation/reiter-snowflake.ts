import { $, Plane, grid, range, type Card, type int, type float } from "../kit.ts";

function far(y: int, x: int): int {
  return Math.max(Math.abs(y), Math.max(Math.abs(x), Math.abs(y + x)));
}
function snowflake(n: int, vapor: float, add: float, steps: int): int {
  // 六角形の格子を、斜めの座標 (y, x) で持つ
  let s = grid(n, n, vapor);
  const mid = Math.floor(n / 2);
  s[mid][mid] = 1.0;
  let ice = 1;
  const $hex = (y: number, x: number) => { const cx = 1.732 * (x - mid + (y - mid) / 2), cy = 1.5 * (mid - y); return range(6).map((k) => [cx + 0.98 * Math.sin((k * Math.PI) / 3), cy + 0.98 * Math.cos((k * Math.PI) / 3)]); };
  const near6 = [[0, 1], [1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1]];
  for (let t = 0; t < steps; t++) {
    const wet = grid(n, n, 0.0), next = grid(n, n, 0.0);
    for (let y = 1; y < n - 1; y++) {
      for (let x = 1; x < n - 1; x++) {
        if (far(y - mid, x - mid) >= mid) continue;
        let edge = s[y][x] >= 1;
        for (const [dy, dx] of near6) {
          if (s[y + dy][x + dx] >= 1) edge = true;
        }
        if (edge) next[y][x] = s[y][x] + add;
        else wet[y][x] = s[y][x];
      }
    }
    const $new: number[][][] = [], $old: number[][][] = [];
    for (let y = 1; y < n - 1; y++) {
      for (let x = 1; x < n - 1; x++) {
        if (far(y - mid, x - mid) >= mid) continue;
        let around = 0.0;
        for (const [dy, dx] of near6) {
          const a = y + dy, b = x + dx;
          around += far(a - mid, b - mid) >= mid ? vapor : wet[a][b];
        }
        next[y][x] += wet[y][x] * 0.5 + around / 12;
        // 足す順番のわずかな誤差で、形がゆがまないようにする
        if (next[y][x] > 1 - 1e-9) next[y][x] = Math.max(1.0, next[y][x]);
        const now = next[y][x] >= 1;
        if (now && s[y][x] < 1) {
          ice++;
          $new.push($hex(y, x));
        } else if (now) $old.push($hex(y, x));
      }
    }
    s = next;
    if ($new.length || t === steps - 1 || t === 0) $($new.length ? `${t + 1} 歩目。縁にたまった水が 1 を超え、6 つの向きで同時に ${$new.length} マスが凍った。` : `${t + 1} 歩目。縁に水がたまっていく。`, Plane("結晶", { box: [-12, -10.5, 12, 10.5], poly: { d: $old, c: $new } }), { 氷のマス: ice });
  }
  return ice;
}

export const card: Card = {
  id: "reiter-snowflake",
  name: "雪の結晶(ライターのモデル)",
  category: "シミュレーション・群知能",
  sub: "セルオートマトン",
  cost: "1 歩が O(マスの数)",
  summary: "六角形の格子で、氷のとなりだけに水がたまって凍る決まりから、6 本の枝を持つ結晶を育てる。",
  about: [
    "1611 年、ケプラーは「なぜ雪はいつも 6 つの角を持つのか」という小さな本を書いた。2005 年、ライターは、氷の縁に水蒸気が足されて、縁でない所では均されていくという 2 つの決まりだけで、星の形から木の葉のような形まで作れることを示した。",
  ],
  steps: [
    "真ん中のマスを氷にし、ほかは薄い水蒸気 β にする",
    "氷とそのとなりのマスには、毎回 γ だけ水を足す",
    "ほかのマスでは、となりとの平均へ近づける",
    "1 を超えたマスは氷になる",
  ],
  traits: [
    "β が小さい: 細い枝。大きい: 平らな板",
    "対称になる理由: 決まりが、どの向きにも同じ",
  ],
  legend: { d: "氷", c: "いま凍ったマス" },
  input: () => [19, 0.35, 0.02, 60],
  main: snowflake,
  check: (out: int) => out % 6 === 1,
};
