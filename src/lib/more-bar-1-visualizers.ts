import type { StateColorKey } from "./design-tokens.ts";
import type { SearchFrame } from "./search-visualizers.ts";

/**
 * bar-1バッチ(21件)。「配列の棒グラフ+状態色」で描く可視化。
 * 各関数は固定の小さい入力・固定シードに対して実際の計算を行い、その過程をフレーム化する。
 * 入力定数は export して verify 側と共有する(共有するのは入力だけで、計算は verify 側で独立に書き直す)。
 * 色の意味(既存グループと共通): comparing=読んでいる・比べている要素 /
 * pivot=いま注目・書き込む要素 / swapping=入れ替える・退ける・除外する要素 / settled=確定した結果。
 * 棒の高さの意味はアルゴリズムごとに違うので、各関数の最初のフレームの説明文に明記する。
 * 負の値が出る量(正規乱数など)は、ヒストグラムの度数や百分率に変換して非負にしている。
 */

type Highlight = Partial<Record<number, StateColorKey>>;

function frame(array: number[], highlight: Highlight, description: string): SearchFrame {
  return { array: [...array], highlight, description };
}

function rangeHl(lo: number, hi: number, color: StateColorKey, base: Highlight = {}): Highlight {
  const hl: Highlight = { ...base };
  for (let i = lo; i <= hi; i++) hl[i] = color;
  return hl;
}

function allHl(n: number, color: StateColorKey): Highlight {
  return rangeHl(0, n - 1, color);
}

/** 固定シードの線形合同法(0以上1未満)。乱数生成器そのものが題材でない可視化の入力用。 */
function makeLcg(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const f2 = (x: number): string => x.toFixed(2);
const f3 = (x: number): string => x.toFixed(3);

// ===========================================================================
// ビットセット最適化: 部分和DPを dp |= dp << coin のワード演算でまとめて進める
// ===========================================================================

export const BITSET_COINS = [3, 5, 7, 11];
export const BITSET_LIMIT = 24;

export function bitsetOptimizationSteps(): SearchFrame[] {
  const limit = BITSET_LIMIT;
  const mask = (1 << (limit + 1)) - 1;
  let dp = 1; // ビット0だけ1 = 合計0は作れる
  const toArray = (bits: number): number[] =>
    Array.from({ length: limit + 1 }, (_, i) => (bits >> i) & 1);
  const reachable = (bits: number): number[] =>
    Array.from({ length: limit + 1 }, (_, i) => i).filter((i) => ((bits >> i) & 1) === 1);
  const frames = [
    frame(
      toArray(dp),
      { 0: "settled" },
      `硬貨 ${BITSET_COINS.join("・")} を各1枚まで使い、合計0〜${limit}のどれが作れるかを求める。棒は「合計iが作れるか」を表すビット列dp(高さ1=作れる)。最初は合計0だけが作れる(dp=…0001)。bool配列なら硬貨ごとに${limit + 1}マス走査するところを、dp |= dp << coin のシフト+ORでまとめて更新する`,
    ),
  ];
  for (const coin of BITSET_COINS) {
    const shifted = (dp << coin) & mask;
    const before = dp;
    dp |= shifted;
    const added = reachable(dp & ~before);
    const hl: Highlight = {};
    for (const i of reachable(before)) hl[i] = "comparing";
    for (const i of added) hl[i] = "settled";
    frames.push(
      frame(
        toArray(dp),
        hl,
        `硬貨${coin}: dp << ${coin} は「いま作れる合計に全部+${coin}した集合」。それをORで合成すると、新しく作れるようになった合計は ${added.length > 0 ? added.join("・") : "なし"}(確定色)。作れる合計は ${reachable(dp).length} 個になった。マスを1つずつ見ず、ワード演算1回で${limit + 1}ビット分が同時に更新されている`,
      ),
    );
  }
  const ans = reachable(dp);
  frames.push(
    frame(
      toArray(dp),
      allHl(limit + 1, "settled"),
      `結論: 作れる合計は ${ans.join("・")} の${ans.length}個(合計${limit}は${ans.includes(limit) ? "作れる" : "作れない"})。硬貨${BITSET_COINS.length}枚でシフト+ORが${BITSET_COINS.length}回だけ。合計の上限が数千になっても、64ビットワード単位なら演算回数はおよそ上限/64で済み、オーダーは変えずに定数倍を削れる`,
    ),
  );
  return frames;
}

// ===========================================================================
// Box-Muller変換: 一様乱数2個から標準正規乱数2個を作り、ヒストグラムに積む
// ===========================================================================

export const BOX_MULLER_SEED = 12345;
export const BOX_MULLER_PAIRS = 40;
/** ヒストグラムの区間: [-3, 3) を幅0.5で12区間。範囲外は端の区間に寄せる。 */
export const BOX_MULLER_BINS = 12;

export function boxMullerSteps(): SearchFrame[] {
  const rng = makeLcg(BOX_MULLER_SEED);
  const bins = Array<number>(BOX_MULLER_BINS).fill(0);
  const binOf = (z: number): number =>
    Math.max(0, Math.min(BOX_MULLER_BINS - 1, Math.floor((z + 3) / 0.5)));
  const values: number[] = [];
  const frames = [
    frame(
      bins,
      {},
      `一様乱数(u1, u2)から標準正規乱数を2個ずつ作り、${BOX_MULLER_PAIRS}組=${BOX_MULLER_PAIRS * 2}個をヒストグラムに積む。棒は区間[-3,-2.5)〜[2.5,3)の度数(左から右へ)。変換は r=√(-2 ln u1)(原点からの距離)、θ=2π u2(角度)として z0=r·cosθ、z1=r·sinθ`,
    ),
  ];
  for (let k = 1; k <= BOX_MULLER_PAIRS; k++) {
    const u1 = 1 - rng(); // (0,1] にして ln(0) を避ける
    const u2 = rng();
    const r = Math.sqrt(-2 * Math.log(u1));
    const theta = 2 * Math.PI * u2;
    const z0 = r * Math.cos(theta);
    const z1 = r * Math.sin(theta);
    values.push(z0, z1);
    bins[binOf(z0)]++;
    bins[binOf(z1)]++;
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    frames.push(
      frame(
        bins,
        { [binOf(z0)]: "pivot", [binOf(z1)]: "comparing" },
        `${k}組目: u1=${f3(u1)}、u2=${f3(u2)} → r=√(-2 ln ${f3(u1)})=${f3(r)}、θ=${f3(theta)}rad → z0=${f3(z0)}、z1=${f3(z1)} を該当区間に加えた。ここまで${values.length}個の平均は${f3(mean)}(理論値0)`,
      ),
    );
  }
  const n = values.length;
  const mean = values.reduce((a, b) => a + b, 0) / n;
  const sd = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / n);
  const center = bins[5] + bins[6];
  frames.push(
    frame(
      bins,
      allHl(BOX_MULLER_BINS, "settled"),
      `結論: ${n}個の平均${f3(mean)}・標準偏差${f3(sd)}(理論値は平均0・標準偏差1)。中央の2区間[-0.5,0.5)に${center}個(${Math.round((center / n) * 100)}%)が集まり、端ほど少ない釣鐘型になった。任意の平均μ・標準偏差σが欲しければ x=μ+σz と引き伸ばす`,
    ),
  );
  return frames;
}

// ===========================================================================
// 座標圧縮: 大きく疎な値を、大小関係を保ったまま0からの連番に置き換える
// ===========================================================================

export const COORD_INPUT = [1000000, 42, 777, 42, 100000, 5, 777, 999999, 42, 123456];

export function coordinateCompressionSteps(): SearchFrame[] {
  const input = COORD_INPUT;
  const sortedUnique = [...new Set(input)].sort((a, b) => a - b);
  const rankOf = new Map(sortedUnique.map((v, i) => [v, i]));
  const a = [...input];
  const frames = [
    frame(
      a,
      {},
      `入力 ${input.join("・")}(${input.length}個)。値は最大${Math.max(...input)}まで散らばっていて、そのままでは配列の添字にできない。大小関係だけが重要なので、「小さい順に何番目か」という順位(0始まり)に置き換える。棒は現在の値`,
    ),
    frame(
      a,
      allHl(a.length, "comparing"),
      `まず全値を集めてソートし重複を除く: ${sortedUnique.join(" < ")} の${sortedUnique.length}種類。この並びが「順位表」で、元の値は sortedUnique[順位] でいつでも逆引きできる`,
    ),
  ];
  const done: Highlight = {};
  input.forEach((v, i) => {
    const rank = rankOf.get(v) ?? -1;
    a[i] = rank;
    frames.push(
      frame(
        a,
        { ...done, [i]: "pivot" },
        `${i + 1}番目の値${v}は順位表で${rank}番目(二分探索で位置を引く)→ 圧縮後の座標は${rank}`,
      ),
    );
    done[i] = "settled";
  });
  frames.push(
    frame(
      a,
      allHl(a.length, "settled"),
      `結論: 圧縮後は ${a.join("・")}。値域は0〜${sortedUnique.length - 1}の連番になり、配列やセグメント木の添字として使える。重複した値(42や777)は同じ順位になり、大小関係は元のまま保たれている`,
    ),
  );
  return frames;
}

// ===========================================================================
// DC3(スキュ一法): mod 3で分けて2/3を再帰し、残り1/3をマージする接尾辞配列構築
// ===========================================================================

export const DC3_TEXT = "mississippi";

type Dc3Result = {
  sa: number[]; // 番兵(位置n)を含む接尾辞配列
  sa12: number[];
  sa0: number[];
  names: Map<number, number>;
  recursed: boolean;
  mergeSteps: { i: number; j: number; takeI: boolean }[];
};

/**
 * DC3の実計算。s は1以上の整数列(文字コード化したもの)で、末尾に番兵0を付けた
 * 長さ n+1 の接尾辞を対象にする。トリプレットの整列は基数ソート(安定ソート3回)で行う。
 */
