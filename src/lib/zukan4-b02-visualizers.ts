import type { StateColorKey } from "./design-tokens.ts";
import type { SearchFrame } from "./search-visualizers.ts";

/**
 * zukan4 b02バッチ(20件、bar型/SearchFrame)。数論・暗号・乱数が題材。
 * 各関数は小さい固定入力で実際の計算を行い、その過程をフレーム化する。
 * 入力定数は export して verify 側と共有する(共有するのは入力だけで、計算は verify 側で独立に書き直す)。
 * 色の意味: comparing=読んでいる・比べている要素 / pivot=いま注目・書き込む要素 /
 * swapping=退ける・除外する要素 / settled=確定した結果。
 * 棒の高さの意味はアルゴリズムごとに違うので、各関数の最初のフレームの説明文に明記する。
 * 32/64ビットの状態は原則バイト単位に分解し、状態語ごとに高さ0の区切り棒で群分けする
 * (正確な値は説明文に16進で書く)。各フレームの説明文冒頭の凡例が棒の並びを示し、
 * 続く「段階:」が処理のどの局面かを示す。
 */

type Highlight = Partial<Record<number, StateColorKey>>;

function frame(array: number[], highlight: Highlight, description: string): SearchFrame {
  return { array: [...array], highlight, description };
}

function allHl(n: number, color: StateColorKey): Highlight {
  const hl: Highlight = {};
  for (let i = 0; i < n; i++) hl[i] = color;
  return hl;
}

const M32 = 0xffffffff;
const M64 = (BigInt(1) << BigInt(64)) - BigInt(1);
const rol32 = (x: number, n: number): number => ((x << n) | (x >>> (32 - n))) >>> 0;
const rol64 = (x: bigint, n: bigint): bigint => ((x << n) | (x >> (BigInt(64) - n))) & M64;
const hex32 = (x: number): string => (x >>> 0).toString(16).padStart(8, "0");
const hex64 = (x: bigint): string => x.toString(16).padStart(16, "0");
const bytesOf = (s: string): number[] => [...s].map((c) => c.charCodeAt(0));
const toHex = (bs: number[]): string => bs.map((b) => b.toString(16).padStart(2, "0")).join("");
/** 32ビット語を上位バイト(0〜255)に縮尺する。 */
const topByte = (x: number): number => (x >>> 24) & 0xff;
/** 64ビット語を上位バイト(0〜255)に縮尺する。 */
const topByte64 = (x: bigint): number => Number(x >> BigInt(56));
/** 32ビット語をビッグエンディアンの4バイトに分ける。 */
const beBytes = (x: number): number[] => [24, 16, 8, 0].map((s) => (x >>> s) & 0xff);
/** 64ビット語をビッグエンディアンの8バイトに分ける。 */
const beBytes64 = (x: bigint): number[] =>
  [BigInt(56), BigInt(48), BigInt(40), BigInt(32), BigInt(24), BigInt(16), BigInt(8), BigInt(0)].map((s) => Number((x >> s) & BigInt("0xff")));

/** 群(状態語・入力・出力)の間に高さ0の区切り棒を1本挟んで並べる。区切りで群の境界が見える。 */
const grouped = (groups: number[][]): number[] =>
  groups.flatMap((g, i) => (i === 0 ? g : [0, ...g]));
/** start から len 本をまとめて色付けする(状態語1語=4バイト群など)。 */
function hlRange(hl: Highlight, start: number, len: number, color: StateColorKey): Highlight {
  for (let i = 0; i < len; i++) hl[start + i] = color;
  return hl;
}
/** 32ビット語をリトルエンディアンの4バイトに分ける(MD5の出力順)。 */
const leBytes = (x: number): number[] => [0, 8, 16, 24].map((sh) => (x >>> sh) & 0xff);
/** 16ビット値を上位・下位バイトに分ける(Adler-32のA/B用)。 */
const hiLo = (x: number): number[] => [(x >> 8) & 0xff, x & 0xff];

// ===========================================================================
// スンダラムの篩: i+j+2ij の形の数を消すと、残り k に対して 2k+1 が奇素数
// ===========================================================================

export const SUNDARAM_N = 49;

export function sieveOfSundaramSteps(): SearchFrame[] {
  const n = SUNDARAM_N;
  const kMax = Math.floor((n - 1) / 2); // 24
  const removed = new Array<boolean>(kMax + 1).fill(false);
  // 棒は k=1..24 に対応し、高さは候補の奇数 2k+1
  const bars = (): number[] => Array.from({ length: kMax }, (_, i) => 2 * (i + 1) + 1);
  const hlRemoved = (extra: Highlight = {}): Highlight => {
    const hl: Highlight = { ...extra };
    for (let k = 1; k <= kMax; k++) if (removed[k] && hl[k - 1] === undefined) hl[k - 1] = "swapping";
    return hl;
  };
  const frames = [
    frame(
      bars(),
      {},
      `${n}以下の素数を求める。棒は k=1〜${kMax} に対応し、高さは奇数 2k+1(3〜${n})。偶数は2以外すべて合成数なので最初から除いてある。i+j+2ij の形に書ける k を消すと、残った k の 2k+1 が奇素数になる(k=i+j+2ij なら 2k+1=(2i+1)(2j+1) と因数分解できるため)`,
    ),
  ];
  for (let i = 1; i + i + 2 * i * i <= kMax; i++) {
    const newly: number[] = [];
    for (let j = i; i + j + 2 * i * j <= kMax; j++) {
      const k = i + j + 2 * i * j;
      if (!removed[k]) newly.push(k);
      removed[k] = true;
    }
    const hl = hlRemoved();
    for (const k of newly) hl[k - 1] = "pivot";
    frames.push(
      frame(
        bars(),
        hl,
        `i=${i}: j=${i}〜 の k=i+j+2ij を消す。新たに消えた k は ${newly.join("・")}(対応する奇数は ${newly.map((k) => 2 * k + 1).join("・")}、いずれも ${2 * i + 1} の倍数)。消去済みは除外色`,
      ),
    );
  }
  const primes = [2];
  for (let k = 1; k <= kMax; k++) if (!removed[k]) primes.push(2 * k + 1);
  const hl = hlRemoved();
  for (let k = 1; k <= kMax; k++) if (!removed[k]) hl[k - 1] = "settled";
  frames.push(
    frame(
      bars(),
      hl,
      `結論: 残った k に対応する奇素数に2を加え、${n}以下の素数は ${primes.join("・")} の${primes.length}個。消す操作は「奇数の倍数を消す」エラトステネスの篩と同じだが、添字変換で偶数を最初から持たないのがこの篩の工夫`,
    ),
  );
  return frames;
}

// ===========================================================================
// 線形篩: 各合成数を「最小の素因数 × 商」でちょうど1回だけ消す
// ===========================================================================

export const LINEAR_SIEVE_N = 30;

export function linearSieveSteps(): SearchFrame[] {
  const n = LINEAR_SIEVE_N;
  const comp = new Array<boolean>(n + 1).fill(false);
  const primes: number[] = [];
  // 棒は 2..n に対応し、高さはその数自身
  const bars = (): number[] => Array.from({ length: n - 1 }, (_, i) => i + 2);
  const hlState = (extra: Highlight = {}): Highlight => {
    const hl: Highlight = {};
    for (const p of primes) hl[p - 2] = "settled";
    for (let v = 2; v <= n; v++) if (comp[v]) hl[v - 2] = "swapping";
    return { ...hl, ...extra };
  };
  const frames = [
    frame(
      bars(),
      {},
      `2〜${n} の素数を線形篩で求める。棒は数そのもの(2〜${n})。各 i について既知の素数 p との積 i×p を消していくが、i が p で割り切れたらそこで止める。これで各合成数は「最小の素因数で消される」1回だけ消え、全体が O(n) になる`,
    ),
  ];
  let marks = 0;
  for (let i = 2; i <= n; i++) {
    const isPrime = !comp[i];
    if (isPrime) primes.push(i);
    const marked: string[] = [];
    for (const p of primes) {
      if (i * p > n) break;
      comp[i * p] = true;
      marks++;
      marked.push(`${i}×${p}=${i * p}`);
      if (i % p === 0) break;
    }
    frames.push(
      frame(
        bars(),
        hlState({ [i - 2]: "pivot" }),
        `i=${i} は${isPrime ? "消されていないので素数として確定" : "消去済み(合成数)"}。${marked.length > 0 ? `消した積: ${marked.join("・")}` : "消す積は範囲外"}${i % 2 === 0 && i > 2 ? "。i が2で割り切れるので p=2 で打ち切り(それ以上の積は別の最小素因数で消える)" : ""}`,
      ),
    );
  }
  frames.push(
    frame(
      bars(),
      hlState(),
      `結論: ${n}以下の素数は ${primes.join("・")} の${primes.length}個。消去操作は合計${marks}回で、合成数 ${n - 1 - primes.length} 個がちょうど1回ずつ消えた(エラトステネスの篩では同じ数が何度も消される)。ついでに最小素因数や乗法的関数も同じ走査で求められる`,
    ),
  );
  return frames;
}

// ===========================================================================
// Lehmerの素数計数: π(x) を φ(x,a) と補正項の和で数える(篩は x^(3/4) まで)
// ===========================================================================

export const LEHMER_X = 10000;

