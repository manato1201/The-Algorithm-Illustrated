import { $, Bars, range, sortAsc, type Card, type int } from "../kit.ts";

function cookies(want: int[], size: int[]): int {
  sortAsc(want);
  sortAsc(size);
  let child = 0;
  const $bad: number[] = [], $gave: number[] = [];
  $("どちらも小さい順に並べた。", Bars("子の欲しい大きさ", want), Bars("クッキーの大きさ", size));
  for (let i = 0; i < size.length; i++) {
    if (child === want.length) break;
    const ok = size[i] >= want[child];
    if (ok) child++;
    if (ok) $gave.push(i);
    else $bad.push(i);
    $(ok ? `大きさ ${size[i]} は足りるので、${child - 1} 番の子に渡す。` : `大きさ ${size[i]} では、いちばん控えめな子にも足りない。`, Bars("子の欲しい大きさ", want, { d: range(child), c: ok ? -1 : child }), Bars("クッキーの大きさ", size, { d: $gave, s: $bad }), { 満足した子: child });
  }
  return child;
}

export const card: Card = {
  id: "assign-cookies",
  name: "クッキーの配り方",
  category: "貪欲法",
  sub: "基本貪欲法",
  cost: "O(n log n)",
  summary: "それぞれの子が欲しい大きさ以上のクッキーを 1 枚ずつ配り、満足する子を最大にする。",
  about: [
    "大きいクッキーを、欲しがりの少ない子にあげるのはもったいない。両方を小さい順に並べ、「足りる中でいちばん小さいもの」を渡していけば、無駄が出ない。2 つの列を並べて端から合わせる、貪欲法の基本の形。",
  ],
  steps: [
    "子の欲しい大きさと、クッキーを、小さい順に並べる",
    "いちばん小さいクッキーが足りれば渡し、次の子へ",
    "足りなければ、そのクッキーは誰にも足りないので飛ばす",
  ],
  traits: [
    "計算量: 並べ替えの O(n log n)",
    "正しい理由: 渡し方を交換しても、満足する子の数は増えない",
    "仲間: 仕事と人の割り当て、救命ボートの問題",
  ],
  legend: { c: "いま比べる組", d: "満足した子", s: "使わないクッキー" },
  input: () => [[3, 1, 5, 2, 4], [2, 1, 1, 4, 3]],
  main: cookies,
  check: (out: int) => out === 4,
};