function dc3(s: number[]): Dc3Result {
  const n = s.length;
  const t = [...s, 0, 0, 0, 0]; // 番兵と、その先の読み出し用パディング
  const N = n + 1; // 番兵を含む接尾辞の個数
  const b12: number[] = [];
  const b0: number[] = [];
  for (let i = 0; i < N; i++) (i % 3 === 0 ? b0 : b12).push(i);
  // トリプレット (t[i], t[i+1], t[i+2]) の基数ソート: 後ろのキーから安定ソート
  let sa12 = [...b12];
  for (const off of [2, 1, 0]) {
    sa12 = sa12
      .map((i, idx) => ({ i, idx }))
      .sort((x, y) => t[x.i + off] - t[y.i + off] || x.idx - y.idx)
      .map((e) => e.i);
  }
  // トリプレットに名前(順位)を付ける
  const names = new Map<number, number>();
  let name = 0;
  let prev: string | null = null;
  for (const i of sa12) {
    const trip = `${t[i]},${t[i + 1]},${t[i + 2]}`;
    if (trip !== prev) {
      name++;
      prev = trip;
    }
    names.set(i, name);
  }
  let recursed = false;
  if (name < b12.length) {
    // 名前が重複するので、mod1の名前列+mod2の名前列を新しい文字列として再帰する
    recursed = true;
    const pos12 = [
      ...Array.from({ length: N }, (_, i) => i).filter((i) => i % 3 === 1),
      ...Array.from({ length: N }, (_, i) => i).filter((i) => i % 3 === 2),
    ];
    const nameString = pos12.map((i) => names.get(i) ?? 0);
    const rec = dc3(nameString);
    sa12 = rec.sa.filter((p) => p < pos12.length).map((p) => pos12[p]);
  }
  const rank12 = new Map(sa12.map((pos, r) => [pos, r + 1]));
  const r12 = (i: number): number => rank12.get(i) ?? 0;
  // B0 は (先頭文字, 1つ後ろの接尾辞の順位) で整列できる
  const sa0 = [...b0].sort((x, y) => t[x] - t[y] || r12(x + 1) - r12(y + 1));
  // マージ: B0対B12の比較は、ずらして順位が確定した接尾辞同士の比較に帰着させる
  const sa: number[] = [];
  const mergeSteps: Dc3Result["mergeSteps"] = [];
  let p = 0;
  let q = 0;
  while (p < sa0.length && q < sa12.length) {
    const i = sa0[p];
    const j = sa12[q];
    let takeI: boolean;
    if (j % 3 === 1) {
      takeI = t[i] < t[j] || (t[i] === t[j] && r12(i + 1) < r12(j + 1));
    } else {
      takeI =
        t[i] < t[j] ||
        (t[i] === t[j] &&
          (t[i + 1] < t[j + 1] || (t[i + 1] === t[j + 1] && r12(i + 2) < r12(j + 2))));
    }
    mergeSteps.push({ i, j, takeI });
    if (takeI) {
      sa.push(i);
      p++;
    } else {
      sa.push(j);
      q++;
    }
  }
  sa.push(...sa0.slice(p), ...sa12.slice(q));
  return { sa, sa12, sa0, names, recursed, mergeSteps };
}

export function dc3Steps(): SearchFrame[] {
  const text = DC3_TEXT;
  const codes = [...text].map((c) => c.charCodeAt(0) - 96); // a=1..
  const n = text.length;
  const res = dc3(codes);
  const suffix = (i: number): string => (i >= n ? "$" : `${text.slice(i)}$`);
  // 棒は「接尾辞の開始位置+1」。並び順そのものが接尾辞配列になる
  const identity = Array.from({ length: n + 1 }, (_, i) => i + 1);
  const b12 = identity.map((v) => v - 1).filter((i) => i % 3 !== 0);
  const b0 = identity.map((v) => v - 1).filter((i) => i % 3 === 0);
  const frames = [
    frame(
      identity,
      {},
      `文字列 "${text}$"($は番兵)の接尾辞${n + 1}個を辞書順に並べる。棒の高さは接尾辞の開始位置+1で、棒の並びがそのまま接尾辞配列になる。DC3は開始位置 mod 3 で分ける: B0(mod0)=${b0.join("・")}、B12(mod1・2)=${b12.join("・")}`,
    ),
  ];
  const hl12: Highlight = {};
  b12.forEach((i) => (hl12[i] = "comparing"));
  frames.push(
    frame(
      identity,
      hl12,
      `まずB12の${b12.length}個(全体の2/3)を、各接尾辞の先頭3文字(トリプレット)で基数ソートする。例: 位置1は "${text.slice(1, 4)}"、位置2は "${text.slice(2, 5)}"。トリプレットが同じ接尾辞同士は、この時点では順序が決まらない`,
    ),
  );
  const nameList = b12.map((i) => `位置${i}→名前${res.names.get(i)}`).join("、");
  frames.push(
    frame(
      res.sa12.map((i) => i + 1).concat(b0.map((i) => i + 1)),
      rangeHl(0, res.sa12.length - 1, "comparing"),
      `トリプレット順に名前(順位)を付ける: ${nameList}。名前の種類は${new Set(res.names.values()).size}種類で、B12の個数${b12.length}より少ない(重複がある)ため、名前列を新しい短い文字列とみなしてDC3を再帰的に適用し、B12同士の順序を確定させる`,
    ),
  );
  frames.push(
    frame(
      res.sa12.map((i) => i + 1).concat(b0.map((i) => i + 1)),
      rangeHl(0, res.sa12.length - 1, "settled"),
      `再帰の結果、B12の順序が確定: ${res.sa12.map((i) => `${i}("${suffix(i)}")`).join(" < ")}。残りのB0は「先頭1文字」と「1つ後ろの接尾辞(B12)の順位」の組で比べられるので、基数ソートで並ぶ: ${res.sa0.join("・")}`,
    ),
  );
  // マージ過程: 確定した接尾辞を左から積み、残りを後ろに置く
  const merged: number[] = [];
  let p = 0;
  let q = 0;
  for (const step of res.mergeSteps) {
    const take = step.takeI ? step.i : step.j;
    merged.push(take);
    if (step.takeI) p++;
    else q++;
    const rest = [...res.sa0.slice(p), ...res.sa12.slice(q)];
    const shown = [...merged, ...rest].map((i) => i + 1);
    frames.push(
      frame(
        shown,
        {
          ...rangeHl(0, merged.length - 2, "settled"),
          [merged.length - 1]: "pivot",
          [merged.length]: "comparing",
        },
        `マージ: B0先頭の位置${step.i}("${suffix(step.i)}")とB12先頭の位置${step.j}("${suffix(step.j)}")を比較。文字を1〜2個ずらせば順位確定済みの接尾辞同士の比較になるので定数時間で判定でき、小さい方の位置${take}を確定した(${merged.length}/${n + 1}個)`,
      ),
    );
  }
  const finalSa = res.sa;
  frames.push(
    frame(
      finalSa.map((i) => i + 1),
      allHl(n + 1, "settled"),
      `結論: 接尾辞配列は [${finalSa.join(", ")}]。辞書順に ${finalSa.map((i) => `"${suffix(i)}"`).join(" < ")}。再帰の対象は毎回2/3に縮むので、全体でO(n)の線形時間で構築できる`,
    ),
  );
  return frames;
}

// ===========================================================================
// フラクショナルカスケーディング: 橋渡し要素を混ぜ込んだ拡張リストで横断探索する
// ===========================================================================

export const FC_LISTS: number[][] = [
  [3, 9, 14, 22, 31, 40],
  [5, 11, 18, 27, 36, 48],
  [2, 13, 21, 30, 44, 55],
  [7, 16, 25, 34, 43, 57],
];
export const FC_QUERY = 34;

type FcEntry = {
  value: number;
  own: boolean; // 自分のリスト由来か、次リストからの橋渡し要素か
  bridge: number; // 次の拡張リストで「この値以上の最初の橋渡し要素」の位置(無ければ末尾)
};

export function fractionalCascadingSteps(): SearchFrame[] {
  const lists = FC_LISTS;
  const x = FC_QUERY;
  const d = lists.length;
  // 拡張リストを後ろから構築する: 次の拡張リストの要素を2個に1個間引いて混ぜ込む
  const aug: FcEntry[][] = new Array<FcEntry[]>(d);
  aug[d - 1] = lists[d - 1].map((value) => ({ value, own: true, bridge: -1 }));
  for (let i = d - 2; i >= 0; i--) {
    const sampled = aug[i + 1]
      .map((e, idx) => ({ value: e.value, idx }))
      .filter((_, k) => k % 2 === 1);
    const merged: FcEntry[] = [];
    let a = 0;
    let b = 0;
    while (a < lists[i].length || b < sampled.length) {
      if (b >= sampled.length || (a < lists[i].length && lists[i][a] <= sampled[b].value)) {
        merged.push({ value: lists[i][a], own: true, bridge: -1 });
        a++;
      } else {
        merged.push({ value: sampled[b].value, own: false, bridge: sampled[b].idx });
        b++;
      }
    }
    // 自前要素の橋: 次リストで「自分以上の最初の橋渡し要素」へ張る
    for (const e of merged) {
      if (e.own) {
        const s = sampled.find((t) => t.value >= e.value);
        e.bridge = s ? s.idx : aug[i + 1].length;
      }
    }
    aug[i] = merged;
  }
  const offsets: number[] = [];
  let total = 0;
  for (const list of aug) {
    offsets.push(total);
    total += list.length;
  }
  const flat = aug.flatMap((list) => list.map((e) => e.value));
  const frames = [
    frame(
      flat,
      {},
      `${d}本のソート済みリスト ${lists.map((l, i) => `L${i + 1}=[${l.join(",")}]`).join("、")} に対して、値${x}以上の最初の要素(lower_bound)を全リストで求める。棒は拡張リストL'1〜L'${d}を連結したもの(長さ ${aug.map((l) => l.length).join("・")})。素朴にやるとリストごとに二分探索が要る`,
    ),
  ];
  for (let i = d - 1; i >= 0; i--) {
    const hl: Highlight = {};
    aug[i].forEach((e, idx) => {
      hl[offsets[i] + idx] = e.own ? "comparing" : "pivot";
    });
    const bridges = aug[i].filter((e) => !e.own).length;
    frames.push(
      frame(
        flat,
        hl,
        i === d - 1
          ? `構築(後ろから): 最後のL'${d}はL${d}そのまま(${aug[i].length}要素)`
          : `構築: L'${i + 1}は自分の要素${lists[i].length}個(比較色)に、L'${i + 2}の要素を2個に1個間引いた橋渡し要素${bridges}個(注目色)を混ぜ込んだもの。各要素には次リストへの橋ポインタが張ってある`,
      ),
    );
  }
  // クエリ: 最初だけ二分探索
  const answers: { list: number; pos: number; value: number | null }[] = [];
  let lo = 0;
  let hi = aug[0].length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    frames.push(
      frame(
        flat,
        { ...rangeHl(offsets[0] + lo, offsets[0] + hi - 1, "comparing"), [offsets[0] + mid]: "pivot" },
        `クエリ: まずL'1だけ二分探索する。範囲[${lo}, ${hi})の中央・位置${mid}の値${aug[0][mid].value}は${x}${aug[0][mid].value >= x ? "以上なので左半分へ" : "未満なので右半分へ"}`,
      ),
    );
    if (aug[0][mid].value >= x) hi = mid;
    else lo = mid + 1;
  }
  let pos = lo;
  const foundHl: Highlight = {};
  for (let i = 0; i < d; i++) {
    // 拡張リスト上の位置 pos から、自分のリストでの答えを取り出す
    let ownPos = lists[i].length;
    for (let k = pos; k < aug[i].length; k++) {
      if (aug[i][k].own) {
        ownPos = lists[i].indexOf(aug[i][k].value);
        break;
      }
    }
    const value = ownPos < lists[i].length ? lists[i][ownPos] : null;
    answers.push({ list: i + 1, pos: ownPos, value });
    if (pos < aug[i].length) foundHl[offsets[i] + pos] = "settled";
    if (i === d - 1) break;
    // 橋を辿って次リストへ。橋渡し要素は2個に1個なので、戻り走査は数歩で済む
    const entry = pos < aug[i].length ? aug[i][pos] : null;
    let next = entry ? entry.bridge : aug[i + 1].length;
    const startNext = next;
    while (next > 0 && aug[i + 1][next - 1].value >= x) next--;
    frames.push(
      frame(
        flat,
        { ...foundHl, [offsets[i + 1] + Math.min(next, aug[i + 1].length - 1)]: "pivot" },
        `L${i + 1}の答えは位置${ownPos}${value !== null ? `(値${value})` : "(末尾の先)"}。次は二分探索し直さず、橋ポインタでL'${i + 2}の位置${startNext}へ飛び、${startNext - next}歩だけ戻って位置${next}に着く。橋渡し要素が道しるべになるので、この戻りは定数歩で済む`,
      ),
    );
    pos = next;
  }
  frames.push(
    frame(
      flat,
      foundHl,
      `結論: 値${x}以上の最初の要素は ${answers.map((a) => `L${a.list}: 値${a.value}(位置${a.pos})`).join("、")}。二分探索は最初の1回(O(log n))だけで、残りの${d - 1}リストは橋を辿る定数時間の移動で済んだ。リストが増えるほど得になる`,
    ),
  );
  return frames;
}