export function lehmerPrimeCountingSteps(): SearchFrame[] {
  const x = LEHMER_X;
  const lim = Math.floor(Math.pow(x, 0.75)) + 10;
  const comp = new Array<boolean>(lim + 1).fill(false);
  const primes: number[] = [];
  for (let i = 2; i <= lim; i++) {
    if (!comp[i]) primes.push(i);
    for (const p of primes) {
      if (i * p > lim) break;
      comp[i * p] = true;
      if (i % p === 0) break;
    }
  }
  const piSmall = new Array<number>(lim + 1).fill(0);
  let cnt = 0;
  const primeSet = new Set(primes);
  for (let i = 0; i <= lim; i++) {
    if (primeSet.has(i)) cnt++;
    piSmall[i] = cnt;
  }
  const pi = (v: number): number => piSmall[v];
  const iroot = (v: number, k: number): number => {
    let r = Math.round(Math.pow(v, 1 / k));
    while (Math.pow(r + 1, k) <= v) r++;
    while (Math.pow(r, k) > v) r--;
    return r;
  };
  const memo = new Map<string, number>();
  const phi = (v: number, s: number): number => {
    if (s === 0) return v;
    const key = `${v},${s}`;
    const hit = memo.get(key);
    if (hit !== undefined) return hit;
    const res = phi(v, s - 1) - phi(Math.floor(v / primes[s - 1]), s - 1);
    memo.set(key, res);
    return res;
  };
  const a = pi(iroot(x, 4));
  const b = pi(iroot(x, 2));
  const c = pi(iroot(x, 3));
  const phiVal = phi(x, a);
  const corr = ((b + a - 2) * (b - a + 1)) / 2;
  // 右群: これから1本ずつ引く項 π(x/p)(p は a 番目から b-1 番目の素数)
  const termPrimes = primes.slice(a, b);
  const terms = termPrimes.map((p) => pi(Math.floor(x / p)));
  // 棒: [φ, 補正, -P2累計, -P3累計, 合計, 区切り, 項π(x/p)×(b-a)本]
  const bars = (phiShown: number, corrShown: number, sub: number, add: number, total: number): number[] =>
    [phiShown, corrShown, sub, add, total, 0, ...terms];
  const layout = `【左→右 φ(x,a)｜補正項｜引くP2累計｜引くP3累計｜現在の合計 ‖ 右群=素数pごとの項π(x/p) ${terms.length}本】`;
  const frames = [
    frame(
      bars(0, 0, 0, 0, 0),
      {},
      `${layout}段階: 準備。π(${x})(${x}以下の素数の個数)を${x}まで篩わずに数える。まず ${lim} まで篩って小さい π の表を作り、a=π(x^1/4)=π(${iroot(x, 4)})=${a}、b=π(√x)=π(${iroot(x, 2)})=${b}、c=π(x^1/3)=π(${iroot(x, 3)})=${c} と置く。右群の項はこれから1本ずつ引く分`,
    ),
    frame(
      bars(phiVal, 0, 0, 0, phiVal),
      { 0: "pivot", 4: "comparing" },
      `${layout}段階: φを数える。φ(${x},${a})=${phiVal}: ${x}以下の数のうち最初の${a}個の素数(2・3・5・7)で割り切れないものの個数。φ(v,s)=φ(v,s-1)-φ(v/p_s,s-1) の再帰で数え、1と素数と「大きい素因数だけの合成数」が残っている。式は ${phiVal} + 0 - 0 - 0 = ${phiVal}`,
    ),
    frame(
      bars(phiVal, corr, 0, 0, phiVal + corr),
      { 1: "pivot", 4: "comparing" },
      `${layout}段階: 補正項を足す。(b+a-2)(b-a+1)/2 = (${b}+${a}-2)(${b}-${a}+1)/2 = ${corr}。式は ${phiVal} + ${corr} - 0 - 0 = ${phiVal + corr}。ここから右群の項を1本ずつ引いて「素因数が2個以上ある合成数」を除いていく`,
    ),
  ];
  let sub = 0;
  let add = 0;
  for (let i = a; i < b; i++) {
    const term = terms[i - a];
    sub += term;
    let addNote = "";
    if (i < c) {
      const bi = pi(iroot(Math.floor(x / primes[i]), 2));
      let inner = 0;
      for (let j = i; j < bi; j++) {
        const t = pi(Math.floor(x / (primes[i] * primes[j]))) - j;
        inner += t;
        add += t;
      }
      addNote = `。三つ以上の素因数の分(P3)として ${inner} も引く`;
    }
    const total = phiVal + corr - sub - add;
    const hl: Highlight = { 2: "pivot", 4: "comparing", [6 + (i - a)]: "pivot" };
    for (let t = 0; t < i - a; t++) hl[6 + t] = "swapping"; // 引き済みの項
    frames.push(
      frame(
        bars(phiVal, corr, sub, add, total),
        hl,
        `${layout}段階: 項を引く ${i - a + 1}/${terms.length}。素数 p=${primes[i]} の項(右群の光る棒)π(${x}/${primes[i]})=π(${Math.floor(x / primes[i])})=${term} を引く${addNote}。式は ${phiVal} + ${corr} - ${sub} - ${add} = ${total}`,
      ),
    );
  }
  const result = phiVal + corr - sub - add;
  frames.push(
    frame(
      bars(phiVal, corr, sub, add, result),
      allHl(6 + terms.length, "settled"),
      `${layout}結論: π(${x}) = ${phiVal} + ${corr} - ${sub} - ${add} = ${result}。右群の項をすべて引き終えた。${x}まで篩えば表は${x + 1}マス要るが、ここでは ${lim} までの篩と φ の再帰で済んだ。x が大きいほど差が開く`,
    ),
  );
  return frames;
}

// ===========================================================================
// メビウス関数の篩: μ(n) を線形篩で一括計算(平方因子があれば0)
// ===========================================================================

export const MOBIUS_N = 30;

export function mobiusSieveSteps(): SearchFrame[] {
  const n = MOBIUS_N;
  const mu = new Array<number>(n + 1).fill(0);
  const comp = new Array<boolean>(n + 1).fill(false);
  const primes: number[] = [];
  mu[1] = 1;
  // 棒は 1..n に対応し、高さは μ+1(μ=-1→0、μ=0→1、μ=1→2)。未確定は高さ1で無色
  const bars = (upto: number): number[] =>
    Array.from({ length: n }, (_, i) => (i + 1 <= upto ? mu[i + 1] + 1 : 1));
  const hlDone = (upto: number, extra: Highlight = {}): Highlight => {
    const hl: Highlight = {};
    for (let v = 1; v <= upto; v++) hl[v - 1] = mu[v] === 0 ? "swapping" : "settled";
    return { ...hl, ...extra };
  };
  const frames = [
    frame(
      bars(1),
      { 0: "settled" },
      `μ(1)〜μ(${n}) を線形篩で一括計算する。棒は1〜${n}に対応し、高さは μ+1(0=μが-1、1=μが0、2=μが1)。μ(n) は「n が異なる素数 k 個の積なら (-1)^k、平方因子を持てば0」。μ(1)=1 から始める`,
    ),
  ];
  for (let i = 2; i <= n; i++) {
    const isPrime = !comp[i];
    if (isPrime) {
      primes.push(i);
      mu[i] = -1;
    }
    const notes: string[] = [];
    for (const p of primes) {
      if (i * p > n) break;
      comp[i * p] = true;
      if (i % p === 0) {
        mu[i * p] = 0;
        notes.push(`μ(${i * p})=0(${p}の平方を含む)`);
        break;
      }
      mu[i * p] = -mu[i];
      notes.push(`μ(${i * p})=${mu[i * p]}`);
    }
    frames.push(
      frame(
        bars(i),
        hlDone(i, { [i - 1]: "pivot" }),
        `i=${i}: ${isPrime ? `素数なので μ(${i})=-1` : `μ(${i})=${mu[i]} は確定済み`}。${notes.length > 0 ? `積の分を先に決める: ${notes.join("・")}` : "範囲内の積はない"}`,
      ),
    );
  }
  const zeros = mu.slice(1).filter((v) => v === 0).length;
  frames.push(
    frame(
      bars(n),
      hlDone(n),
      `結論: μ(1)〜μ(${n}) = ${mu.slice(1).join("・")}。0になるのは平方因子を持つ ${zeros} 個(除外色)。μ はメビウスの反転公式や、平方因子を持たない数の数え上げに使う`,
    ),
  );
  return frames;
}

// ===========================================================================
// オイラーのトーシェント関数の篩: φ(n) を線形篩で一括計算
// ===========================================================================

export const TOTIENT_N = 30;

export function eulerTotientSieveSteps(): SearchFrame[] {
  const n = TOTIENT_N;
  const phi = new Array<number>(n + 1).fill(0);
  const comp = new Array<boolean>(n + 1).fill(false);
  const primes: number[] = [];
  phi[1] = 1;
  // 棒は 1..n に対応し、高さは φ の値(未確定は0)
  const bars = (upto: number): number[] =>
    Array.from({ length: n }, (_, i) => (i + 1 <= upto ? phi[i + 1] : 0));
  const hlDone = (upto: number, extra: Highlight = {}): Highlight => {
    const hl: Highlight = {};
    for (let v = 1; v <= upto; v++) hl[v - 1] = "settled";
    return { ...hl, ...extra };
  };
  const frames = [
    frame(
      bars(1),
      { 0: "settled" },
      `φ(1)〜φ(${n}) を線形篩で一括計算する。棒は1〜${n}に対応し、高さは φ(n)(n と互いに素な1〜n の個数)。素数 p では φ(p)=p-1、p が i を割るなら φ(i×p)=φ(i)×p、割らないなら φ(i×p)=φ(i)×(p-1) という乗法性を使う。φ(1)=1 から始める`,
    ),
  ];
  for (let i = 2; i <= n; i++) {
    const isPrime = !comp[i];
    if (isPrime) {
      primes.push(i);
      phi[i] = i - 1;
    }
    const notes: string[] = [];
    for (const p of primes) {
      if (i * p > n) break;
      comp[i * p] = true;
      if (i % p === 0) {
        phi[i * p] = phi[i] * p;
        notes.push(`φ(${i * p})=φ(${i})×${p}=${phi[i * p]}`);
        break;
      }
      phi[i * p] = phi[i] * (p - 1);
      notes.push(`φ(${i * p})=φ(${i})×${p - 1}=${phi[i * p]}`);
    }
    frames.push(
      frame(
        bars(i),
        hlDone(i, { [i - 1]: "pivot" }),
        `i=${i}: ${isPrime ? `素数なので φ(${i})=${i - 1}` : `φ(${i})=${phi[i]} は確定済み`}。${notes.length > 0 ? `積の分: ${notes.join("・")}` : "範囲内の積はない"}`,
      ),
    );
  }
  const sum = phi.slice(1).reduce((s, v) => s + v, 0);
  frames.push(
    frame(
      bars(n),
      hlDone(n),
      `結論: φ(1)〜φ(${n}) = ${phi.slice(1).join("・")} で、合計は ${sum}。この合計は「0<分子/分母≦1で分母が${n}以下の既約分数の個数」でもある。RSA暗号の鍵生成でも φ が中心的な役割を持つ`,
    ),
  );
  return frames;
}

