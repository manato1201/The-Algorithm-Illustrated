import { $, Cells, Table, range, str, type Card } from "../kit.ts";

function leastRotation(s: str): str {
  const n = s.length;
  let i = 0, j = 1, k = 0;
  while (i < n && j < n && k < n) {
    const a = s[(i + k) % n], b = s[(j + k) % n];
    $(a === b ? `${k + 1} 文字目は同じ ${a}。もう 1 文字比べる。` : `${k + 1} 文字目は ${a} と ${b}。${a > b ? `${i} 番からの候補が負け` : `${j} 番からの候補が負け`}。`, Table("候補を並べる", [range(n).map((x) => s[(i + x) % n]), range(n).map((x) => s[(j + x) % n])], { c: range(k + 1).map((x) => [0, x]), p: range(k).map((x) => [1, x]), s: [[a > b ? 0 : 1, a === b ? -1 : k]] }, [`${i} 番から`, `${j} 番から`]));
    if (a === b) {
      k++;
    } else {
      if (a > b) i += k + 1;
      else j += k + 1;
      if (i === j) j++;
      k = 0;
    }
  }
  const at = Math.min(i, j);
  $(`${at} 番から始めるのが、いちばん小さい。`, Cells("答え", [...(s.slice(at) + s.slice(0, at))], { d: range(n) }));
  return s.slice(at) + s.slice(0, at);
}

export const card: Card = {
  id: "booth-lexicographic-rotation",
  name: "辞書順で最小の回転",
  category: "文字列",
  sub: "回文・圧縮その他",
  cost: "O(n)",
  summary: "文字列をぐるぐる回したもののうち、辞書順で最も小さいものを見つける。",
  about: [
    "輪になった並び(首飾りや環状の DNA)が同じかどうかを比べたいとき、「いちばん小さい回転」を代表にすればよい。2 つの候補を並べて比べ、負けた側は、比べた文字数の分だけ一気に飛ばせる。",
  ],
  steps: [
    "2 つの始まり i と j を候補にする",
    "k 文字目まで同じなら k を増やす",
    "違ったら、大きい方の候補を k + 1 個飛ばす",
    "残った候補が答え",
  ],
  traits: [
    "計算量: 飛ばした分は二度と見ないので O(n)",
    "飛ばせる理由: その間の始まりは、相手の側の同じ場所に必ず負ける",
  ],
  legend: { c: "候補 i", p: "候補 j", s: "違った文字", d: "答え" },
  input: () => ["cbacbaab"],
  main: leastRotation,
  check: (out: str, s: str) => out === range(s.length).map((i) => s.slice(i) + s.slice(0, i)).sort()[0],
};
