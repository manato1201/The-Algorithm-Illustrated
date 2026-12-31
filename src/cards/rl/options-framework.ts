import { $, Bars, eq, fill, range, type Card, type int, type float } from "../kit.ts";

function sweepCount(n: int, doors: int[], gamma: float): int[] {
  const out: int[] = [];
  for (const big of [false, true]) {
    const v = fill(n, 0.0);
    v[n - 1] = 1.0;
    let sweeps = 0, moved = true;
    const $title = big ? "まとまりを使う" : "1 歩ずつ";
    $(`${$title}場合。ゴールの価値だけが分かっている。`, Bars($title, v.map((q) => Math.round(q * 100)), { p: n - 1 }), { "計算の回数": 0 });
    while (moved) {
      moved = false;
      const next = [...v];
      for (let x = 0; x < n - 1; x++) {
        let best = gamma * v[x + 1];
        if (big) {
          for (const d of doors) {
            if (d > x) {
              best = Math.max(best, Math.pow(gamma, d - x) * v[d]);
              break;
            }
          }
        }
        if (best > next[x] + 1e-9) {
          next[x] = best;
          moved = true;
        }
      }
      const $new = range(n).filter((x) => next[x] !== v[x]);
      if (moved) sweeps++;
      for (let x = 0; x < n; x++) v[x] = next[x];
      if (moved) $(big ? `次の扉まで一気に伝わる。${$new.length} マスの価値が分かった。` : "となりのマスへ、1 マスだけ伝わる。", Bars($title, v.map((q) => Math.round(q * 100)), { p: n - 1, c: $new, d: range(n - 1).filter((x) => v[x] > 0 && !$new.includes(x)) }), { "計算の回数": sweeps });
    }
    out.push(sweeps);
  }
  return out;
}

export const card: Card = {
  id: "options-framework",
  name: "オプション(ひとまとまりの行動)",
  category: "強化学習",
  sub: "モデルベース・探索",
  cost: "1 回が O(部屋の数 × 行動の数)",
  summary: "「扉まで行く」のような長い行動をひとまとめにして選ばせ、遠いゴールでも少ない回数で価値を広げる。",
  about: [
    "1 歩ずつの行動だけだと、ゴールの価値は 1 回の計算で 1 マスしか広がらない。1999 年、サットンたちは、何歩も続く行動を 1 つの行動として扱っても、同じ式がそのまま使えることを示した。人が「歩く」ではなく「駅へ行く」と考えるのと同じで、先の計画が短くなる。",
  ],
  steps: [
    "「扉まで行く」などのまとまりを用意する",
    "まとまりが終わる場所と、かかる歩数を求める",
    "価値 = γ^歩数 × 着いた場所の価値、で更新する",
  ],
  traits: [
    "効果: 価値が 1 回で部屋 1 つ分広がる",
    "難しい所: よいまとまりを自動で見つけること",
  ],
  legend: { c: "いま広がった", d: "価値の分かったマス", p: "ゴール" },
  input: () => [12, [0, 4, 8, 11], 0.9],
  main: sweepCount,
  check: (out: int[]) => eq(out, [11, 3]),
};