// ===========================================================================
// Steinの二進GCD: 2で割る・引く・入れ替えるだけで最大公約数
// ===========================================================================

export const STEIN_A = 1071;
export const STEIN_B = 462;

export function steinBinaryGcdSteps(): SearchFrame[] {
  let a = STEIN_A;
  let b = STEIN_B;
  let shift = 0;
  // 棒は [a, b, 共通因子 2^shift] の3本
  const bars = (): number[] => [a, b, 2 ** shift];
  const frames = [
    frame(
      bars(),
      {},
      `gcd(${STEIN_A}, ${STEIN_B}) を Stein の二進GCDで求める。棒は左から a・b・共通因子 2^shift。除算を使わず「偶数なら2で割る(右シフト)」「奇数同士は引く」だけで進めるので、割り算が高価な環境で有利`,
    ),
  ];
  while (((a | b) & 1) === 0) {
    a >>= 1;
    b >>= 1;
    shift++;
    frames.push(
      frame(bars(), { 2: "pivot" }, `両方偶数なので両方を2で割り、共通因子に2を記録: a=${a}、b=${b}、shift=${shift}`),
    );
  }
  while ((a & 1) === 0) {
    a >>= 1;
    frames.push(frame(bars(), { 0: "pivot" }, `a が偶数なので2で割る(共通因子には入れない): a=${a}、b=${b}`));
  }
  let step = 0;
  while (b !== 0) {
    const notes: string[] = [];
    while ((b & 1) === 0) {
      b >>= 1;
      notes.push(`b を2で割って ${b}`);
    }
    if (a > b) {
      [a, b] = [b, a];
      notes.push(`a>b なので入れ替えて a=${a}、b=${b}`);
    }
    b -= a;
    step++;
    frames.push(
      frame(
        bars(),
        { 0: "comparing", 1: "pivot" },
        `手順${step}: ${notes.length > 0 ? `${notes.join("、")}。` : ""}奇数同士の引き算 b=b-a で b=${b}(a=${a})。差は偶数になるので、次はまた2で割れる`,
      ),
    );
  }
  const gcd = a * 2 ** shift;
  frames.push(
    frame(
      bars(),
      allHl(3, "settled"),
      `結論: b=0 になったので gcd = a × 2^shift = ${a} × ${2 ** shift} = ${gcd}。検算: ${STEIN_A}÷${gcd}=${STEIN_A / gcd}、${STEIN_B}÷${gcd}=${STEIN_B / gcd} でどちらも割り切れる`,
    ),
  );
  return frames;
}

// ===========================================================================
// RC4: 256バイトの置換表を鍵でかき混ぜ、鍵ストリームを出す
// ===========================================================================

export const RC4_KEY = "Key";
export const RC4_OUTPUT = 16;

export function rc4StreamCipherSteps(): SearchFrame[] {
  const key = bytesOf(RC4_KEY);
  const S = Array.from({ length: 256 }, (_, i) => i);
  const stream: number[] = [];
  // 棒: [鍵3バイト, 区切り, 置換表S先頭16バイト, 区切り, 出力16バイト(未生成は0)]
  const S0 = key.length + 1; // S群の開始位置
  const OUT0 = S0 + 17; // 出力群の開始位置
  const bars = (): number[] =>
    grouped([key, S.slice(0, 16), Array.from({ length: RC4_OUTPUT }, (_, i) => stream[i] ?? 0)]);
  const layout = `【左→右 鍵"${RC4_KEY}"の3バイト｜置換表S[0..15]｜生成済み鍵ストリーム16バイト】`;
  const frames = [
    frame(
      bars(),
      hlRange({}, 0, key.length, "comparing"),
      `${layout}段階: 初期化。鍵 "${RC4_KEY}"(${key.map((b) => b.toString(16).padStart(2, "0")).join(" ")})で鍵ストリームを${RC4_OUTPUT}バイト生成する。S=0〜255 の置換表(棒は先頭16要素だけ表示)を、まず鍵でかき混ぜる(KSA)`,
    ),
  ];
  let j = 0;
  for (let i = 0; i < 256; i++) {
    j = (j + S[i] + key[i % key.length]) & 0xff;
    [S[i], S[j]] = [S[j], S[i]];
    if ((i + 1) % 32 === 0) {
      const hl = hlRange({}, S0, 16, "comparing");
      hl[i % key.length] = "pivot";
      frames.push(
        frame(
          bars(),
          hl,
          `${layout}段階: KSA ${i + 1}/256 回目。直前は j=(j+S[${i}]+鍵[${i % key.length}]) mod 256 = ${j} として S[${i}] と S[${j}] を交換した(鍵の光るバイトを繰り返し使う)。S[0..15] は ${S.slice(0, 16).join("・")}。鍵が違えば交換相手が変わり、混ざり方がまったく変わる`,
        ),
      );
    }
  }
  let i2 = 0;
  let j2 = 0;
  for (let t = 0; t < RC4_OUTPUT; t++) {
    i2 = (i2 + 1) & 0xff;
    j2 = (j2 + S[i2]) & 0xff;
    [S[i2], S[j2]] = [S[j2], S[i2]];
    const idx = (S[i2] + S[j2]) & 0xff;
    const out = S[idx];
    stream.push(out);
    const hl = hlRange({}, S0, 16, "comparing");
    for (let u = 0; u < t; u++) hl[OUT0 + u] = "settled";
    hl[OUT0 + t] = "pivot";
    frames.push(
      frame(
        bars(),
        hl,
        `${layout}段階: PRGA ${t + 1}/${RC4_OUTPUT}バイト目。i=${i2}、j=(j+S[i]) mod 256=${j2} で S[i] と S[j] を交換し(交換後は S[i]=${S[i2]}、S[j]=${S[j2]})、S[(S[i]+S[j]) mod 256]=S[${idx}]=0x${out.toString(16).padStart(2, "0")} を出力群へ。平文バイトと XOR すれば暗号文になる`,
      ),
    );
  }
  frames.push(
    frame(
      bars(),
      hlRange(hlRange({}, OUT0, RC4_OUTPUT, "settled"), S0, 16, "comparing"),
      `${layout}結論: 鍵 "${RC4_KEY}" の鍵ストリーム先頭16バイトは ${toHex(stream)}。既知のテストベクトル(先頭10バイト eb9f7781b734ca72a719)と一致する。ただし初期バイトに偏りがあることが知られ、現在は新規利用が推奨されない`,
    ),
  );
  return frames;
}

// ===========================================================================
// ChaCha20: 16ワードの状態にクォーターラウンドを20回(10ダブルラウンド)
// ===========================================================================

export const CHACHA_KEY = Array.from({ length: 32 }, (_, i) => i);
export const CHACHA_NONCE = [0, 0, 0, 9, 0, 0, 0, 0x4a, 0, 0, 0, 0];
export const CHACHA_COUNTER = 1;