// ===========================================================================
// 中央値の中央値(BFPRT): 5個組の中央値からピボットを選び、最悪O(n)を保証する
// ===========================================================================

export const MOM_INPUT = [
  23, 8, 41, 15, 36, 4, 29, 50, 12, 33, 19, 45, 7, 27, 38, 2, 31, 44, 17, 25, 48, 10, 21, 39, 14,
];
export const MOM_K = 13; // 13番目に小さい要素(=中央値)を探す

export function medianOfMediansSteps(): SearchFrame[] {
  const a = [...MOM_INPUT];
  const k = MOM_K;
  const frames = [
    frame(
      a,
      {},
      `${a.length}個の数から${k}番目に小さい要素を探す。ピボットの選び方が悪いとクイックセレクトは最悪O(n²)になるので、「5個組の中央値の中央値」をピボットに使って、どちら側にも全体の約3割以上が入ることを保証する。棒は配列の値`,
    ),
  ];
  const settled: Highlight = {};
  let comparisons = 0;

  // [lo, hi] の範囲で rank 番目(0始まり)に小さい要素の位置を確定させる
  const select = (lo: number, hi: number, rank: number, depth: number): void => {
    if (lo >= hi) {
      settled[lo] = "settled";
      return;
    }
    // 5個組に分け、各組をソートして中央値を先頭側に集める
    const groups: [number, number][] = [];
    for (let g = lo; g <= hi; g += 5) groups.push([g, Math.min(g + 4, hi)]);
    groups.forEach(([gLo, gHi], gi) => {
      const slice = a.slice(gLo, gHi + 1).sort((x, y) => x - y);
      slice.forEach((v, t) => (a[gLo + t] = v));
      const med = gLo + Math.floor((gHi - gLo) / 2);
      frames.push(
        frame(
          a,
          { ...settled, ...rangeHl(gLo, gHi, "comparing"), [med]: "pivot" },
          `${"　".repeat(depth)}範囲[${lo}, ${hi}]を5個組に分ける。第${gi + 1}組[${gLo}, ${gHi}]をソートすると中央値は位置${med}の${a[med]}(注目色)。各組で中央値より小さいものが2個・大きいものが2個あることが、後の保証の材料になる`,
        ),
      );
    });
    // 中央値を範囲の先頭に集める
    groups.forEach(([gLo, gHi], gi) => {
      const med = gLo + Math.floor((gHi - gLo) / 2);
      const dest = lo + gi;
      [a[dest], a[med]] = [a[med], a[dest]];
    });
    const medCount = groups.length;
    frames.push(
      frame(
        a,
        { ...settled, ...rangeHl(lo, lo + medCount - 1, "comparing") },
        `${"　".repeat(depth)}中央値${medCount}個(${a.slice(lo, lo + medCount).join("・")})を範囲の先頭に集めた。この中央値たちの中の中央値を、同じ手順を再帰的に使って求める`,
      ),
    );
    // 中央値の中央値を再帰で確定させ、それをピボットにする
    const medRank = Math.floor(medCount / 2);
    select(lo, lo + medCount - 1, medRank, depth + 1);
    const pivotPos = lo + medRank;
    const pivot = a[pivotPos];
    delete settled[pivotPos];
    // ピボットを末尾へ移して Lomuto 分割
    [a[pivotPos], a[hi]] = [a[hi], a[pivotPos]];
    frames.push(
      frame(
        a,
        { ...settled, [hi]: "pivot", ...rangeHl(lo, hi - 1, "comparing") },
        `${"　".repeat(depth)}ピボットは中央値の中央値 ${pivot}。これより小さい要素と大きい要素がどちらも全体の約3割以上あることが保証される。ピボットを末尾に置いて分割する`,
      ),
    );
    let store = lo;
    for (let i = lo; i < hi; i++) {
      comparisons++;
      if (a[i] < pivot) {
        [a[store], a[i]] = [a[i], a[store]];
        store++;
      }
    }
    [a[store], a[hi]] = [a[hi], a[store]];
    settled[store] = "settled";
    const leftCount = store - lo;
    const rightCount = hi - store;
    frames.push(
      frame(
        a,
        { ...settled, ...rangeHl(lo, store - 1, "comparing"), ...rangeHl(store + 1, hi, "swapping") },
        `${"　".repeat(depth)}分割完了: ピボット${pivot}は位置${store}に確定。左に小さい要素${leftCount}個、右に大きい要素${rightCount}個。探す順位${rank}(範囲内の相対順位)と比べて、${rank === store - lo ? "ちょうど当たった" : rank < store - lo ? "左側だけを再帰する" : "右側だけを再帰する"}`,
      ),
    );
    if (rank < store - lo) select(lo, store - 1, rank, depth);
    else if (rank > store - lo) select(store + 1, hi, rank - (store - lo) - 1, depth);
  };

  select(0, a.length - 1, k - 1, 0);
  const answer = a[k - 1];
  frames.push(
    frame(
      a,
      { [k - 1]: "settled" },
      `結論: ${k}番目に小さい要素は ${answer}(位置${k - 1}に確定、左は全部これ以下・右は全部これ以上)。全体をソートせず、比較は合計${comparisons}回。ピボットの保証のおかげで、どんな入力でも探索範囲が一定割合以下に縮み、最悪でもO(n)で終わる`,
    ),
  );
  return frames;
}

// ===========================================================================
// 半分全列挙(meet-in-the-middle): 半分ずつ列挙し、片方をソートして二分探索で合わせる
// ===========================================================================

export const MITM_NUMBERS = [4, 7, 11, 16, 23, 5, 9, 14, 19, 27];
export const MITM_LIMIT = 52;

export function meetInTheMiddleSteps(): SearchFrame[] {
  const nums = MITM_NUMBERS;
  const limit = MITM_LIMIT;
  const half = Math.floor(nums.length / 2);
  const leftNums = nums.slice(0, half);
  const rightNums = nums.slice(half);
  type Sub = { sum: number; mask: number };
  const enumerate = (arr: number[]): Sub[] => {
    const out: Sub[] = [];
    for (let mask = 0; mask < 1 << arr.length; mask++) {
      let sum = 0;
      arr.forEach((v, i) => {
        if (mask & (1 << i)) sum += v;
      });
      out.push({ sum, mask });
    }
    return out;
  };
  const leftSubs = enumerate(leftNums);
  const rightSubs = enumerate(rightNums).sort((x, y) => x.sum - y.sum);
  const rightSums = rightSubs.map((s) => s.sum);
  const pick = (arr: number[], mask: number): number[] =>
    arr.filter((_, i) => (mask & (1 << i)) !== 0);
  const frames = [
    frame(
      rightSums,
      {},
      `${nums.join("・")} の${nums.length}個から部分集合を選び、合計が${limit}以下で最大になる組み合わせを探す。全列挙は2^${nums.length}=${1 << nums.length}通り。半分に分け、前半[${leftNums.join(",")}]と後半[${rightNums.join(",")}]を別々に列挙する(各2^${half}=${1 << half}通り)。棒は後半の部分集合和をソートしたもの`,
    ),
    frame(
      rightSums,
      allHl(rightSums.length, "comparing"),
      `後半の部分集合和${rightSums.length}個をソートした: ${rightSums.join("・")}。前半の各合計aに対して、相手は「${limit}-a 以下で最大の後半和」を二分探索で引ける`,
    ),
  ];
  let best = -1;
  let bestLeft: Sub = { sum: 0, mask: 0 };
  let bestRight: Sub = { sum: 0, mask: 0 };
  let bestIdx = -1;
  for (const l of leftSubs) {
    const need = limit - l.sum;
    // need 以下で最大の右和を二分探索
    let lo = 0;
    let hi = rightSubs.length;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (rightSubs[mid].sum <= need) lo = mid + 1;
      else hi = mid;
    }
    const idx = lo - 1;
    const r = idx >= 0 ? rightSubs[idx] : null;
    const total = r ? l.sum + r.sum : -1;
    const improved = total > best;
    if (improved && r) {
      best = total;
      bestLeft = l;
      bestRight = r;
      bestIdx = idx;
    }
    frames.push(
      frame(
        rightSums,
        {
          ...(bestIdx >= 0 ? { [bestIdx]: "settled" as StateColorKey } : {}),
          ...(idx >= 0 ? { [idx]: "pivot" as StateColorKey } : {}),
        },
        `前半の部分集合 {${pick(leftNums, l.mask).join(",") || "空"}} 合計${l.sum}: 相手は${need}以下で最大の後半和 ${r ? `${r.sum}({${pick(rightNums, r.mask).join(",") || "空"}})` : "なし"} → 合計${total >= 0 ? total : "不可"}${improved ? "。最良を更新" : `。最良${best}には届かない`}`,
      ),
    );
  }
  const chosen = [...pick(leftNums, bestLeft.mask), ...pick(rightNums, bestRight.mask)];
  frames.push(
    frame(
      rightSums,
      { [bestIdx]: "settled" },
      `結論: 最良の合計は ${best}(上限${limit})、選ぶのは {${chosen.join(", ")}}。列挙は2^${half}+2^${half}=${2 * (1 << half)}通り+二分探索${leftSubs.length}回で済み、全列挙2^${nums.length}=${1 << nums.length}通りの指数の肩が半分になった`,
    ),
  );
  return frames;
}

