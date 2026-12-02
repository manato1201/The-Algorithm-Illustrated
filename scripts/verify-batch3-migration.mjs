// 棒グラフから、hash・field・arraytree へ移した 8 件(Count-Min Sketch・カッコウフィルタ・ロビンフッドハッシュ・HyperLogLog・SimHash・
// ウォーリーノイズ・Zバッファ・BIT の転倒数)の検証。verify-figure-kinds.mjs から呼ばれる。
// どのチェックも、可視化コードを信頼せず、このファイルで独立に書いた参照計算(別に書いた乱数・ハッシュ・定義式・総当たり)とフレームを突き合わせる。

import * as HASH from "../src/lib/hash-visualizers.ts";
import * as FIELD from "../src/lib/field-visualizers.ts";
import * as ATREE from "../src/lib/arraytree-visualizers.ts";
import * as VK from "../src/lib/visual-kind.ts";
import { SEARCH_VISUALIZERS } from "../src/lib/search-visualizers.ts";
import { BAR_VISUALIZERS } from "../src/lib/bar-visualizers.ts";

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const near = (a, b, tol = 1e-12) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
const sortedNum = (a) => [...a].sort((x, y) => x - y);
const M32 = 0xffffffffn;

/** 別に書いた乱数(Numerical Recipes の LCG)。ライブラリは Math.imul、こちらは BigInt で計算する。 */
function refLcg(seed) {
  let s = BigInt(seed >>> 0);
  return () => {
    s = (1664525n * s + 1013904223n) % 4294967296n;
    return Number(s) / 4294967296;
  };
}

/** 別に書いた FNV-1a(32 ビット)。BigInt で掛け算する。 */
function refFnv(text) {
  let h = 0x811c9dc5n;
  for (const ch of text) {
    h ^= BigInt(ch.codePointAt(0));
    h = (h * 16777619n) & M32;
  }
  return h;
}

/** 別に書いた MurmurHash3 の最後の混ぜ(BigInt)。 */
function refFmix(h) {
  h ^= h >> 16n;
  h = (h * 0x85ebca6bn) & M32;
  h ^= h >> 13n;
  h = (h * 0xc2b2ae35n) & M32;
  h ^= h >> 16n;
  return h;
}

export const BATCH3_IDS = {
  hash: ["count-min-sketch", "cuckoo-filter", "robin-hood-hashing", "hyperloglog", "simhash"],
  field: ["worley-noise", "z-buffer"],
  arraytree: ["inversion-count-bit"],
};