export function chacha20StreamCipherSteps(): SearchFrame[] {
  const le = (bs: number[], off: number): number =>
    (bs[off] | (bs[off + 1] << 8) | (bs[off + 2] << 16) | (bs[off + 3] << 24)) >>> 0;
  const consts = bytesOf("expand 32-byte k");
  const init: number[] = [];
  for (let i = 0; i < 4; i++) init.push(le(consts, i * 4));
  for (let i = 0; i < 8; i++) init.push(le(CHACHA_KEY, i * 4));
  init.push(CHACHA_COUNTER);
  for (let i = 0; i < 3; i++) init.push(le(CHACHA_NONCE, i * 4));
  const x = [...init];
  // 棒: 状態16ワードの上位バイトを4行×4列の行ごとに区切りで分ける(w0..w3｜w4..w7｜w8..w11｜w12..w15)
  const wordIdx = (i: number): number => i + Math.floor(i / 4);
  const bars = (): number[] =>
    grouped([0, 1, 2, 3].map((r) => x.slice(r * 4, r * 4 + 4).map(topByte)));
  const hlWords = (pairs: [number, StateColorKey][]): Highlight => {
    const hl: Highlight = {};
    for (const [i, color] of pairs) hl[wordIdx(i)] = color;
    return hl;
  };
  const layout = "【左→右 状態4×4ワードの上位バイト: w0-w3｜w4-w7｜w8-w11｜w12-w15(区切り=行境界)】";
  const frames = [
    frame(
      bars(),
      {},
      `${layout}段階: 初期状態。RFC 8439 のテストベクトル(鍵 00〜1f、ナンス 000000090000004a00000000、カウンタ${CHACHA_COUNTER})。1行目w0-w3は定数 "expand 32-byte k"、2〜3行目w4-w11が鍵、4行目はカウンタw12とナンスw13-w15。クォーターラウンドを列・対角に20回かける`,
    ),
  ];
  // クォーターラウンド。detail=true のときだけ8操作を1つずつフレーム化する(最初の列で見せる)
  const qr = (a: number, b: number, c: number, d: number, detail = false): void => {
    const steps: { src: number; dst: number; label: string; apply: () => void; }[] = [
      { src: b, dst: a, label: `w${a} += w${b}(加算)`, apply: () => { x[a] = (x[a] + x[b]) >>> 0; } },
      { src: a, dst: d, label: `w${d} = rol16(w${d} XOR w${a})`, apply: () => { x[d] = rol32(x[d] ^ x[a], 16); } },
      { src: d, dst: c, label: `w${c} += w${d}(加算)`, apply: () => { x[c] = (x[c] + x[d]) >>> 0; } },
      { src: c, dst: b, label: `w${b} = rol12(w${b} XOR w${c})`, apply: () => { x[b] = rol32(x[b] ^ x[c], 12); } },
      { src: b, dst: a, label: `w${a} += w${b}(加算)`, apply: () => { x[a] = (x[a] + x[b]) >>> 0; } },
      { src: a, dst: d, label: `w${d} = rol8(w${d} XOR w${a})`, apply: () => { x[d] = rol32(x[d] ^ x[a], 8); } },
      { src: d, dst: c, label: `w${c} += w${d}(加算)`, apply: () => { x[c] = (x[c] + x[d]) >>> 0; } },
      { src: c, dst: b, label: `w${b} = rol7(w${b} XOR w${c})`, apply: () => { x[b] = rol32(x[b] ^ x[c], 7); } },
    ];
    steps.forEach((step, si) => {
      const before = x[step.dst];
      step.apply();
      if (detail) {
        frames.push(
          frame(
            bars(),
            hlWords([[step.src, "comparing"], [step.dst, "pivot"]]),
            `${layout}段階: ラウンド1(列方向)の第1列(w${a},w${b},w${c},w${d})を詳細表示 ${si + 1}/8操作。${step.label}。読む側w${step.src}=${hex32(x[step.src])}、書き換わるw${step.dst} は ${hex32(before)}→${hex32(x[step.dst])}。加算・XOR・回転(16/12/8/7)の繰り返しがクォーターラウンド`,
          ),
        );
      }
    });
  };
  const column = (): void => { qr(0, 4, 8, 12); qr(1, 5, 9, 13); qr(2, 6, 10, 14); qr(3, 7, 11, 15); };
  const diagonal = (): void => { qr(0, 5, 10, 15); qr(1, 6, 11, 12); qr(2, 7, 8, 13); qr(3, 4, 9, 14); };
  qr(0, 4, 8, 12, true);
  qr(1, 5, 9, 13); qr(2, 6, 10, 14); qr(3, 7, 11, 15);
  frames.push(
    frame(
      bars(),
      hlWords([[0, "pivot"], [1, "pivot"], [2, "pivot"], [3, "pivot"]]),
      `${layout}段階: ラウンド1(列方向)完了。残り3列(w1,w5,w9,w13)(w2,w6,w10,w14)(w3,w7,w11,w15)にも同じ8操作を適用した。光る1行目w0-w3が各列の a 役。状態は w0=${hex32(x[0])} w5=${hex32(x[5])} w10=${hex32(x[10])} w15=${hex32(x[15])}`,
    ),
  );
  diagonal();
  frames.push(
    frame(
      bars(),
      hlWords([[0, "pivot"], [1, "pivot"], [2, "pivot"], [3, "pivot"]]),
      `${layout}段階: ラウンド2(対角方向)完了。対角の4組(w0,w5,w10,w15)(w1,w6,w11,w12)(w2,w7,w8,w13)(w3,w4,w9,w14)にクォーターラウンドを適用し、列と対角を交互にかけることで情報が全体に拡散する。w0=${hex32(x[0])}`,
    ),
  );
  for (let dr = 2; dr <= 10; dr++) {
    column();
    frames.push(
      frame(
        bars(),
        hlWords([[0, "pivot"], [1, "pivot"], [2, "pivot"], [3, "pivot"]]),
        `${layout}段階: ラウンド${dr * 2 - 1}/20(列方向)。4列それぞれに加算・XOR・回転16/12/8/7の8操作(詳細はラウンド1で表示)。光る1行目が a 役、2行目 b 役、3行目 c 役、4行目 d 役。w0=${hex32(x[0])}`,
      ),
    );
    diagonal();
    frames.push(
      frame(
        bars(),
        hlWords([[0, "comparing"], [5, "comparing"], [10, "comparing"], [15, "comparing"]]),
        `${layout}段階: ラウンド${dr * 2}/20(対角方向)。対角4組に同じ8操作。光るのは主対角 w0・w5・w10・w15。w0=${hex32(x[0])}、残りラウンドは ${20 - dr * 2}`,
      ),
    );
  }
  const out: number[] = [];
  for (let i = 0; i < 16; i++) {
    const w = (x[i] + init[i]) >>> 0;
    out.push(w & 0xff, (w >>> 8) & 0xff, (w >>> 16) & 0xff, (w >>> 24) & 0xff);
    x[i] = w;
  }
  frames.push(
    frame(
      bars(),
      allHl(19, "settled"),
      `${layout}結論: 初期状態をワードごとに足し戻すと64バイトの鍵ストリーム ${toHex(out)} が得られる。RFC 8439 のテストベクトルと一致する。平文と XOR すれば暗号化でき、カウンタを増やせば次のブロックが作れる`,
    ),
  );
  return frames;
}

// ===========================================================================
// SHA-1: 512ビットブロックを80ラウンドで圧縮する
// ===========================================================================

export const SHA1_TEXT = "abc";

export function sha1HashSteps(): SearchFrame[] {
  const data = bytesOf(SHA1_TEXT);
  const msg = [...data, 0x80];
  while (msg.length % 64 !== 56) msg.push(0);
  const bitLen = data.length * 8;
  for (let i = 7; i >= 0; i--) msg.push(Math.floor(bitLen / 2 ** (8 * i)) & 0xff);
  const h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0];
  const w: number[] = [];
  for (let i = 0; i < 16; i++) {
    w.push(((msg[i * 4] << 24) | (msg[i * 4 + 1] << 16) | (msg[i * 4 + 2] << 8) | msg[i * 4 + 3]) >>> 0);
  }
  for (let i = 16; i < 80; i++) w.push(rol32(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1));
  // 棒: [メッセージ語w 4バイト, 区切り, 状態語a|b|c|d|e 各4バイト(ビッグエンディアン)]
  const bars = (state: number[], wWord: number): number[] =>
    grouped([beBytes(wWord), ...state.map(beBytes)]);
  const layout = "【左→右 メッセージ語w(4バイト)｜状態語a｜b｜c｜d｜e(各4バイト)】";
  const frames = [
    frame(
      bars(h, w[0]),
      hlRange({}, 0, 4, "comparing"),
      `${layout}段階: 整形と初期状態。"${SHA1_TEXT}" に 0x80・0埋め・ビット長${bitLen}を付けて64バイトにし、先頭の語 w0=${hex32(w[0])}('a','b','c',0x80)を左群に表示。状態 a〜e の初期値は ${h.map(hex32).join(" ")}。80ラウンドの圧縮を受ける`,
    ),
  ];
  let [a, b, c, d, e] = h;
  const phase = (i: number): string =>
    i < 20 ? "選択 (b∧c)∨(¬b∧d)" : i < 40 ? "パリティ b⊕c⊕d" : i < 60 ? "多数決 (b∧c)∨(b∧d)∨(c∧d)" : "パリティ b⊕c⊕d";
  for (let i = 0; i < 80; i++) {
    let f: number;
    let k: number;
    if (i < 20) { f = (b & c) | (~b & d); k = 0x5a827999; }
    else if (i < 40) { f = b ^ c ^ d; k = 0x6ed9eba1; }
    else if (i < 60) { f = (b & c) | (b & d) | (c & d); k = 0x8f1bbcdc; }
    else { f = b ^ c ^ d; k = 0xca62c1d6; }
    const tmp = (rol32(a, 5) + f + e + k + w[i]) >>> 0;
    e = d; d = c; c = rol32(b, 30); b = a; a = tmp;
    if ((i + 1) % 5 === 0) {
      const hl = hlRange({}, 0, 4, "comparing"); // 直前に読んだ w[i]
      hlRange(hl, 5, 4, "pivot"); // 新しい a
      frames.push(
        frame(
          bars([a, b, c, d, e], w[i]),
          hl,
          `${layout}段階: ラウンド${i + 1}/80(区間${Math.floor(i / 20) + 1}/4、関数は${phase(i)})。直前の1回は tmp=rol5(a)+f+e+定数K(${hex32(k)})+w[${i}](${hex32(w[i])}) を新しい a とし、e←d、d←c、c←rol30(b)、b←a と役割をずらした。a=${hex32(a)} b=${hex32(b)} c=${hex32(c)} d=${hex32(d)} e=${hex32(e)}`,
        ),
      );
    }
  }
  const digest = [a, b, c, d, e].map((v, i) => (h[i] + v) >>> 0);
  const hl = hlRange({}, 0, 4, "swapping"); // w群は使い切り
  hlRange(hl, 5, 24, "settled");
  frames.push(
    frame(
      bars(digest, w[79]),
      hl,
      `${layout}結論: 初期状態に作業変数を足し戻した SHA-1("${SHA1_TEXT}") = ${digest.map(hex32).join("")}。a〜e の群を左から読むとそのままダイジェスト。既知のテストベクトルと一致する。ただし衝突攻撃が実証済みで、署名などの用途では使われなくなった`,
    ),
  );
  return frames;
}

// ===========================================================================
// MD5: 512ビットブロックを64ステップで圧縮する
// ===========================================================================

export const MD5_TEXT = "abc";

