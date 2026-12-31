import { $, Bars, Plot, popcount, type Card, type int, type Marks } from "../kit.ts";

function choose(n: int, k: int): int {
  let c = 1;
  for (let i = 1; i <= k; i++) c = Math.floor((c * (n - k + i)) / i);
  return c;
}
function ballot(a: int, b: int): int {
  const n = a + b, all = choose(n, b), bad = choose(n, b - 1);
  let $good = 0, $ng = 0;
  const $walk = () => { const $shown: number[] = []; for (let $m = 0; $m < 1 << n; $m++) { if (popcount($m) !== b) continue; const $p = [[0, 0]]; let $t = -1; for (let $i = 0; $i < n; $i++) { const $q = $p.at(-1)!; $p.push([$i + 1, $q[1] + (($m >> $i) & 1 ? -1 : 1)]); if ($t < 0 && $p.at(-1)![1] < 0) $t = $i + 1; } if ($t < 0) $good++; else $ng++; if (($m * 7) % 5 !== 0 || $shown.length > 9) continue; $shown.push($m); $($t < 0 ? "一度も 0 を下回らない道。これを数えたい。" : "−1 に触れた。そこから先を折り返すと、別の終点に着く。", Plot("A の票 − B の票", { line: { i: [[[0, 0], [n, 0]], [[0, -1], [n, -1]]], [$t < 0 ? "d" : "s"]: [$p], p: $t < 0 ? [] : [$p.slice($t).map(([x, y]) => [x, -2 - y])] } }), { "越えない道": $good, 越えた道: $ng }); } };
  $walk();
  $(`全部で ${all} 通り。折り返した終点への道は ${bad} 通り。引くと ${all - bad} 通り。`, Bars("道の数(全部、越えた、答え)", [all, bad, all - bad], { i: [], s: 1, d: 2 } as Marks), { "越えない道": $good, 越えた道: $ng });
  return all - bad;
}

export const card: Card = {
  id: "reflection-ballot-paths",
  name: "反射法(行きすぎない道の数)",
  category: "ゲーム/競技プログラミング",
  sub: "競技プログラミング典型",
  cost: "O(1)(二項係数)",
  summary: "線を越えてしまう道を、越えた所から先だけ折り返すと「別の終点への全部の道」になり、引き算で数えられる。",
  about: [
    "選挙で A 候補がずっと負けずに開票が終わる並びは何通りか。1887 年、ベルトランがこの問題を出し、アンドレが短い証明を与えた。越えてしまう道を鏡に映すと、必ず別の終点に着く。悪い道の数が、条件のない数え上げに変わるのが美しい。",
  ],
  steps: [
    "条件なしの道の数を、二項係数で求める",
    "線を越える道を、初めて越えた所から先で折り返す",
    "折り返した終点への道の数を引く",
  ],
  traits: [
    "答え: C(a+b, b) − C(a+b, b−1)",
    "特別な場合: a = b なら、カタラン数になる",
  ],
  legend: { d: "越えない道", s: "越えた道", p: "折り返した道", i: "越えてはいけない線" },
  input: () => [4, 3],
  main: ballot,
  check: (out: int) => out === 14,
};