// ===========================================================================
// メルセンヌ・ツイスタ(MT19937): 624個の状態をねじって(ツイスト)テンパリングして出す
// ===========================================================================

export const MT_SEED = 5489;
export const MT_OUTPUTS = 20;

/** MT19937 の実計算(初期化・ツイスト・テンパリング)。 */
function mt19937(seed: number): () => number {
  const N = 624;
  const M = 397;
  const state = new Array<number>(N).fill(0);
  state[0] = seed >>> 0;
  for (let i = 1; i < N; i++) {
    state[i] = (Math.imul(1812433253, state[i - 1] ^ (state[i - 1] >>> 30)) + i) >>> 0;
  }
  let index = N; // 最初にツイストを起こす
  const twist = (): void => {
    for (let i = 0; i < N; i++) {
      const y = ((state[i] & 0x80000000) | (state[(i + 1) % N] & 0x7fffffff)) >>> 0;
      let xA = y >>> 1;
      if (y & 1) xA = (xA ^ 0x9908b0df) >>> 0;
      state[i] = (state[(i + M) % N] ^ xA) >>> 0;
    }
    index = 0;
  };
  return () => {
    if (index >= N) twist();
    let y = state[index++];
    y = (y ^ (y >>> 11)) >>> 0;
    y = (y ^ ((y << 7) & 0x9d2c5680)) >>> 0;
    y = (y ^ ((y << 15) & 0xefc60000)) >>> 0;
    y = (y ^ (y >>> 18)) >>> 0;
    return y >>> 0;
  };
}

export function mersenneTwisterSteps(): SearchFrame[] {
  const next = mt19937(MT_SEED);
  const outputs: number[] = [];
  const scaled = (): number[] => {
    const arr = Array<number>(MT_OUTPUTS).fill(0);
    outputs.forEach((v, i) => (arr[i] = Math.round((v / 4294967296) * 100)));
    return arr;
  };
  const frames = [
    frame(
      scaled(),
      {},
      `MT19937は32ビット整数624個(約2.5KB)を内部状態に持つ。シード${MT_SEED}から漸化式 state[i]=1812433253×(state[i-1] xor (state[i-1]>>30))+i で状態を埋める。棒はこれから出す乱数を0〜100に換算した値(最大${MT_OUTPUTS}個)`,
    ),
    frame(
      scaled(),
      {},
      `状態を使い切るたびに「ツイスト」で624個を一斉に更新する: 隣同士の上位1ビットと下位31ビットを繋いだ値を半分にし、奇数なら定数0x9908B0DFとXORして、397個先の状態と混ぜる。このねじれが周期2^19937-1という天文学的な長さを生む`,
    ),
  ];
  for (let k = 0; k < MT_OUTPUTS; k++) {
    const v = next();
    outputs.push(v);
    frames.push(
      frame(
        scaled(),
        { ...rangeHl(0, k - 1, "comparing"), [k]: "pivot" },
        `${k + 1}個目: 状態を1個取り出し、テンパリング(右シフト・左シフトとマスクのXORを4段)を通して ${v}(0x${v.toString(16).toUpperCase().padStart(8, "0")}) を出力。0〜1に直すと${f3(v / 4294967296)}。624個出し終えるまではツイストなしで、1個あたりO(1)`,
      ),
    );
  }
  const mean = outputs.reduce((a, b) => a + b / 4294967296, 0) / outputs.length;
  frames.push(
    frame(
      scaled(),
      allHl(MT_OUTPUTS, "settled"),
      `結論: 最初の5個は ${outputs.slice(0, 5).join("・")} で、シード${MT_SEED}に対する既知の出力列と一致する。${MT_OUTPUTS}個の平均は${f3(mean)}(一様なら0.5付近)。周期2^19937-1と623次元均等分布が強みだが、状態が大きく初期化も重い。暗号用途には使えない`,
    ),
  );
  return frames;
}

// ===========================================================================
// Moアルゴリズム: 区間クエリを並び替えて、区間を伸縮させながら答える
// ===========================================================================

export const MO_ARRAY = [2, 1, 2, 3, 1, 4, 3, 2, 5, 1, 3, 4, 2, 5, 5, 1];
export const MO_QUERIES: [number, number][] = [
  [0, 9],
  [5, 15],
  [2, 7],
  [10, 14],
  [1, 12],
  [6, 10],
  [0, 4],
  [11, 15],
];

export function moAlgorithmSteps(): SearchFrame[] {
  const a = MO_ARRAY;
  const n = a.length;
  const block = Math.max(1, Math.floor(Math.sqrt(n)));
  const order = MO_QUERIES.map((q, idx) => ({ l: q[0], r: q[1], idx })).sort((x, y) => {
    const bx = Math.floor(x.l / block);
    const by = Math.floor(y.l / block);
    if (bx !== by) return bx - by;
    return bx % 2 === 0 ? x.r - y.r : y.r - x.r; // 奇数ブロックでは右端を降順に
  });
  const frames = [
    frame(
      a,
      {},
      `配列 [${a.join(",")}] に対して、区間内の値の種類数を聞くクエリ${MO_QUERIES.length}件 ${MO_QUERIES.map(([l, r], i) => `Q${i + 1}=[${l},${r}]`).join("・")} に答える。棒は配列の値。1件ずつ数え直す代わりに、クエリを並び替えて現在区間を伸縮させる`,
    ),
    frame(
      a,
      {},
      `左端のブロック(幅${block})を第一キー、右端を第二キー(奇数ブロックでは降順)にして並び替えると処理順は ${order.map((q) => `Q${q.idx + 1}=[${q.l},${q.r}]`).join(" → ")}。この順なら区間の端の移動総量が抑えられる`,
    ),
  ];
  const freq = new Map<number, number>();
  let distinct = 0;
  let curL = 0;
  let curR = -1; // 空区間 [0, -1]
  let moves = 0;
  const answers = new Array<number>(MO_QUERIES.length).fill(0);
  const add = (pos: number): string => {
    const v = a[pos];
    const c = (freq.get(v) ?? 0) + 1;
    freq.set(v, c);
    if (c === 1) distinct++;
    return `位置${pos}の値${v}を追加(頻度${c}${c === 1 ? "、新しい種類" : ""})`;
  };
  const remove = (pos: number): string => {
    const v = a[pos];
    const c = (freq.get(v) ?? 0) - 1;
    freq.set(v, c);
    if (c === 0) distinct--;
    return `位置${pos}の値${v}を除去(頻度${c}${c === 0 ? "、種類が1つ消えた" : ""})`;
  };
  for (const q of order) {
    // 伸縮のたびに、その時点の区間と種類数をスナップショットしてフレーム化する
    const step = (pos: number, text: string, added: boolean): void => {
      moves++;
      frames.push(
        frame(
          a,
          {
            ...rangeHl(curL, curR, "comparing"),
            [pos]: added ? "pivot" : "swapping",
          },
          `Q${q.idx + 1}=[${q.l},${q.r}]へ向けて区間を伸縮: ${text}。現在区間[${curL},${curR}]の種類数は${distinct}`,
        ),
      );
    };
    while (curL > q.l) {
      curL--;
      step(curL, add(curL), true);
    }
    while (curR < q.r) {
      curR++;
      step(curR, add(curR), true);
    }
    while (curL < q.l) {
      const pos = curL;
      const text = remove(pos);
      curL++;
      step(pos, text, false);
    }
    while (curR > q.r) {
      const pos = curR;
      const text = remove(pos);
      curR--;
      step(pos, text, false);
    }
    answers[q.idx] = distinct;
    frames.push(
      frame(
        a,
        rangeHl(q.l, q.r, "settled"),
        `Q${q.idx + 1}=[${q.l},${q.r}]に到達。区間内の値は ${a.slice(q.l, q.r + 1).join("・")} で、種類数は ${distinct} と確定`,
      ),
    );
  }
  frames.push(
    frame(
      a,
      {},
      `結論: 答えは ${answers.map((v, i) => `Q${i + 1}=${v}`).join("・")}。端の移動は合計${moves}回で、各クエリを最初から数える場合の ${MO_QUERIES.reduce((s, [l, r]) => s + (r - l + 1), 0)} 回より少ない。クエリが増えるほど、並び替えによる移動量の削減(O((n+q)√n)程度)が効いてくる`,
    ),
  );
  return frames;
}

// ===========================================================================
// 並列クイックソート: 分割した左右を独立タスクとしてフォークする
// ===========================================================================

export const PARALLEL_QS_INPUT = [
  87, 30, 60, 33, 90, 18, 24, 69, 3, 45, 27, 48, 72, 75, 66, 42, 78, 84, 21, 51, 81, 57, 36, 12, 54,
  9, 6, 96, 39, 15, 93, 63,
];
export const PARALLEL_QS_THRESHOLD = 4;