export function md5HashSteps(): SearchFrame[] {
  const data = bytesOf(MD5_TEXT);
  const msg = [...data, 0x80];
  while (msg.length % 64 !== 56) msg.push(0);
  const bitLen = data.length * 8;
  for (let i = 0; i < 8; i++) msg.push(Math.floor(bitLen / 2 ** (8 * i)) & 0xff);
  const S = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
    5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
    4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
    6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
  ];
  const K = Array.from({ length: 64 }, (_, i) =>
    Math.floor(Math.abs(Math.sin(i + 1)) * 2 ** 32) >>> 0,
  );
  const h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476];
  const m: number[] = [];
  for (let i = 0; i < 16; i++) {
    m.push((msg[i * 4] | (msg[i * 4 + 1] << 8) | (msg[i * 4 + 2] << 16) | (msg[i * 4 + 3] << 24)) >>> 0);
  }
  // 棒: [入力先頭4バイト, 区切り, 状態語a|b|c|d 各4バイト(リトルエンディアン=出力順)]
  const bars = (state: number[]): number[] =>
    grouped([msg.slice(0, 4), ...state.map(leBytes)]);
  const layout = "【左→右 入力'a','b','c',0x80｜状態語a｜b｜c｜d(各4バイト・下位から)】";
  const frames = [
    frame(
      bars(h),
      hlRange({}, 0, 4, "comparing"),
      `${layout}段階: 整形と初期状態。"${MD5_TEXT}" に 0x80・0埋め・ビット長${bitLen}(リトルエンディアン)を付けて64バイトのブロックにし、16語 m[0..15] に分ける。状態 a〜d の初期値は ${h.map(hex32).join(" ")}。16ステップ×4ラウンドの圧縮を受ける`,
    ),
  ];
  let [a, b, c, d] = h;
  const phase = (i: number): string =>
    i < 16 ? "選択 (b∧c)∨(¬b∧d)" : i < 32 ? "選択 (d∧b)∨(¬d∧c)" : i < 48 ? "パリティ b⊕c⊕d" : "c⊕(b∨¬d)";
  for (let i = 0; i < 64; i++) {
    let f: number;
    let g: number;
    if (i < 16) { f = (b & c) | (~b & d); g = i; }
    else if (i < 32) { f = (d & b) | (~d & c); g = (5 * i + 1) % 16; }
    else if (i < 48) { f = b ^ c ^ d; g = (3 * i + 5) % 16; }
    else { f = c ^ (b | ~d); g = (7 * i) % 16; }
    const sum = (f + a + K[i] + m[g]) >>> 0;
    a = d; d = c; c = b;
    b = (b + rol32(sum, S[i])) >>> 0;
    if ((i + 1) % 4 === 0) {
      frames.push(
        frame(
          bars([a, b, c, d]),
          hlRange({}, 10, 4, "pivot"), // 更新された b 群
          `${layout}段階: ラウンド${Math.floor(i / 16) + 1}/4・ステップ${i + 1}/64(関数は${phase(i)})。直前の1回は b ← b + rol${S[i]}(a + F + 定数K + m[${g}](${hex32(m[g])})) で、光る b 群だけが新しくなり a・c・d は役割のずらし。読む語の順番 g がラウンドごとに変わるのが拡散の工夫。a=${hex32(a)} b=${hex32(b)} c=${hex32(c)} d=${hex32(d)}`,
        ),
      );
    }
  }
  const digestWords = [a, b, c, d].map((v, i) => (h[i] + v) >>> 0);
  const digestBytes = digestWords.flatMap(leBytes);
  const hl = hlRange({}, 0, 4, "swapping");
  hlRange(hl, 5, 19, "settled");
  frames.push(
    frame(
      bars(digestWords),
      hl,
      `${layout}結論: 初期状態に足し戻した MD5("${MD5_TEXT}") = ${toHex(digestBytes)}。状態語を下位バイトから並べているので、a〜d の群を左から読むとそのままダイジェスト。既知のテストベクトルと一致する。衝突が容易に作れるため、攻撃者が入力を作れる場面の整合性確認には使えない`,
    ),
  );
  return frames;
}

// ===========================================================================
// CRC32: 生成多項式で割った余りを誤り検出に使う
// ===========================================================================

export const CRC32_TEXT = "123456789";

export function crc32ChecksumSteps(): SearchFrame[] {
  const data = bytesOf(CRC32_TEXT);
  let crc = M32;
  // 棒: [入力9バイト, 区切り, レジスタ4バイト(ビッグエンディアン)]
  const REG0 = data.length + 1;
  const bars = (): number[] => grouped([data, beBytes(crc)]);
  const layout = `【左→右 入力"${CRC32_TEXT}"の9バイト｜32ビットレジスタ(上位→下位の4バイト)】`;
  const frames = [
    frame(
      bars(),
      hlRange({}, REG0, 4, "comparing"),
      `${layout}段階: 初期化。CRC32(IEEE)のレジスタ初期値は全ビット1(ffffffff)。各バイトで「下位バイトに XOR → 生成多項式 0xEDB88320(反転表現)で8回割る」の2段階を繰り返す`,
    ),
  ];
  data.forEach((byte, idx) => {
    const before = crc;
    crc = (crc ^ byte) >>> 0;
    const hlXor = hlRange({}, REG0, 4, "pivot");
    hlXor[idx] = "comparing";
    frames.push(
      frame(
        bars(),
        hlXor,
        `${layout}段階: ${idx + 1}/${data.length}バイト目 '${CRC32_TEXT[idx]}'(0x${byte.toString(16)})の(1)XOR。レジスタ下位バイトだけに XOR して ${hex32(before)}→${hex32(crc)}。次に8回の右シフトで割り算の余りへ進める`,
      ),
    );
    let polyCount = 0;
    for (let i = 0; i < 8; i++) {
      if ((crc & 1) !== 0) { crc = ((crc >>> 1) ^ 0xedb88320) >>> 0; polyCount++; }
      else crc = crc >>> 1;
    }
    const hlShift = hlRange({}, REG0, 4, "pivot");
    for (let u = 0; u <= idx; u++) hlShift[u] = "settled";
    frames.push(
      frame(
        bars(),
        hlShift,
        `${layout}段階: ${idx + 1}/${data.length}バイト目の(2)8回シフト完了。最下位ビットが1だった ${polyCount} 回だけ多項式 0xEDB88320 を XOR し、レジスタは ${hex32(crc)}。処理済み入力は確定色`,
      ),
    );
  });
  crc = (crc ^ M32) >>> 0;
  frames.push(
    frame(
      bars(),
      hlRange(hlRange({}, 0, data.length, "settled"), REG0, 4, "settled"),
      `${layout}結論: 最後に全ビット反転して CRC32("${CRC32_TEXT}") = ${hex32(crc)}。レジスタ群を左から読むとそのまま結果で、標準チェック値 cbf43926 と一致する。1ビットの誤りや短いバースト誤りは必ず検出できるが、改ざん検出には使えない`,
    ),
  );
  return frames;
}

// ===========================================================================
// Adler-32: 2つの累積和を 65521 で割った余り
// ===========================================================================

export const ADLER32_TEXT = "Wikipedia";

export function adler32ChecksumSteps(): SearchFrame[] {
  const data = bytesOf(ADLER32_TEXT);
  let a = 1;
  let b = 0;
  // 棒: [入力9バイト, 区切り, Aの上位・下位バイト, 区切り, Bの上位・下位バイト](全て0〜255の同じ尺度)
  const A0 = data.length + 1;
  const B0 = A0 + 3;
  const bars = (): number[] => grouped([data, hiLo(a), hiLo(b)]);
  const layout = `【左→右 入力"${ADLER32_TEXT}"の9バイト｜A(上位・下位バイト)｜B(上位・下位バイト)】`;
  const frames = [
    frame(
      bars(),
      hlRange(hlRange({}, A0, 2, "comparing"), B0, 2, "pivot"),
      `${layout}段階: 初期化。A はバイトの累積和、B は A の累積和で、どちらも 65521(65536未満の最大の素数)で割った余りに保つ。初期値は A=1、B=0。各バイトで A→B の順に更新する`,
    ),
  ];
  data.forEach((byte, idx) => {
    const prevA = a;
    const prevB = b;
    a = (a + byte) % 65521;
    b = (b + a) % 65521;
    const hl = hlRange(hlRange({}, A0, 2, "comparing"), B0, 2, "pivot");
    for (let u = 0; u < idx; u++) hl[u] = "settled";
    hl[idx] = "pivot";
    frames.push(
      frame(
        bars(),
        hl,
        `${layout}段階: ${idx + 1}/${data.length}バイト目 '${ADLER32_TEXT[idx]}'(${byte})。まず A=(${prevA}+${byte}) mod 65521=${a}、次に B=(${prevB}+A) mod 65521=${b}。B は各バイトが何回 A に数えられたかで重み付けされるため、順序の入れ替えも検出できる`,
      ),
    );
  });
  const result = ((b << 16) | a) >>> 0;
  frames.push(
    frame(
      bars(),
      hlRange(hlRange(hlRange({}, 0, data.length, "settled"), A0, 2, "settled"), B0, 2, "settled"),
      `${layout}結論: Adler-32("${ADLER32_TEXT}") = (B<<16)|A = ${hex32(result)}(B=${b} が上位16ビット、A=${a} が下位16ビット)。既知の値 11e60398 と一致する。CRC32より単純で速いが、短い入力では B が小さく検出力が弱い`,
    ),
  );
  return frames;
}

// ===========================================================================
// FNV-1a: XOR してから素数を掛けるだけの64ビットハッシュ
// ===========================================================================

export const FNV_TEXT = "foobar";

export function fnvHashSteps(): SearchFrame[] {
  const data = bytesOf(FNV_TEXT);
  let h = BigInt("0xcbf29ce484222325");
  const prime = BigInt("0x100000001b3");
  // 棒: [入力6バイト, 区切り, 状態64ビットの8バイト(ビッグエンディアン)]
  const H0 = data.length + 1;
  const bars = (): number[] => grouped([data, beBytes64(h)]);
  const layout = `【左→右 入力"${FNV_TEXT}"の6バイト｜状態64ビット(上位→下位の8バイト)】`;
  const frames = [
    frame(
      bars(),
      hlRange({}, H0, 8, "comparing"),
      `${layout}段階: 初期化。FNV-1a(64ビット)の初期値はオフセット基底 cbf29ce484222325。各バイトで「(1)下位バイトに XOR →(2)FNV素数 100000001b3 を掛ける」の2段階だけを繰り返す`,
    ),
  ];
  data.forEach((byte, idx) => {
    const lowBefore = Number(h & BigInt("0xff"));
    h ^= BigInt(byte);
    const hlXor: Highlight = { [idx]: "comparing", [H0 + 7]: "pivot" };
    for (let u = 0; u < idx; u++) hlXor[u] = "settled";
    frames.push(
      frame(
        bars(),
        hlXor,
        `${layout}段階: ${idx + 1}/${data.length}バイト目 '${FNV_TEXT[idx]}'(0x${byte.toString(16)})の(1)XOR。状態の下位バイト(右端の光る棒)だけが 0x${lowBefore.toString(16).padStart(2, "0")}→0x${Number(h & BigInt("0xff")).toString(16).padStart(2, "0")} に変わり、上位7バイトはまだ無傷`,
      ),
    );
    h = (h * prime) & M64;
    const hlMul = hlRange({}, H0, 8, "pivot");
    for (let u = 0; u <= idx; u++) hlMul[u] = "settled";
    frames.push(
      frame(
        bars(),
        hlMul,
        `${layout}段階: ${idx + 1}/${data.length}バイト目の(2)素数を掛ける。状態全体が ${hex64(h)} になり、下位バイトの変化が掛け算で上位へ拡散した。処理済み入力は確定色`,
      ),
    );
  });
  frames.push(
    frame(
      bars(),
      hlRange(hlRange({}, 0, data.length, "settled"), H0, 8, "settled"),
      `${layout}結論: FNV-1a 64ビット("${FNV_TEXT}") = ${hex64(h)}。状態群を左から読むとそのまま結果で、既知のテストベクトル 85944171f73967e8 と一致する。実装が数行で済むため、ハッシュ表のキーなど非暗号用途で広く使われる`,
    ),
  );
  return frames;
}

