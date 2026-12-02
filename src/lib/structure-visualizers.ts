import type { StateColorKey } from "./design-tokens";
import type { SearchFrame } from "./search-visualizers";

/**
 * データ構造・整列ネットワーク・ビットDP・ふるいなど「配列(表)の中身を書き換えていく」アルゴリズムの可視化
 * (配列の棒グラフ+状態色の kind。SearchVisualizer が描画する)。
 * 棒は「並べ替え中の配列」「DPの表」など、アルゴリズムごとに意味が違う(説明文に書く)。
 * 色の意味: comparing=読んでいる・比べている要素 / pivot=いま注目・書き込む要素 / swapping=入れ替える・書き換える・除外する要素 / settled=確定
 */

type Highlight = Partial<Record<number, StateColorKey>>;

function frame(array: number[], highlight: Highlight, description: string): SearchFrame {
  return { array: [...array], highlight, description };
}

// ===========================================================================
// バイトニックソート: 入力に依らず比較する組が決まっている(8要素)
// ===========================================================================

export const BITONIC_INPUT = [6, 2, 7, 3, 8, 1, 5, 4];

/** 比較交換の段数。ブロック長 2,4,...,n の各段で、距離 k/2,...,1 の比較交換を行う。 */
export function bitonicStageCount(n: number): number {
  const log = Math.round(Math.log2(n));
  return (log * (log + 1)) / 2;
}

export function bitonicSortSteps(): SearchFrame[] {
  const a = [...BITONIC_INPUT];
  const n = a.length;
  const frames = [
    frame(
      a,
      {},
      `${n}要素のバイトニックソート。「どの2つを比べるか」は値に関係なく最初から決まっていて、同じ距離の比較交換は全部同時に実行できる(${bitonicStageCount(n)}段)`,
    ),
  ];
  let stage = 0;
  let compares = 0;
  for (let k = 2; k <= n; k *= 2) {
    for (let j = k / 2; j >= 1; j = Math.floor(j / 2)) {
      stage++;
      for (let i = 0; i < n; i++) {
        const l = i ^ j;
        if (l <= i) continue;
        const ascending = (i & k) === 0;
        const swap = ascending ? a[i] > a[l] : a[i] < a[l];
        compares++;
        if (swap) [a[i], a[l]] = [a[l], a[i]];
        frames.push(
          frame(
            a,
            { [i]: swap ? "swapping" : "comparing", [l]: swap ? "swapping" : "comparing" },
            `第${stage}段(ブロック長${k}・距離${j}): 位置${i}と${l}を${ascending ? "昇順" : "降順"}に比較交換 → ${swap ? "入れ替えた" : "そのまま"}`,
          ),
        );
      }
    }
  }
  const all: Highlight = {};
  a.forEach((_, i) => (all[i] = "settled"));
  frames.push(
    frame(
      a,
      all,
      `完了: ${stage}段・${compares}回の比較交換で整列。比較の組は入力に依らず固定なので、各段の${n / 2}組は並列に実行できる`,
    ),
  );
  return frames;
}

// ===========================================================================
// SOS DP: 棒=f[マスク](そのマスクの部分集合すべての合計)。ビットを1本ずつ処理する
// ===========================================================================

export const SOS_BITS = 4;
export const SOS_INPUT = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8, 9, 7, 9, 3];

export function sosDpSteps(): SearchFrame[] {
  const n = SOS_BITS;
  const size = 1 << n;
  const f = [...SOS_INPUT];
  const bin = (m: number) => m.toString(2).padStart(n, "0");
  const frames = [
    frame(
      f,
      {},
      `${n}要素の集合(マスク 0〜${size - 1})。f[S] を「S の部分集合 T すべてにわたる a[T] の合計」にしたい。部分集合を全部列挙(3^${n}=${3 ** n}回)する代わりに、ビットを1本ずつ処理する`,
    ),
  ];
  for (let i = 0; i < n; i++) {
    frames.push(
      frame(
        f,
        {},
        `ビット${i}の処理(下から${i + 1}番目)。このビットが1のマスク S に、ビットを0にしたマスクの値を足す`,
      ),
    );
    for (let mask = 0; mask < size; mask++) {
      if (!(mask & (1 << i))) continue;
      const from = mask ^ (1 << i);
      const before = f[mask];
      f[mask] += f[from];
      frames.push(
        frame(
          f,
          { [mask]: "pivot", [from]: "comparing" },
          `f[${bin(mask)}] += f[${bin(from)}](${before} + ${f[from]} = ${f[mask]})`,
        ),
      );
    }
  }
  const all: Highlight = {};
  f.forEach((_, m) => (all[m] = "settled"));
  frames.push(
    frame(
      f,
      all,
      `完了: すべての f[S] が部分集合の総和。例えば f[${bin(size - 1)}] = ${f[size - 1]} は全要素の合計。計算は ${n}ビット × ${size / 2}回 = ${(n * size) / 2}回の加算`,
    ),
  );
  return frames;
}

// ===========================================================================
// 区間ふるい: 棒=区間 [30, 70) の整数そのもの。√70 以下の素数の倍数を消す
// ===========================================================================

export const SEGMENT_LO = 30;
export const SEGMENT_HI = 70;

export function segmentedSieveSteps(): SearchFrame[] {
  const lo = SEGMENT_LO;
  const hi = SEGMENT_HI;
  const values = Array.from({ length: hi - lo }, (_, i) => lo + i);
  const limit = Math.floor(Math.sqrt(hi - 1));
  const small: number[] = [];
  for (let n = 2; n <= limit; n++) if (small.every((p) => n % p !== 0)) small.push(n);
  const crossed: Highlight = {};
  const frames = [
    frame(
      values,
      {},
      `区間 [${lo}, ${hi}) の素数だけを求める。合成数は √${hi - 1} ≒ ${Math.sqrt(hi - 1).toFixed(1)} 以下の素因数を必ず持つので、まず ${limit} 以下の素数(${small.join("・")})を小さな篩で用意し、その倍数だけを消す`,
    ),
  ];
  for (const p of small) {
    const start = Math.max(p * p, Math.ceil(lo / p) * p);
    frames.push(
      frame(
        values,
        { ...crossed, [start - lo]: "pivot" },
        `素数${p}: 区間内の最初の倍数は max(${p}²=${p * p}, ${Math.ceil(lo / p)}×${p}=${Math.ceil(lo / p) * p}) = ${start}。${p}自身が区間内にあっても消さないよう、${p}² から始める`,
      ),
    );
    const multiples: number[] = [];
    for (let m = start; m < hi; m += p) {
      crossed[m - lo] = "swapping";
      multiples.push(m);
    }
    frames.push(
      frame(
        values,
        { ...crossed },
        `${p}の倍数 ${multiples.join("・")} を合成数として消す(${multiples.length}個)`,
      ),
    );
  }
  const done: Highlight = { ...crossed };
  const primes: number[] = [];
  values.forEach((v, i) => {
    if (crossed[i] === undefined) {
      done[i] = "settled";
      primes.push(v);
    }
  });
  frames.push(
    frame(values, done, `完了: 消されなかった ${primes.length} 個が素数(${primes.join("・")})。メモリは区間の幅と √${hi - 1} 以下の素数表だけで済む`),
  );
  return frames;
}

export const STRUCTURE_VISUALIZERS: Record<string, () => SearchFrame[]> = {
  "bitonic-sort": bitonicSortSteps,
  "sos-dp": sosDpSteps,
  "segmented-sieve": segmentedSieveSteps,
};
