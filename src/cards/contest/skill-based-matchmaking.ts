import { $, Cells, Plot, range, sortBy, sorted, type Card, type int } from "../kit.ts";

function matchmaking(skill: int[], first: int, grow: int): int[][] {
  const out: int[][] = [];
  let wait = range(skill.length), time = 0;
  while (wait.length > 1) {
    sortBy(wait, (i) => skill[i]);
    const ok = first + grow * time, next: int[] = [];
    const $new: number[] = [];
    let k = 0;
    while (k < wait.length) {
      const a = wait[k];
      if (k + 1 < wait.length && skill[wait[k + 1]] - skill[a] <= ok) {
        out.push([a, wait[k + 1]]);
        $new.push(a, wait[k + 1]);
        k += 2;
      } else {
        next.push(a);
        k++;
      }
    }
    $(`${time} 回目: 許す差は ${ok}。${$new.length ? `${$new.length / 2} 組ができた。` : "近い相手がいない。もう少し広げて待つ。"}`, Plot("強さ(線は許す差の幅)", { line: { p: next.map((i) => [[skill[i] - ok / 2, 1], [skill[i] + ok / 2, 1]]), i: [[[1100, 0], [2200, 0]], [[1100, 2], [1100, 2]]] }, pt: { c: next.map((i) => [skill[i], 1]), d: $new.map((i) => [skill[i], 1]) } }), Cells("できた組", out.map(([a, b]) => `${skill[a]}-${skill[b]}`), { d: range(out.length - $new.length / 2, out.length) }), { 待っている人: next.length });
    wait = next;
    time++;
  }
  return out;
}

export const card: Card = {
  id: "skill-based-matchmaking",
  name: "待ち時間で広がるマッチメイキング",
  category: "ゲーム/競技プログラミング",
  sub: "ゲームバランス・乱数制御",
  cost: "1 回が O(n log n)",
  summary: "初めは強さの近い相手だけを探し、待つほど許す差を広げて、公平さと待ち時間をつり合わせる。",
  about: [
    "強さのぴったり合う相手だけを探すと、上手な人ほど永遠に待たされる。だれでもよいとすれば、一方的な試合になる。待った時間に比例して許す差を広げれば、人の多い時間は公平に、少ない時間も試合ができる。多くの対戦ゲームが、この形を土台にしている。",
  ],
  steps: [
    "待っている人を、強さの順に並べる",
    "となりどうしの差が、2 人の許す差の両方に収まれば組にする",
    "残った人の許す差を広げて、次の回へ",
  ],
  traits: [
    "計算量: 並べ替えだけなので O(n log n)",
    "調整: 広がる速さと上限で、遊び心地が大きく変わる",
  ],
  legend: { c: "待っている人", d: "組になった", p: "許す差の範囲" },
  input: () => [[1500, 1520, 1810, 1200, 1690, 1330, 2100, 1950], 20, 40],
  main: matchmaking,
  check: (out: int[][]) => sorted(out.flat()).length === 8 && new Set(out.flat()).size === 8,
};