// ===========================================================================
// MurmurHash3: 4バイトずつ混ぜ、最後に雪崩(アバランチ)処理
// ===========================================================================

export const MURMUR_TEXT = "hello world";
export const MURMUR_SEED = 0;

export function murmurhash3Steps(): SearchFrame[] {
  const data = bytesOf(MURMUR_TEXT);
  const c1 = 0xcc9e2d51;
  const c2 = 0x1b873593;
  let h = MURMUR_SEED >>> 0;
  let k = 0;
  // 棒: [入力11バイト, 区切り, 状態h 4バイト, 区切り, 作業語k 4バイト]
  const H0 = data.length + 1;
  const K0 = H0 + 5;
  const bars = (): number[] => grouped([data, beBytes(h), beBytes(k)]);
  const layout = `【左→右 入力"${MURMUR_TEXT}"の11バイト｜状態h(4バイト)｜作業語k(4バイト)】`;
  const scramble = (raw: number): number =>
    Math.imul(rol32(Math.imul(raw, c1) >>> 0, 15), c2) >>> 0;
  const frames = [
    frame(
      bars(),
      hlRange({}, H0, 4, "comparing"),
      `${layout}段階: 初期化。MurmurHash3 x86_32、シード${MURMUR_SEED}なので h=0。4バイトブロックごとに「k を作る(×c1→15ビット回転→×c2)→ h に混ぜる」の2段階を繰り返し、最後に雪崩処理をする`,
    ),
  ];
  const nblocks = Math.floor(data.length / 4);
  for (let i = 0; i < nblocks; i++) {
    const raw =
      (data[i * 4] | (data[i * 4 + 1] << 8) | (data[i * 4 + 2] << 16) | (data[i * 4 + 3] << 24)) >>> 0;
    k = scramble(raw);
    const hlK = hlRange({}, K0, 4, "pivot");
    hlRange(hlK, i * 4, 4, "comparing");
    frames.push(
      frame(
        bars(),
        hlK,
        `${layout}段階: ブロック${i + 1}/${nblocks} "${MURMUR_TEXT.slice(i * 4, i * 4 + 4)}" の(1)k を作る。リトルエンディアンで読んだ ${hex32(raw)} に c1=cc9e2d51 を掛け、15ビット回転し、c2=1b873593 を掛けて k=${hex32(k)}(右群)。h はまだ ${hex32(h)}`,
      ),
    );
    const before = h;
    h = (Math.imul(rol32(h ^ k, 13), 5) + 0xe6546b64) >>> 0;
    const hlH = hlRange(hlRange({}, H0, 4, "pivot"), K0, 4, "swapping");
    hlRange(hlH, 0, (i + 1) * 4, "settled");
    frames.push(
      frame(
        bars(),
        hlH,
        `${layout}段階: ブロック${i + 1}/${nblocks} の(2)h に混ぜる。h=rol13(h XOR k)×5+0xe6546b64 で ${hex32(before)}→${hex32(h)}。k 群は使い切り、処理済み入力は確定色`,
      ),
    );
  }
  const tail = data.slice(nblocks * 4);
  if (tail.length > 0) {
    let raw = 0;
    for (let i = tail.length - 1; i >= 0; i--) raw = ((raw << 8) | tail[i]) >>> 0;
    k = scramble(raw);
    const hlK = hlRange({}, K0, 4, "pivot");
    hlRange(hlK, nblocks * 4, tail.length, "comparing");
    frames.push(
      frame(
        bars(),
        hlK,
        `${layout}段階: 端数 ${tail.length}バイト "${MURMUR_TEXT.slice(nblocks * 4)}" の(1)k を作る。下位バイトに詰めた ${hex32(raw)} に同じ ×c1→回転15→×c2 をかけて k=${hex32(k)}`,
      ),
    );
    const before = h;
    h = (h ^ k) >>> 0;
    const hlH = hlRange(hlRange({}, H0, 4, "pivot"), K0, 4, "swapping");
    hlRange(hlH, 0, data.length, "settled");
    frames.push(
      frame(
        bars(),
        hlH,
        `${layout}段階: 端数の(2)h に混ぜる。端数は回転・乗算なしで h XOR k のみ: ${hex32(before)}→${hex32(h)}。入力は全て処理済み`,
      ),
    );
  }
  h = (h ^ data.length) >>> 0;
  frames.push(
    frame(
      bars(),
      hlRange(hlRange({}, 0, data.length, "settled"), H0, 4, "pivot"),
      `${layout}段階: 長さを混ぜる。h XOR ${data.length} で h=${hex32(h)}。同じ接頭辞でも長さが違えば結果が変わる。次は雪崩処理(fmix32)`,
    ),
  );
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b) >>> 0;
  frames.push(
    frame(
      bars(),
      hlRange(hlRange({}, 0, data.length, "settled"), H0, 4, "pivot"),
      `${layout}段階: 雪崩処理1/2。h ^= h>>16 してから 0x85ebca6b を掛け、h=${hex32(h)}。上位ビットの変化を下位へ折り返してから拡散させる`,
    ),
  );
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35) >>> 0;
  frames.push(
    frame(
      bars(),
      hlRange(hlRange({}, 0, data.length, "settled"), H0, 4, "pivot"),
      `${layout}段階: 雪崩処理2/2。h ^= h>>13 してから 0xc2b2ae35 を掛け、h=${hex32(h)}。最後にもう一度 h ^= h>>16 する`,
    ),
  );
  h = (h ^ (h >>> 16)) >>> 0;
  frames.push(
    frame(
      bars(),
      hlRange(hlRange(hlRange({}, 0, data.length, "settled"), H0, 4, "settled"), K0, 4, "swapping"),
      `${layout}結論: MurmurHash3("${MURMUR_TEXT}", シード${MURMUR_SEED}) = ${hex32(h)}。h 群を左から読むとそのまま結果。入力の1ビットの違いが全ビットに広がるよう、最後に念入りに混ぜる`,
    ),
  );
  return frames;
}

// ===========================================================================
// xxHash(XXH32): 4つのアキュムレータを並行に回す
// ===========================================================================

export const XXHASH_TEXT = "The quick brown fox";
export const XXHASH_SEED = 0;

