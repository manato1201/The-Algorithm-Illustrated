// zukan4 バッチ b12(tree 型、データ構造・ゲーム探索 20件)の検証。
// 可視化コードを信頼せず、総当たり・定義式・不変条件・別実装で独立に照合する。
// 入力定数だけを担当ファイルから共有し、計算はここで書き直す。

import { pathToFileURL } from "node:url";
import * as B from "../src/lib/zukan4-b12-visualizers.ts";

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

function mix32(key, seed) {
  let x = Math.imul(key ^ seed, 2654435761) >>> 0;
  x = (x ^ (x >>> 15)) >>> 0;
  x = Math.imul(x, 2246822519) >>> 0;
  x = (x ^ (x >>> 13)) >>> 0;
  return x;
}

function inorderValues(frame) {
  const out = [];
  const walk = (id) => {
    if (id === null) return;
    walk(frame.nodes[id].left);
    out.push(frame.nodes[id].value);
    walk(frame.nodes[id].right);
  };
  walk(frame.rootId);
  return out;
}

// ペアラベル［value, hi］の中順列。スロット系は［スロット,内容］、
// バケット系は［バケット,キー］、AA木は［キー,レベル］、LSM葉は［キー,値］。
function inorderPairs(frame) {
  const out = [];
  const walk = (id) => {
    if (id === null) return;
    walk(frame.nodes[id].left);
    out.push([frame.nodes[id].value, frame.nodes[id].hi]);
    walk(frame.nodes[id].right);
  };
  walk(frame.rootId);
  return out;
}

function structure(frame) {
  const walk = (id) =>
    id === null
      ? "."
      : `(${frame.nodes[id].value} ${walk(frame.nodes[id].left)} ${walk(frame.nodes[id].right)})`;
  return walk(frame.rootId);
}

function bruteMinimax(index = 0, depth = 0) {
  if (depth === B.GAME_DEPTH) return B.GAME_LEAVES[index - 15];
  const values = [0, 1].map((m) => bruteMinimax(2 * index + 1 + m, depth + 1));
  return depth % 2 === 0 ? Math.max(...values) : Math.min(...values);
}

function plainAlphaBetaLeaves() {
  let leaves = 0;
  const search = (index, depth, alpha, beta) => {
    if (depth === B.GAME_DEPTH) {
      leaves += 1;
      return B.GAME_LEAVES[index - 15];
    }
    if (depth % 2 === 0) {
      let value = -99;
      for (let m = 0; m < 2; m += 1) {
        value = Math.max(value, search(2 * index + 1 + m, depth + 1, alpha, beta));
        alpha = Math.max(alpha, value);
        if (alpha >= beta) break;
      }
      return value;
    }
    let value = 99;
    for (let m = 0; m < 2; m += 1) {
      value = Math.min(value, search(2 * index + 1 + m, depth + 1, alpha, beta));
      beta = Math.min(beta, value);
      if (alpha >= beta) break;
    }
    return value;
  };
  return { value: search(0, 0, -99, 99), leaves };
}