export function parallelQuicksortSteps(): SearchFrame[] {
  const a = [...PARALLEL_QS_INPUT];
  const frames = [
    frame(
      a,
      {},
      `${a.length}個を並列クイックソートで整列する。ピボットで分割したら、左半分と右半分は互いに干渉しないので別タスクとして同時に進められる。棒は配列の値。区間が${PARALLEL_QS_THRESHOLD}個以下になったら、並列化の得が薄いので逐次処理に切り替える`,
    ),
  ];
  type Task = { lo: number; hi: number; depth: number };
  let tasks: Task[] = [{ lo: 0, hi: a.length - 1, depth: 0 }];
  let work = 0; // 逐次なら必要な分割コストの合計
  let span = 0; // 並列時の最長経路(各段の最大コストの合計で近似)
  const settled: Highlight = {};
  while (tasks.length > 0) {
    const depth = tasks[0].depth;
    const level = tasks.filter((t) => t.depth === depth);
    tasks = tasks.filter((t) => t.depth !== depth);
    if (level.length > 1) {
      const hl: Highlight = { ...settled };
      level.forEach((t, i) => {
        for (let p = t.lo; p <= t.hi; p++) hl[p] = i % 2 === 0 ? "comparing" : "pivot";
      });
      frames.push(
        frame(
          a,
          hl,
          `深さ${depth}: 区間 ${level.map((t) => `[${t.lo},${t.hi}]`).join("・")} の${level.length}個は互いに独立なので、${level.length}ワーカーで同時に分割できる(色の違いが担当区間の違い)。以下は表示のため順に描くが、実際は並行に進む`,
        ),
      );
    }
    let levelMax = 0;
    for (const t of level) {
      const size = t.hi - t.lo + 1;
      if (size <= 1) {
        settled[t.lo] = "settled";
        continue;
      }
      if (size <= PARALLEL_QS_THRESHOLD) {
        const slice = a.slice(t.lo, t.hi + 1).sort((x, y) => x - y);
        slice.forEach((v, i) => (a[t.lo + i] = v));
        for (let p = t.lo; p <= t.hi; p++) settled[p] = "settled";
        work += size;
        levelMax = Math.max(levelMax, size);
        frames.push(
          frame(
            a,
            { ...settled },
            `区間[${t.lo},${t.hi}]は${size}個と小さいので逐次ソートに切り替えて確定: ${slice.join("・")}`,
          ),
        );
        continue;
      }
      // 中央値をピボットにして Lomuto 分割
      const mid = Math.floor((t.lo + t.hi) / 2);
      const pivot = [a[t.lo], a[mid], a[t.hi]].sort((x, y) => x - y)[1];
      const pivotIdx = a[t.lo] === pivot ? t.lo : a[mid] === pivot ? mid : t.hi;
      [a[pivotIdx], a[t.hi]] = [a[t.hi], a[pivotIdx]];
      let store = t.lo;
      for (let i = t.lo; i < t.hi; i++) {
        if (a[i] < pivot) {
          [a[store], a[i]] = [a[i], a[store]];
          store++;
        }
      }
      [a[store], a[t.hi]] = [a[t.hi], a[store]];
      settled[store] = "settled";
      work += size;
      levelMax = Math.max(levelMax, size);
      frames.push(
        frame(
          a,
          {
            ...settled,
            ...rangeHl(t.lo, store - 1, "comparing"),
            ...rangeHl(store + 1, t.hi, "swapping"),
            [store]: "pivot",
          },
          `区間[${t.lo},${t.hi}](${size}個)をピボット${pivot}で分割: 左${store - t.lo}個・ピボット位置${store}確定・右${t.hi - store}個。左右をフォークして次の段へ`,
        ),
      );
      if (store - 1 >= t.lo) tasks.push({ lo: t.lo, hi: store - 1, depth: depth + 1 });
      if (store + 1 <= t.hi) tasks.push({ lo: store + 1, hi: t.hi, depth: depth + 1 });
    }
    span += levelMax;
  }
  frames.push(
    frame(
      a,
      allHl(a.length, "settled"),
      `結論: 整列完了 ${a.join("・")}。分割コストの合計(仕事量)は約${work}、並列時の最長経路(スパン)は約${span}で、理想的には約${f2(work / Math.max(1, span))}倍速くなる。ただし分割そのものは逐次O(n)なので、最初の1回が並列化の上限を決める`,
    ),
  );
  return frames;
}

// ===========================================================================
// PCG乱数(PCG32 XSH RR): LCGの状態を回転でシャッフルして出力する
// ===========================================================================

export const PCG_INIT_STATE = 42;
export const PCG_INIT_SEQ = 54;
export const PCG_OUTPUTS = 16;

const MASK64 = (BigInt(1) << BigInt(64)) - BigInt(1);

function rotr32(x: number, r: number): number {
  const rot = r & 31;
  return ((x >>> rot) | (x << ((-rot) & 31))) >>> 0;
}

/** PCG32 (XSH RR) の実計算。状態は64ビット、出力は32ビット。 */
function pcg32(initState: number, initSeq: number): () => number {
  let state = BigInt(0);
  const inc = ((BigInt(initSeq) << BigInt(1)) | BigInt(1)) & MASK64;
  const next = (): number => {
    const old = state;
    state = (old * BigInt("6364136223846793005") + inc) & MASK64;
    const xorshifted = Number((((old >> BigInt(18)) ^ old) >> BigInt(27)) & BigInt(0xffffffff));
    const rot = Number(old >> BigInt(59));
    return rotr32(xorshifted, rot);
  };
  next();
  state = (state + BigInt(initState)) & MASK64;
  next();
  return next;
}

export function pcgRandomSteps(): SearchFrame[] {
  const next = pcg32(PCG_INIT_STATE, PCG_INIT_SEQ);
  const outputs: number[] = [];
  const scaled = (): number[] => {
    const arr = Array<number>(PCG_OUTPUTS).fill(0);
    outputs.forEach((v, i) => (arr[i] = Math.round((v / 4294967296) * 100)));
    return arr;
  };
  const frames = [
    frame(
      scaled(),
      {},
      `PCG32は64ビットの状態を線形合同法 state=state×6364136223846793005+inc で進めるだけの軽い生成器。ただし状態をそのまま出さず、出力時に「上位ビットで決まる量だけ右回転」する順列変換を挟む。初期化は initstate=${PCG_INIT_STATE}、initseq=${PCG_INIT_SEQ}。棒は出力を0〜100に換算した値`,
    ),
  ];
  for (let k = 0; k < PCG_OUTPUTS; k++) {
    const v = next();
    outputs.push(v);
    frames.push(
      frame(
        scaled(),
        { ...rangeHl(0, k - 1, "comparing"), [k]: "pivot" },
        `${k + 1}個目: 旧状態から xorshift した値を、上位5ビットが決める回転量だけ右回転して 0x${v.toString(16).toUpperCase().padStart(8, "0")}(${v}) を出力。状態の更新は乗算と加算だけなので高速で、回転がLCG特有の規則性を壊す`,
      ),
    );
  }
  const mean = outputs.reduce((s, v) => s + v / 4294967296, 0) / outputs.length;
  frames.push(
    frame(
      scaled(),
      allHl(PCG_OUTPUTS, "settled"),
      `結論: 最初の6個は ${outputs.slice(0, 6).map((v) => `0x${v.toString(16).toUpperCase().padStart(8, "0")}`).join("・")} で、PCG公式デモの既知の出力列と一致する。平均は${f3(mean)}。状態はわずか16バイトで、initseqを変えれば独立なストリームをいくらでも作れる`,
    ),
  );
  return frames;
}

// ===========================================================================
// ピティシステム: 外れが続くほど確率を上げ、天井で確定させる
// ===========================================================================

export const PITY_BASE = 0.03;
export const PITY_SOFT_START = 20;
export const PITY_SOFT_STEP = 0.03;
export const PITY_HARD = 40;
export const PITY_SEED = 3;
export const PITY_HITS = 3;

/** 連続外れ counter 回の状態で次に引くときの当選確率。 */
export function pityProbability(counter: number): number {
  const pull = counter + 1;
  if (pull >= PITY_HARD) return 1;
  return Math.min(1, PITY_BASE + PITY_SOFT_STEP * Math.max(0, pull - PITY_SOFT_START));
}

export function pitySystemSteps(): SearchFrame[] {
  const rng = makeLcg(PITY_SEED);
  const curve = Array.from({ length: PITY_HARD }, (_, c) => Math.round(pityProbability(c) * 100));
  const frames = [
    frame(
      curve,
      {},
      `基本確率${Math.round(PITY_BASE * 100)}%のガチャに、ソフトピティ(${PITY_SOFT_START}回目から1回外れるごとに+${Math.round(PITY_SOFT_STEP * 100)}%)とハードピティ(${PITY_HARD}回目で確定)を付けた。棒は「連続外れc回の次に引くときの当選確率%」(左端がc=0)。当たりが出るまでを${PITY_HITS}周分シミュレートする`,
    ),
  ];
  let counter = 0;
  let pull = 0;
  const hitPulls: number[] = [];
  const gaps: number[] = [];
  while (hitPulls.length < PITY_HITS) {
    pull++;
    const p = pityProbability(counter);
    const u = rng();
    const hit = u < p;
    frames.push(
      frame(
        curve,
        { ...rangeHl(0, counter - 1, "swapping"), [counter]: hit ? "settled" : "pivot" },
        `${pull}回目(連続外れ${counter}回からの抽選): 当選確率${Math.round(p * 100)}%に対して乱数${f3(u)} → ${hit ? "当たり!カウンタを0に戻す" : "外れ。カウンタが増え、次回の確率が上がる"}`,
      ),
    );
    if (hit) {
      hitPulls.push(pull);
      gaps.push(counter + 1);
      counter = 0;
    } else {
      counter++;
    }
  }
  frames.push(
    frame(
      curve,
      allHl(PITY_HARD, "settled"),
      `結論: 当たりは ${hitPulls.join("・")} 回目(各周の所要回数は ${gaps.join("・")} 回)。基本確率だけなら${PITY_HARD}回連続で外れる確率も残るが、ピティ付きでは最悪でも${PITY_HARD}回で必ず当たる。「運が悪くても上限がある」という保証が体感を変える`,
    ),
  );
  return frames;
}

// ===========================================================================
// PRD(擬似ランダム分布): 失敗するほど当たりやすくし、長期の当選率を目標に合わせる
// ===========================================================================

export const PRD_TARGET = 0.25;
export const PRD_SEED = 2;
export const PRD_TRIALS = 60;