export function xxhashSteps(): SearchFrame[] {
  const data = bytesOf(XXHASH_TEXT);
  const P1 = 0x9e3779b1;
  const P2 = 0x85ebca77;
  const P3 = 0xc2b2ae3d;
  const P4 = 0x27d4eb2f;
  const P5 = 0x165667b1;
  const le32 = (off: number): number =>
    (data[off] | (data[off + 1] << 8) | (data[off + 2] << 16) | (data[off + 3] << 24)) >>> 0;
  let v = [
    (XXHASH_SEED + P1 + P2) >>> 0,
    (XXHASH_SEED + P2) >>> 0,
    XXHASH_SEED >>> 0,
    (XXHASH_SEED - P1) >>> 0,
  ];
  let h = 0;
  // 棒: [入力19バイト, 区切り, アキュムレータv1|v2|v3|v4 各4バイト, 区切り, 合流後のh 4バイト]
  const V0 = data.length + 1;
  const H0 = V0 + 20;
  const bars = (): number[] => grouped([data, ...v.map(beBytes), beBytes(h)]);
  const layout = `【左→右 入力"${XXHASH_TEXT}"の19バイト｜v1｜v2｜v3｜v4(各4バイト)｜合流後のh(4バイト)】`;
  const frames = [
    frame(
      bars(),
      hlRange({}, V0, 19, "comparing"),
      `${layout}段階: 初期化。XXH32(シード${XXHASH_SEED})は16バイト以上の入力で4本のアキュムレータ v1〜v4 を並行に回す。初期値は ${v.map(hex32).join(" ")}。右端の h 群は合流まで0`,
    ),
  ];
  let i = 0;
  while (i + 16 <= data.length) {
    v = v.map((acc, lane) => {
      const next = (acc + Math.imul(le32(i + lane * 4), P2)) >>> 0;
      return Math.imul(rol32(next, 13), P1) >>> 0;
    });
    const hl = hlRange({}, V0, 19, "pivot");
    hlRange(hl, i, 16, "comparing");
    frames.push(
      frame(
        bars(),
        hl,
        `${layout}段階: 16バイトのストライプ "${XXHASH_TEXT.slice(i, i + 16)}" を4レーン並行処理。v1は"${XXHASH_TEXT.slice(i, i + 4)}"、v2は"${XXHASH_TEXT.slice(i + 4, i + 8)}"、v3は"${XXHASH_TEXT.slice(i + 8, i + 12)}"、v4は"${XXHASH_TEXT.slice(i + 12, i + 16)}" を受け持ち、各レーンで「入力×P2 を足し、13ビット回転し、P1 を掛ける」。v1〜v4 = ${v.map(hex32).join(" ")}`,
      ),
    );
    i += 16;
  }
  h = (rol32(v[0], 1) + rol32(v[1], 7) + rol32(v[2], 12) + rol32(v[3], 18)) >>> 0;
  h = (h + data.length) >>> 0;
  frames.push(
    frame(
      bars(),
      hlRange(hlRange(hlRange({}, 0, 16, "settled"), V0, 19, "swapping"), H0, 4, "pivot"),
      `${layout}段階: 合流。v1〜v4 を回転量1・7・12・18でずらして足し、長さ ${data.length} を加えて h=${hex32(h)}(右端の群)。v群は使い切り。残りは "${XXHASH_TEXT.slice(i)}" の${data.length - i}バイト`,
    ),
  );
  while (i + 4 <= data.length) {
    h = Math.imul(rol32((h + Math.imul(le32(i), P3)) >>> 0, 17), P4) >>> 0;
    const hl = hlRange(hlRange({}, V0, 19, "swapping"), H0, 4, "pivot");
    hlRange(hl, 0, i, "settled");
    hlRange(hl, i, 4, "comparing");
    frames.push(
      frame(bars(), hl, `${layout}段階: 残りの4バイト "${XXHASH_TEXT.slice(i, i + 4)}" を h に混ぜる(×P3→回転17→×P4): h=${hex32(h)}`),
    );
    i += 4;
  }
  while (i < data.length) {
    h = Math.imul(rol32((h + Math.imul(data[i], P5)) >>> 0, 11), P1) >>> 0;
    const hl = hlRange(hlRange({}, V0, 19, "swapping"), H0, 4, "pivot");
    hlRange(hl, 0, i, "settled");
    hl[i] = "comparing";
    frames.push(
      frame(
        bars(),
        hl,
        `${layout}段階: 残りの1バイト '${XXHASH_TEXT[i]}'(${i + 1}/${data.length}バイト目)を h に混ぜる(×P5→回転11→×P1): h=${hex32(h)}`,
      ),
    );
    i++;
  }
  h ^= h >>> 15;
  h = Math.imul(h, P2) >>> 0;
  frames.push(
    frame(
      bars(),
      hlRange(hlRange(hlRange({}, 0, data.length, "settled"), V0, 19, "swapping"), H0, 4, "pivot"),
      `${layout}段階: 雪崩処理1/2。h ^= h>>15 してから P2 を掛け、h=${hex32(h)}`,
    ),
  );
  h ^= h >>> 13;
  h = Math.imul(h, P3) >>> 0;
  frames.push(
    frame(
      bars(),
      hlRange(hlRange(hlRange({}, 0, data.length, "settled"), V0, 19, "swapping"), H0, 4, "pivot"),
      `${layout}段階: 雪崩処理2/2。h ^= h>>13 してから P3 を掛け、h=${hex32(h)}。最後にもう一度 h ^= h>>16 する`,
    ),
  );
  h = (h ^ (h >>> 16)) >>> 0;
  frames.push(
    frame(
      bars(),
      hlRange(hlRange(hlRange({}, 0, data.length, "settled"), V0, 19, "swapping"), H0, 4, "settled"),
      `${layout}結論: XXH32("${XXHASH_TEXT}", シード${XXHASH_SEED}) = ${hex32(h)}。h 群を左から読むとそのまま結果。空入力では 02cc5d05 になる既知の値とも整合する実装で、長い入力ほど並行レーンの速さが効く`,
    ),
  );
  return frames;
}

// ===========================================================================
// SipHash-2-4: 鍵付きハッシュ。8バイトごとに2ラウンド、最後に4ラウンド
// ===========================================================================

export const SIPHASH_KEY = Array.from({ length: 16 }, (_, i) => i);
export const SIPHASH_DATA = Array.from({ length: 15 }, (_, i) => i);

export function siphashSteps(): SearchFrame[] {
  const le64 = (bs: number[], off: number): bigint => {
    let v = BigInt(0);
    for (let i = 7; i >= 0; i--) v = (v << BigInt(8)) | BigInt(bs[off + i]);
    return v;
  };
  const k0 = le64(SIPHASH_KEY, 0);
  const k1 = le64(SIPHASH_KEY, 8);
  let v0 = BigInt("0x736f6d6570736575") ^ k0;
  let v1 = BigInt("0x646f72616e646f6d") ^ k1;
  let v2 = BigInt("0x6c7967656e657261") ^ k0;
  let v3 = BigInt("0x7465646279746573") ^ k1;
  let mBytes = new Array<number>(8).fill(0);
  // 棒: [入力ブロックm 8バイト, 区切り, 状態v0|v1|v2|v3 各8バイト(ビッグエンディアン)]
  const V0 = 9;
  const bars = (): number[] => grouped([mBytes, beBytes64(v0), beBytes64(v1), beBytes64(v2), beBytes64(v3)]);
  const layout = "【左→右 入力ブロックm(8バイト)｜状態v0｜v1｜v2｜v3(各8バイト)】";
  const sipRoundNote =
    "SipRoundの内訳: v0+=v1、v1=rol13(v1)XOR v0、v0=rol32(v0)、v2+=v3、v3=rol16(v3)XOR v2、v0+=v3、v3=rol21(v3)XOR v0、v2+=v1、v1=rol17(v1)XOR v2、v2=rol32(v2)";
  const rnd = (): void => {
    v0 = (v0 + v1) & M64;
    v1 = rol64(v1, BigInt(13)) ^ v0;
    v0 = rol64(v0, BigInt(32));
    v2 = (v2 + v3) & M64;
    v3 = rol64(v3, BigInt(16)) ^ v2;
    v0 = (v0 + v3) & M64;
    v3 = rol64(v3, BigInt(21)) ^ v0;
    v2 = (v2 + v1) & M64;
    v1 = rol64(v1, BigInt(17)) ^ v2;
    v2 = rol64(v2, BigInt(32));
  };
  const frames = [
    frame(
      bars(),
      hlRange({}, V0, 35, "comparing"),
      `${layout}段階: 初期化。鍵 00〜0f、入力 00〜0e(${SIPHASH_DATA.length}バイト)で SipHash-2-4 を計算する。初期状態は定数("somepseu"などのASCII由来)に鍵を XOR したもの: v0=${hex64(v0)} v1=${hex64(v1)} v2=${hex64(v2)} v3=${hex64(v3)}。8バイトごとに2ラウンド、仕上げに4ラウンド`,
    ),
  ];
  const absorb = (m: bigint, label: string, detail: boolean): void => {
    mBytes = beBytes64(m);
    v3 ^= m;
    frames.push(
      frame(
        bars(),
        hlRange(hlRange({}, 0, 8, "comparing"), V0 + 27, 8, "pivot"),
        `${layout}段階: ${label}の(1)取り込み。ブロック m=${hex64(m)}(左群)を v3 群に XOR して v3=${hex64(v3)}。次に SipRound を2回回す`,
      ),
    );
    rnd();
    rnd();
    v0 ^= m;
    frames.push(
      frame(
        bars(),
        hlRange(hlRange({}, 0, 8, "swapping"), V0, 8, "pivot"),
        `${layout}段階: ${label}の(2)2ラウンド完了。${detail ? `${sipRoundNote}。` : "加算・回転・XORのSipRoundを2回。"}最後に m を v0 群にも XOR して v0=${hex64(v0)}、v1=${hex64(v1)}、v2=${hex64(v2)}、v3=${hex64(v3)}`,
      ),
    );
  };
  let i = 0;
  while (i + 8 <= SIPHASH_DATA.length) {
    absorb(le64(SIPHASH_DATA, i), `ブロック${i / 8 + 1}(入力${i + 1}〜${i + 8}バイト目)`, i === 0);
    i += 8;
  }
  let last = BigInt(SIPHASH_DATA.length & 0xff) << BigInt(56);
  for (let j = i; j < SIPHASH_DATA.length; j++) last |= BigInt(SIPHASH_DATA[j]) << BigInt((j - i) * 8);
  absorb(last, `最後のブロック(上位バイトに長さ${SIPHASH_DATA.length}、下位に残り${SIPHASH_DATA.length - i}バイト)`, false);
  v2 ^= BigInt("0xff");
  frames.push(
    frame(
      bars(),
      hlRange({}, V0 + 18, 8, "pivot"),
      `${layout}段階: 仕上げの合図。v2 群に 0xff を XOR して v2=${hex64(v2)}。ここから SipRound を4回回す(取り込み時の2回より多いのが「2-4」の4)`,
    ),
  );
  for (let r = 1; r <= 4; r++) {
    rnd();
    frames.push(
      frame(
        bars(),
        hlRange({}, V0, 35, "comparing"),
        `${layout}段階: 仕上げラウンド${r}/4。加算・回転13/16/21/17・XOR・回転32のSipRoundを1回。v0=${hex64(v0)} v1=${hex64(v1)} v2=${hex64(v2)} v3=${hex64(v3)}`,
      ),
    );
  }
  const result = v0 ^ v1 ^ v2 ^ v3;
  frames.push(
    frame(
      bars(),
      hlRange(hlRange({}, 0, 8, "swapping"), V0, 35, "settled"),
      `${layout}結論: v0⊕v1⊕v2⊕v3 = ${hex64(result)}。公式テストベクトル a129ca6149be45e5 と一致する。鍵を知らないと結果を予測できないため、ハッシュ表への攻撃対策に使われる`,
    ),
  );
  return frames;
}

// ===========================================================================
// 線形合同法(LCG): x = (a x + c) mod 2^32
// ===========================================================================

export const LCG_SEED = 1;
export const LCG_COUNT = 16;