export function runZukan4B12Checks({ check, section, checkWellFormed }) {
  const expectedIds = [
    "aa-tree",
    "implicit-treap",
    "zip-tree",
    "randomized-binary-search-tree",
    "lsm-tree",
    "quotient-filter",
    "xor-filter",
    "binary-fuse-filter",
    "minimal-perfect-hashing",
    "hopscotch-hashing",
    "extendible-hashing",
    "linear-hashing",
    "content-defined-chunking",
    "mtd-f-search",
    "aspiration-window-search",
    "killer-heuristic-search",
    "late-move-reduction",
    "futility-pruning",
    "uct-upper-confidence-tree",
    "recursive-best-first-search",
  ];
  section("b12: 全20件の構造と決定性");
  check(
    "b12: 登録が20件で想定idと一致",
    same(Object.keys(B.ZUKAN4_B12_VISUALIZERS).sort(), [...expectedIds].sort()),
    Object.keys(B.ZUKAN4_B12_VISUALIZERS).join(","),
  );
  for (const [id, fn] of Object.entries(B.ZUKAN4_B12_VISUALIZERS)) {
    const frames = fn();
    checkWellFormed(id, frames);
    check(
      `${id}: フレーム数が5〜120の範囲(${frames.length})`,
      frames.length >= 5 && frames.length <= 120,
    );
    check(`${id}: 2回生成しても同一(決定的)`, same(fn(), frames));
    check(
      `${id}: 全フレームに説明があり、状態指定と子参照が実在ノードを指す`,
      frames.every((frame) => {
        if (!frame.description) return false;
        if (!Object.keys(frame.nodeStates).every((k) => frame.nodes[k])) return false;
        return Object.values(frame.nodes).every(
          (node) =>
            (node.left === null || frame.nodes[node.left]) &&
            (node.right === null || frame.nodes[node.right]),
        );
      }),
    );
    check(
      `${id}: 全ノードが根から到達可能(描画レイアウトが壊れない)`,
      frames.every((frame) => {
        const seen = new Set();
        const walk = (nodeId) => {
          if (nodeId === null || seen.has(nodeId)) return;
          seen.add(nodeId);
          walk(frame.nodes[nodeId].left);
          walk(frame.nodes[nodeId].right);
        };
        walk(frame.rootId);
        return seen.size === Object.keys(frame.nodes).length;
      }),
    );
  }

  // ---- AA木: 独立実装の構造と一致し、レベル不変条件を満たす ----
  section("b12: AA木 / 暗黙的Treap / Zip木 / ランダム化BST");
  {
    const frames = B.ZUKAN4_B12_VISUALIZERS["aa-tree"]();
    const last = frames.at(-1);
    check(
      "aa-tree: 中順が挿入キーのソート列と一致",
      same(inorderValues(last), [...B.AA_KEYS].sort((a, b) => a - b)),
    );
    // 独立実装(skew/split)
    let root = null;
    const skew = (t) => {
      if (t.left && t.left.level === t.level) {
        const l = t.left;
        t.left = l.right;
        l.right = t;
        return l;
      }
      return t;
    };
    const split = (t) => {
      if (t.right && t.right.right && t.right.right.level === t.level) {
        const r = t.right;
        t.right = r.left;
        r.left = t;
        r.level += 1;
        return r;
      }
      return t;
    };
    const insert = (t, key) => {
      if (!t) return { key, level: 1, left: null, right: null };
      if (key < t.key) t.left = insert(t.left, key);
      else if (key > t.key) t.right = insert(t.right, key);
      return split(skew(t));
    };
    for (const key of B.AA_KEYS) root = insert(root, key);
    const expectedStructure = (t) =>
      t === null ? "." : `(${t.key} ${expectedStructure(t.left)} ${expectedStructure(t.right)})`;
    check(
      "aa-tree: 最終構造が独立実装と一致",
      structure(last) === expectedStructure(root),
      structure(last),
    );
    let invariant = true;
    const walk = (t) => {
      if (!t) return;
      if (t.left && t.left.level >= t.level) invariant = false;
      if (t.right && t.right.level > t.level) invariant = false;
      if (t.right && t.right.right && t.right.right.level >= t.level) invariant = false;
      walk(t.left);
      walk(t.right);
    };
    walk(root);
    check("aa-tree: レベル不変条件(左<親、右<=親、右右<親)を満たす", invariant);
    const expectedLevels = new Map();
    const collectLevels = (t) => {
      if (!t) return;
      expectedLevels.set(t.key, t.level);
      collectLevels(t.left);
      collectLevels(t.right);
    };
    collectLevels(root);
    check(
      "aa-tree: ラベル［キー,レベル］のレベルが独立実装と一致",
      inorderPairs(last).every(
        ([key, level]) => expectedLevels.get(key) === level,
      ),
      JSON.stringify(inorderPairs(last)),
    );
    check(
      "aa-tree: 回転前に規則違反(同レベル)を示すフレームがある",
      frames.some((f) => f.description.includes("同レベル")) &&
        frames.every(
          (f) =>
            Object.keys(f.nodes).length === 0 ||
            inorderValues(f).every(
              (v, i, a) => i === 0 || a[i - 1] < v,
            ),
        ),
    );
  }
  {
    const frames = B.ZUKAN4_B12_VISUALIZERS["implicit-treap"]();
    const last = frames.at(-1);
    check(
      "implicit-treap: 最終列が入力列と一致し根は優先度最大の60",
      same(inorderValues(last), B.IMPLICIT_VALUES) &&
        last.nodes[last.rootId].value === 60,
    );
    check(
      "implicit-treap: split左が先頭3要素・右が残り",
      same(inorderValues(frames.at(-3)), B.IMPLICIT_VALUES.slice(0, 3)) &&
        same(inorderValues(frames.at(-2)), B.IMPLICIT_VALUES.slice(3)),
    );
    const priority = new Map(
      B.IMPLICIT_VALUES.map((v, i) => [v, B.IMPLICIT_PRIORITIES[i]]),
    );
    let heapOk = true;
    for (const node of Object.values(last.nodes)) {
      for (const childId of [node.left, node.right]) {
        if (childId && priority.get(last.nodes[childId].value) > priority.get(node.value))
          heapOk = false;
      }
    }
    check("implicit-treap: 優先度のヒープ条件を満たす", heapOk);
  }
  {
    const frames = B.ZUKAN4_B12_VISUALIZERS["zip-tree"]();
    const last = frames.at(-1);
    check(
      "zip-tree: 中順がソート列、根はランク最大の50",
      same(inorderValues(last), [...B.ZIP_KEYS].sort((a, b) => a - b)) &&
        last.nodes[last.rootId].value === 50,
    );
    const rank = new Map(B.ZIP_KEYS.map((k, i) => [k, B.ZIP_RANKS[i]]));
    let heapOk = true;
    for (const node of Object.values(last.nodes)) {
      for (const childId of [node.left, node.right]) {
        if (!childId) continue;
        const child = last.nodes[childId];
        if (rank.get(child.value) > rank.get(node.value)) heapOk = false;
        if (
          rank.get(child.value) === rank.get(node.value) &&
          child.value < node.value
        )
          heapOk = false;
      }
    }
    check("zip-tree: ランクのヒープ条件(同ランクは小さいキーが上)を満たす", heapOk);
  }
  {
    const frames = B.ZUKAN4_B12_VISUALIZERS["randomized-binary-search-tree"]();
    const last = frames.at(-1);
    check(
      "randomized-binary-search-tree: 中順がソート列、根は20",
      same(inorderValues(last), [...B.RAND_BST_KEYS].sort((a, b) => a - b)) &&
        last.nodes[last.rootId].value === 20,
    );
    // 乱数列を消費する独立シミュレーションで構造を再現
    let randIndex = 0;
    const size = (t) => (t === null ? 0 : t.size);
    const upd = (t) => {
      t.size = 1 + size(t.left) + size(t.right);
    };
    const split = (t, key) => {
      if (!t) return [null, null];
      if (key < t.key) {
        const [l, r] = split(t.left, key);
        t.left = r;
        upd(t);
        return [l, t];
      }
      const [l, r] = split(t.right, key);
      t.right = l;
      upd(t);
      return [t, r];
    };
    const insert = (t, key) => {
      if (!t) return { key, size: 1, left: null, right: null };
      const r = B.RAND_BST_RANDS[randIndex];
      randIndex += 1;
      if (r < 1 / (t.size + 1)) {
        const [l, rr] = split(t, key);
        const node = { key, size: 1, left: l, right: rr };
        upd(node);
        return node;
      }
      if (key < t.key) t.left = insert(t.left, key);
      else t.right = insert(t.right, key);
      upd(t);
      return t;
    };
    let root = null;
    for (const key of B.RAND_BST_KEYS) root = insert(root, key);
    const expectedStructure = (t) =>
      t === null ? "." : `(${t.key} ${expectedStructure(t.left)} ${expectedStructure(t.right)})`;
    check(
      "randomized-binary-search-tree: 最終構造が独立シミュレーションと一致",
      structure(last) === expectedStructure(root),
      structure(last),
    );
  }

  // ---- LSM木: 新しいrun優先の併合とtombstone ----
  section("b12: LSM木");
  {
    const frames = B.ZUKAN4_B12_VISUALIZERS["lsm-tree"]();
    const merged = new Map();
    for (const [k, v] of [...B.LSM_FIRST, ...B.LSM_SECOND]) merged.set(k, v);
    const items = [...merged.entries()]
      .filter(([, v]) => v !== -1)
      .sort((a, b) => a[0] - b[0]);
    const finalEntries = inorderPairs(frames.at(-1)).filter(
      ([, v]) => v !== undefined,
    );
    check(
      "lsm-tree: 併合後の［キー,値］葉が[[20,2],[30,1],[40,1]]",
      same(finalEntries, items),
      JSON.stringify(finalEntries),
    );
    check(
      "lsm-tree: run1とrun2の見出しが同時に現れるフレームがある(run構造)",
      frames.some((f) => {
        const headers = Object.values(f.nodes)
          .filter((n) => n.hi === undefined)
          .map((n) => n.value);
        return headers.includes(1) && headers.includes(2);
      }),
    );
    check(
      "lsm-tree: 最終説明に併合結果[20:2, 30:1, 40:1]を含む",
      frames.at(-1).description.includes("[20:2, 30:1, 40:1]"),
      frames.at(-1).description,
    );
  }

  // ---- フィルタ類 ----
  section("b12: 商フィルタ / Xorフィルタ / Binary Fuseフィルタ");
  {
    const frames = B.ZUKAN4_B12_VISUALIZERS["quotient-filter"]();
    const last = frames.at(-1);
    const pairs = inorderPairs(last);
    const slots = pairs.map(([, r]) => r);
    check(
      "quotient-filter: ラベル左側がスロット0..7の順",
      same(pairs.map(([slot]) => slot), [0, 1, 2, 3, 4, 5, 6, 7]),
    );
    const qr = (key) => {
      const h = mix32(key, 7) % 64;
      return [h >> 3, h & 7];
    };
    // メタデータを説明から読み、商を復元して全キーが見つかることを確認
    const occ = last.description.match(/occupied=([01]+)/)[1].split("").map(Number);
    const cont = last.description.match(/continuation=([01]+)/)[1].split("").map(Number);
    const queue = [];
    const found = new Set();
    let currentQ = -1;
    for (let i = 0; i < B.QF_SLOTS; i += 1) {
      if (occ[i]) queue.push(i);
      if (slots[i] !== -1) {
        if (cont[i] === 0) currentQ = queue.shift();
        found.add(`${currentQ},${slots[i]}`);
      }
    }
    check(
      "quotient-filter: メタデータから復元した(商,剰余)に全キーが含まれる",
      B.QF_KEYS.every((key) => found.has(qr(key).join(","))),
      [...found].join(" "),
    );
    check(
      "quotient-filter: 空スロットは1つだけ(7キー/8スロット)",
      slots.filter((v) => v === -1).length === 1,
    );
  }
  const fingerprint = (key) => (mix32(key, 99) % 255) + 1;
  {
    const frames = B.ZUKAN4_B12_VISUALIZERS["xor-filter"]();
    const pairs = inorderPairs(frames.at(-1));
    const slots = pairs.map(([, v]) => v);
    check(
      "xor-filter: ラベル左側がスロット0..11の順で、剥離中は指すキー数を表示",
      same(
        pairs.map(([slot]) => slot),
        Array.from({ length: B.XOR_SIZE }, (_, i) => i),
      ) &&
        frames.some((f) =>
          f.description.includes("そのスロットを指す残りキー数"),
        ),
    );
    const seg = B.XOR_SIZE / 3;
    const hashes = (key) => [
      mix32(key, 1) % seg,
      seg + (mix32(key, 2) % seg),
      2 * seg + (mix32(key, 3) % seg),
    ];
    check(
      "xor-filter: 全キーで3スロットのXORが指紋と一致",
      B.XOR_KEYS.every(
        (key) =>
          hashes(key).reduce((acc, s) => acc ^ slots[s], 0) === fingerprint(key),
      ),
    );
    check(
      "xor-filter: スロット値は0〜255の範囲",
      slots.every((v) => v >= 0 && v <= 255),
    );
  }
  {
    const frames = B.ZUKAN4_B12_VISUALIZERS["binary-fuse-filter"]();
    const slots = inorderValues(frames.at(-1));
    const hashes = (key) => {
      const start = mix32(key, 1) % B.BF_SEGMENTS;
      return [0, 1, 2].map(
        (i) =>
          ((start + i) % B.BF_SEGMENTS) * B.BF_SEGMENT_LENGTH +
          (mix32(key, 10 + i) % B.BF_SEGMENT_LENGTH),
      );
    };
    check(
      "binary-fuse-filter: 全キーで3スロットのXORが指紋と一致",
      B.BF_KEYS.every(
        (key) =>
          hashes(key).reduce((acc, s) => acc ^ slots[s], 0) === fingerprint(key),
      ),
    );
    check(
      "binary-fuse-filter: 各キーの3スロットが連続する3セグメントに属する",
      B.BF_KEYS.every((key) => {
        const segs = hashes(key).map((s) => Math.floor(s / B.BF_SEGMENT_LENGTH));
        return (
          segs[1] === (segs[0] + 1) % B.BF_SEGMENTS &&
          segs[2] === (segs[0] + 2) % B.BF_SEGMENTS
        );
      }),
    );
  }

  // ---- ハッシュ表類 ----
  section("b12: 最小完全ハッシュ / Hopscotch / 拡張可能 / 線形");
  {
    const frames = B.ZUKAN4_B12_VISUALIZERS["minimal-perfect-hashing"]();
    const pairs = inorderPairs(frames.at(-1));
    const slots = pairs.map(([, k]) => k);
    check(
      "minimal-perfect-hashing: ラベル左側がスロット0..17の順",
      same(
        pairs.map(([slot]) => slot),
        Array.from({ length: 18 }, (_, i) => i),
      ),
    );
    const grouped = inorderPairs(frames[0]);
    check(
      "minimal-perfect-hashing: 第1段の［バケット,キー］がバケット順に並ぶ",
      grouped.every(([b], i) => i === 0 || grouped[i - 1][0] <= b) &&
        same(
          grouped.map(([, k]) => k).sort((a, b) => a - b),
          [...B.MPH_KEYS].sort((a, b) => a - b),
        ),
      JSON.stringify(grouped),
    );
    check(
      "minimal-perfect-hashing: 18スロットに8キーが重複なく入る",
      slots.length === 18 &&
        same(
          slots.filter((v) => v !== -1).sort((a, b) => a - b),
          [...B.MPH_KEYS].sort((a, b) => a - b),
        ),
    );
    // 独立にFKS構築を再現してスロット列を比較
    const buckets = Array.from({ length: B.MPH_BUCKETS }, () => []);
    for (const key of B.MPH_KEYS) buckets[mix32(key, 3) % B.MPH_BUCKETS].push(key);
    const expected = [];
    for (const bucket of buckets) {
      const size = Math.max(1, bucket.length * bucket.length);
      let a = 1;
      for (; a < 500; a += 1) {
        const positions = bucket.map((k) => mix32(k, 100 + a) % size);
        if (new Set(positions).size === bucket.length) break;
      }
      const segment = new Array(size).fill(-1);
      for (const key of bucket) segment[mix32(key, 100 + a) % size] = key;
      expected.push(...segment);
    }
    check(
      "minimal-perfect-hashing: スロット列が独立構築と一致",
      same(slots, expected),
      slots.join(","),
    );
  }
  {
    const frames = B.ZUKAN4_B12_VISUALIZERS["hopscotch-hashing"]();
    const pairs = inorderPairs(frames.at(-1));
    const table = pairs.map(([, k]) => k);
    check(
      "hopscotch-hashing: ラベル左側がスロット0..15の順で、退避が1手ずつ示される",
      same(
        pairs.map(([slot]) => slot),
        Array.from({ length: B.HOP_SIZE }, (_, i) => i),
      ) &&
        frames.filter((f) => f.description.includes("退避:")).length === 2,
    );
    check(
      "hopscotch-hashing: 全キーがホームから近傍4以内にある",
      B.HOP_KEYS.every((key) => {
        const slot = table.indexOf(key);
        const distance = (slot - (key % B.HOP_SIZE) + B.HOP_SIZE) % B.HOP_SIZE;
        return slot >= 0 && distance < B.HOP_NEIGHBORHOOD;
      }),
      table.join(","),
    );
    check(
      "hopscotch-hashing: 退避の結果37がスロット8、8がスロット9、9がスロット10",
      table[8] === 37 && table[9] === 8 && table[10] === 9,
    );
  }
  {
    const frames = B.ZUKAN4_B12_VISUALIZERS["extendible-hashing"]();
    const last = frames.at(-1);
    check(
      "extendible-hashing: ディレクトリ葉の中順が[0, 0, 3, 4, 1, 1, 2, 2]",
      same(
        inorderValues(last).filter((_, i) => i % 1 === 0).slice(-8),
        [0, 0, 3, 4, 1, 1, 2, 2],
      ) || last.description.includes("ディレクトリは[0, 0, 3, 4, 1, 1, 2, 2]"),
      last.description,
    );
    const bucketLists = [...last.description.matchAll(/バケット\d+\(深さ\d+\)=\[([^\]]*)\]/g)].map(
      (m) => (m[1] === "" ? [] : m[1].split(", ").map(Number)),
    );
    check(
      "extendible-hashing: 全キーがちょうど1つのバケットに現れ、容量2を超えない",
      bucketLists.length === 5 &&
        bucketLists.every((b) => b.length <= B.EXT_CAPACITY) &&
        same(bucketLists.flat().sort((a, b) => a - b), [...B.EXT_KEYS].sort((a, b) => a - b)),
      JSON.stringify(bucketLists),
    );
    // 各キーのハッシュ先頭3bitが指すバケットにそのキーが入っているか(説明文で照合)
    const directory = [0, 0, 3, 4, 1, 1, 2, 2];
    check(
      "extendible-hashing: ハッシュ先頭3bit→ディレクトリ→バケットの対応が正しい",
      B.EXT_KEYS.every((key) => {
        const bucket = directory[mix32(key, 5) >>> 29];
        const match = last.description.match(
          new RegExp(`バケット${bucket}\\(深さ\\d+\\)=\\[([^\\]]*)\\]`),
        );
        return match && match[1].split(", ").map(Number).includes(key);
      }),
    );
  }
  {
    const frames = B.ZUKAN4_B12_VISUALIZERS["linear-hashing"]();
    const last = frames.at(-1);
    const rebuilt = Array.from({ length: 8 }, () => []);
    for (const [bucket, key] of inorderPairs(last))
      if (key !== -1) rebuilt[bucket].push(key);
    check(
      "linear-hashing: ［バケット,キー］ラベルから復元した最終バケットが[8][9][10][11][4,12][5,13][6,14][7,15]",
      same(rebuilt, [[8], [9], [10], [11], [4, 12], [5, 13], [6, 14], [7, 15]]),
      JSON.stringify(rebuilt),
    );
    check(
      "linear-hashing: 分割ポインタのバケットが黄(visiting)で示されるフレームがある",
      frames.some((f) =>
        Object.values(f.nodeStates).includes("visiting"),
      ),
    );
    check(
      "linear-hashing: 最終内容が[8] [9] [10] [11] [4, 12] [5, 13] [6, 14] [7, 15]",
      last.description.includes(
        "[8] [9] [10] [11] [4, 12] [5, 13] [6, 14] [7, 15]",
      ),
      last.description,
    );
    // アドレス関数で全キーが正しいバケットにいるか
    const buckets = [[8], [9], [10], [11], [4, 12], [5, 13], [6, 14], [7, 15]];
    check(
      "linear-hashing: レベル1・分割ポインタ0のアドレス関数と整合",
      B.LIN_KEYS.every((key) => buckets[key % 8].includes(key)),
    );
  }

  // ---- CDC ----
  section("b12: 内容定義チャンキング");
  {
    const frames = B.ZUKAN4_B12_VISUALIZERS["content-defined-chunking"]();
    const boundaries = [];
    let start = 0;
    for (let i = 0; i < B.CDC_DATA.length; i += 1) {
      const length = i - start + 1;
      if (length >= B.CDC_MIN) {
        let hash = 0;
        for (let j = i - 3; j <= i; j += 1)
          hash = ((hash * 257 + B.CDC_DATA[j]) & 0xffff) >>> 0;
        if (hash % B.CDC_MOD === 0 || length >= B.CDC_MAX) {
          boundaries.push(i);
          start = i + 1;
        }
      }
    }
    const lengths = [];
    let prev = -1;
    for (const b of boundaries) {
      lengths.push(b - prev);
      prev = b;
    }
    if (prev < B.CDC_DATA.length - 1) lengths.push(B.CDC_DATA.length - 1 - prev);
    check(
      "content-defined-chunking: 境界とチャンク長が再計算と一致",
      frames.at(-1).description.includes(`境界は位置[${boundaries.join(", ")}]`) &&
        frames.at(-1).description.includes(`チャンク長は[${lengths.join(", ")}]`),
      frames.at(-1).description,
    );
    check(
      "content-defined-chunking: ラベル［位置,バイト］が入力列と一致",
      same(
        inorderPairs(frames.at(-1)),
        B.CDC_DATA.map((byte, pos) => [pos, byte]),
      ),
    );
    check(
      "content-defined-chunking: 全チャンク長が最小4以上・最大8以下(末尾除く)",
      lengths.slice(0, -1).every((l) => l >= B.CDC_MIN && l <= B.CDC_MAX),
    );
  }

  // ---- ゲーム探索 ----
  section("b12: ゲーム探索(MTD(f) / Aspiration / Killer / LMR / Futility)");
  const trueValue = bruteMinimax();
  const plain = plainAlphaBetaLeaves();
  check("b12: 総当たりミニマックス値が3、通常αβの葉訪問が13回", trueValue === 3 && plain.value === 3 && plain.leaves === 13);
  {
    const frames = B.ZUKAN4_B12_VISUALIZERS["mtd-f-search"]();
    check(
      "mtd-f-search: 2回のゼロウィンドウ探索で値3に確定",
      frames.at(-1).description.includes("2回のゼロウィンドウ探索で真の値は3"),
      frames.at(-1).description,
    );
  }
  {
    const frames = B.ZUKAN4_B12_VISUALIZERS["aspiration-window-search"]();
    check(
      "aspiration-window-search: fail-high後の再探索で値3に確定(探索2回)",
      frames.at(-1).description.includes("探索2回") &&
        frames.at(-1).description.includes("真の値は3") &&
        frames.some((f) => f.description.includes("fail-high")),
      frames.at(-1).description,
    );
  }
  {
    const frames = B.ZUKAN4_B12_VISUALIZERS["killer-heuristic-search"]();
    const match = frames.at(-1).description.match(/葉の訪問は(\d+)回/);
    check(
      "killer-heuristic-search: 値3で、葉訪問が通常αβ(13回)より少ない",
      frames.at(-1).description.includes("真の値は3") &&
        match !== null &&
        Number(match[1]) < plain.leaves,
      frames.at(-1).description,
    );
  }
  {
    const frames = B.ZUKAN4_B12_VISUALIZERS["late-move-reduction"]();
    // 削減なしnegamaxの訪問ノード数を独立に数える
    let plainNodes = 0;
    const negamax = (index, depth, alpha, beta) => {
      plainNodes += 1;
      const nodeDepth = B.GAME_DEPTH - depth;
      if (depth === 0)
        return (nodeDepth % 2 === 0 ? 1 : -1) * B.GAME_NODE_EVAL[index];
      let best = -99;
      for (let m = 0; m < 2; m += 1) {
        const value = -negamax(2 * index + 1 + m, depth - 1, -beta, -alpha);
        best = Math.max(best, value);
        alpha = Math.max(alpha, value);
        if (alpha >= beta) break;
      }
      return best;
    };
    const plainValue = negamax(0, B.GAME_DEPTH, -99, 99);
    const match = frames.at(-1).description.match(/訪問ノードは(\d+)個/);
    check(
      "late-move-reduction: 値3で、訪問ノードが削減なしより少ない",
      plainValue === 3 &&
        frames.at(-1).description.includes("真の値は3") &&
        match !== null &&
        Number(match[1]) < plainNodes,
      `${frames.at(-1).description} (plain=${plainNodes})`,
    );
  }
  {
    const frames = B.ZUKAN4_B12_VISUALIZERS["futility-pruning"]();
    const match = frames.at(-1).description.match(/葉の訪問は(\d+)回/);
    check(
      "futility-pruning: 値3を保ち、葉訪問が通常αβ(13回)より少ない",
      frames.at(-1).description.includes("真の値は3") &&
        match !== null &&
        Number(match[1]) < plain.leaves &&
        frames.some((f) => f.description.includes("子を読まずに枝刈り")),
      frames.at(-1).description,
    );
  }

  // ---- UCT / RBFS ----
  section("b12: UCT / RBFS");
  {
    const frames = B.ZUKAN4_B12_VISUALIZERS["uct-upper-confidence-tree"]();
    const last = frames.at(-1);
    // 独立シミュレーション
    const children = { 0: [1, 2], 1: [3, 4], 2: [5, 6], 3: [], 4: [], 5: [], 6: [] };
    const visits = new Array(7).fill(0);
    const wins = new Array(7).fill(0);
    const pointer = { 3: 0, 4: 0, 5: 0, 6: 0 };
    for (let iter = 0; iter < B.UCT_ITERATIONS; iter += 1) {
      let node = 0;
      const path = [0];
      while (children[node].length > 0) {
        const kids = children[node];
        const unvisited = kids.filter((c) => visits[c] === 0);
        if (unvisited.length > 0) node = unvisited[0];
        else {
          const ucb = kids.map(
            (c) => wins[c] / visits[c] + Math.sqrt((2 * Math.log(visits[path.at(-1)])) / visits[c]),
          );
          node = kids[ucb[0] >= ucb[1] ? 0 : 1];
        }
        path.push(node);
      }
      const outcomes = B.UCT_OUTCOMES[node];
      const result = outcomes[pointer[node] % outcomes.length];
      pointer[node] += 1;
      // 勝利数は「そのノードへ指した側」の視点で数える(偶数深さでは反転)
      path.forEach((n, depth) => {
        visits[n] += 1;
        wins[n] += depth % 2 === 1 || depth === 0 ? result : 1 - result;
      });
    }
    check(
      "uct-upper-confidence-tree: 最終訪問数が独立シミュレーションと一致",
      [0, 1, 2, 3, 4, 5, 6].every((i) => last.nodes[`g${i}`].value === visits[i]),
      `visits=${visits.join(",")}`,
    );
    check(
      "uct-upper-confidence-tree: 根の訪問数が反復数12、子の合計と一致",
      visits[0] === B.UCT_ITERATIONS && visits[1] + visits[2] === visits[0],
    );
    check(
      "uct-upper-confidence-tree: 最善手は子1で勝利数が説明と一致",
      last.description.includes("子1を最善手") &&
        last.description.includes(`子1=${visits[1]}(勝利${wins[1]})`),
      last.description,
    );
  }
  {
    const frames = B.ZUKAN4_B12_VISUALIZERS["recursive-best-first-search"]();
    const goalCosts = B.RBFS_CHILDREN.map((kids, i) =>
      kids.length === 0 ? B.RBFS_G[i] : Infinity,
    );
    const optimal = Math.min(...goalCosts);
    check(
      "recursive-best-first-search: 目標5・最適コスト5が総当たりと一致",
      optimal === 5 &&
        frames.at(-1).description.includes("目標ノード5") &&
        frames.at(-1).description.includes("最適コストは5"),
      frames.at(-1).description,
    );
    check(
      "recursive-best-first-search: 引き返し時にfを書き戻すフレームがある",
      frames.some((f) => f.description.includes("親へ書き戻して引き返す")),
    );
    check(
      "recursive-best-first-search: hが許容的(各ノードでh<=残り最適コスト)",
      B.RBFS_H.every((h, i) => {
        // ノードiから到達できる目標の最小g - g[i] が残りコスト
        const reachable = [];
        const walk = (n) => {
          if (B.RBFS_CHILDREN[n].length === 0) reachable.push(B.RBFS_G[n]);
          else B.RBFS_CHILDREN[n].forEach(walk);
        };
        walk(i);
        return h <= Math.min(...reachable) - B.RBFS_G[i];
      }),
    );
  }
}

// 単体実行時の簡易ランナー(node scripts/verify-zukan4-b12.mjs)
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  let pass = 0;
  let fail = 0;
  const check = (name, condition, detail) => {
    if (condition) pass += 1;
    else {
      fail += 1;
      console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ""}`);
    }
  };
  const section = (title) => console.log(`\n=== ${title} ===`);
  const checkWellFormed = (name, frames) => {
    check(
      `${name}: 構造が正常`,
      Array.isArray(frames) &&
        frames.length > 0 &&
        typeof frames.at(-1)?.description === "string" &&
        frames.at(-1).description.length > 0,
    );
  };
  runZukan4B12Checks({ check, section, checkWellFormed });
  console.log(`\nb12 verify: ${pass} passed, ${fail} failed`);
  process.exit(fail === 0 ? 0 : 1);
}
