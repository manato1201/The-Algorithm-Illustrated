// bar-1バッチ(21件)の検証。可視化コードを信頼せず、このファイルで独立に書いた
// 参照計算・総当たり・既知の正解値・不変条件と、最終フレームや説明文中の数値を突き合わせる。
// 入力定数だけは担当ファイルから import して共有する(計算は共有しない)。

import * as B from "../src/lib/more-bar-1-visualizers.ts";

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sorted = (a) => [...a].sort((x, y) => x - y);
const isPermutation = (a, b) => same(sorted(a), sorted(b));

export function runMoreBar1Checks({ check, section, checkWellFormed }) {
  section("bar-1(21件): 構造・決定性");
  const reg = B.MORE_BAR_1_VISUALIZERS;
  const ids = Object.keys(reg);
  check("bar-1: 登録が21件", ids.length === 21, `got ${ids.length}`);
  for (const id of ids) {
    const frames = reg[id]();
    checkWellFormed(id, frames);
    check(
      `${id}: フレーム数が5〜120で、2回生成して一致(決定性)`,
      frames.length >= 5 && frames.length <= 120 && same(frames, reg[id]()),
      `frames=${frames.length}`,
    );
    const len = frames[0].array.length;
    const colors = new Set(["idle", "comparing", "swapping", "pivot", "settled"]);
    check(
      `${id}: 全フレームで配列長が一定・非負有限・highlightが範囲内`,
      frames.every(
        (f) =>
          f.array.length === len &&
          f.array.every((v) => Number.isFinite(v) && v >= 0) &&
          Object.entries(f.highlight).every(
            ([i, c]) => Number(i) >= 0 && Number(i) < len && colors.has(c),
          ) &&
          typeof f.description === "string" &&
          f.description.length > 0,
      ),
    );
  }
  const last = (id) => reg[id]().at(-1);

  section("bar-1: ビットセット・座標圧縮・半分全列挙・二次元累積和");
  {
    // ビットセット: 全部分集合の総当たりで到達可能な合計を求める
    const reachable = new Set([0]);
    for (let mask = 0; mask < 1 << B.BITSET_COINS.length; mask++) {
      let sum = 0;
      B.BITSET_COINS.forEach((c, i) => {
        if (mask & (1 << i)) sum += c;
      });
      if (sum <= B.BITSET_LIMIT) reachable.add(sum);
    }
    const expected = Array.from({ length: B.BITSET_LIMIT + 1 }, (_, i) =>
      reachable.has(i) ? 1 : 0,
    );
    check(
      "bitset: 最終ビット列が総当たりの到達可能集合と一致",
      same(last("bitset-optimization-competitive-programming").array, expected),
    );
    const frames = reg["bitset-optimization-competitive-programming"]();
    check(
      "bitset: ビットは単調に増えるだけ(OR合成の不変条件)",
      frames.every((f, i) => i === 0 || f.array.every((v, j) => v >= frames[i - 1].array[j])),
    );
  }
  {
    const uniq = [...new Set(B.COORD_INPUT)].sort((a, b) => a - b);
    const expected = B.COORD_INPUT.map((v) => uniq.indexOf(v));
    const got = last("coordinate-compression").array;
    check("coordinate-compression: 最終順位が独立計算と一致", same(got, expected));
    check(
      "coordinate-compression: 大小関係と等号が保存され、逆引きで元に戻る",
      B.COORD_INPUT.every((v, i) =>
        B.COORD_INPUT.every(
          (w, j) => Math.sign(v - w) === Math.sign(got[i] - got[j]) && uniq[got[i]] === v,
        ),
      ),
    );
  }
  {
    // 半分全列挙: 全部分集合の総当たりで最良値を求める
    let best = -1;
    for (let mask = 0; mask < 1 << B.MITM_NUMBERS.length; mask++) {
      let sum = 0;
      B.MITM_NUMBERS.forEach((v, i) => {
        if (mask & (1 << i)) sum += v;
      });
      if (sum <= B.MITM_LIMIT && sum > best) best = sum;
    }
    const desc = last("meet-in-the-middle").description;
    const m = desc.match(/最良の合計は (\d+)/);
    const chosen = desc.match(/選ぶのは \{([^}]*)\}/)[1].split(",").map((s) => Number(s.trim()));
    check(
      "meet-in-the-middle: 最良値が総当たりと一致し、選んだ要素の和も一致",
      m !== null && Number(m[1]) === best && chosen.reduce((a, b) => a + b, 0) === best,
      `best=${best} desc=${desc.slice(0, 60)}`,
    );
    const half = Math.floor(B.MITM_NUMBERS.length / 2);
    const right = B.MITM_NUMBERS.slice(half);
    const rightSums = [];
    for (let mask = 0; mask < 1 << right.length; mask++) {
      let sum = 0;
      right.forEach((v, i) => {
        if (mask & (1 << i)) sum += v;
      });
      rightSums.push(sum);
    }
    check(
      "meet-in-the-middle: 棒が後半の部分集合和のソート済み列と一致",
      same(last("meet-in-the-middle").array, sorted(rightSums)),
    );
  }
  {
    const grid = B.PREFIX2D_GRID;
    const rows = grid.length;
    const cols = grid[0].length;
    // S[i][j] を定義どおり左上矩形の直接和で求める
    const expected = [];
    for (let i = 0; i <= rows; i++) {
      for (let j = 0; j <= cols; j++) {
        let sum = 0;
        for (let r = 0; r < i; r++) for (let c = 0; c < j; c++) sum += grid[r][c];
        expected.push(sum);
      }
    }
    check(
      "two-dimensional-prefix-sum: 最終テーブルが定義どおりの直接和と一致",
      same(last("two-dimensional-prefix-sum").array, expected),
    );
    const answers = B.PREFIX2D_QUERIES.map(([r1, c1, r2, c2]) => {
      let sum = 0;
      for (let r = r1; r < r2; r++) for (let c = c1; c < c2; c++) sum += grid[r][c];
      return sum;
    });
    check(
      "two-dimensional-prefix-sum: クエリの答えが矩形の直接和と一致",
      last("two-dimensional-prefix-sum").description.includes(`答えは ${answers.join("・")}`),
      `answers=${answers}`,
    );
  }

  section("bar-1: 探索・選択・ソート系");
  {
    // DC3: 接尾辞を素朴にソートしたものと比較
    const text = B.DC3_TEXT;
    const naive = Array.from({ length: text.length + 1 }, (_, i) => i).sort((x, y) => {
      const sx = x >= text.length ? "$" : `${text.slice(x)}$`;
      const sy = y >= text.length ? "$" : `${text.slice(y)}$`;
      return sx < sy ? -1 : sx > sy ? 1 : 0;
    });
    check(
      "dc3: 最終の並びが素朴な接尾辞ソートと一致",
      same(
        last("dc3-suffix-array-construction").array.map((v) => v - 1),
        naive,
      ),
    );
  }
  {
    const desc = last("fractional-cascading").description;
    const ok = B.FC_LISTS.every((list, i) => {
      const pos = list.findIndex((v) => v >= B.FC_QUERY);
      const p = pos === -1 ? list.length : pos;
      return desc.includes(`L${i + 1}: 値${list[p]}(位置${p})`);
    });
    check("fractional-cascading: 各リストのlower_boundが線形走査の答えと一致", ok, desc);
    check(
      "fractional-cascading: 最終フレームで4リスト分の位置が確定色",
      Object.values(last("fractional-cascading").highlight).filter((c) => c === "settled")
        .length === B.FC_LISTS.length,
    );
  }
  for (const [id, input, k] of [
    ["median-of-medians", B.MOM_INPUT, B.MOM_K],
    ["quickselect", B.QUICKSELECT_INPUT, B.QUICKSELECT_K],
  ]) {
    const f = last(id);
    const expected = sorted(input)[k - 1];
    check(
      `${id}: ${k}番目の要素が全ソートの答えと一致し、左右の分割条件を満たす`,
      f.array[k - 1] === expected &&
        f.array.slice(0, k - 1).every((v) => v <= expected) &&
        f.array.slice(k).every((v) => v >= expected) &&
        isPermutation(f.array, input),
      `expected=${expected} got=${f.array[k - 1]}`,
    );
  }
  {
    const f = last("parallel-quicksort");
    check(
      "parallel-quicksort: 最終配列が昇順で入力の並べ替え",
      same(f.array, sorted(B.PARALLEL_QS_INPUT)) && isPermutation(f.array, B.PARALLEL_QS_INPUT),
    );
    const m = f.description.match(/仕事量\)は約(\d+).*スパン\)は約(\d+)/);
    check(
      "parallel-quicksort: スパンが仕事量より小さい(並列化の余地がある)",
      m !== null && Number(m[2]) < Number(m[1]),
      f.description.slice(-80),
    );
  }
  {
    const f = last("smooth-sort");
    check(
      "smooth-sort: 最終配列が昇順で入力の並べ替え",
      same(f.array, sorted(B.SMOOTH_INPUT)) && isPermutation(f.array, B.SMOOTH_INPUT),
    );
    const frames = reg["smooth-sort"]();
    check(
      "smooth-sort: 成長n回+縮小n回+初期+結論のフレーム構成",
      frames.length === 2 * B.SMOOTH_INPUT.length + 2,
      `frames=${frames.length}`,
    );
  }
  {
    const f = last("sentinel-linear-search");
    check(
      "sentinel-linear-search: 発見位置・不在判定が線形走査と一致し、配列が復元されている",
      B.SENTINEL_ARRAY.indexOf(B.SENTINEL_PRESENT) >= 0 &&
        !B.SENTINEL_ARRAY.includes(B.SENTINEL_ABSENT) &&
        f.description.includes(
          `${B.SENTINEL_PRESENT}は位置${B.SENTINEL_ARRAY.indexOf(B.SENTINEL_PRESENT)}で発見`,
        ) &&
        same(f.array.slice(0, B.SENTINEL_ARRAY.length), B.SENTINEL_ARRAY),
    );
  }
  {
    // Mo: 各クエリを直接数える
    const answers = B.MO_QUERIES.map(([l, r]) => new Set(B.MO_ARRAY.slice(l, r + 1)).size);
    const desc = last("mo-algorithm").description;
    check(
      "mo-algorithm: 全クエリの答えが直接数えた種類数と一致",
      answers.every((v, i) => desc.includes(`Q${i + 1}=${v}`)),
      desc,
    );
    const m = desc.match(/移動は合計(\d+)回.*場合の (\d+) 回/);
    check(
      "mo-algorithm: 端の移動総量が素朴な数え直しより少ない",
      m !== null && Number(m[1]) < Number(m[2]),
      desc.slice(-60),
    );
  }
  {
    // 制限酵素: 並びの組み合わせを独立に全探索して解の個数を数える
    const perms = (arr) =>
      arr.length <= 1
        ? [arr]
        : arr.flatMap((v, i) =>
            perms([...arr.slice(0, i), ...arr.slice(i + 1)]).map((p) => [v, ...p]),
          );
    const cuts = (order) => {
      const out = [];
      let acc = 0;
      for (let i = 0; i < order.length - 1; i++) out.push((acc += order[i]));
      return out;
    };
    const frags = (cs) => {
      const pts = [0, ...cs.sort((x, y) => x - y), B.RESTRICTION_LENGTH];
      return pts.slice(1).map((p, i) => p - pts[i]).sort((x, y) => x - y);
    };
    let solutions = 0;
    for (const a of perms(B.RESTRICTION_A_FRAGMENTS)) {
      for (const b of perms(B.RESTRICTION_B_FRAGMENTS)) {
        if (same(frags([...cuts(a), ...cuts(b)]), B.RESTRICTION_AB_FRAGMENTS)) solutions++;
      }
    }
    const desc = last("restriction-enzyme-mapping").description;
    check(
      "restriction-enzyme-mapping: 解の個数が独立な全探索と一致(鏡像の2通り)",
      solutions === 2 && desc.includes(`一致したのは${solutions}通り`),
      `solutions=${solutions}`,
    );
  }

  section("bar-1: 乱数・確率系");
  {
    // Box-Muller: LCGと変換を独立に書き直してヒストグラムを再現する
    let s = B.BOX_MULLER_SEED >>> 0;
    const rng = () => {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
    const bins = Array(B.BOX_MULLER_BINS).fill(0);
    const values = [];
    for (let k = 0; k < B.BOX_MULLER_PAIRS; k++) {
      const u1 = 1 - rng();
      const u2 = rng();
      const r = Math.sqrt(-2 * Math.log(u1));
      for (const z of [r * Math.cos(2 * Math.PI * u2), r * Math.sin(2 * Math.PI * u2)]) {
        values.push(z);
        bins[Math.max(0, Math.min(B.BOX_MULLER_BINS - 1, Math.floor((z + 3) / 0.5)))]++;
      }
    }
    check(
      "box-muller: ヒストグラムが独立な再計算と一致し、総数が2×組数",
      same(last("box-muller-transform").array, bins) &&
        bins.reduce((a, b) => a + b, 0) === 2 * B.BOX_MULLER_PAIRS,
    );
    const mean = values.reduce((a, b) => a + b, 0) / values.length;
    const sd = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length);
    check(
      "box-muller: 平均と標準偏差が標準正規分布の理論値に近い",
      Math.abs(mean) < 0.25 && Math.abs(sd - 1) < 0.25,
      `mean=${mean.toFixed(3)} sd=${sd.toFixed(3)}`,
    );
  }
  {
    const desc = last("mersenne-twister").description;
    check(
      "mersenne-twister: シード5489の既知の先頭5出力と一致",
      desc.includes("3499211612・581869302・3890346734・3586334585・545404204"),
      desc.slice(0, 80),
    );
  }
  {
    const desc = last("pcg-random").description;
    check(
      "pcg-random: PCG公式デモ(initstate=42, initseq=54)の既知の出力列と一致",
      desc.includes(
        "0xA15C02B7・0x7B47F409・0xBA1D3330・0x83D2F293・0xBFA4784B・0xCBED606E",
      ),
      desc.slice(0, 80),
    );
  }
  {
    const desc = last("xorshift").description;
    check(
      "xorshift: シード1の既知の先頭4出力と一致",
      desc.includes("270369・67634689・2647435461・307599695"),
      desc.slice(0, 80),
    );
    // 漸化式を独立に回して棒の高さと突き合わせる
    let x = B.XORSHIFT_SEED >>> 0;
    const expected = [];
    for (let k = 0; k < B.XORSHIFT_OUTPUTS; k++) {
      x ^= x << 13;
      x ^= x >>> 17;
      x ^= x << 5;
      x >>>= 0;
      expected.push(Math.round((x / 4294967296) * 100));
    }
    check("xorshift: 棒の高さが独立な漸化式の出力と一致", same(last("xorshift").array, expected));
  }
  {
    const desc = last("splitmix64").description;
    check(
      "splitmix64: シード0の既知の先頭出力と一致",
      desc.includes("0xE220A8397B1DCDAF"),
      desc.slice(0, 80),
    );
  }
  {
    // Xoshiro256**: SplitMix64によるシード展開から独立に再計算する
    const MASK = (1n << 64n) - 1n;
    let smState = BigInt(B.XOSHIRO_SEED) & MASK;
    const sm = () => {
      smState = (smState + 0x9e3779b97f4a7c15n) & MASK;
      let z = smState;
      z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & MASK;
      z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & MASK;
      return (z ^ (z >> 31n)) & MASK;
    };
    const st = [sm(), sm(), sm(), sm()];
    const rotl = (v, k) => ((v << BigInt(k)) | (v >> BigInt(64 - k))) & MASK;
    const hexes = [];
    const bars = [];
    for (let k = 0; k < B.XOSHIRO_OUTPUTS; k++) {
      const result = (rotl((st[1] * 5n) & MASK, 7) * 9n) & MASK;
      hexes.push(`0x${result.toString(16).toUpperCase().padStart(16, "0")}`);
      bars.push(Math.round(Number(result >> 54n) / 10.24));
      const t = (st[1] << 17n) & MASK;
      st[2] ^= st[0];
      st[3] ^= st[1];
      st[1] ^= st[2];
      st[0] ^= st[3];
      st[2] ^= t;
      st[3] = rotl(st[3], 45);
    }
    const f = last("xoshiro256");
    check(
      "xoshiro256: 先頭4出力と棒の高さが独立な再計算と一致",
      f.description.includes(hexes.slice(0, 4).join("・")) && same(f.array, bars),
    );
  }
  {
    // ピティ: 確率曲線とシミュレーションを独立に再現する
    const prob = (counter) => {
      const pull = counter + 1;
      if (pull >= B.PITY_HARD) return 1;
      return Math.min(1, B.PITY_BASE + B.PITY_SOFT_STEP * Math.max(0, pull - B.PITY_SOFT_START));
    };
    const curve = Array.from({ length: B.PITY_HARD }, (_, c) => Math.round(prob(c) * 100));
    check(
      "pity-system: 確率曲線が定義式と一致し、天井で100%になる",
      same(last("pity-system").array, curve) && curve[B.PITY_HARD - 1] === 100,
    );
    let s = B.PITY_SEED >>> 0;
    const rng = () => {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
    let counter = 0;
    let pull = 0;
    const hits = [];
    while (hits.length < B.PITY_HITS) {
      pull++;
      if (rng() < prob(counter)) {
        hits.push(pull);
        counter = 0;
      } else {
        counter++;
      }
    }
    const desc = last("pity-system").description;
    check(
      "pity-system: 当たりの回が独立なシミュレーションと一致し、間隔が天井以下",
      desc.includes(`当たりは ${hits.join("・")} 回目`) &&
        hits.every((h, i) => h - (hits[i - 1] ?? 0) <= B.PITY_HARD),
      `hits=${hits}`,
    );
  }
  {
    // PRD: 説明文中の ΔC が長期当選率の定義式を満たすか独立に検算する
    const frames = reg["pseudo-random-distribution"]();
    const delta = Number(frames[0].description.match(/ΔC=([0-9.]+)/)[1]);
    let survive = 1;
    let expectedTrials = 0;
    for (let n = 1; n <= 1000; n++) {
      const p = Math.min(1, delta * n);
      expectedTrials += n * survive * p;
      survive *= 1 - p;
      if (survive < 1e-15) break;
    }
    check(
      "pseudo-random-distribution: ΔCから計算した長期当選率が目標Cと一致",
      Math.abs(1 / expectedTrials - B.PRD_TARGET) < 0.002,
      `delta=${delta} rate=${(1 / expectedTrials).toFixed(4)}`,
    );
    // 同じ ΔC(丸め前は不明なので説明文の値)ではなく、曲線の単調性と実測回数を照合する
    const curve = frames.at(-1).array;
    check(
      "pseudo-random-distribution: 確率曲線が単調非減少で、実測当選率が目標に近い",
      curve.every((v, i) => i === 0 || v >= curve[i - 1]) &&
        Math.abs(
          Number(frames.at(-1).description.match(/実測([0-9.]+)%/)[1]) / 100 - B.PRD_TARGET,
        ) < 0.08,
    );
  }
}