export function linearCongruentialGeneratorSteps(): SearchFrame[] {
  let s = LCG_SEED >>> 0;
  const out: number[] = [];
  // 棒は生成済み出力の上位バイト(未生成は0)
  const bars = (): number[] =>
    Array.from({ length: LCG_COUNT }, (_, i) => (out[i] === undefined ? 0 : topByte(out[i])));
  const frames = [
    frame(
      bars(),
      {},
      `シード${LCG_SEED}から線形合同法 x=(1664525x+1013904223) mod 2^32 で${LCG_COUNT}個生成する。棒は出力の上位バイト。乗数と増分は Numerical Recipes で使われた定数で、周期は2^32`,
    ),
  ];
  for (let t = 0; t < LCG_COUNT; t++) {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    out.push(s);
    frames.push(
      frame(
        bars(),
        { [t]: "pivot" },
        `${t + 1}個目: x=${s}(16進 ${hex32(s)}、0〜1に直すと ${(s / 4294967296).toFixed(4)})。掛けて足して下位32ビットを取るだけ`,
      ),
    );
  }
  frames.push(
    frame(
      bars(),
      allHl(LCG_COUNT, "settled"),
      `結論: 最初の${LCG_COUNT}個は ${out.map(hex32).join("・")}。下位ビットの周期が短い(最下位ビットは2周期で交互)ため、使うなら上位ビットを取るのが定石`,
    ),
  );
  return frames;
}

// ===========================================================================
// Lehmer乱数生成器(乗算合同法): x = 48271 x mod (2^31-1)
// ===========================================================================

export const LEHMER_RNG_SEED = 1;
export const LEHMER_RNG_COUNT = 16;

export function lehmerRandomGeneratorSteps(): SearchFrame[] {
  const m = 2147483647;
  let s = LEHMER_RNG_SEED % m;
  if (s === 0) s = 1;
  const out: number[] = [];
  // 棒は出力÷法×255(0〜255に縮尺)
  const bars = (): number[] =>
    Array.from({ length: LEHMER_RNG_COUNT }, (_, i) =>
      out[i] === undefined ? 0 : Math.floor((out[i] / m) * 255),
    );
  const frames = [
    frame(
      bars(),
      {},
      `シード${LEHMER_RNG_SEED}から Lehmer 法 x=48271x mod (2^31-1) で${LEHMER_RNG_COUNT}個生成する。棒は出力÷法を0〜255に縮尺したもの。増分がなく乗算だけ。法が素数で乗数が原始根のため、0でない全状態を巡る周期 2^31-2`,
    ),
  ];
  for (let t = 0; t < LEHMER_RNG_COUNT; t++) {
    s = (48271 * s) % m;
    out.push(s);
    frames.push(
      frame(
        bars(),
        { [t]: "pivot" },
        `${t + 1}個目: x=${s}(0〜1に直すと ${(s / m).toFixed(4)})。48271倍して 2147483647 で割った余りを取る`,
      ),
    );
  }
  frames.push(
    frame(
      bars(),
      allHl(LEHMER_RNG_COUNT, "settled"),
      `結論: 最初の${LEHMER_RNG_COUNT}個は ${out.join("・")}。シード0は永遠に0のままなので禁止。周期は約21億と現代の基準では短く、用途は教育・再現性重視の場面が中心`,
    ),
  );
  return frames;
}

// ===========================================================================
// 遅延フィボナッチ法: x_n = x_{n-24} + x_{n-55} (mod 2^32)
// ===========================================================================

export const LAGGED_SEED = 12345;
export const LAGGED_COUNT = 16;

export function laggedFibonacciGeneratorSteps(): SearchFrame[] {
  // 初期状態55個は線形合同法で作る
  let s = LAGGED_SEED >>> 0;
  const state: number[] = [];
  for (let i = 0; i < 55; i++) {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    state.push(s);
  }
  const out: number[] = [];
  // 棒は状態55個の上位バイト
  const bars = (): number[] => state.map(topByte);
  const frames = [
    frame(
      bars(),
      {},
      `シード${LAGGED_SEED}から遅延フィボナッチ法で${LAGGED_COUNT}個生成する。棒は状態55ワードの上位バイト(初期状態は線形合同法で生成)。新しい値は「24個前と55個前の和 mod 2^32」で、古い値を上書きしていく`,
    ),
  ];
  let idx = 0;
  for (let t = 0; t < LAGGED_COUNT; t++) {
    const j = ((idx - 24) % 55 + 55) % 55;
    const k = ((idx - 55) % 55 + 55) % 55;
    const vj = state[j];
    const vk = state[k];
    const x = (vj + vk) >>> 0;
    state[idx % 55] = x;
    out.push(x);
    frames.push(
      frame(
        bars(),
        { [j]: "comparing", [idx % 55]: "pivot" },
        `${t + 1}個目: 状態[${j}](${hex32(vj)})と状態[${k}](${hex32(vk)})の和 = ${hex32(x)} を状態[${idx % 55}] に上書きして出力。離れた2点を使うことで相関を薄める`,
      ),
    );
    idx++;
  }
  frames.push(
    frame(
      bars(),
      allHl(55, "settled"),
      `結論: 最初の${LAGGED_COUNT}個は ${out.map(hex32).join("・")}。周期は初期状態の条件が揃えば最大でおよそ2^86級と長いが、初期状態の作り方に品質が強く依存し、加算版は統計的欠陥も知られる`,
    ),
  );
  return frames;
}

// ===========================================================================
// sfc64: 64ビット状態3個+カウンタの高速乱数
// ===========================================================================

export const SFC64_SEED = 12345;
export const SFC64_COUNT = 16;

export function sfc64RandomGeneratorSteps(): SearchFrame[] {
  let a = BigInt(SFC64_SEED);
  let b = BigInt(SFC64_SEED);
  let c = BigInt(SFC64_SEED);
  let counter = BigInt(1);
  const next = (): bigint => {
    const tmp = (a + b + counter) & M64;
    counter = (counter + BigInt(1)) & M64;
    a = b ^ (b >> BigInt(11));
    b = (c + ((c << BigInt(3)) & M64)) & M64;
    c = (rol64(c, BigInt(24)) + tmp) & M64;
    return tmp;
  };
  const out: bigint[] = [];
  // 棒: [状態a・b・cの上位バイトとカウンタ値, 区切り, 出力16個の上位バイト(未生成は0)]
  const OUT0 = 5;
  const bars = (): number[] =>
    grouped([
      [topByte64(a), topByte64(b), topByte64(c), Number(counter)],
      Array.from({ length: SFC64_COUNT }, (_, i) => (out[i] === undefined ? 0 : topByte64(out[i]))),
    ]);
  const layout = "【左→右 状態a・b・c(上位バイト)とカウンタ値｜出力16個(上位バイト)】";
  const frames = [
    frame(
      bars(),
      hlRange({}, 0, 4, "comparing"),
      `${layout}段階: 初期化。シード${SFC64_SEED}から sfc64 で${SFC64_COUNT}個生成する。状態は64ビット3個(a・b・c)とカウンタで、a=b=c=シード、カウンタ=1 から始める。出力は a+b+カウンタ で、その後 a=b⊕(b>>11)、b=c+(c<<3)、c=rol24(c)+出力 と更新する。最初の12個は捨てる(ウォームアップ)`,
    ),
  ];
  for (let done = 4; done <= 12; done += 4) {
    let discarded = BigInt(0);
    for (let i = 0; i < 4; i++) discarded = next();
    frames.push(
      frame(
        bars(),
        hlRange({}, 0, 4, "pivot"),
        `${layout}段階: ウォームアップ ${done}/12回。捨てた出力の最後は ${hex64(discarded)}。状態は a=${hex64(a)}、b=${hex64(b)}、c=${hex64(c)}、カウンタ=${counter} で、シードの偏りが状態全体に行き渡っていく。出力群はまだ空`,
      ),
    );
  }
  for (let t = 0; t < SFC64_COUNT; t++) {
    const prevA = a;
    const prevB = b;
    const prevCounter = counter;
    const x = next();
    out.push(x);
    const hl = hlRange({}, 0, 4, "comparing");
    for (let u = 0; u < t; u++) hl[OUT0 + u] = "settled";
    hl[OUT0 + t] = "pivot";
    frames.push(
      frame(
        bars(),
        hl,
        `${layout}段階: 出力${t + 1}/${SFC64_COUNT}個目。出力 = a+b+カウンタ = ${hex64(prevA)}+${hex64(prevB)}+${prevCounter} = ${hex64(x)}(右群の光る棒がその上位バイト)。その後 a=b⊕(b>>11)、b=c+(c<<3)、c=rol24(c)+出力 と更新し、状態群は a=${hex64(a)}、b=${hex64(b)}、c=${hex64(c)}、カウンタ=${counter} になった`,
      ),
    );
  }
  frames.push(
    frame(
      bars(),
      hlRange(hlRange({}, 0, 4, "comparing"), OUT0, SFC64_COUNT, "settled"),
      `${layout}結論: 最初の${SFC64_COUNT}個は ${out.map(hex64).join("・")}。カウンタがあるため周期は最低でも2^64保証され、PractRand などの検定にも通る高速な生成器`,
    ),
  );
  return frames;
}

// ===========================================================================
// レジストリ
// ===========================================================================

export const ZUKAN4_B02_VISUALIZERS: Record<string, () => SearchFrame[]> = {
  "sieve-of-sundaram": sieveOfSundaramSteps,
  "linear-sieve": linearSieveSteps,
  "lehmer-prime-counting": lehmerPrimeCountingSteps,
  "mobius-sieve": mobiusSieveSteps,
  "euler-totient-sieve": eulerTotientSieveSteps,
  "stein-binary-gcd": steinBinaryGcdSteps,
  "rc4-stream-cipher": rc4StreamCipherSteps,
  "chacha20-stream-cipher": chacha20StreamCipherSteps,
  "sha1-hash": sha1HashSteps,
  "md5-hash": md5HashSteps,
  "crc32-checksum": crc32ChecksumSteps,
  "adler32-checksum": adler32ChecksumSteps,
  "fnv-hash": fnvHashSteps,
  "murmurhash3": murmurhash3Steps,
  "xxhash": xxhashSteps,
  "siphash": siphashSteps,
  "linear-congruential-generator": linearCongruentialGeneratorSteps,
  "lehmer-random-generator": lehmerRandomGeneratorSteps,
  "lagged-fibonacci-generator": laggedFibonacciGeneratorSteps,
  "sfc64-random-generator": sfc64RandomGeneratorSteps,
};