/** 増加係数 delta のときの長期当選率 1/E[当たるまでの回数]。 */
function prdRate(delta: number): number {
  let survive = 1;
  let expected = 0;
  for (let n = 1; n <= 1000; n++) {
    const p = Math.min(1, delta * n);
    expected += n * survive * p;
    survive *= 1 - p;
    if (survive < 1e-15) break;
  }
  return 1 / expected;
}

/** 長期当選率が目標 C になる delta を二分法で解く。 */
export function prdDelta(target: number): number {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (prdRate(mid) < target) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export function pseudoRandomDistributionSteps(): SearchFrame[] {
  const delta = prdDelta(PRD_TARGET);
  const maxN = 20;
  const curve = Array.from({ length: maxN }, (_, i) =>
    Math.round(Math.min(1, delta * (i + 1)) * 100),
  );
  const frames = [
    frame(
      curve,
      {},
      `目標の長期当選率C=${PRD_TARGET * 100}%のクリティカルを、独立試行ではなく「連続失敗n回目の判定確率は P(n)=ΔC×n」で実現する。ΔCは当選率の期待値がCに一致するよう数値的に解いて ΔC=${delta.toFixed(4)}。棒はP(n)%(左端がn=1)。当たった直後は確率が最小に戻る`,
    ),
  ];
  const rng = makeLcg(PRD_SEED);
  let n = 1;
  let hits = 0;
  let longestDrought = 0;
  const hitAt: number[] = [];
  for (let t = 1; t <= PRD_TRIALS; t++) {
    const p = Math.min(1, delta * n);
    const u = rng();
    const hit = u < p;
    const hl: Highlight = { ...rangeHl(0, Math.min(n, maxN) - 2, "comparing") };
    hl[Math.min(n, maxN) - 1] = hit ? "settled" : "pivot";
    frames.push(
      frame(
        curve,
        hl,
        `${t}回目の攻撃(連続失敗${n - 1}回、判定確率${f2(p * 100)}%): 乱数${f3(u)} → ${hit ? "クリティカル!確率は最小のΔCに戻る" : "通常攻撃。次回は確率がΔCぶん上がる"}`,
      ),
    );
    if (hit) {
      hits++;
      hitAt.push(t);
      longestDrought = Math.max(longestDrought, n);
      n = 1;
    } else {
      n++;
    }
  }
  frames.push(
    frame(
      curve,
      allHl(maxN, "settled"),
      `結論: ${PRD_TRIALS}回中${hits}回クリティカル(実測${f2((hits / PRD_TRIALS) * 100)}%、目標${PRD_TARGET * 100}%)。最長の連続失敗は${longestDrought - 1}回で、独立試行なら起こりうる長い干ばつと連続当選の両方が抑えられている。ΔC=${delta.toFixed(4)}は「長期の当選率がちょうどCになる」よう解いた値`,
    ),
  );
  return frames;
}

// ===========================================================================
// クイックセレクト: 分割だけを使って k 番目を見つけ、片側を捨てる
// ===========================================================================

export const QUICKSELECT_INPUT = [34, 7, 23, 51, 12, 45, 3, 29, 60, 18, 41, 9, 55, 26, 38, 15, 48, 21, 6, 33];
export const QUICKSELECT_K = 15;

export function quickselectSteps(): SearchFrame[] {
  const a = [...QUICKSELECT_INPUT];
  const k = QUICKSELECT_K;
  const target = k - 1;
  const frames = [
    frame(
      a,
      {},
      `${a.length}個から${k}番目に小さい要素だけが欲しい。全体をソートせず、クイックソートの分割だけを使って、目的の順位が入る側だけを残していく。棒は配列の値`,
    ),
  ];
  let lo = 0;
  let hi = a.length - 1;
  let comparisons = 0;
  const discarded: Highlight = {};
  while (true) {
    if (lo >= hi) break;
    const mid = Math.floor((lo + hi) / 2);
    const pivot = [a[lo], a[mid], a[hi]].sort((x, y) => x - y)[1];
    const pivotIdx = a[lo] === pivot ? lo : a[mid] === pivot ? mid : hi;
    frames.push(
      frame(
        a,
        { ...discarded, ...rangeHl(lo, hi, "comparing"), [pivotIdx]: "pivot" },
        `探索範囲[${lo}, ${hi}](${hi - lo + 1}個)の両端と中央から中央値をピボットに選ぶ: ${pivot}(位置${pivotIdx})。これを基準に分割する`,
      ),
    );
    [a[pivotIdx], a[hi]] = [a[hi], a[pivotIdx]];
    let store = lo;
    for (let i = lo; i < hi; i++) {
      comparisons++;
      if (a[i] < pivot) {
        [a[store], a[i]] = [a[i], a[store]];
        store++;
      }
    }
    [a[store], a[hi]] = [a[hi], a[store]];
    if (store === target) {
      frames.push(
        frame(
          a,
          { ...discarded, [store]: "settled" },
          `分割の結果、ピボット${pivot}は位置${store}に確定。ちょうど探す順位${k}番目(位置${target})に当たった`,
        ),
      );
      break;
    }
    if (target < store) {
      for (let i = store; i <= hi; i++) discarded[i] = "swapping";
      frames.push(
        frame(
          a,
          { ...discarded, ...rangeHl(lo, store - 1, "comparing"), [store]: "pivot" },
          `ピボット${pivot}は位置${store}に確定したが、探す位置${target}はその左。右側${hi - store + 1}個は二度と触らず捨て、左の[${lo}, ${store - 1}]だけを続ける`,
        ),
      );
      hi = store - 1;
    } else {
      for (let i = lo; i <= store; i++) discarded[i] = "swapping";
      frames.push(
        frame(
          a,
          { ...discarded, ...rangeHl(store + 1, hi, "comparing"), [store]: "pivot" },
          `ピボット${pivot}は位置${store}に確定したが、探す位置${target}はその右。左側${store - lo + 1}個は二度と触らず捨て、右の[${store + 1}, ${hi}]だけを続ける`,
        ),
      );
      lo = store + 1;
    }
  }
  frames.push(
    frame(
      a,
      { ...discarded, [target]: "settled" },
      `結論: ${k}番目に小さい要素は ${a[target]}(位置${target}、左は全部これ以下・右は全部これ以上)。比較は合計${comparisons}回で、全ソートの約${Math.round(a.length * Math.log2(a.length))}回より少ない。範囲が平均的に半分ずつ縮むので平均O(n)`,
    ),
  );
  return frames;
}

// ===========================================================================
// 制限酵素地図: ダブルダイジェストの断片長から切断位置の並びを復元する
// ===========================================================================

export const RESTRICTION_LENGTH = 14;
export const RESTRICTION_A_FRAGMENTS = [3, 5, 6];
export const RESTRICTION_B_FRAGMENTS = [3, 5, 6];
export const RESTRICTION_AB_FRAGMENTS = [2, 2, 3, 3, 4];

function permutations(arr: number[]): number[][] {
  if (arr.length <= 1) return [arr];
  const out: number[][] = [];
  arr.forEach((v, i) => {
    const rest = [...arr.slice(0, i), ...arr.slice(i + 1)];
    for (const p of permutations(rest)) out.push([v, ...p]);
  });
  return out;
}

function cutsOf(order: number[]): number[] {
  const cuts: number[] = [];
  let acc = 0;
  for (let i = 0; i < order.length - 1; i++) {
    acc += order[i];
    cuts.push(acc);
  }
  return cuts;
}

function fragmentsOf(cuts: number[], length: number): number[] {
  const pts = [0, ...[...cuts].sort((x, y) => x - y), length];
  return pts.slice(1).map((p, i) => p - pts[i]).sort((x, y) => x - y);
}

export function restrictionEnzymeMappingSteps(): SearchFrame[] {
  const L = RESTRICTION_LENGTH;
  // 棒は座標0..L。高さ1=切断なし、3=酵素Aの切断、2=酵素Bの切断、4=両方
  const encode = (aCuts: number[], bCuts: number[]): number[] => {
    const arr = Array<number>(L + 1).fill(1);
    for (const c of aCuts) arr[c] = 3;
    for (const c of bCuts) arr[c] = arr[c] === 3 ? 4 : 2;
    return arr;
  };
  const frames = [
    frame(
      encode([], []),
      {},
      `長さ${L}のDNAを酵素Aだけで切ると断片長 {${RESTRICTION_A_FRAGMENTS.join(",")}}、酵素Bだけでも {${RESTRICTION_B_FRAGMENTS.join(",")}}、両方同時(A+B)では {${RESTRICTION_AB_FRAGMENTS.join(",")}} が観測された。断片の並び順は分からないので、Aの並びとBの並びの組み合わせを全て試し、A+Bの断片長が一致する配置を探す。棒は座標0〜${L}で、高さ3=Aの切断・2=Bの切断・4=両方`,
    ),
  ];
  const aOrders = permutations(RESTRICTION_A_FRAGMENTS);
  const bOrders = permutations(RESTRICTION_B_FRAGMENTS);
  const solutions: { a: number[]; b: number[] }[] = [];
  let tried = 0;
  for (const aOrder of aOrders) {
    for (const bOrder of bOrders) {
      tried++;
      const aCuts = cutsOf(aOrder);
      const bCuts = cutsOf(bOrder);
      const ab = fragmentsOf([...aCuts, ...bCuts], L);
      const ok = ab.join(",") === RESTRICTION_AB_FRAGMENTS.join(",");
      if (ok) solutions.push({ a: aOrder, b: bOrder });
      const hl: Highlight = {};
      for (const c of aCuts) hl[c] = ok ? "settled" : "pivot";
      for (const c of bCuts) if (!(c in hl)) hl[c] = ok ? "settled" : "comparing";
      frames.push(
        frame(
          encode(aCuts, bCuts),
          hl,
          `候補${tried}: Aの並び[${aOrder.join("-")}](切断位置${aCuts.join("・")})、Bの並び[${bOrder.join("-")}](切断位置${bCuts.join("・")}) → A+Bの断片長は {${ab.join(",")}} で、観測 {${RESTRICTION_AB_FRAGMENTS.join(",")}} と${ok ? "一致!解の候補" : "不一致、棄却"}`,
        ),
      );
    }
  }
  const first = solutions[0];
  frames.push(
    frame(
      encode(cutsOf(first.a), cutsOf(first.b)),
      Object.fromEntries(
        [...cutsOf(first.a), ...cutsOf(first.b)].map((c) => [c, "settled" as StateColorKey]),
      ),
      `結論: ${tried}通りの候補のうち、観測と一致したのは${solutions.length}通り: ${solutions.map((s) => `A[${s.a.join("-")}]・B[${s.b.join("-")}]`).join(" と ")}。この2つは左右反転した鏡像で、断片長だけでは区別できない。単一酵素の情報だけでは地図が一意に定まらない不良設定性が、ダブルダイジェストでも鏡像の分だけ残る`,
    ),
  );
  return frames;
}

// ===========================================================================
// 番兵線形探索: 末尾に目標値を置いて境界チェックを消す
// ===========================================================================

export const SENTINEL_ARRAY = [14, 3, 27, 8, 41, 19, 5, 33, 22, 11, 36, 17];
export const SENTINEL_PRESENT = 33;
export const SENTINEL_ABSENT = 25;

export function sentinelLinearSearchSteps(): SearchFrame[] {
  const base = SENTINEL_ARRAY;
  const n = base.length;
  const frames: SearchFrame[] = [];
  const run = (target: number, first: boolean): void => {
    const a = [...base, target]; // 末尾の余分なマスに番兵を置く
    if (first) {
      frames.push(
        frame(
          a,
          { [n]: "pivot" },
          `配列 [${base.join(",")}](${n}個)から値を探す。棒は配列+末尾の番兵マス(位置${n})。通常の線形探索は毎回「範囲内か」と「値が一致するか」の2つを判定するが、末尾に目標値そのものを番兵として置けば、必ずどこかで一致するので境界チェックを消せる。まず目標値${target}で試す`,
        ),
      );
    } else {
      frames.push(
        frame(
          a,
          { [n]: "pivot" },
          `次に、配列に無い目標値${target}を番兵マスに置いて探す。番兵が無いと末尾まで来たかどうかの判定が要る場面`,
        ),
      );
    }
    let i = 0;
    while (a[i] !== target) {
      frames.push(
        frame(
          a,
          { [i]: "comparing", [n]: "pivot" },
          `位置${i}の値${a[i]}は${target}ではない。判定は「a[i]==${target}か」の1つだけ(範囲チェックなし)で次へ`,
        ),
      );
      i++;
    }
    if (i < n) {
      frames.push(
        frame(
          a,
          { [i]: "settled", [n]: "pivot" },
          `位置${i}で値${target}に一致。本物のヒットで、比較は${i + 1}回。番兵はまだ末尾に残っている`,
        ),
      );
    } else {
      frames.push(
        frame(
          a,
          { [n]: "swapping" },
          `一致したのは番兵の位置${n}そのもの。つまり元の配列に${target}は無かった。比較は${n + 1}回で、ループは境界チェックなしでも自然に止まった`,
        ),
      );
    }
  };
  run(SENTINEL_PRESENT, true);
  run(SENTINEL_ABSENT, false);
  frames.push(
    frame(
      [...base, 0],
      allHl(n, "settled"),
      `結論: ${SENTINEL_PRESENT}は位置${base.indexOf(SENTINEL_PRESENT)}で発見、${SENTINEL_ABSENT}は不在と判定できた。番兵を外して元に戻せば配列は不変。1回の反復で判定が2つから1つに減る定数倍の改善で、要素数が多いほど効く。ただしソート済みなら二分探索の方が本質的に速い`,
    ),
  );
  return frames;
}

// ===========================================================================
// スムーズソート: レオナルド数の木の森(レオナルドヒープ)で整列する
// ===========================================================================

export const SMOOTH_INPUT = [9, 3, 7, 1, 8, 2, 6, 4, 5, 0, 11, 10];

export function smoothSortSteps(): SearchFrame[] {
  const a = [...SMOOTH_INPUT];
  const n = a.length;
  // レオナルド数 L(0)=1, L(1)=1, L(k)=L(k-1)+L(k-2)+1
  const leo = [1, 1];
  while (leo[leo.length - 1] <= n) leo.push(leo[leo.length - 1] + leo[leo.length - 2] + 1);
  type Tree = { order: number; root: number };
  let forest: Tree[] = [];
  let swaps = 0;
  const frames = [
    frame(
      a,
      {},
      `${n}個をスムーズソートで整列する。ヒープを1本の木ではなく、レオナルド数 L=1,1,3,5,9,… をサイズに持つ木の森として持つのが特徴。要素を1つずつ森に加える「成長」と、最大値を末尾から取り出す「縮小」の2段階。棒は配列の値`,
    ),
  ];
  const settled: Highlight = {};
  const forestHl = (): Highlight => {
    const hl: Highlight = { ...settled };
    for (const t of forest) hl[t.root] = "pivot";
    return hl;
  };
  const forestText = (): string =>
    forest.map((t) => `位数${t.order}(大きさ${leo[t.order]},根は位置${t.root}の${a[t.root]})`).join("・");
  // 位数k・根rの木の中で、根の値を子へ沈める
  const sift = (order: number, root: number): void => {
    let k = order;
    let r = root;
    while (k >= 2) {
      const leftRoot = r - 1 - leo[k - 2];
      const rightRoot = r - 1;
      const child = a[leftRoot] >= a[rightRoot] ? leftRoot : rightRoot;
      const childOrder = child === leftRoot ? k - 1 : k - 2;
      if (a[child] <= a[r]) break;
      [a[child], a[r]] = [a[r], a[child]];
      swaps++;
      r = child;
      k = childOrder;
    }
  };
  // 森の idx 番目の木の根を、根の列が非減少になるまで左へ泡立てる
  const restore = (idx: number): void => {
    let i = idx;
    while (i > 0 && a[forest[i - 1].root] > a[forest[i].root]) {
      const pr = forest[i - 1].root;
      const cr = forest[i].root;
      [a[pr], a[cr]] = [a[cr], a[pr]];
      swaps++;
      sift(forest[i - 1].order, pr);
      i--;
    }
  };
  // 成長: 要素を1つずつ森へ
  for (let i = 0; i < n; i++) {
    let action: string;
    if (forest.length >= 2 && forest[forest.length - 2].order === forest[forest.length - 1].order + 1) {
      const k = forest[forest.length - 1].order + 2;
      forest = [...forest.slice(0, -2), { order: k, root: i }];
      action = `末尾の2本の木(位数${k - 1}と${k - 2})と新しい要素を合わせて位数${k}の木(大きさ${leo[k]})に統合`;
    } else if (forest.length > 0 && forest[forest.length - 1].order === 1) {
      forest.push({ order: 0, root: i });
      action = "位数0の木(要素1個)を新たに追加";
    } else {
      forest.push({ order: 1, root: i });
      action = "位数1の木(要素1個)を新たに追加";
    }
    sift(forest[forest.length - 1].order, i);
    restore(forest.length - 1);
    frames.push(
      frame(
        a,
        forestHl(),
        `成長 ${i + 1}/${n}: 値${SMOOTH_INPUT[i]}を取り込む。${action}。森は ${forestText()} で、根(注目色)は左から右へ非減少。最大値は必ず一番右の木の根にある`,
      ),
    );
  }
  // 縮小: 最大値を末尾から確定させる
  for (let end = n - 1; end >= 0; end--) {
    const tree = forest.pop();
    if (!tree) break;
    const max = a[end];
    settled[end] = "settled";
    let action: string;
    if (tree.order >= 2) {
      const left: Tree = { order: tree.order - 1, root: end - 1 - leo[tree.order - 2] };
      const right: Tree = { order: tree.order - 2, root: end - 1 };
      forest.push(left, right);
      restore(forest.length - 2);
      restore(forest.length - 1);
      action = `位数${tree.order}の木は位数${tree.order - 1}と位数${tree.order - 2}の2本の子木に分解され、森は ${forestText()} に再調整された`;
    } else {
      action = `位数${tree.order}の木がそのまま消え、森は ${forest.length > 0 ? forestText() : "空"} になった`;
    }
    frames.push(
      frame(
        a,
        forestHl(),
        `縮小: 一番右の木の根にある最大値${max}を位置${end}に確定。${action}`,
      ),
    );
  }
  frames.push(
    frame(
      a,
      allHl(n, "settled"),
      `結論: 整列完了 ${a.join("・")}。交換は合計${swaps}回。最悪計算量はヒープソートと同じO(n log n)だが、入力がほぼ整列済みなら成長時の調整がほとんど起きず、線形時間に近づくのがスムーズソートの狙い`,
    ),
  );
  return frames;
}

// ===========================================================================
// SplitMix64: 黄金比定数を足してビット混合する、シード展開向きの生成器
// ===========================================================================

export const SPLITMIX_SEED = 0;
export const SPLITMIX_OUTPUTS = 16;

/** SplitMix64 の実計算(64ビット)。 */
function splitmix64(seed: number): () => bigint {
  let state = BigInt(seed) & MASK64;
  return () => {
    state = (state + BigInt("0x9E3779B97F4A7C15")) & MASK64;
    let z = state;
    z = ((z ^ (z >> BigInt(30))) * BigInt("0xBF58476D1CE4E5B9")) & MASK64;
    z = ((z ^ (z >> BigInt(27))) * BigInt("0x94D049BB133111EB")) & MASK64;
    return (z ^ (z >> BigInt(31))) & MASK64;
  };
}

const hex64 = (v: bigint): string => `0x${v.toString(16).toUpperCase().padStart(16, "0")}`;
const topPercent = (v: bigint): number => Math.round(Number(v >> BigInt(54)) / 10.24);

export function splitmix64Steps(): SearchFrame[] {
  const next = splitmix64(SPLITMIX_SEED);
  const outputs: bigint[] = [];
  const scaled = (): number[] => {
    const arr = Array<number>(SPLITMIX_OUTPUTS).fill(0);
    outputs.forEach((v, i) => (arr[i] = topPercent(v)));
    return arr;
  };
  const frames = [
    frame(
      scaled(),
      {},
      `SplitMix64の状態は64ビット整数1個だけ(シード${SPLITMIX_SEED}で開始)。生成のたびに黄金比由来の定数0x9E3779B97F4A7C15を足し、「xorshiftして乗算」を2段重ねたビット混合を通して出力する。棒は出力の上位ビットを0〜100に換算した値`,
    ),
  ];
  for (let k = 0; k < SPLITMIX_OUTPUTS; k++) {
    const v = next();
    outputs.push(v);
    frames.push(
      frame(
        scaled(),
        { ...rangeHl(0, k - 1, "comparing"), [k]: "pivot" },
        `${k + 1}個目: 状態に定数を足して混合した結果 ${hex64(v)} を出力。状態自体は等差数列で増えるだけだが、混合でビット同士の相関が消え、連番らしさが無くなる`,
      ),
    );
  }
  frames.push(
    frame(
      scaled(),
      allHl(SPLITMIX_OUTPUTS, "settled"),
      `結論: 最初の4個は ${outputs.slice(0, 4).map(hex64).join("・")}。単体でも使えるが、主用途はシード展開: 1個のシードからSplitMix64を4回呼べば、Xoshiro256**のような256ビット状態の初期値を偏りなく作れる`,
    ),
  );
  return frames;
}

// ===========================================================================
// 二次元累積和: 包除原理で矩形和をO(1)で答える
// ===========================================================================

export const PREFIX2D_GRID: number[][] = [
  [3, 1, 4, 1],
  [5, 9, 2, 6],
  [5, 3, 5, 8],
  [9, 7, 9, 3],
];
export const PREFIX2D_QUERIES: [number, number, number, number][] = [
  [0, 0, 2, 3],
  [1, 1, 4, 4],
  [2, 0, 4, 2],
];

export function twoDimensionalPrefixSumSteps(): SearchFrame[] {
  const grid = PREFIX2D_GRID;
  const rows = grid.length;
  const cols = grid[0].length;
  const S: number[][] = Array.from({ length: rows + 1 }, () =>
    Array<number>(cols + 1).fill(0),
  );
  const flat = (): number[] => S.flat();
  const idx = (i: number, j: number): number => i * (cols + 1) + j;
  const frames = [
    frame(
      flat(),
      {},
      `グリッド ${grid.map((r) => `[${r.join(",")}]`).join(" ")} の矩形和クエリに速く答えるため、累積和テーブルS(${rows + 1}×${cols + 1})を作る。S[i][j]は左上[i×j]部分の総和で、1行目・1列目は番兵の0。棒はSを1行ずつ並べたもの`,
    ),
  ];
  for (let i = 1; i <= rows; i++) {
    for (let j = 1; j <= cols; j++) {
      S[i][j] = S[i - 1][j] + S[i][j - 1] - S[i - 1][j - 1] + grid[i - 1][j - 1];
      frames.push(
        frame(
          flat(),
          {
            [idx(i, j)]: "pivot",
            [idx(i - 1, j)]: "comparing",
            [idx(i, j - 1)]: "comparing",
            [idx(i - 1, j - 1)]: "swapping",
          },
          `S[${i}][${j}] = 上${S[i - 1][j]} + 左${S[i][j - 1]} - 左上${S[i - 1][j - 1]}(二重に数えた分を引く) + マス${grid[i - 1][j - 1]} = ${S[i][j]}`,
        ),
      );
    }
  }
  const answers: number[] = [];
  for (const [r1, c1, r2, c2] of PREFIX2D_QUERIES) {
    const ans = S[r2][c2] - S[r1][c2] - S[r2][c1] + S[r1][c1];
    answers.push(ans);
    frames.push(
      frame(
        flat(),
        {
          [idx(r2, c2)]: "pivot",
          [idx(r1, c2)]: "swapping",
          [idx(r2, c1)]: "swapping",
          [idx(r1, c1)]: "settled",
        },
        `クエリ 行[${r1},${r2})・列[${c1},${c2}) の矩形和 = S[${r2}][${c2}]${S[r2][c2]} - S[${r1}][${c2}]${S[r1][c2]} - S[${r2}][${c1}]${S[r2][c1]} + S[${r1}][${c1}]${S[r1][c1]}(引きすぎた左上を戻す) = ${ans}。4隅を見るだけでO(1)`,
      ),
    );
  }
  frames.push(
    frame(
      flat(),
      allHl((rows + 1) * (cols + 1), "settled"),
      `結論: クエリの答えは ${answers.join("・")}。テーブル構築はO(行×列)の1回だけで、以降の矩形和は大きさによらず4回の参照で答えられる`,
    ),
  );
  return frames;
}

// ===========================================================================
// XorShift32: シフトとXORだけで次の状態を作る最小の生成器
// ===========================================================================

export const XORSHIFT_SEED = 1;
export const XORSHIFT_OUTPUTS = 16;

export function xorshiftSteps(): SearchFrame[] {
  let x = XORSHIFT_SEED >>> 0;
  const outputs: number[] = [];
  const scaled = (): number[] => {
    const arr = Array<number>(XORSHIFT_OUTPUTS).fill(0);
    outputs.forEach((v, i) => (arr[i] = Math.round((v / 4294967296) * 100)));
    return arr;
  };
  const frames = [
    frame(
      scaled(),
      {},
      `XorShift32の状態は32ビット整数1個(シード${XORSHIFT_SEED}。0だけは禁止で、一度0になると抜け出せない)。更新は x ^= x<<13、x ^= x>>17、x ^= x<<5 の3回だけ。棒は出力を0〜100に換算した値`,
    ),
  ];
  for (let k = 0; k < XORSHIFT_OUTPUTS; k++) {
    const before = x;
    x = (x ^ (x << 13)) >>> 0;
    const after1 = x;
    x = (x ^ (x >>> 17)) >>> 0;
    const after2 = x;
    x = (x ^ (x << 5)) >>> 0;
    outputs.push(x);
    frames.push(
      frame(
        scaled(),
        { ...rangeHl(0, k - 1, "comparing"), [k]: "pivot" },
        k === 0
          ? `1個目を詳しく: x=${before} → x^=x<<13 で ${after1} → x^=x>>17 で ${after2} → x^=x<<5 で ${x}。これがそのまま出力であり次の状態になる`
          : `${k + 1}個目: 同じ3回のシフト+XORで ${before} → ${x}(0x${x.toString(16).toUpperCase().padStart(8, "0")})。乗算も除算も無く、状態も4バイトだけ`,
      ),
    );
  }
  const mean = outputs.reduce((s, v) => s + v / 4294967296, 0) / outputs.length;
  frames.push(
    frame(
      scaled(),
      allHl(XORSHIFT_OUTPUTS, "settled"),
      `結論: 最初の4個は ${outputs.slice(0, 4).join("・")} で、シード1に対する既知の列と一致する。平均は${f3(mean)}。シフト量(13,17,5)は周期が最大の2^32-1になるよう選ばれている。速さと小ささが売りで、統計的品質は中程度`,
    ),
  );
  return frames;
}

// ===========================================================================
// Xoshiro256**: 256ビット状態と乗算・回転のスクランブラー
// ===========================================================================

export const XOSHIRO_SEED = 1;
export const XOSHIRO_OUTPUTS = 16;

function rotl64(x: bigint, k: number): bigint {
  const kk = BigInt(k);
  return ((x << kk) | (x >> (BigInt(64) - kk))) & MASK64;
}

/** Xoshiro256** の実計算。初期状態は SplitMix64 でシードから展開する。 */
function xoshiro256(seed: number): () => bigint {
  const sm = splitmix64(seed);
  const s: bigint[] = [sm(), sm(), sm(), sm()];
  return () => {
    const result = (rotl64((s[1] * BigInt(5)) & MASK64, 7) * BigInt(9)) & MASK64;
    const t = (s[1] << BigInt(17)) & MASK64;
    s[2] ^= s[0];
    s[3] ^= s[1];
    s[1] ^= s[2];
    s[0] ^= s[3];
    s[2] ^= t;
    s[3] = rotl64(s[3], 45);
    return result;
  };
}

export function xoshiro256Steps(): SearchFrame[] {
  const next = xoshiro256(XOSHIRO_SEED);
  const outputs: bigint[] = [];
  const scaled = (): number[] => {
    const arr = Array<number>(XOSHIRO_OUTPUTS).fill(0);
    outputs.forEach((v, i) => (arr[i] = topPercent(v)));
    return arr;
  };
  const frames = [
    frame(
      scaled(),
      {},
      `Xoshiro256**の状態は64ビット整数4個(256ビット)。シード${XOSHIRO_SEED}をSplitMix64で展開して初期状態を作る(全部0の状態を避けるため)。出力は状態をそのまま出さず、rotl(s[1]×5, 7)×9 というスクランブラーを通す。棒は出力の上位ビットを0〜100に換算した値`,
    ),
  ];
  for (let k = 0; k < XOSHIRO_OUTPUTS; k++) {
    const v = next();
    outputs.push(v);
    frames.push(
      frame(
        scaled(),
        { ...rangeHl(0, k - 1, "comparing"), [k]: "pivot" },
        `${k + 1}個目: スクランブラーで ${hex64(v)} を出力し、状態は xor・シフト・回転45だけの更新で次へ進む。浮動小数点演算は一切使わない`,
      ),
    );
  }
  frames.push(
    frame(
      scaled(),
      allHl(XOSHIRO_OUTPUTS, "settled"),
      `結論: 最初の4個は ${outputs.slice(0, 4).map(hex64).join("・")}。周期は2^256-1で、ジャンプ関数を使えば1つのシードから独立なストリームを分岐できる。状態32バイトと小さく高速で、統計的品質も高い現代的な標準候補`,
    ),
  );
  return frames;
}

// ===========================================================================
// レジストリ
// ===========================================================================

export const MORE_BAR_1_VISUALIZERS: Record<string, () => SearchFrame[]> = {
  "bitset-optimization-competitive-programming": bitsetOptimizationSteps,
  "box-muller-transform": boxMullerSteps,
  "coordinate-compression": coordinateCompressionSteps,
  "dc3-suffix-array-construction": dc3Steps,
  "fractional-cascading": fractionalCascadingSteps,
  "median-of-medians": medianOfMediansSteps,
  "meet-in-the-middle": meetInTheMiddleSteps,
  "mersenne-twister": mersenneTwisterSteps,
  "mo-algorithm": moAlgorithmSteps,
  "parallel-quicksort": parallelQuicksortSteps,
  "pcg-random": pcgRandomSteps,
  "pity-system": pitySystemSteps,
  "pseudo-random-distribution": pseudoRandomDistributionSteps,
  "quickselect": quickselectSteps,
  "restriction-enzyme-mapping": restrictionEnzymeMappingSteps,
  "sentinel-linear-search": sentinelLinearSearchSteps,
  "smooth-sort": smoothSortSteps,
  "splitmix64": splitmix64Steps,
  "two-dimensional-prefix-sum": twoDimensionalPrefixSumSteps,
  "xorshift": xorshiftSteps,
  "xoshiro256": xoshiro256Steps,
};