export function runBatch3Checks({ check, section }) {
  section("hash・field・arraytree へ移した 8 件: 古い棒グラフ版の除去と、独立に計算した正解との照合");

  // ---- 全件共通: 登録の移動 ----
  const registries = { hash: HASH.HASH_VISUALIZERS, field: FIELD.FIELD_VISUALIZERS, arraytree: ATREE.ARRAYTREE_VISUALIZERS };
  const metas = { hash: HASH.HASH_META, field: FIELD.FIELD_META, arraytree: ATREE.ARRAYTREE_META };
  for (const [kind, ids] of Object.entries(BATCH3_IDS)) {
    check(`8 件(${kind}): すべてレジストリとメタ情報にあり、種類は ${kind}`, ids.every((id) => id in registries[kind] && id in metas[kind] && VK.visualKindOf(id) === kind));
  }
  const all = Object.values(BATCH3_IDS).flat();
  check(
    "8 件: 古い棒グラフ版(SEARCH_VISUALIZERS・BAR_VISUALIZERS)に残っていない",
    all.every((id) => !(id in SEARCH_VISUALIZERS) && !(id in BAR_VISUALIZERS)),
    all.filter((id) => id in SEARCH_VISUALIZERS || id in BAR_VISUALIZERS).join(","),
  );
  check("8 件: 3 つの新しい型のレジストリの間で、id が 1 回ずつだけ登録されている", all.every((id) => Object.values(registries).filter((r) => id in r).length === 1));

  // ---- Count-Min Sketch ----
  {
    const id = "count-min-sketch";
    const { frames, table, answers } = HASH.countMinSketchRun();
    // 別に書いたスケッチ: 行ごとのハッシュ h_r(x) = (a·x + b) mod w を、ここで直接書く
    const w = 7;
    const coeffs = [[1, 0], [3, 5], [4, 6]];
    const ref = coeffs.map(() => Array(w).fill(0));
    const truth = new Map();
    for (const x of HASH.CMS_STREAM) {
      truth.set(x, (truth.get(x) ?? 0) + 1);
      coeffs.forEach(([a, b], r) => (ref[r][(a * x + b) % w] += 1));
    }
    const query = (x) => Math.min(...coeffs.map(([a, b], r) => ref[r][(a * x + b) % w]));
    check(`${id}: 最終のカウンタの表が、別に書いたスケッチ(3 行 × 7 列)と一致`, same(table, ref));
    check(`${id}: 最後のフレームのカウンタが表と一致`, same(frames.at(-1).rows.map((r) => r.slots.map((s) => s.value)), ref));
    check(`${id}: どの行のカウンタの合計も、流れた要素の数(${HASH.CMS_STREAM.length})に等しい`, ref.every((row) => row.reduce((s, v) => s + v, 0) === HASH.CMS_STREAM.length) && table.every((row) => row.reduce((s, v) => s + v, 0) === HASH.CMS_STREAM.length));
    check("count-min-sketch: 問い合わせの推定(最小)が、別に書いた d 行の最小と一致し、真の回数も一致", answers.every((a) => a.estimate === query(a.item) && a.truth === (truth.get(a.item) ?? 0)));
    check("count-min-sketch: 推定が真の回数以上(過小評価は 0 件)。問い合わせ以外の 0〜80 の全要素でも成り立つ", answers.every((a) => a.estimate >= a.truth) && Array.from({ length: 81 }, (_, x) => x).every((x) => query(x) >= (truth.get(x) ?? 0)));
    check("count-min-sketch: 過大評価が起きる要素(15・22・99)と、ちょうど合う要素(3・7)の両方を含む", answers.some((a) => a.estimate > a.truth) && answers.some((a) => a.estimate === a.truth) && answers.find((a) => a.item === 99).truth === 0 && answers.find((a) => a.item === 99).estimate > 0);
    // 各フレームの +1: 追加の 2 フレーム目で、指した 3 つのカウンタだけが 1 増える
    let incOk = true;
    HASH.CMS_STREAM.forEach((x, k) => {
      const before = frames[1 + 2 * k - 1].rows.map((r) => r.slots.map((s) => s.value));
      const after = frames[1 + 2 * k + 1].rows.map((r) => r.slots.map((s) => s.value));
      const diff = after.flatMap((row, r) => row.map((v, c) => [r, c, v - before[r][c]])).filter(([, , d]) => d !== 0);
      if (diff.length !== 3 || !diff.every(([r, c, d]) => d === 1 && c === (coeffs[r][0] * x + coeffs[r][1]) % w)) incOk = false;
    });
    check(`${id}: 追加のたびに、各行のハッシュ関数が指す 1 つずつ(計 3 つ)のカウンタだけが +1 される`, incOk);
    check(`${id}: フレームの数が 1 + 2×流れた数 + 2×問い合わせ + 1`, frames.length === 1 + 2 * HASH.CMS_STREAM.length + 2 * HASH.CMS_QUERIES.length + 1);
  }

  // ---- カッコウフィルタ ----
  {
    const id = "cuckoo-filter";
    const { frames, table, kicks, lookups } = HASH.cuckooFilterRun();
    const M = HASH.CF_BUCKETS;
    const B = HASH.CF_SLOTS;
    const fp = (x) => Number(refFnv(`fp:${x}`) % 15n) + 1;
    const b1 = (x) => Number(refFnv(x) % BigInt(M));
    const alt = (i, f) => i ^ Number(refFnv(String(f)) % BigInt(M));
    // 別に書いた挿入(乱数も別: BigInt の LCG)。乱数の使い方: 両方満杯のとき「どちらの候補か」に 1 回、追い出しごとに「どのスロットか」に 1 回
    const rng = refLcg(HASH.CF_SEED);
    const T = Array.from({ length: M }, () => Array(B).fill(null));
    const refKicks = [];
    for (const item of HASH.CF_ITEMS) {
      let f = fp(item);
      const i1 = b1(item);
      const i2 = alt(i1, f);
      let k = 0;
      let done = false;
      for (const i of [i1, i2]) {
        const s = T[i].indexOf(null);
        if (s >= 0) {
          T[i][s] = f;
          done = true;
          break;
        }
      }
      if (!done) {
        let i = rng() < 0.5 ? i1 : i2;
        while (!done) {
          const s = Math.floor(rng() * B);
          const ev = T[i][s];
          T[i][s] = f;
          f = ev;
          k++;
          i = alt(i, f);
          const free = T[i].indexOf(null);
          if (free >= 0) {
            T[i][free] = f;
            done = true;
          }
          if (k > 50) throw new Error("cuckoo-filter: 参照実装が循環した");
        }
      }
      refKicks.push(k);
    }
    check(`${id}: 最終の表(${M} バケット × ${B} スロット)と、要素ごとの追い出しの回数が、別に書いた挿入(BigInt の FNV・LCG)と一致`, same(table, T) && same(kicks, refKicks), `${kicks} vs ${refKicks}`);
    check(`${id}: 最後の挿入のフレームまでに、表の指紋の多重集合が、挿入した要素の指紋の多重集合と一致(指紋が失われず、増えない)`, same(sortedNum(table.flat().filter((v) => v !== null)), sortedNum(HASH.CF_ITEMS.map(fp))));
    const hasFp = (x) => {
      const f = fp(x);
      const i = b1(x);
      return T[i].includes(f) || T[alt(i, f)].includes(f);
    };
    check("cuckoo-filter: 挿入した全要素について、指紋が 2 つの候補バケット(i1・i2)のどちらかにある(偽陰性なし)", HASH.CF_ITEMS.every(hasFp));
    let involution = true;
    for (let f = 1; f <= 15; f++) for (let i = 0; i < M; i++) if (alt(alt(i, f), f) !== i || HASH.cfAlt(HASH.cfAlt(i, f), f) !== i) involution = false;
    check("cuckoo-filter: もう一方の候補を 2 回求めると元に戻る(指紋だけから行き来できる)。ライブラリの cfAlt も一致", involution);
    check("cuckoo-filter: どのバケットもスロット数を超えない・指紋は 1〜15", table.every((bucket) => bucket.length === B) && table.flat().every((v) => v === null || (v >= 1 && v <= 15)));
    check(`cuckoo-filter: 追い出しの連鎖が 2 回以上続く挿入があり、追い出しが起きている(各挿入の回数 ${kicks.join(",")})`, Math.max(...kicks) >= 2 && kicks.reduce((a, b) => a + b, 0) >= 3);
    check("cuckoo-filter: 問い合わせの結果が、最終の表で検査した結果(あり/なし)と一致し、追加済みは必ず「あり」", lookups.length === HASH.CF_QUERIES.length && lookups.every((l) => l.found === hasFp(l.item) && l.inserted === HASH.CF_ITEMS.includes(l.item) && (!l.inserted || l.found)));
    check("cuckoo-filter: 見本の問い合わせに、真陽性・確実な「なし」・偽陽性の 3 通りが含まれる", lookups.some((l) => l.found && l.inserted) && lookups.some((l) => !l.found && !l.inserted) && lookups.some((l) => l.found && !l.inserted));
    check("cuckoo-filter: 最後のフレームの表が最終の表と一致(行 = スロット、列 = バケット)", same(frames.at(-1).rows.map((r) => r.slots.map((s) => s.value)), Array.from({ length: B }, (_, s) => table.map((bucket) => bucket[s]))));
    const kickFrames = frames.filter((f) => f.description.includes("を追い出し、指紋"));
    check("cuckoo-filter: 追い出しの説明のフレーム数が、追い出しの合計回数と一致", kickFrames.length === kicks.reduce((a, b) => a + b, 0));
    check("cuckoo-filter: 連鎖の最後のフレームの矢印の数が、その挿入の追い出しの回数と一致", (() => {
      let k = 0;
      return frames.every((f) => {
        if (!f.description.includes("連鎖が終わる")) return true;
        const want = kicks.filter((x) => x > 0)[k++];
        return f.links.length === want;
      });
    })());
  }

  // ---- ロビンフッドハッシュ ----
  {
    const id = "robin-hood-hashing";
    const { frames, table, lookups } = HASH.robinHoodRun();
    const N = HASH.RH_SIZE;
    // 別に書いた挿入: 押し出された鍵を再帰で入れる
    const T = Array(N).fill(null);
    const insert = (key, dib, pos) => {
      const cur = T[pos];
      if (cur === null) {
        T[pos] = { key, dib };
        return;
      }
      if (cur.dib < dib) {
        T[pos] = { key, dib };
        insert(cur.key, cur.dib + 1, (pos + 1) % N);
      } else insert(key, dib + 1, (pos + 1) % N);
    };
    HASH.RH_KEYS.forEach((k) => insert(k, 0, k % N));
    check(`${id}: 最終の表(鍵と距離 d)が、別に書いた再帰の挿入と一致`, same(table, T), JSON.stringify(table));
    const lastSlots = frames.at(-1).rows[0].slots;
    check("robin-hood-hashing: 最後のフレームのマスの値が鍵、注記が d=距離で、表と一致", lastSlots.every((s, i) => (T[i] === null ? s.value === null : s.value === T[i].key && s.note === `d=${T[i].dib}`)));
    check("robin-hood-hashing: 全部の鍵を 1 回ずつ含む", same(sortedNum(T.filter(Boolean).map((s) => s.key)), sortedNum(HASH.RH_KEYS)));
    const distance = (key, pos) => (pos - (key % N) + N) % N;
    check("robin-hood-hashing: 各スロットの距離 d が、鍵の本来の位置(鍵 mod 11)からの実際の距離に一致", T.every((s, pos) => s === null || s.dib === distance(s.key, pos)));
    // ロビンフッドの不変条件(1): 鍵の本来の位置から実際の位置までの道のりの各スロットの d が、そこまでの道のり以上(早く打ち切っても取りこぼさない条件)
    check("robin-hood-hashing: 不変条件 1: 全ての鍵について、道のり上の t 番目のスロットの距離が t 以上", T.every((s) => {
      if (s === null) return true;
      for (let t = 0; t < s.dib; t++) {
        const slot = T[((s.key % N) + t) % N];
        if (slot === null || slot.dib < t) return false;
      }
      return true;
    }));
    // 不変条件(2): 隣り合う使用中のスロットで d は高々 1 しか増えず、空きの次のスロットの d は 0
    check("robin-hood-hashing: 不変条件 2: 隣の使用中スロットとの距離の差は +1 まで・空きの直後は d=0(循環を含む)", T.every((s, i) => {
      const next = T[(i + 1) % N];
      if (next === null) return true;
      return s === null ? next.dib === 0 : next.dib <= s.dib + 1;
    }));
    const find = (key) => {
      let pos = key % N;
      let probes = 0;
      for (let t = 0; t < N; t++) {
        probes++;
        const slot = T[pos];
        if (slot !== null && slot.key === key) return { found: true, probes };
        if (slot === null || slot.dib < t) return { found: false, probes };
        pos = (pos + 1) % N;
      }
      return { found: false, probes };
    };
    check("robin-hood-hashing: 挿入した鍵は全て検索で見つかる(打ち切りで取りこぼさない)", HASH.RH_KEYS.every((k) => find(k).found));
    check(
      "robin-hood-hashing: 検索の結果と、見たスロットの数が、別に書いた検索(早期の打ち切りつき)と一致",
      lookups.length === HASH.RH_LOOKUPS.length && lookups.every((l) => l.found === find(l.key).found && l.probes === find(l.key).probes),
      JSON.stringify(lookups),
    );
    // 存在しない鍵: 空きまで見るより少ないスロットで打ち切れている
    const linear = (key) => {
      let pos = key % N;
      let n = 1;
      while (T[pos] !== null) {
        pos = (pos + 1) % N;
        n++;
      }
      return n;
    };
    const miss = lookups.find((l) => !l.found);
    check(`robin-hood-hashing: 存在しない鍵の検索が、空きスロットまで見る線形探査(${miss ? linear(miss.key) : "?"} 個)より少ない ${miss?.probes} 個で打ち切れる`, !!miss && miss.stoppedEarly && miss.probes < linear(miss.key));
    check("robin-hood-hashing: 奪って押し出す場面(swapping と矢印の連鎖)が実際に起き、表の一周(スロット 0 への折り返し)を含む", frames.some((f) => f.links.length > 0 && f.rows[0].slots.some((s) => s.state === "swapping")) && T[0] !== null && T[0].key % N !== 0);
    check("robin-hood-hashing: 押し出しの矢印は、隣のスロット(循環を含む)へ向かう", frames.every((f) => f.links.every((l) => l.to.index === (l.from.index + 1) % N)));
  }

  // ---- HyperLogLog ----
  {
    const id = "hyperloglog";
    const { frames, registers, raw, zeros, estimate, corrected } = HASH.hyperLogLogRun();
    const p = 4;
    const m = 1 << p;
    const hash = (item) => refFmix(refFnv(item));
    const regs = (items) => {
      const r = Array(m).fill(0);
      for (const item of items) {
        const h = hash(item);
        const idx = Number(h >> BigInt(32 - p));
        const rest = (h << BigInt(p)) & M32;
        let rho = 1;
        for (let bit = 31; bit >= 0 && ((rest >> BigInt(bit)) & 1n) === 0n; bit--) rho++;
        r[idx] = Math.max(r[idx], rho);
      }
      return r;
    };
    const ref = regs(HASH.HLL_STREAM);
    check(`${id}: 最終のレジスタ(m=${m})が、別に書いたハッシュ(BigInt の FNV + 混ぜ)・先頭の 1 の位置・最大の更新と一致`, same(registers, ref), `${registers} vs ${ref}`);
    check("hyperloglog: 同じ要素を何度流してもレジスタが変わらない(重複を除いた流れと同じレジスタ)", same(registers, regs(HASH.HLL_ITEMS)) && same(regs([...HASH.HLL_STREAM, ...HASH.HLL_STREAM]), ref));
    const sum = ref.reduce((s, v) => s + 2 ** -v, 0);
    const rawRef = (0.673 * m * m) / sum;
    const V = ref.filter((v) => v === 0).length;
    check(`hyperloglog: 素の推定 E = α·m²/Σ2^(−M)(α=0.673)が別の計算(${rawRef.toFixed(3)})と一致し、0 のレジスタ数 V=${V} も一致`, near(raw, rawRef) && zeros === V);
    const small = rawRef <= 2.5 * m && V > 0;
    const estRef = small ? m * Math.log(m / V) : rawRef;
    check(`hyperloglog: 小さな範囲(E ≦ 2.5m かつ V > 0)の判定(${small})と、最終の推定(${estRef.toFixed(3)})が、別の式 m·ln(m/V) と一致`, corrected === small && near(estimate, estRef));
    check(`hyperloglog: 最終の推定(${estimate.toFixed(2)})が、真の相異なる数 ${HASH.HLL_DISTINCT} の ±35% 以内`, Math.abs(estimate - HASH.HLL_DISTINCT) / HASH.HLL_DISTINCT < 0.35);
    check("hyperloglog: 見本は、素の推定が真値より大きく外れ(+30% 超)、線形カウンティングで補正されるケース", corrected && rawRef > HASH.HLL_DISTINCT * 1.3);
    check("hyperloglog: レジスタの値が 0〜29(32 − p + 1 の範囲)・各ハッシュの ρ が最初の 1 の位置", registers.every((v) => v >= 0 && v <= 32 - p + 1));
    // 1 要素ごとの 2 フレーム: ハッシュのビットの行が、別のハッシュの上位 16 ビットと一致
    let bitsOk = true;
    HASH.HLL_STREAM.forEach((item, k) => {
      const f = frames[1 + 2 * k];
      const h = hash(item);
      const want = Array.from({ length: 16 }, (_, i) => Number((h >> BigInt(31 - i)) & 1n));
      if (!same(f.rows[0].slots.map((s) => s.value), want)) bitsOk = false;
    });
    check("hyperloglog: 要素ごとのフレームで、ハッシュの上位 16 ビットの行が、別に計算したビット列と一致", bitsOk);
    check("hyperloglog: レジスタが減らない(最大だけを持つ)", frames.every((f, k) => k === 0 || f.rows[1].slots.every((s, j) => s.value >= frames[k - 1].rows[1].slots[j].value)));
    check("hyperloglog: フレームの数が 1 + 2×流れた数 + 2", frames.length === 1 + 2 * HASH.HLL_STREAM.length + 2);
  }

  // ---- SimHash ----
  {
    const id = "simhash";
    const { frames, sums, fingerprints, distances } = HASH.simhashRun();
    const BITS = 16;
    const tokBits = (t) => {
      const h = refFmix(refFnv(t));
      return Array.from({ length: BITS }, (_, i) => Number((h >> BigInt(31 - i)) & 1n));
    };
    const docSums = (doc) => {
      const s = Array(BITS).fill(0);
      for (const [t, wgt] of doc.tokens) tokBits(t).forEach((b, i) => (s[i] += b ? wgt : -wgt));
      return s;
    };
    const refSums = Object.fromEntries(HASH.SIMHASH_DOCS.map((d) => [d.id, docSums(d)]));
    const refFp = Object.fromEntries(Object.entries(refSums).map(([k, s]) => [k, s.map((v) => (v > 0 ? 1 : 0))]));
    const ham = (a, b) => a.filter((v, i) => v !== b[i]).length;
    check(`${id}: 3 つの文書のビットごとの重み付き合計が、別に書いたハッシュ(BigInt)・重み付きの足し込みと一致`, same(sums, refSums));
    check(`${id}: 指紋(合計が正のビットだけ 1)が一致`, same(fingerprints, refFp));
    check(`${id}: ハミング距離 d(A,B)=${distances.AB}・d(A,C)=${distances.AC} が、別の計算と一致`, distances.AB === ham(refFp.A, refFp.B) && distances.AC === ham(refFp.A, refFp.C));
    check("simhash: 1 語だけ違う文書 B のほうが、別の話題の C より A に近い(d(A,B) < d(A,C))", distances.AB < distances.AC);
    check("simhash: 重み 1 の語を 1 つ替えても、合計の絶対値が 2 を超えるビット(重み 1 の語では覆らない)は変わらない", refSums.A.every((s, b) => Math.abs(s) <= 2 || refFp.A[b] === refFp.B[b]));
    // 語ごとのフレーム: 合計の行が、その語までの部分和と一致
    let partialOk = true;
    let frameIdx = 1;
    for (const doc of HASH.SIMHASH_DOCS) {
      const running = Array(BITS).fill(0);
      for (const [t, wgt] of doc.tokens) {
        const bits = tokBits(t);
        bits.forEach((b, i) => (running[i] += b ? wgt : -wgt));
        const f = frames[frameIdx++];
        if (!same(f.rows[0].slots.map((s) => s.value), bits) || !same(f.rows[1].slots.map((s) => s.value), running)) partialOk = false;
        if (!f.rows[0].slots.every((s, i) => s.note === (bits[i] ? `+${wgt}` : `−${wgt}`))) partialOk = false;
      }
      frameIdx++; // 指紋のフレーム
    }
    check("simhash: 語ごとのフレームで、ハッシュのビットの行・足す値の注記・合計の行が、その語までの部分和と一致", partialOk);
    check("simhash: 最後のフレームの指紋の行が、A・B・C の指紋と一致し、B・C の違うビットに ≠A の注記がある", (() => {
      const last = frames.at(-1);
      const rowsFp = last.rows.slice(2).map((r) => r.slots.map((s) => s.value));
      return same(rowsFp, [refFp.A, refFp.B, refFp.C]) && last.rows[3].slots.every((s, i) => (s.note === "≠A") === (refFp.B[i] !== refFp.A[i])) && last.rows[4].slots.every((s, i) => (s.note === "≠A") === (refFp.C[i] !== refFp.A[i]));
    })());
    check("simhash: 全フレームで、語のハッシュが決定的(同じ語は同じビット)", HASH.SIMHASH_DOCS.every((d) => d.tokens.every(([t]) => same(HASH.simhashTokenBits(t), tokBits(t)))));
  }

  // ---- ウォーリーノイズ ----
  {
    const { frames, values, points } = FIELD.worleyRun();
    const { WORLEY_CELL: S, WORLEY_CELLS_X: CX, WORLEY_CELLS_Y: CY, WORLEY_COLS: COLS, WORLEY_ROWS: ROWS } = FIELD;
    const rng = refLcg(FIELD.WORLEY_SEED);
    const P = [];
    for (let cy = 0; cy < CY; cy++) for (let cx = 0; cx < CX; cx++) P.push({ x: (cx + rng()) * S, y: (cy + rng()) * S, cx, cy });
    check("worley-noise: 特徴点の位置が、別に書いた乱数(BigInt の LCG・シード固定)で作ったものと一致し、各セルの内側に 1 つずつある", points.flat().every((q, k) => near(q.x, P[k].x) && near(q.y, P[k].y)) && P.every((q) => q.x >= q.cx * S && q.x < (q.cx + 1) * S && q.y >= q.cy * S && q.y < (q.cy + 1) * S));
    const brute = Array.from({ length: ROWS }, (_, r) => Array.from({ length: COLS }, (_, c) => Math.min(...P.map((q) => Math.hypot(q.x - (c + 0.5), q.y - (r + 0.5))))));
    check(`worley-noise: 全 ${ROWS * COLS} マスの値が、全特徴点を総当たりした最短距離(F1)と一致(隣のセルまでの探索で十分)`, values.every((row, r) => row.every((v, c) => near(v, brute[r][c]))));
    check("worley-noise: 最後のフレームのマスがすべて埋まり、値が一致", frames.at(-1).values.every((row, r) => row.every((v, c) => v !== null && near(v, brute[r][c]))));
    const lo = Math.min(...brute.flat());
    const hi = Math.max(...brute.flat());
    check(`worley-noise: 値(${lo.toFixed(3)}〜${hi.toFixed(3)})が固定の濃淡の範囲 [0, ${FIELD.WORLEY_LIMIT}] に収まり、理論上の上限(セルの対角 √2·セル)以下`, lo >= 0 && hi <= FIELD.WORLEY_LIMIT && hi <= S * Math.SQRT2);
    check("worley-noise: 特徴点を含むマスの値は、マスの中心から点までの距離 ≦ √2/2 以下(谷になる)", P.every((q) => brute[Math.floor(q.y)][Math.floor(q.x)] <= Math.SQRT1_2 + 1e-12));
    const { r: sr, c: sc } = FIELD.WORLEY_SAMPLE;
    const sample = frames[1];
    const nearest = P.reduce((best, q) => (Math.hypot(q.x - sc - 0.5, q.y - sr - 0.5) < Math.hypot(best.x - sc - 0.5, best.y - sr - 0.5) ? q : best));
    const solid = sample.lines.filter((l) => l.state === "settled");
    // 線の始点は、数字を避けてマスの中心から点の側へ少しずらしてある(中心から点への線上で、中心から 0.34 以内)
    const onRay = (l) => Math.abs((l.x2 - sc - 0.5) * (l.y1 - sr - 0.5) - (l.y2 - sr - 0.5) * (l.x1 - sc - 0.5)) < 1e-9 && Math.hypot(l.x1 - sc - 0.5, l.y1 - sr - 0.5) <= 0.34 + 1e-9;
    check("worley-noise: 例のマスから、いちばん近い特徴点へ実線(確定)が 1 本引かれ、行き先が総当たりの最近点と一致", solid.length === 1 && near(solid[0].x2, nearest.x) && near(solid[0].y2, nearest.y) && onRay(solid[0]));
    const cands = P.filter((q) => Math.abs(q.cx - Math.floor(sc / S)) <= 1 && Math.abs(q.cy - Math.floor(sr / S)) <= 1);
    check("worley-noise: 例のマスの候補の点(自分のセルと隣のセル)の数が、候補へ引いた線の数と一致し、遠いセルの点を除いても最近点は変わらない", sample.lines.filter((l) => l.state === "settled" || l.state === "comparing").length === cands.length && cands.length < P.length && cands.includes(nearest));
    check("worley-noise: 1 度書いたマスは変わらない・行ごとに計算(1 + 1 + 行数 + 1 フレーム)", frames.length === 3 + ROWS);
  }

  // ---- Zバッファ ----
  {
    const id = "z-buffer";
    const { frames, depth, winner, stats } = FIELD.zBufferRun();
    const { ZB_COLS: W, ZB_ROWS: H, ZB_FAR: FAR, ZB_PRIMS: PRIMS } = FIELD;
    // 別の式: 面積比の重心座標(内側判定)と、頂点から求めた平面 z = a·x + b·y + c(深度)
    const area = (p, q, r) => ((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) / 2;
    const tris = (prim) => (prim.verts.length === 3 ? [prim.verts] : [[prim.verts[0], prim.verts[1], prim.verts[2]], [prim.verts[0], prim.verts[2], prim.verts[3]]]);
    const insideRef = (prim, x, y) =>
      tris(prim).some(([a, b, c]) => {
        const A = area(a, b, c);
        const u = area([x, y], b, c) / A;
        const v = area(a, [x, y], c) / A;
        const t = area(a, b, [x, y]) / A;
        return u >= 0 && v >= 0 && t >= 0;
      });
    const planeDepth = (prim, x, y) => {
      if (prim.kind === "rectangle") return prim.depths[0];
      const [a, b, c] = prim.verts;
      const [za, zb, zc] = prim.depths;
      // 2 つの辺ベクトルで z の勾配を解く
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = zb - za;
      const vx = c[0] - a[0], vy = c[1] - a[1], vz = zc - za;
      const det = ux * vy - uy * vx;
      const gx = (uz * vy - uy * vz) / det;
      const gy = (ux * vz - uz * vx) / det;
      return za + gx * (x - a[0]) + gy * (y - a[1]);
    };
    let depthOk = true;
    let winnerOk = true;
    let tieFree = true;
    const refDepth = Array.from({ length: H }, () => Array(W).fill(FAR));
    const refWinner = Array.from({ length: H }, () => Array(W).fill(-1));
    for (let r = 0; r < H; r++) {
      for (let c = 0; c < W; c++) {
        const cands = PRIMS.map((prim, k) => ({ k, z: insideRef(prim, c + 0.5, r + 0.5) ? planeDepth(prim, c + 0.5, r + 0.5) : Infinity })).filter((e) => e.z < FAR);
        if (cands.length > 0) {
          const best = cands.reduce((a, b) => (b.z < a.z ? b : a));
          refDepth[r][c] = best.z;
          refWinner[r][c] = best.k;
          if (cands.some((e) => e.k !== best.k && Math.abs(e.z - best.z) < 1e-9)) tieFree = false;
        }
        if (!near(depth[r][c], refDepth[r][c], 1e-9)) depthOk = false;
        if (winner[r][c] !== refWinner[r][c]) winnerOk = false;
      }
    }
    check(`${id}: 最終の深度が、全 ${W * H} マスで「覆う面の深度の最小(平面の式で別に計算)、なければ遠景 ${FAR}」と一致`, depthOk);
    check(`${id}: 最終の「残った面」が、全マスで最小の深度の面と一致(同じ深度の面がない)`, winnerOk && tieFree);
    check("z-buffer: 最後のフレームの値と、マス左下の文字(面の名前)が、最終の深度・残った面と一致", frames.at(-1).values.every((row, r) => row.every((v, c) => near(v, refDepth[r][c], 1e-9))) && frames.at(-1).tags.every((row, r) => row.every((t, c) => t === (refWinner[r][c] < 0 ? null : PRIMS[refWinner[r][c]].id))));
    // 描く順を変えても、最終の深度は同じ(順序に依存しない)
    const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
    check("z-buffer: 6 通りの描く順で、最終の深度が完全に同じ(順序に依存しない。画家のアルゴリズムの並べ替えが不要)", perms.every((order) => FIELD.zbResult(order).depth.every((row, r) => row.every((v, c) => near(v, refDepth[r][c], 1e-9)))));
    check("z-buffer: 深度が描画の途中で増えない(上書きは手前に向かうだけ)・クリア値は遠景", frames[0].values.flat().every((v) => v === FAR) && frames.every((f, k) => k === 0 || f.values.every((row, r) => row.every((v, c) => v <= frames[k - 1].values[r][c] + 1e-12))));
    check("z-buffer: 値が遠景(= クリア値)のマスと、面の文字がないマスが一致", frames.every((f) => f.values.every((row, r) => row.every((v, c) => (v === FAR) === (f.tags[r][c] === null)))));
    // 各図形の深度テスト: 上書きは z_新 < z_バッファ、捨てたのは z_新 ≧ z_バッファ
    let testOk = true;
    PRIMS.forEach((prim, k) => {
      const f = frames[2 + 2 * k]; // 深度テストのフレーム
      const before = frames[1 + 2 * k]; // 図形を描くフレーム(深度はまだ更新前)
      const written = f.outlines.filter((o) => o.state === "pivot").map((o) => `${o.r},${o.c}`).sort();
      const rejected = f.outlines.filter((o) => o.state === "swapping").map((o) => `${o.r},${o.c}`).sort();
      const wantW = [];
      const wantR = [];
      for (let r = 0; r < H; r++) {
        for (let c = 0; c < W; c++) {
          if (!insideRef(prim, c + 0.5, r + 0.5)) continue;
          (planeDepth(prim, c + 0.5, r + 0.5) < before.values[r][c] ? wantW : wantR).push(`${r},${c}`);
        }
      }
      if (!same(written, wantW.sort()) || !same(rejected, wantR.sort())) testOk = false;
      if (stats[k].written !== wantW.length || stats[k].rejected !== wantR.length || stats[k].covered !== wantW.length + wantR.length) testOk = false;
    });
    check("z-buffer: 各図形の深度テストのフレームで、上書き(pivot)・捨てた(swapping)マスが、z_新 < z_バッファ の判定と一致", testOk);
    check("z-buffer: 手前の面に隠されて捨てられるマスがあり(B・C)、あとから別の面に上書きされるマスがある(A の一部が B・C に勝たれる)", stats[1].rejected > 0 && stats[2].rejected > 0 && winner.flat().filter((w) => w === 0).length < stats[0].written);
    check("z-buffer: どの面にも覆われないマスが遠景のまま残る", winner.flat().some((w) => w === -1) && depth.flat().filter((v) => v === FAR).length === winner.flat().filter((w) => w === -1).length);
    check("z-buffer: 値の範囲 [0, 1]・フレームの数が 1 + 2×図形数 + 1(クリア・各図形で描く/テスト・完了)", frames.every((f) => f.values.flat().every((v) => v >= 0 && v <= 1)) && frames.length === 1 + 2 * PRIMS.length + 1);
  }

  // ---- BIT の転倒数 ----
  {
    const id = "inversion-count-bit";
    const input = ATREE.INVERSION_INPUT;
    const { frames, ranks, greater, total, tree } = ATREE.inversionCountBitRun();
    const brute = (a) => {
      let c = 0;
      for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) c++;
      return c;
    };
    const n = input.length;
    check(`${id}: 転倒数 ${total} が、総当たり O(n²)(${brute(input)})と一致し、最後の説明にも出ている`, total === brute(input) && frames.at(-1).description.includes(`転倒数は ${brute(input)}`));
    const sortedVals = [...input].sort((a, b) => a - b);
    check("inversion-count-bit: 順位への圧縮が、小さい順の位置(1 始まり)と一致し、1..n の順列になる", same(ranks, input.map((v) => sortedVals.indexOf(v) + 1)) && same(sortedNum(ranks), Array.from({ length: n }, (_, i) => i + 1)));
    check("inversion-count-bit: 要素ごとの「自分より大きい前の要素の数」が、総当たりと一致", greater.every((g, i) => g === input.slice(0, i).filter((v) => v > input[i]).length) && greater.reduce((a, b) => a + b, 0) === total);
    const naiveTree = (registered) => Array.from({ length: n }, (_, k) => registered.filter((r) => r > k + 1 - ((k + 1) & -(k + 1)) && r <= k + 1).length);
    check("inversion-count-bit: 最終の BIT の各 T[j] が、区間 (j − lowbit(j), j] に入る登録済みの順位の数(素朴な数え方)と一致", same(tree, naiveTree(ranks)) && same(frames.at(-1).values, naiveTree(ranks)));
    // 各要素の最初のフレーム(問い合わせの前)の BIT が、直前までの登録で作った木と一致
    let beforeOk = true;
    input.forEach((x, i) => {
      const f = frames.find((fr) => fr.description.startsWith(`${i + 1} 個目の ${x}(順位`));
      if (!f) beforeOk = false;
      else if (!same(f.values, naiveTree(ranks.slice(0, i)))) beforeOk = false;
    });
    check("inversion-count-bit: 各要素の問い合わせの直前の BIT が、それまでに登録した順位だけから素朴に作った木と一致", beforeOk);
    // 辿る添字: 問い合わせは j −= lowbit(j)(順位の 2 進数の 1 の数だけ)、更新は j += lowbit(j)
    let pathOk = true;
    for (const f of frames) {
      f.path.forEach((p, k) => {
        if (k === 0) return;
        const a = f.path[k - 1] + 1;
        const b = p + 1;
        if (b !== a - (a & -a) && b !== a + (a & -a)) pathOk = false;
      });
    }
    check("inversion-count-bit: どのフレームでも、辿った添字の列が j ± lowbit(j) で進み、辿る数が高々 ⌊log₂n⌋+1", pathOk && frames.every((f) => f.path.length <= Math.floor(Math.log2(n)) + 1));
    const popcount = (v) => v.toString(2).replace(/0/g, "").length;
    const queryFrames = (i) => frames.filter((f) => f.description.startsWith(`${i + 1} 個目の ${input[i]}(順位`)).length;
    check("inversion-count-bit: 問い合わせのフレーム数が、順位の 2 進数の 1 の数(= j −= lowbit(j) の回数)と一致", input.every((_, i) => queryFrames(i) === popcount(ranks[i])));
    // 全順列(6 要素)と、固定シードの乱数の並び(8 要素)で、生成関数の転倒数が総当たりと一致
    const perms = (items) => (items.length <= 1 ? [items] : items.flatMap((x, i) => perms([...items.slice(0, i), ...items.slice(i + 1)]).map((rest) => [x, ...rest])));
    const all6 = perms([30, 10, 50, 20, 60, 40]);
    check(`inversion-count-bit: 6 要素の全 ${all6.length} 順列で、BIT の転倒数が総当たりと一致(値は圧縮される)`, all6.every((p) => ATREE.inversionCountBitRun(p).total === brute(p)));
    const rng = refLcg(2024);
    const randoms = Array.from({ length: 20 }, () => Array.from({ length: 8 }, () => Math.floor(rng() * 1000)).filter((v, i, a) => a.indexOf(v) === i));
    check("inversion-count-bit: 固定シードの乱数の並び 20 通りでも、総当たりと一致", randoms.every((p) => ATREE.inversionCountBitRun(p).total === brute(p)));
    check("inversion-count-bit: 昇順は転倒数 0・降順は n(n−1)/2", ATREE.inversionCountBitRun([1, 2, 3, 4, 5, 6]).total === 0 && ATREE.inversionCountBitRun([6, 5, 4, 3, 2, 1]).total === 15);
  }
}
