// zukan4 b02バッチ(20件、bar型)の検証。可視化コードを信頼せず、このファイルで独立に書いた
// 参照計算・総当たり・既知のテストベクトル・不変条件と、最終フレームや説明文中の数値を突き合わせる。
// 入力定数だけは担当ファイルから import して共有する(計算は共有しない)。
// 単体実行: node scripts/verify-zukan4-b02.mjs

import { createHash } from "node:crypto";
import { pathToFileURL } from "node:url";
import * as B from "../src/lib/zukan4-b02-visualizers.ts";

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const M32 = 0xffffffff;
const M64 = (1n << 64n) - 1n;
const rol32 = (x, n) => ((x << n) | (x >>> (32 - n))) >>> 0;
const hexList = (desc, re) => {
  const m = desc.match(re);
  return m ? m[1].split("・") : null;
};

export function runZukan4B02Checks({ check, section, checkWellFormed }) {
  section("zukan4-b02(20件): 構造・決定性");
  const reg = B.ZUKAN4_B02_VISUALIZERS;
  const ids = Object.keys(reg);
  check("zukan4-b02: 登録が20件", ids.length === 20, `got ${ids.length}`);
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
      `${id}: 全フレームで配列長が一定・非負有限・highlightが範囲内・description非空`,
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
  const isPrime = (n) => {
    if (n < 2) return false;
    for (let d = 2; d * d <= n; d++) if (n % d === 0) return false;
    return true;
  };
  const primesUpTo = (n) => Array.from({ length: n + 1 }, (_, i) => i).filter(isPrime);
  const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));

  section("zukan4-b02: 篩・素数計数・乗法的関数・GCD");
  {
    const expected = primesUpTo(B.SUNDARAM_N);
    const desc = last("sieve-of-sundaram").description;
    check(
      "sieve-of-sundaram: 最終説明の素数列が試し割りと一致",
      desc.includes(`素数は ${expected.join("・")} の${expected.length}個`),
      desc.slice(0, 80),
    );
    const settled = Object.entries(last("sieve-of-sundaram").highlight)
      .filter(([, c]) => c === "settled")
      .map(([i]) => 2 * (Number(i) + 1) + 1);
    check(
      "sieve-of-sundaram: 確定色の棒が奇素数ちょうどそのもの",
      same(settled, expected.filter((p) => p !== 2)),
    );
  }
  {
    const expected = primesUpTo(B.LINEAR_SIEVE_N);
    const f = last("linear-sieve");
    const settled = Object.entries(f.highlight)
      .filter(([, c]) => c === "settled")
      .map(([i]) => Number(i) + 2);
    const composites = B.LINEAR_SIEVE_N - 1 - expected.length;
    check(
      "linear-sieve: 確定色が素数列と一致し、消去回数が合成数の個数と一致(各1回)",
      same(settled, expected) &&
        f.description.includes(`消去操作は合計${composites}回`),
      f.description.slice(0, 80),
    );
  }
  {
    const expected = primesUpTo(B.LEHMER_X).length;
    const f = last("lehmer-prime-counting");
    const m = f.description.match(/π\((\d+)\) = (\d+) \+ (\d+) - (\d+) - (\d+) = (\d+)/);
    check(
      "lehmer-prime-counting: π(x) が篩で数えた個数と一致し、内訳の式も成立",
      m !== null &&
        Number(m[1]) === B.LEHMER_X &&
        Number(m[6]) === expected &&
        Number(m[2]) + Number(m[3]) - Number(m[4]) - Number(m[5]) === expected &&
        f.array[4] === expected,
      `expected=${expected} desc=${f.description.slice(0, 60)}`,
    );
  }
  {
    // μ の定義: 素因数分解して、平方因子があれば0、なければ (-1)^(素因数の個数)
    const muDef = (n) => {
      let x = n;
      let k = 0;
      for (let p = 2; p * p <= x; p++) {
        if (x % p === 0) {
          x /= p;
          k++;
          if (x % p === 0) return 0;
        }
      }
      if (x > 1) k++;
      return k % 2 === 0 ? 1 : -1;
    };
    const expected = Array.from({ length: B.MOBIUS_N }, (_, i) => muDef(i + 1) + 1);
    check(
      "mobius-sieve: 最終の棒(μ+1)が定義どおりの素因数分解と一致",
      same(last("mobius-sieve").array, expected),
    );
    // Σ_{d|n} μ(d) = [n=1] の不変条件
    const mu = expected.map((v) => v - 1);
    let ok = true;
    for (let n = 1; n <= B.MOBIUS_N; n++) {
      let s = 0;
      for (let d = 1; d <= n; d++) if (n % d === 0) s += mu[d - 1];
      if (s !== (n === 1 ? 1 : 0)) ok = false;
    }
    check("mobius-sieve: 約数和 Σμ(d)=[n=1] が全 n で成立", ok);
  }
  {
    const expected = Array.from({ length: B.TOTIENT_N }, (_, i) => {
      const n = i + 1;
      let c = 0;
      for (let k = 1; k <= n; k++) if (gcd(k, n) === 1) c++;
      return c;
    });
    const f = last("euler-totient-sieve");
    check(
      "euler-totient-sieve: 最終の棒が定義どおり数えた φ と一致し、合計も一致",
      same(f.array, expected) &&
        f.description.includes(`合計は ${expected.reduce((s, v) => s + v, 0)}`),
    );
  }
  {
    const expected = gcd(B.STEIN_A, B.STEIN_B);
    const f = last("stein-binary-gcd");
    check(
      "stein-binary-gcd: 結果がユークリッド互除法と一致し、両入力を割り切る",
      f.description.includes(`= ${expected}。`) &&
        B.STEIN_A % expected === 0 &&
        B.STEIN_B % expected === 0 &&
        f.array[0] * f.array[2] === expected &&
        f.array[1] === 0,
      f.description,
    );
  }

  section("zukan4-b02: ストリーム暗号・ハッシュ・チェックサム(既知ベクトル)");
  {
    const desc = last("rc4-stream-cipher").description;
    const m = desc.match(/鍵ストリーム先頭16バイトは ([0-9a-f]{32})/);
    check(
      "rc4-stream-cipher: 鍵 \"Key\" のストリームが既知ベクトルと一致",
      m !== null && m[1] === "eb9f7781b734ca72a7194a2867b64295",
      desc.slice(0, 80),
    );
  }
  {
    const desc = last("chacha20-stream-cipher").description;
    const m = desc.match(/鍵ストリーム ([0-9a-f]{128})/);
    const rfc8439 =
      "10f1e7e4d13b5915500fdd1fa32071c4c7d1f4c733c068030422aa9ac3d46c4e" +
      "d2826446079faa0914c2d705d98b02a2b5129cd1de164eb9cbd083e8a2503c4e";
    check(
      "chacha20-stream-cipher: ブロックが RFC 8439 テストベクトルと一致",
      m !== null && m[1] === rfc8439,
      desc.slice(0, 80),
    );
  }
  {
    const sha1 = createHash("sha1").update(B.SHA1_TEXT).digest("hex");
    const md5 = createHash("md5").update(B.MD5_TEXT).digest("hex");
    check(
      "sha1-hash: Node crypto の SHA-1 と一致(既知値 a9993e36…)",
      sha1 === "a9993e364706816aba3e25717850c26c9cd0d89d" &&
        last("sha1-hash").description.includes(sha1),
    );
    check(
      "md5-hash: Node crypto の MD5 と一致(既知値 90015098…)",
      md5 === "900150983cd24fb0d6963f7d28e17f72" &&
        last("md5-hash").description.includes(md5),
    );
  }
  {
    // テーブル駆動で独立に計算し、標準チェック値とも照合
    const table = Array.from({ length: 256 }, (_, i) => {
      let c = i;
      for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
      return c >>> 0;
    });
    let crc = M32;
    for (const ch of B.CRC32_TEXT) crc = table[(crc ^ ch.charCodeAt(0)) & 0xff] ^ (crc >>> 8);
    crc = (crc ^ M32) >>> 0;
    check(
      "crc32-checksum: テーブル駆動の独立計算・標準チェック値 cbf43926 と一致",
      crc === 0xcbf43926 && last("crc32-checksum").description.includes("cbf43926"),
    );
    let a = 1;
    let b = 0;
    for (const ch of B.ADLER32_TEXT) {
      a = (a + ch.charCodeAt(0)) % 65521;
      b = (b + a) % 65521;
    }
    check(
      "adler32-checksum: 定義どおりの累積和・既知値 11e60398 と一致",
      ((b << 16) | a) >>> 0 === 0x11e60398 &&
        same(
          last("adler32-checksum").array,
          [...B.ADLER32_TEXT].map((ch) => ch.charCodeAt(0)).concat([0, a >> 8, a & 0xff, 0, b >> 8, b & 0xff]),
        ),
    );
  }
  {
    const fnv = (s) => {
      let h = 0xcbf29ce484222325n;
      for (const ch of s) {
        h ^= BigInt(ch.charCodeAt(0));
        h = (h * 0x100000001b3n) & M64;
      }
      return h;
    };
    check(
      "fnv-hash: 既知ベクトル(空・\"a\"・\"foobar\")と一致",
      fnv("") === 0xcbf29ce484222325n &&
        fnv("a") === 0xaf63dc4c8601ec8cn &&
        fnv(B.FNV_TEXT) === 0x85944171f73967e8n &&
        last("fnv-hash").description.includes("85944171f73967e8"),
    );
  }
  {
    // MurmurHash3 x86_32 を DataView 経由で独立に書き直す
    const murmur = (bytes, seed) => {
      const view = new DataView(new Uint8Array(bytes).buffer);
      let h = seed >>> 0;
      const nblocks = Math.floor(bytes.length / 4);
      for (let i = 0; i < nblocks; i++) {
        let k = view.getUint32(i * 4, true);
        k = rol32(Math.imul(k, 0xcc9e2d51) >>> 0, 15);
        k = Math.imul(k, 0x1b873593) >>> 0;
        h = (Math.imul(rol32(h ^ k, 13), 5) + 0xe6546b64) >>> 0;
      }
      const tail = bytes.slice(nblocks * 4);
      if (tail.length > 0) {
        let k = 0;
        tail.forEach((byte, i) => {
          k |= byte << (8 * i);
        });
        k = Math.imul(rol32(Math.imul(k >>> 0, 0xcc9e2d51) >>> 0, 15), 0x1b873593) >>> 0;
        h ^= k;
      }
      h ^= bytes.length;
      h ^= h >>> 16;
      h = Math.imul(h, 0x85ebca6b) >>> 0;
      h ^= h >>> 13;
      h = Math.imul(h, 0xc2b2ae35) >>> 0;
      h ^= h >>> 16;
      return h >>> 0;
    };
    const bytes = [...B.MURMUR_TEXT].map((c) => c.charCodeAt(0));
    const expected = murmur(bytes, B.MURMUR_SEED).toString(16).padStart(8, "0");
    check(
      "murmurhash3: 独立実装と一致し、空入力・シード0で0になる",
      murmur([], 0) === 0 && last("murmurhash3").description.includes(`= ${expected}`),
      `expected=${expected}`,
    );
  }
  {
    // XXH32 を独立に書き直し、既知の空入力値で実装自体も固定する
    const xxh32 = (bytes, seed) => {
      const P = [0x9e3779b1, 0x85ebca77, 0xc2b2ae3d, 0x27d4eb2f, 0x165667b1];
      const view = new DataView(new Uint8Array(bytes).buffer);
      const n = bytes.length;
      let i = 0;
      let h;
      if (n >= 16) {
        const v = [(seed + P[0] + P[1]) >>> 0, (seed + P[1]) >>> 0, seed >>> 0, (seed - P[0]) >>> 0];
        while (i + 16 <= n) {
          for (let lane = 0; lane < 4; lane++) {
            v[lane] = Math.imul(
              rol32((v[lane] + Math.imul(view.getUint32(i + lane * 4, true), P[1])) >>> 0, 13),
              P[0],
            ) >>> 0;
          }
          i += 16;
        }
        h = (rol32(v[0], 1) + rol32(v[1], 7) + rol32(v[2], 12) + rol32(v[3], 18)) >>> 0;
      } else {
        h = (seed + P[4]) >>> 0;
      }
      h = (h + n) >>> 0;
      while (i + 4 <= n) {
        h = Math.imul(rol32((h + Math.imul(view.getUint32(i, true), P[2])) >>> 0, 17), P[3]) >>> 0;
        i += 4;
      }
      while (i < n) {
        h = Math.imul(rol32((h + Math.imul(bytes[i], P[4])) >>> 0, 11), P[0]) >>> 0;
        i++;
      }
      h ^= h >>> 15;
      h = Math.imul(h, P[1]) >>> 0;
      h ^= h >>> 13;
      h = Math.imul(h, P[2]) >>> 0;
      h ^= h >>> 16;
      return h >>> 0;
    };
    const bytes = [...B.XXHASH_TEXT].map((c) => c.charCodeAt(0));
    const expected = xxh32(bytes, B.XXHASH_SEED).toString(16).padStart(8, "0");
    check(
      "xxhash: 独立実装と一致し、空入力の既知値 02cc5d05 も再現",
      xxh32([], 0) === 0x02cc5d05 &&
        last("xxhash").description.includes(`= ${expected}`),
      `expected=${expected}`,
    );
  }
  {
    check(
      "siphash: 公式テストベクトル a129ca6149be45e5 と一致",
      last("siphash").description.includes("v0⊕v1⊕v2⊕v3 = a129ca6149be45e5"),
    );
  }

  section("zukan4-b02: 乱数生成器");
  {
    let s = B.LCG_SEED >>> 0;
    const expected = [];
    for (let t = 0; t < B.LCG_COUNT; t++) {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      expected.push(s.toString(16).padStart(8, "0"));
    }
    const got = hexList(last("linear-congruential-generator").description, /個は ([0-9a-f・]+)。/);
    check(
      "linear-congruential-generator: 出力列が漸化式の独立計算と一致",
      same(got, expected),
      `got=${got?.slice(0, 3)}`,
    );
  }
  {
    const m = 2147483647;
    let s = B.LEHMER_RNG_SEED % m;
    const expected = [];
    for (let t = 0; t < B.LEHMER_RNG_COUNT; t++) {
      s = (48271 * s) % m;
      expected.push(String(s));
    }
    const got = hexList(last("lehmer-random-generator").description, /個は ([0-9・]+)。/);
    check(
      "lehmer-random-generator: 出力列が漸化式の独立計算と一致し、全て1〜法-1",
      same(got, expected) && expected.every((v) => Number(v) >= 1 && Number(v) < m),
    );
  }
  {
    let s = B.LAGGED_SEED >>> 0;
    const state = [];
    for (let i = 0; i < 55; i++) {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      state.push(s);
    }
    const expected = [];
    for (let t = 0; t < B.LAGGED_COUNT; t++) {
      const x = (state[(t - 24 + 110) % 55] + state[(t - 55 + 110) % 55]) >>> 0;
      state[t % 55] = x;
      expected.push(x.toString(16).padStart(8, "0"));
    }
    const got = hexList(last("lagged-fibonacci-generator").description, /個は ([0-9a-f・]+)。/);
    check(
      "lagged-fibonacci-generator: 出力列が漸化式の独立計算と一致",
      same(got, expected),
      `got=${got?.slice(0, 3)} expected=${expected.slice(0, 3)}`,
    );
  }
  {
    let a = BigInt(B.SFC64_SEED);
    let b = BigInt(B.SFC64_SEED);
    let c = BigInt(B.SFC64_SEED);
    let counter = 1n;
    const rol64 = (x, n) => ((x << n) | (x >> (64n - n))) & M64;
    const next = () => {
      const tmp = (a + b + counter) & M64;
      counter = (counter + 1n) & M64;
      a = b ^ (b >> 11n);
      b = (c + ((c << 3n) & M64)) & M64;
      c = (rol64(c, 24n) + tmp) & M64;
      return tmp;
    };
    for (let i = 0; i < 12; i++) next();
    const expected = Array.from({ length: B.SFC64_COUNT }, () =>
      next().toString(16).padStart(16, "0"),
    );
    const got = hexList(last("sfc64-random-generator").description, /個は ([0-9a-f・]+)。/);
    check(
      "sfc64-random-generator: 出力列が漸化式の独立計算と一致",
      same(got, expected),
      `got=${got?.slice(0, 2)} expected=${expected.slice(0, 2)}`,
    );
  }
}

// 単体実行時の簡易ランナー(verify-visualizations.mjs から import されたときは動かない)
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  let pass = 0;
  let fail = 0;
  const check = (name, condition, detail) => {
    if (condition) {
      pass++;
    } else {
      fail++;
      console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ""}`);
    }
  };
  const section = (title) => console.log(`\n=== ${title} ===`);
  const checkWellFormed = (name, frames) => {
    const ok =
      Array.isArray(frames) &&
      frames.length > 0 &&
      typeof frames.at(-1)?.description === "string" &&
      frames.at(-1).description.length > 0;
    check(`${name}: 構造が正常(クラッシュせず、フレーム列が生成される)`, ok);
  };
  runZukan4B02Checks({ check, section, checkWellFormed });
  console.log(`\nzukan4-b02 verify: ${pass} passed, ${fail} failed`);
  if (fail > 0) process.exit(1);
}
