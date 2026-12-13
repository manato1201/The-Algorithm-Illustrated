import type {
  TreeFrame,
  TreeNode,
  TreeNodeState,
} from "./tree-visualizers.ts";

/**
 * zukan4 バッチ b12(データ構造・ゲーム探索、tree 型)。
 * 状態色の意味は tree 型の語彙に従う:
 * visiting=いま調べている / inserted=確定・配置した / rotating=回転・退けた・枝刈り・再探索。
 * 配列状の構造(スロット列・バケット列)は「中順に読むと左から右の順になる二分木」で表示し、
 * 各フレームの説明でその対応を明記する。-1 は空スロットを表す。
 * 目視改善(C判定8件): ノードの位置だけでは「何番目のスロットか」「どのバケット/レベルか」が
 * 読めなかったため、描画側が [value, hi] と表示するペアラベルを使い、
 * ［スロット,内容］［バケット,キー］［キー,レベル］のように対応そのものをラベルに載せる。
 * あわせて、対応する相手(ホーム位置・近傍・同じ商のrun・XORの3スロット・分割ポインタの
 * バケット・確定チャンク等)を状態色で同時に強調し、回転・退避・分割は前後のフレームに分ける。
 */

type States = Record<string, TreeNodeState>;

function must<T>(value: T | null | undefined): NonNullable<T> {
  if (value === null || value === undefined)
    throw new Error("unexpected null/undefined");
  return value;
}

/** 32bit 整数ミックス。記事側の実装例と同一の式を使う。 */
export function mix32(key: number, seed: number): number {
  let x = Math.imul(key ^ seed, 2654435761) >>> 0;
  x = (x ^ (x >>> 15)) >>> 0;
  x = Math.imul(x, 2246822519) >>> 0;
  x = (x ^ (x >>> 13)) >>> 0;
  return x;
}

/** 配列を、中順が配列順になる平衡二分木としてフレーム化する。 */
function arrayFrame(
  values: number[],
  highlighted: Map<number, TreeNodeState>,
  description: string,
): TreeFrame {
  const nodes: Record<string, TreeNode> = {};
  const build = (lo: number, hi: number): string | null => {
    if (lo > hi) return null;
    const mid = (lo + hi) >> 1;
    const id = `s${mid}`;
    nodes[id] = {
      id,
      value: must(values[mid]),
      left: build(lo, mid - 1),
      right: build(mid + 1, hi),
    };
    return id;
  };
  const rootId = build(0, values.length - 1);
  const nodeStates: States = {};
  for (const [index, state] of highlighted) nodeStates[`s${index}`] = state;
  return { nodes, rootId, nodeStates, description };
}

/**
 * ペア列を、中順がペア列の順になる平衡二分木としてフレーム化する。
 * 描画側は hi があるノードを [value, hi] と表示するので、ラベルは
 * ［位置,内容］［バケット,キー］のような対応表記になる。ids を渡すと
 * フレーム間で同じ要素のノードIDを保てる(補間が要素を追う)。
 */
function pairFrame(
  pairs: Array<[number, number]>,
  highlighted: Map<number, TreeNodeState>,
  description: string,
  ids?: string[],
): TreeFrame {
  const nodes: Record<string, TreeNode> = {};
  const idOf = (index: number): string => ids?.[index] ?? `s${index}`;
  const build = (lo: number, hi: number): string | null => {
    if (lo > hi) return null;
    const mid = (lo + hi) >> 1;
    const id = idOf(mid);
    const [value, pair] = must(pairs[mid]);
    nodes[id] = {
      id,
      value,
      hi: pair,
      left: build(lo, mid - 1),
      right: build(mid + 1, hi),
    };
    return id;
  };
  const rootId = build(0, pairs.length - 1);
  const nodeStates: States = {};
  for (const [index, state] of highlighted) nodeStates[idOf(index)] = state;
  return { nodes, rootId, nodeStates, description };
}

/** スロット列を［スロット番号,内容］ラベルでフレーム化する(-1 は空)。 */
function slotPairFrame(
  contents: number[],
  highlighted: Map<number, TreeNodeState>,
  description: string,
): TreeFrame {
  return pairFrame(
    contents.map((content, slot): [number, number] => [slot, content]),
    highlighted,
    description,
  );
}

type BinNode = {
  key: number;
  left: BinNode | null;
  right: BinNode | null;
};

function binFrame(
  root: BinNode | null,
  highlighted: Map<number, TreeNodeState>,
  description: string,
): TreeFrame {
  const nodes: Record<string, TreeNode> = {};
  const walk = (node: BinNode | null): string | null => {
    if (node === null) return null;
    const id = `k${node.key}`;
    nodes[id] = {
      id,
      value: node.key,
      left: walk(node.left),
      right: walk(node.right),
    };
    return id;
  };
  const rootId = walk(root);
  const nodeStates: States = {};
  for (const [key, state] of highlighted) nodeStates[`k${key}`] = state;
  return { nodes, rootId, nodeStates, description };
}

function inorderKeys(root: BinNode | null): number[] {
  if (root === null) return [];
  return [...inorderKeys(root.left), root.key, ...inorderKeys(root.right)];
}

function treeHeight(root: BinNode | null): number {
  if (root === null) return 0;
  return 1 + Math.max(treeHeight(root.left), treeHeight(root.right));
}

// ---------------------------------------------------------------------------
// AA 木
// ---------------------------------------------------------------------------
export const AA_KEYS = [30, 10, 50, 20, 40, 60, 5, 35];

type AaNode = BinNode & { level: number; left: AaNode | null; right: AaNode | null };

function aaSteps(): TreeFrame[] {
  const frames: TreeFrame[] = [
    {
      nodes: {},
      rootId: null,
      nodeStates: {},
      description:
        "初期状態(空の木)。AA木は赤黒木を「レベル」で表す平衡二分探索木。ラベルは［キー,レベル］で、左の子のレベルは親より小さく、右の子のレベルは親以下、右の右の子は親より小さい、を保つ。破れたらskew(右回転)とsplit(左回転+レベル上げ)で直す",
    },
  ];
  let root: AaNode | null = null;
  let inserting = 0;
  const events: string[] = [];

  // 現在の木全体を［キー,レベル］ラベルで写す。回転の直前にも呼ぶので、
  // 「どの水平リンクが規則を破っているか」が回転前の形で見える。
  const snapshot = (
    highlighted: Map<number, TreeNodeState>,
    description: string,
  ): TreeFrame => {
    const nodes: Record<string, TreeNode> = {};
    const walk = (node: AaNode | null): string | null => {
      if (node === null) return null;
      const id = `k${node.key}`;
      nodes[id] = {
        id,
        value: node.key,
        hi: node.level,
        left: walk(node.left),
        right: walk(node.right),
      };
      return id;
    };
    const rootId = walk(root);
    const nodeStates: States = {};
    for (const [key, state] of highlighted) nodeStates[`k${key}`] = state;
    return { nodes, rootId, nodeStates, description };
  };
  const violation = (
    keys: number[],
    description: string,
  ): void => {
    const highlighted = new Map<number, TreeNodeState>();
    for (const key of keys) highlighted.set(key, "rotating");
    if (!highlighted.has(inserting)) highlighted.set(inserting, "inserted");
    frames.push(snapshot(highlighted, description));
  };

  // 挿入は経路を記録して下から戻り、回転のたびに親(または根)の子参照を
  // 即座に張り替える。こうすると回転直前のフレームでも木全体が整合する。
  const insert = (key: number): void => {
    const node: AaNode = { key, level: 1, left: null, right: null };
    if (root === null) {
      root = node;
      return;
    }
    const path: AaNode[] = [];
    let cur: AaNode = root;
    for (;;) {
      path.push(cur);
      if (key < cur.key) {
        if (cur.left === null) {
          cur.left = node;
          break;
        }
        cur = cur.left;
      } else if (key > cur.key) {
        if (cur.right === null) {
          cur.right = node;
          break;
        }
        cur = cur.right;
      } else {
        return;
      }
    }
    const replace = (parent: AaNode | null, old: AaNode, next: AaNode): void => {
      if (parent === null) root = next;
      else if (parent.left === old) parent.left = next;
      else parent.right = next;
    };
    for (let i = path.length - 1; i >= 0; i -= 1) {
      let t = must(path[i]);
      const parent = i > 0 ? must(path[i - 1]) : null;
      if (t.left !== null && t.left.level === t.level) {
        events.push(`skew(${t.key}を右回転)`);
        violation(
          [t.left.key, t.key],
          `キー${inserting}を挿入中: 左の子${t.left.key}と親${t.key}が同レベル${t.level}になり「左の子<親」が破れた(ピンクの水平リンク)。skewで${t.key}を右回転し、${t.left.key}を上に上げる`,
        );
        const l = t.left;
        t.left = l.right;
        l.right = t;
        replace(parent, t, l);
        t = l;
      }
      if (
        t.right !== null &&
        t.right.right !== null &&
        t.right.right.level === t.level
      ) {
        events.push(`split(${t.key}を左回転し${t.right.key}のレベル上げ)`);
        violation(
          [t.key, t.right.key, t.right.right.key],
          `キー${inserting}を挿入中: ${t.key}→${t.right.key}→${t.right.right.key}と右へ同レベル${t.level}が2つ続いた(ピンク)。splitで${t.key}を左回転し、真ん中の${t.right.key}のレベルを${t.level + 1}に上げる`,
        );
        const r = t.right;
        t.right = r.left;
        r.left = t;
        r.level += 1;
        replace(parent, t, r);
      }
    }
  };

  for (const key of AA_KEYS) {
    events.length = 0;
    inserting = key;
    insert(key);
    frames.push(
      snapshot(
        new Map([[key, "inserted"]]),
        `キー${key}(緑)を挿入完了${events.length > 0 ? `: ${events.join("、")}` : "(回転なし)"}。根は${must<AaNode>(root).key}［キー,レベル］、左の子<親・右の子<=親に戻った`,
      ),
    );
  }
  frames.push(
    snapshot(
      new Map(),
      `完了。根は${must<AaNode>(root).key}、高さ${treeHeight(root)}、中順は[${inorderKeys(root).join(", ")}]。ラベル［キー,レベル］で、どのノードでも左の子のレベルは親より小さく、右の子は親以下に保たれている`,
    ),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// 暗黙的 Treap(位置をキーとする Treap)
// ---------------------------------------------------------------------------
export const IMPLICIT_VALUES = [10, 20, 30, 40, 50, 60, 70];
export const IMPLICIT_PRIORITIES = [5, 9, 3, 12, 7, 15, 4];
export const IMPLICIT_SPLIT_K = 3;

type ImplicitNode = BinNode & {
  priority: number;
  size: number;
  left: ImplicitNode | null;
  right: ImplicitNode | null;
};

function implicitTreapSteps(): TreeFrame[] {
  const frames: TreeFrame[] = [
    {
      nodes: {},
      rootId: null,
      nodeStates: {},
      description:
        "初期状態(空の木)。暗黙的Treapはキーの代わりに中順の位置(添字)で配列を表し、部分木サイズでsplit/mergeする",
    },
  ];
  const size = (t: ImplicitNode | null): number => (t === null ? 0 : t.size);
  const upd = (t: ImplicitNode): void => {
    t.size = 1 + size(t.left) + size(t.right);
  };
  const merge = (
    a: ImplicitNode | null,
    b: ImplicitNode | null,
  ): ImplicitNode | null => {
    if (a === null) return b;
    if (b === null) return a;
    if (a.priority > b.priority) {
      a.right = merge(a.right, b);
      upd(a);
      return a;
    }
    b.left = merge(a, b.left);
    upd(b);
    return b;
  };
  const split = (
    t: ImplicitNode | null,
    k: number,
  ): [ImplicitNode | null, ImplicitNode | null] => {
    if (t === null) return [null, null];
    if (k <= size(t.left)) {
      const [l, r] = split(t.left, k);
      t.left = r;
      upd(t);
      return [l, t];
    }
    const [l, r] = split(t.right, k - size(t.left) - 1);
    t.right = l;
    upd(t);
    return [t, r];
  };

  let root: ImplicitNode | null = null;
  IMPLICIT_VALUES.forEach((value, i) => {
    const node: ImplicitNode = {
      key: value,
      priority: must(IMPLICIT_PRIORITIES[i]),
      size: 1,
      left: null,
      right: null,
    };
    root = merge(root, node);
    frames.push(
      binFrame(
        root,
        new Map([[value, "inserted"]]),
        `値${value}(優先度${node.priority})を末尾にmerge。列は[${inorderKeys(root).join(", ")}]、根は優先度最大の${must(root).key}`,
      ),
    );
  });

  const [left, right] = split(root, IMPLICIT_SPLIT_K);
  frames.push(
    binFrame(
      left,
      new Map(),
      `split(root, ${IMPLICIT_SPLIT_K})の左側: 先頭${IMPLICIT_SPLIT_K}要素[${inorderKeys(left).join(", ")}](部分木サイズだけを見て切り分ける)`,
    ),
  );
  frames.push(
    binFrame(
      right,
      new Map(),
      `splitの右側: 残り[${inorderKeys(right).join(", ")}]。2つをmergeすれば元の列に戻る`,
    ),
  );
  root = merge(left, right);
  frames.push(
    binFrame(
      root,
      new Map(),
      `完了。merge後の列は[${inorderKeys(root).join(", ")}]、根は${must(root).key}、要素数${size(root)}。区間の切り貼りが期待O(log n)でできる`,
    ),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// Zip 木
// ---------------------------------------------------------------------------
export const ZIP_KEYS = [10, 20, 30, 40, 50, 60, 70];
export const ZIP_RANKS = [1, 3, 0, 2, 4, 1, 2];

type ZipNode = BinNode & {
  rank: number;
  left: ZipNode | null;
  right: ZipNode | null;
};

function zipTreeSteps(): TreeFrame[] {
  const frames: TreeFrame[] = [
    {
      nodes: {},
      rootId: null,
      nodeStates: {},
      description:
        "初期状態(空の木)。Zip木は幾何分布に従うランク(小さな整数)を優先度に使い、同じランクでは小さいキーが上になるよう決める",
    },
  ];
  const split = (
    t: ZipNode | null,
    key: number,
  ): [ZipNode | null, ZipNode | null] => {
    if (t === null) return [null, null];
    if (key <= t.key) {
      const [l, r] = split(t.left, key);
      t.left = r;
      return [l, t];
    }
    const [l, r] = split(t.right, key);
    t.right = l;
    return [t, r];
  };
  const merge = (a: ZipNode | null, b: ZipNode | null): ZipNode | null => {
    if (a === null) return b;
    if (b === null) return a;
    if (a.rank > b.rank || (a.rank === b.rank && a.key < b.key)) {
      a.right = merge(a.right, b);
      return a;
    }
    b.left = merge(a, b.left);
    return b;
  };

  let root: ZipNode | null = null;
  ZIP_KEYS.forEach((key, i) => {
    const rank = must(ZIP_RANKS[i]);
    const [l, r] = split(root, key);
    root = merge(merge(l, { key, rank, left: null, right: null }), r);
    frames.push(
      binFrame(
        root,
        new Map([[key, "inserted"]]),
        `キー${key}(ランク${rank})を挿入。根は${must(root).key}、中順は[${inorderKeys(root).join(", ")}]`,
      ),
    );
  });
  frames.push(
    binFrame(
      root,
      new Map(),
      `完了。根はランク最大の${must<ZipNode>(root).key}(ランク${must<ZipNode>(root).rank})、高さ${treeHeight(root)}、中順は[${inorderKeys(root).join(", ")}]`,
    ),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// ランダム化二分探索木
// ---------------------------------------------------------------------------
export const RAND_BST_KEYS = [30, 10, 50, 20, 40, 60, 5];
export const RAND_BST_RANDS = [
  0.9, 0.8, 0.1, 0.7, 0.6, 0.05, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4,
];

type RandNode = BinNode & {
  size: number;
  left: RandNode | null;
  right: RandNode | null;
};

function randomizedBstSteps(): TreeFrame[] {
  const frames: TreeFrame[] = [
    {
      nodes: {},
      rootId: null,
      nodeStates: {},
      description:
        "初期状態(空の木)。ランダム化二分探索木は、サイズnの部分木へ確率1/(n+1)で根として挿入し、それ以外は左右へ再帰する",
    },
  ];
  const size = (t: RandNode | null): number => (t === null ? 0 : t.size);
  const upd = (t: RandNode): void => {
    t.size = 1 + size(t.left) + size(t.right);
  };
  const split = (
    t: RandNode | null,
    key: number,
  ): [RandNode | null, RandNode | null] => {
    if (t === null) return [null, null];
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
  let randIndex = 0;
  const events: string[] = [];
  const insert = (t: RandNode | null, key: number): RandNode => {
    if (t === null) return { key, size: 1, left: null, right: null };
    const r = must(RAND_BST_RANDS[randIndex]);
    randIndex += 1;
    if (r < 1 / (t.size + 1)) {
      events.push(
        `乱数${r} < 1/${t.size + 1} なので${key}を部分木(根${t.key})の新しい根にする`,
      );
      const [l, rr] = split(t, key);
      const node: RandNode = { key, size: 1, left: l, right: rr };
      upd(node);
      return node;
    }
    events.push(`乱数${r} >= 1/${t.size + 1} なので${t.key}の${key < t.key ? "左" : "右"}へ進む`);
    if (key < t.key) t.left = insert(t.left, key);
    else t.right = insert(t.right, key);
    upd(t);
    return t;
  };

  let root: RandNode | null = null;
  for (const key of RAND_BST_KEYS) {
    events.length = 0;
    root = insert(root, key);
    frames.push(
      binFrame(
        root,
        new Map([[key, "inserted"]]),
        `${key}を挿入: ${events.length > 0 ? events.join("、") : "最初の根"}。中順は[${inorderKeys(root).join(", ")}]`,
      ),
    );
  }
  frames.push(
    binFrame(
      root,
      new Map(),
      `完了。根は${must(root).key}、高さ${treeHeight(root)}、中順は[${inorderKeys(root).join(", ")}]。挿入順によらず期待高さO(log n)になる`,
    ),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// LSM 木
// ---------------------------------------------------------------------------
export const LSM_FIRST: Array<[number, number]> = [
  [10, 1],
  [30, 1],
  [20, 1],
];
export const LSM_SECOND: Array<[number, number]> = [
  [20, 2],
  [40, 1],
  [10, -1],
];

function lsmTreeSteps(): TreeFrame[] {
  // run/memtable ごとに「見出しノード(値=0:memtable, 1:run1, 2:run2, 3:併合後run)」を置き、
  // その左部分木に整列済みエントリ［キー,値］をぶら下げる。新しいグループが根側(上・左)、
  // 古いrunは右下にぶら下がるので、レベルの新旧とrunの中身が同時に見える。
  type Group = {
    header: number;
    headerState?: TreeNodeState;
    entries: Array<[number, number]>;
    entryStates: Map<number, TreeNodeState>;
  };
  const groupFrame = (groups: Group[], description: string): TreeFrame => {
    const nodes: Record<string, TreeNode> = {};
    const nodeStates: States = {};
    const buildGroup = (index: number): string | null => {
      const group = groups[index];
      if (group === undefined) return null;
      const headerId = `h${group.header}`;
      const entries = [...group.entries].sort((a, b) => a[0] - b[0]);
      const buildEntries = (lo: number, hi: number): string | null => {
        if (lo > hi) return null;
        const mid = (lo + hi) >> 1;
        const [key, value] = must(entries[mid]);
        const id = `h${group.header}k${key}`;
        nodes[id] = {
          id,
          value: key,
          hi: value,
          left: buildEntries(lo, mid - 1),
          right: buildEntries(mid + 1, hi),
        };
        const state = group.entryStates.get(key);
        if (state !== undefined) nodeStates[id] = state;
        return id;
      };
      nodes[headerId] = {
        id: headerId,
        value: group.header,
        left: buildEntries(0, entries.length - 1),
        right: buildGroup(index + 1),
      };
      if (group.headerState !== undefined)
        nodeStates[headerId] = group.headerState;
      return headerId;
    };
    const rootId = buildGroup(0);
    return { nodes, rootId, nodeStates, description };
  };
  const all = (
    entries: Array<[number, number]>,
    state: TreeNodeState,
  ): Map<number, TreeNodeState> =>
    new Map(entries.map(([k]): [number, TreeNodeState] => [k, state]));
  const run1: Array<[number, number]> = [...new Map(LSM_FIRST).entries()];
  const run2: Array<[number, number]> = [...new Map(LSM_SECOND).entries()];
  const label =
    "見出し0=memtable、1=run1、2=run2、3=併合後run。葉は［キー,値］でキー順に並ぶ";

  const frames: TreeFrame[] = [];
  frames.push(
    groupFrame(
      [{ header: 0, headerState: "visiting", entries: run1, entryStates: all(run1, "visiting") }],
      `${label}。書き込みはまずメモリ上のmemtable(見出し0、黄)へ入り、キー順に整列して保持される: [10:1, 20:1, 30:1]`,
    ),
  );
  frames.push(
    groupFrame(
      [{ header: 1, headerState: "inserted", entries: run1, entryStates: all(run1, "inserted") }],
      `${label}。memtableが満ちたら整列済みのままディスクへ書き出す(flush)。見出しが0から1(run1、緑)に変わり、run1 = [10:1, 20:1, 30:1]がL0に置かれる`,
    ),
  );
  frames.push(
    groupFrame(
      [
        {
          header: 0,
          headerState: "visiting",
          entries: run2,
          entryStates: new Map<number, TreeNodeState>([
            [10, "rotating"],
            [20, "visiting"],
            [40, "visiting"],
          ]),
        },
        { header: 1, entries: run1, entryStates: new Map() },
      ],
      `${label}。新しいmemtable(上・左、見出し0)には更新20:2、新規40:1、削除印(tombstone、ピンク)10:-1が入る。古いrun1は右下にそのまま残り、削除も「書き込み」として記録するのが要点`,
    ),
  );
  frames.push(
    groupFrame(
      [
        {
          header: 2,
          headerState: "inserted",
          entries: run2,
          entryStates: new Map<number, TreeNodeState>([
            [10, "rotating"],
            [20, "inserted"],
            [40, "inserted"],
          ]),
        },
        { header: 1, entries: run1, entryStates: new Map() },
      ],
      `${label}。flushしてrun2(見出し2)= [10:-1, 20:2, 40:1]ができ、run1(見出し1)と並ぶ。同じキー10と20が2つのrunに存在し、新しいrun2が上にある`,
    ),
  );
  frames.push(
    groupFrame(
      [
        {
          header: 2,
          headerState: "visiting",
          entries: run2,
          entryStates: new Map<number, TreeNodeState>([
            [20, "visiting"],
          ]),
        },
        {
          header: 1,
          entries: run1,
          entryStates: new Map<number, TreeNodeState>([
            [20, "rotating"],
          ]),
        },
      ],
      `${label}。読み取り例: キー20を探すと新しいrun2の［20,2］(黄)で見つかるので、古いrun1の［20,1］(ピンク)は見ない。新→旧の順に探すため更新が即座に効く`,
    ),
  );
  frames.push(
    groupFrame(
      [
        {
          header: 2,
          headerState: "inserted",
          entries: run2,
          entryStates: all(run2, "inserted"),
        },
        {
          header: 1,
          entries: run1,
          entryStates: new Map<number, TreeNodeState>([
            [10, "rotating"],
            [20, "rotating"],
            [30, "inserted"],
          ]),
        },
      ],
      `${label}。コンパクション: run2とrun1をキー順にマージし、重なるキーは新しいrun2を採用する(緑)。run1の10と20(ピンク)は捨てられ、10はtombstoneで消え、20は2に更新される`,
    ),
  );
  const merged = new Map<number, number>();
  for (const [k, v] of run1) merged.set(k, v);
  for (const [k, v] of run2) merged.set(k, v);
  const items = [...merged.entries()]
    .filter(([, v]) => v !== -1)
    .sort((a, b) => a[0] - b[0]);
  frames.push(
    groupFrame(
      [{ header: 3, headerState: "inserted", entries: items, entryStates: all(items, "inserted") }],
      `${label}。完了。併合後のrun(見出し3)は[${items.map(([k, v]) => `${k}:${v}`).join(", ")}]の${items.length}件だけで、古いrun1とrun2は破棄できる。書き込みは追記、整理は後からまとめて、がLSM木の形`,
    ),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// 商フィルタ(Quotient Filter)
// ---------------------------------------------------------------------------
export const QF_KEYS = [9, 17, 26, 12, 16, 5, 10];
export const QF_SLOTS = 8;

function quotientFilterSteps(): TreeFrame[] {
  const frames: TreeFrame[] = [];
  const qr = (key: number): [number, number] => {
    const h = mix32(key, 7) % 64;
    return [h >> 3, h & 7];
  };
  const build = (
    keys: number[],
  ): {
    slots: number[];
    occ: number[];
    cont: number[];
    shifted: number[];
    slotByKey: Map<number, number>;
  } => {
    const entries = keys
      .map((key) => ({ key, q: qr(key)[0], r: qr(key)[1] }))
      .sort((a, b) => a.q - b.q || a.r - b.r);
    const slots = new Array<number>(QF_SLOTS).fill(-1);
    const occ = new Array<number>(QF_SLOTS).fill(0);
    const cont = new Array<number>(QF_SLOTS).fill(0);
    const shifted = new Array<number>(QF_SLOTS).fill(0);
    const slotByKey = new Map<number, number>();
    let prevQ = -1;
    for (const e of entries) {
      let s = e.q;
      while (slots[s] !== -1) s += 1;
      slots[s] = e.r;
      slotByKey.set(e.key, s);
      occ[e.q] = 1;
      cont[s] = e.q === prevQ ? 1 : 0;
      shifted[s] = s === e.q ? 0 : 1;
      prevQ = e.q;
    }
    return { slots, occ, cont, shifted, slotByKey };
  };

  const label = "ラベルは［スロット,剰余］(-1は空)、中順がスロット0→7の順";
  frames.push(
    slotPairFrame(
      new Array<number>(QF_SLOTS).fill(-1),
      new Map(),
      `初期状態。${label}。ハッシュの下位6bitのうち上位3bitが商(=本来のスロット位置)、下位3bitが剰余で、スロットには剰余だけを保存する`,
    ),
  );
  const inserted: number[] = [];
  for (const key of QF_KEYS) {
    inserted.push(key);
    const { slots, occ, cont, shifted, slotByKey } = build(inserted);
    const [q, r] = qr(key);
    const slot = must(slotByKey.get(key));
    // ホーム(商の位置)=黄、ずれる原因になった間のスロット=ピンク、置いた先=緑。
    // ラベルの左側がスロット番号なので、商と実際の位置のずれがそのまま読める。
    const highlighted = new Map<number, TreeNodeState>();
    slots.forEach((value, s) => {
      if (value !== -1) highlighted.set(s, "inserted");
    });
    for (let s = q; s < slot; s += 1) highlighted.set(s, "rotating");
    if (slot !== q) highlighted.set(q, "visiting");
    highlighted.set(slot, "inserted");
    frames.push(
      slotPairFrame(
        slots,
        highlighted,
        `${label}。キー${key}: 商${q}(ホームはスロット${q}${slot === q ? "" : "、黄"})・剰余${r}をスロット${slot}(緑)へ${slot === q ? "そのまま置く" : `置く。ホームから置き先の手前までが先行するrunに占められているため右へずれる`}。メタデータ(スロット0→7順) occupied=${occ.join("")} continuation=${cont.join("")} shifted=${shifted.join("")}`,
      ),
    );
  }
  const { slots, occ, cont, shifted } = build(QF_KEYS);
  const finalHighlighted = new Map<number, TreeNodeState>();
  slots.forEach((value, slot) => {
    if (value === -1) return;
    finalHighlighted.set(slot, shifted[slot] === 1 ? "rotating" : "inserted");
  });
  frames.push(
    slotPairFrame(
      slots,
      finalHighlighted,
      `${label}。完了。スロット列は[${slots.join(", ")}]、occupied=${occ.join("")} continuation=${cont.join("")} shifted=${shifted.join("")}(いずれもスロット0→7順)。ピンクはホームからずれた剰余、緑はずれていない剰余。検索例キー12は商1・剰余2で、occupiedの2番目の1が商1のrun開始(スロット3)を指し、そこの剰余2と一致して見つかる`,
    ),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// Xor フィルタ / Binary Fuse フィルタ(剥離法)
// ---------------------------------------------------------------------------
export const XOR_KEYS = [10, 25, 33, 47, 58, 71, 86, 99];
export const XOR_SIZE = 12;
export const BF_KEYS = [10, 25, 33, 47, 58, 71, 86, 99];
export const BF_SEGMENT_LENGTH = 4;
export const BF_SEGMENTS = 4;

function fingerprint(key: number): number {
  return (mix32(key, 99) % 255) + 1;
}

function peelingSteps(
  keys: number[],
  size: number,
  hashes: (key: number) => number[],
  intro: string,
  finalNote: string,
): TreeFrame[] {
  const frames: TreeFrame[] = [];
  const slots = new Array<number>(size).fill(-1);
  frames.push(
    arrayFrame(
      slots,
      new Map(),
      `${intro}図は${size}スロットを中順が左→右になる二分木で表示し、-1は未割当`,
    ),
  );
  const remaining = new Set(keys);
  const stack: Array<[number, number]> = [];
  while (remaining.size > 0) {
    const count = new Array<number>(size).fill(0);
    for (const key of remaining)
      for (const s of hashes(key)) count[s] = must(count[s]) + 1;
    let found: [number, number] | null = null;
    for (const key of [...remaining].sort((a, b) => a - b)) {
      for (const s of hashes(key)) {
        if (count[s] === 1) {
          found = [key, s];
          break;
        }
      }
      if (found !== null) break;
    }
    if (found === null) throw new Error("peeling failed");
    const [key, slot] = found;
    stack.push(found);
    remaining.delete(key);
    frames.push(
      arrayFrame(
        slots,
        new Map([[slot, "visiting"]]),
        `剥離: スロット${slot}を指すキーは${key}だけなので、${key}を取り除いて記録する(残り${remaining.size}キー)`,
      ),
    );
  }
  for (const [key, slot] of [...stack].reverse()) {
    let value = fingerprint(key);
    for (const s of hashes(key))
      if (s !== slot) value ^= must(slots[s]) === -1 ? 0 : must(slots[s]);
    slots[slot] = value & 0xff;
    frames.push(
      arrayFrame(
        slots,
        new Map([[slot, "inserted"]]),
        `逆順に割当: キー${key}の指紋${fingerprint(key)}に合わせ、スロット${slot}へ${value}を書く(他2スロットとのXORが指紋になる)`,
      ),
    );
  }
  const finalSlots = slots.map((v) => (v === -1 ? 0 : v));
  frames.push(
    arrayFrame(
      finalSlots,
      new Map(),
      `完了。スロット列は[${finalSlots.join(", ")}](未割当スロットは0)。${finalNote}`,
    ),
  );
  return frames;
}

function xorFilterSteps(): TreeFrame[] {
  const seg = XOR_SIZE / 3;
  const hashes = (key: number): number[] => [
    mix32(key, 1) % seg,
    seg + (mix32(key, 2) % seg),
    2 * seg + (mix32(key, 3) % seg),
  ];
  const frames: TreeFrame[] = [];
  const slots = new Array<number>(XOR_SIZE).fill(-1);
  const example = must(XOR_KEYS[0]);
  frames.push(
    slotPairFrame(
      slots,
      new Map(hashes(example).map((s): [number, TreeNodeState] => [s, "visiting"])),
      `ラベルは［スロット,内容］(-1は未割当)、中順がスロット0→11の順。配列は3区画(スロット0〜3 / 4〜7 / 8〜11)に分かれ、各キーは各区画から1つずつ計3スロットを指す。例: キー${example}はスロット${hashes(example).join(", ")}(黄)を指し、この3つのXORが指紋${fingerprint(example)}になるよう値を決める。${XOR_KEYS.length}キーに対し${XOR_SIZE}スロット(1.5倍)`,
    ),
  );
  // 剥離中は内容の代わりに「そのスロットを指す残りキー数」を表示する。
  // 数が1のスロットだけが剥離でき、-1の列ではなく数の減り方が見える。
  const remaining = new Set(XOR_KEYS);
  const stack: Array<[number, number]> = [];
  while (remaining.size > 0) {
    const count = new Array<number>(XOR_SIZE).fill(0);
    for (const key of remaining)
      for (const s of hashes(key)) count[s] = must(count[s]) + 1;
    let found: [number, number] | null = null;
    for (const key of [...remaining].sort((a, b) => a - b)) {
      for (const s of hashes(key)) {
        if (count[s] === 1) {
          found = [key, s];
          break;
        }
      }
      if (found !== null) break;
    }
    if (found === null) throw new Error("peeling failed");
    const [key, slot] = found;
    const highlighted = new Map<number, TreeNodeState>();
    for (const s of hashes(key)) highlighted.set(s, "rotating");
    highlighted.set(slot, "visiting");
    frames.push(
      slotPairFrame(
        count,
        highlighted,
        `剥離中。ラベルは［スロット,そのスロットを指す残りキー数］。キー${key}の3スロット${hashes(key).join(", ")}のうち、数が1なのはスロット${slot}(黄)だけなので、キー${key}を取り除いて記録する(残り${remaining.size - 1}キー)。他の2スロット(ピンク)はまだ他のキーと共有している`,
      ),
    );
    stack.push(found);
    remaining.delete(key);
  }
  for (const [key, slot] of [...stack].reverse()) {
    let value = fingerprint(key);
    const others = hashes(key).filter((s) => s !== slot);
    for (const s of others)
      value ^= must(slots[s]) === -1 ? 0 : must(slots[s]);
    slots[slot] = value & 0xff;
    const highlighted = new Map<number, TreeNodeState>();
    slots.forEach((value, s) => {
      if (value !== -1) highlighted.set(s, "inserted");
    });
    for (const s of others) highlighted.set(s, "visiting");
    highlighted.set(slot, "inserted");
    const otherText = others
      .map((s) => `スロット${s}=${must(slots[s]) === -1 ? "未割当(0扱い)" : must(slots[s])}`)
      .join("、");
    frames.push(
      slotPairFrame(
        slots,
        highlighted,
        `逆順に割当。ラベルは［スロット,書いた値］(-1は未割当)。キー${key}の3スロット${hashes(key).join(", ")}のうち${otherText}(黄)なので、スロット${slot}(緑)へ${value}を書く: ${value} XOR ${others.map((s) => (must(slots[s]) === -1 ? 0 : must(slots[s]))).join(" XOR ")} = 指紋${fingerprint(key)}`,
      ),
    );
  }
  const finalSlots = slots.map((v) => (v === -1 ? 0 : v));
  const finalHighlighted = new Map<number, TreeNodeState>();
  finalSlots.forEach((value, slot) => {
    if (slots[slot] !== -1) finalHighlighted.set(slot, "inserted");
  });
  frames.push(
    slotPairFrame(
      finalSlots,
      finalHighlighted,
      `ラベルは［スロット,値］。完了。スロット列は[${finalSlots.join(", ")}](緑が書き込んだスロット、未割当は0)。3区画(0〜3 / 4〜7 / 8〜11)から1つずつ読む3スロットのXORが、${XOR_KEYS.length}キー全てで指紋と一致し、非メンバーはほぼ確実に弾かれる`,
    ),
  );
  return frames;
}

function binaryFuseFilterSteps(): TreeFrame[] {
  const size = BF_SEGMENT_LENGTH * BF_SEGMENTS;
  return peelingSteps(
    BF_KEYS,
    size,
    (key) => {
      const start = mix32(key, 1) % BF_SEGMENTS;
      return [0, 1, 2].map(
        (i) =>
          ((start + i) % BF_SEGMENTS) * BF_SEGMENT_LENGTH +
          (mix32(key, 10 + i) % BF_SEGMENT_LENGTH),
      );
    },
    `Binary Fuseフィルタは配列を長さ${BF_SEGMENT_LENGTH}のセグメント${BF_SEGMENTS}個に分け、各キーが連続する3セグメントから1スロットずつ指す。`,
    `${BF_KEYS.length}キー全てで3スロットのXORが指紋と一致する。セグメント単位で局所性が良く、Xorフィルタより構築が速い傾向がある`,
  );
}

// ---------------------------------------------------------------------------
// 完全ハッシュ(FKS 方式)
// ---------------------------------------------------------------------------
export const MPH_KEYS = [10, 25, 33, 47, 58, 71, 86, 99];
export const MPH_BUCKETS = 4;

function minimalPerfectHashingSteps(): TreeFrame[] {
  const frames: TreeFrame[] = [];
  const buckets: number[][] = Array.from({ length: MPH_BUCKETS }, () => []);
  for (const key of MPH_KEYS) must(buckets[mix32(key, 3) % MPH_BUCKETS]).push(key);
  // 第1段はキーをバケット順に並べ、［バケット,キー］ラベルで所属を見せる。
  const grouped: Array<[number, number]> = [];
  const groupedIds: string[] = [];
  buckets.forEach((bucket, i) => {
    for (const key of bucket) {
      grouped.push([i, key]);
      groupedIds.push(`k${key}`);
    }
  });
  frames.push(
    pairFrame(
      grouped,
      new Map(),
      `第1段。ラベルは［バケット,キー］で、キーをバケット0→3の順に並べた。${MPH_KEYS.length}キーの振り分けは ${buckets.map((b, i) => `バケット${i}=[${b.join(", ")}]`).join("、")}。次にバケットごとにキー数の2乗スロットを確保し、衝突しないシードを探して配置する`,
      groupedIds,
    ),
  );
  const sizes = buckets.map((b) => Math.max(1, b.length * b.length));
  const total = sizes.reduce((s, v) => s + v, 0);
  const slots = new Array<number>(total).fill(-1);
  const mapping = new Map<number, number>();
  let offset = 0;
  buckets.forEach((bucket, i) => {
    const size = must(sizes[i]);
    let a = 1;
    for (; a < 500; a += 1) {
      const positions = bucket.map((k) => mix32(k, 100 + a) % size);
      if (new Set(positions).size === bucket.length) break;
    }
    // このバケットに割り当てたスロット範囲を黄、置いたキーを緑にする。
    // ラベル［スロット,キー］で、範囲のどこにどのキーが入ったか読める。
    const highlighted = new Map<number, TreeNodeState>();
    slots.forEach((value, s) => {
      if (value !== -1) highlighted.set(s, "inserted");
    });
    for (let s = offset; s < offset + size; s += 1)
      highlighted.set(s, "visiting");
    for (const key of bucket) {
      const pos = offset + (mix32(key, 100 + a) % size);
      slots[pos] = key;
      mapping.set(key, pos);
      highlighted.set(pos, "inserted");
    }
    frames.push(
      slotPairFrame(
        slots,
        highlighted,
        `第2段。ラベルは［スロット,キー］(-1は空)、中順がスロット0→${total - 1}の順。バケット${i}の${bucket.length}キー[${bucket.join(", ")}]用にスロット${offset}〜${offset + size - 1}の${size}スロット(キー数の2乗、黄の範囲)を確保し、シード${100 + a}(試行番号${a})で衝突なしに配置した(緑)`,
      ),
    );
    offset += size;
  });
  const finalHighlighted = new Map<number, TreeNodeState>();
  slots.forEach((value, slot) => {
    if (value !== -1) finalHighlighted.set(slot, "inserted");
  });
  frames.push(
    slotPairFrame(
      slots,
      finalHighlighted,
      `ラベルは［スロット,キー］(-1は空)。完了。合計${total}スロットで衝突は0件、緑の${MPH_KEYS.length}スロットにキーが1つずつ入る。キー数より多いので「最小」(ちょうどキー数)ではなくFKS方式の完全ハッシュ。写像は${MPH_KEYS.map((k) => `${k}→${mapping.get(k)}`).join(", ")}で、検索は第1段でバケット、第2段でスロットを決める2回のハッシュで済む`,
    ),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// Hopscotch ハッシュ
// ---------------------------------------------------------------------------
export const HOP_KEYS = [5, 21, 6, 8, 9, 37];
export const HOP_SIZE = 16;
export const HOP_NEIGHBORHOOD = 4;

function hopscotchSteps(): TreeFrame[] {
  const frames: TreeFrame[] = [];
  const table = new Array<number>(HOP_SIZE).fill(-1);
  const home = new Array<number>(HOP_SIZE).fill(-1);
  const bitmap = new Array<number>(HOP_SIZE).fill(0);
  const label = `ラベルは［スロット,キー］(-1は空)、中順がスロット0→${HOP_SIZE - 1}の順`;
  const bitmapText = (h: number): string => {
    const bits = must(bitmap[h])
      .toString(2)
      .padStart(HOP_NEIGHBORHOOD, "0");
    const slots: number[] = [];
    for (let d = 0; d < HOP_NEIGHBORHOOD; d += 1)
      if (must(bitmap[h]) & (1 << d)) slots.push((h + d) % HOP_SIZE);
    return `ホーム${h}のビットマップ${bits}(右端がホーム位置)=スロット${slots.join(", ")}にキーあり`;
  };
  const neighborhood = (
    h: number,
    extra: Map<number, TreeNodeState>,
  ): Map<number, TreeNodeState> => {
    const highlighted = new Map<number, TreeNodeState>();
    table.forEach((value, s) => {
      if (value !== -1) highlighted.set(s, "inserted");
    });
    for (let d = 0; d < HOP_NEIGHBORHOOD; d += 1)
      highlighted.set((h + d) % HOP_SIZE, "visiting");
    for (const [slot, state] of extra) highlighted.set(slot, state);
    return highlighted;
  };
  frames.push(
    slotPairFrame(
      table,
      new Map(),
      `初期状態。${label}。各キーはホーム位置(キー%${HOP_SIZE})から${HOP_NEIGHBORHOOD}スロット以内(近傍)に必ず置き、ホームのビットマップで近傍のどこにあるかを示す。空きが近傍の外なら既存キーを退避させて空きを近づける`,
    ),
  );
  for (const key of HOP_KEYS) {
    const h = key % HOP_SIZE;
    let j = h;
    while (table[j] !== -1) j = (j + 1) % HOP_SIZE;
    if ((j - h + HOP_SIZE) % HOP_SIZE >= HOP_NEIGHBORHOOD) {
      frames.push(
        slotPairFrame(
          table,
          neighborhood(h, new Map([[j, "rotating"]])),
          `${label}。キー${key}(ホーム${h})を入れたいが、ホーム${h}の近傍スロット${h}〜${h + HOP_NEIGHBORHOOD - 1}(黄)は満杯で、最初の空きは近傍の外のスロット${j}(ピンク)。空きを近傍へ近づけるため、既存キーを1つずつ退避させる`,
        ),
      );
    }
    while ((j - h + HOP_SIZE) % HOP_SIZE >= HOP_NEIGHBORHOOD) {
      let moved = false;
      for (let i = 1; i < HOP_NEIGHBORHOOD; i += 1) {
        const cand = (j - i + HOP_SIZE) % HOP_SIZE;
        const candKey = must(table[cand]);
        const candHome = must(home[cand]);
        if (candKey !== -1 && (j - candHome + HOP_SIZE) % HOP_SIZE < HOP_NEIGHBORHOOD) {
          bitmap[candHome] =
            must(bitmap[candHome]) ^
            (1 << ((cand - candHome + HOP_SIZE) % HOP_SIZE)) ^
            (1 << ((j - candHome + HOP_SIZE) % HOP_SIZE));
          table[j] = candKey;
          home[j] = candHome;
          table[cand] = -1;
          home[cand] = -1;
          frames.push(
            slotPairFrame(
              table,
              neighborhood(
                h,
                new Map<number, TreeNodeState>([
                  [j, "rotating"],
                  [cand, "inserted"],
                ]),
              ),
              `${label}。退避: キー${candKey}(ホーム${candHome})をスロット${cand}から${j}(ピンク)へ移しても自分の近傍スロット${candHome}〜${candHome + HOP_NEIGHBORHOOD - 1}の中に収まるので移し、空きをスロット${cand}(緑)へ近づけた。${bitmapText(candHome)}`,
            ),
          );
          j = cand;
          moved = true;
          break;
        }
      }
      if (!moved) throw new Error("hopscotch displacement failed");
    }
    table[j] = key;
    home[j] = h;
    bitmap[h] = must(bitmap[h]) | (1 << ((j - h + HOP_SIZE) % HOP_SIZE));
    frames.push(
      slotPairFrame(
        table,
        neighborhood(h, new Map([[j, "inserted"]])),
        `${label}。キー${key}(ホーム${h})をスロット${j}(緑)へ配置。黄がホーム${h}の近傍スロット${h}〜${h + HOP_NEIGHBORHOOD - 1}で、キーはその中にある。${bitmapText(h)}`,
      ),
    );
  }
  const finalHighlighted = new Map<number, TreeNodeState>();
  table.forEach((value, slot) => {
    if (value !== -1) finalHighlighted.set(slot, "inserted");
  });
  frames.push(
    slotPairFrame(
      table,
      finalHighlighted,
      `${label}。完了。スロット列は[${table.join(", ")}]。全キー(緑)がホームから${HOP_NEIGHBORHOOD}以内にあり、検索はホームのビットマップで立った位置だけを見ればよい。例: ${bitmapText(5)}`,
    ),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// 拡張可能ハッシュ(Extendible Hashing)
// ---------------------------------------------------------------------------
export const EXT_KEYS = [10, 25, 33, 47, 58, 71, 86, 99];
export const EXT_CAPACITY = 2;

function extendibleHashingSteps(): TreeFrame[] {
  const frames: TreeFrame[] = [];
  let globalDepth = 1;
  let directory = [0, 1];
  const buckets: number[][] = [[], []];
  const localDepth = [1, 1];
  const indexOf = (key: number): number => mix32(key, 5) >>> (32 - globalDepth);

  const trieFrame = (
    highlightedLeaves: Map<number, TreeNodeState>,
    description: string,
  ): TreeFrame => {
    const nodes: Record<string, TreeNode> = {};
    const build = (depth: number, prefix: number): string => {
      if (depth === globalDepth) {
        const id = `d${prefix}`;
        nodes[id] = {
          id,
          value: must(directory[prefix]),
          left: null,
          right: null,
        };
        return id;
      }
      const id = `i${depth}-${prefix}`;
      nodes[id] = {
        id,
        value: prefix,
        left: build(depth + 1, prefix * 2),
        right: build(depth + 1, prefix * 2 + 1),
      };
      return id;
    };
    const rootId = build(0, 0);
    const nodeStates: States = {};
    for (const [leaf, state] of highlightedLeaves) nodeStates[`d${leaf}`] = state;
    return { nodes, rootId, nodeStates, description };
  };
  const bucketText = (): string =>
    buckets.map((b, i) => `バケット${i}(深さ${localDepth[i]})=[${b.join(", ")}]`).join("、");

  frames.push(
    trieFrame(
      new Map(),
      `初期状態。図はディレクトリの二分トライで、葉の値がバケット番号、内部ノードの値が接頭辞。全体深さ${globalDepth}、バケット容量${EXT_CAPACITY}`,
    ),
  );
  for (const key of EXT_KEYS) {
    for (;;) {
      const bucket = must(directory[indexOf(key)]);
      if (must(buckets[bucket]).length < EXT_CAPACITY) {
        must(buckets[bucket]).push(key);
        frames.push(
          trieFrame(
            new Map([[indexOf(key), "inserted"]]),
            `キー${key}はハッシュ先頭${globalDepth}bitでディレクトリ${indexOf(key)}→バケット${bucket}へ。${bucketText()}`,
          ),
        );
        break;
      }
      if (must(localDepth[bucket]) === globalDepth) {
        directory = Array.from(
          { length: directory.length * 2 },
          (_, i) => must(directory[i >> 1]),
        );
        globalDepth += 1;
        frames.push(
          trieFrame(
            new Map(),
            `バケット${bucket}が満杯で局所深さ=全体深さのため、ディレクトリを倍に広げ全体深さを${globalDepth}にする(バケット自体はまだ増えない)`,
          ),
        );
      }
      const newBucket = buckets.length;
      buckets.push([]);
      localDepth.push(must(localDepth[bucket]) + 1);
      localDepth[bucket] = must(localDepth[bucket]) + 1;
      const bit = 1 << (globalDepth - must(localDepth[bucket]));
      for (let i = 0; i < directory.length; i += 1) {
        if (directory[i] === bucket && (i & bit) !== 0) directory[i] = newBucket;
      }
      const old = must(buckets[bucket]);
      buckets[bucket] = [];
      for (const x of old) must(buckets[must(directory[indexOf(x)])]).push(x);
      const leaves = new Map<number, TreeNodeState>();
      directory.forEach((b, i) => {
        if (b === newBucket) leaves.set(i, "rotating");
      });
      frames.push(
        trieFrame(
          leaves,
          `バケット${bucket}を分割してバケット${newBucket}を作り、キーを振り分け直す。${bucketText()}`,
        ),
      );
    }
  }
  frames.push(
    trieFrame(
      new Map(),
      `完了。全体深さ${globalDepth}、ディレクトリは[${directory.join(", ")}]、${bucketText()}。検索はディレクトリ1回+バケット1回で済む`,
    ),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// 線形ハッシュ(Linear Hashing)
// ---------------------------------------------------------------------------
export const LIN_KEYS = [4, 8, 12, 5, 9, 13, 6, 10, 14, 7, 11, 15];
export const LIN_INITIAL_BUCKETS = 4;
export const LIN_CAPACITY = 2;

function linearHashingSteps(): TreeFrame[] {
  const frames: TreeFrame[] = [];
  const buckets: number[][] = Array.from(
    { length: LIN_INITIAL_BUCKETS },
    () => [],
  );
  let level = 0;
  let splitPointer = 0;
  let total = 0;
  const address = (key: number): number => {
    const a = key % (LIN_INITIAL_BUCKETS * 2 ** level);
    return a < splitPointer
      ? key % (LIN_INITIAL_BUCKETS * 2 ** (level + 1))
      : a;
  };
  const bucketText = (): string =>
    buckets.map((b) => `[${b.join(", ")}]`).join(" ");
  const label =
    "ラベルは［バケット,キー］(-1は空バケット)で、バケット番号順に並ぶ。黄は分割ポインタの指すバケット(次に分割される)";
  // キーをバケット順に並べたペア列。分割ポインタのバケットを常に黄で示すので、
  // 「溢れたバケットではなくポインタの順番で割る」ことが画面で追える。
  const bucketFrame = (
    extra: Map<string, TreeNodeState>,
    description: string,
  ): TreeFrame => {
    const pairs: Array<[number, number]> = [];
    const ids: string[] = [];
    const highlighted = new Map<number, TreeNodeState>();
    buckets.forEach((bucket, b) => {
      const entries = bucket.length > 0 ? bucket : [-1];
      for (const key of entries) {
        const id = key === -1 ? `b${b}e` : `b${b}k${key}`;
        if (b === splitPointer) highlighted.set(pairs.length, "visiting");
        const state = extra.get(id);
        if (state !== undefined) highlighted.set(pairs.length, state);
        pairs.push([b, key]);
        ids.push(id);
      }
    });
    return pairFrame(pairs, highlighted, description, ids);
  };
  frames.push(
    bucketFrame(
      new Map(),
      `${label}。初期状態はレベル0・分割ポインタ0、初期${LIN_INITIAL_BUCKETS}バケット・容量${LIN_CAPACITY}。負荷率が0.75を超えるたびに、ポインタの指すバケットを1つだけ分割する`,
    ),
  );
  for (const key of LIN_KEYS) {
    const at = address(key);
    const modulus = LIN_INITIAL_BUCKETS * 2 ** level;
    const firstTry = key % modulus;
    must(buckets[at]).push(key);
    total += 1;
    const load = total / (buckets.length * LIN_CAPACITY);
    frames.push(
      bucketFrame(
        new Map([[`b${at}k${key}`, "inserted"]]),
        `${label}。キー${key}(緑)をバケット${at}へ入れる(アドレス計算: ${key}%${modulus}=${firstTry}${firstTry < splitPointer ? `は分割ポインタ${splitPointer}より小さい=分割済み範囲なので、${key}%${modulus * 2}=${at}で計算し直す` : `は分割ポインタ${splitPointer}以上なのでそのまま使う`})。レベル${level}・分割ポインタ${splitPointer}、負荷率${load.toFixed(2)}、バケットは${bucketText()}`,
      ),
    );
    if (load > 0.75) {
      const splitting = splitPointer;
      const old = must(buckets[splitting]);
      buckets.push([]);
      buckets[splitting] = [];
      splitPointer += 1;
      if (splitPointer === LIN_INITIAL_BUCKETS * 2 ** level) {
        level += 1;
        splitPointer = 0;
      }
      for (const x of old) must(buckets[address(x)]).push(x);
      const extra = new Map<string, TreeNodeState>();
      for (const x of must(buckets[splitting]))
        extra.set(`b${splitting}k${x}`, "rotating");
      for (const x of must(buckets[buckets.length - 1]))
        extra.set(`b${buckets.length - 1}k${x}`, "inserted");
      frames.push(
        bucketFrame(
          extra,
          `${label}。負荷率${load.toFixed(2)}が0.75を超えたので、溢れたバケットではなく分割ポインタの指すバケット${splitting}を分割した。残るキー[${must(buckets[splitting]).join(", ")}](ピンク)と新バケット${buckets.length - 1}へ移るキー[${must(buckets[buckets.length - 1]).join(", ")}](緑)に振り分け、ポインタは${splitPointer}へ進む(レベル${level})。バケットは${bucketText()}`,
        ),
      );
    }
  }
  frames.push(
    bucketFrame(
      new Map(),
      `${label}。完了。レベル${level}・分割ポインタ${splitPointer}、${buckets.length}バケットに${total}キー、内容は${bucketText()}。ディレクトリなしで、ポインタの順に1バケットずつ育てるのが特徴`,
    ),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// 内容定義チャンキング(CDC)
// ---------------------------------------------------------------------------
export const CDC_DATA = [
  12, 200, 45, 90, 33, 210, 77, 150, 60, 240, 18, 99, 130, 55, 180, 25, 70,
  220, 40, 160,
];
export const CDC_MIN = 4;
export const CDC_MAX = 8;
export const CDC_MOD = 4;

function contentDefinedChunkingSteps(): TreeFrame[] {
  const frames: TreeFrame[] = [];
  const boundaries: number[] = [];
  let start = 0;
  const label = `ラベルは［位置,バイト］、中順が位置0→${CDC_DATA.length - 1}の順。緑=確定したチャンク、黄=いま読んでいるチャンク、ピンク=境界の末尾バイトと直近4バイトのハッシュ窓`;
  const pairs = CDC_DATA.map(
    (byte, pos): [number, number] => [pos, byte],
  );
  frames.push(
    pairFrame(
      pairs,
      new Map(),
      `${label}。初期状態は${CDC_DATA.length}バイト列。直近4バイトのローリングハッシュが${CDC_MOD}で割り切れたら境界とし、最小${CDC_MIN}・最大${CDC_MAX}バイトで区切る。境界は位置ではなく内容で決まる`,
    ),
  );
  for (let i = 0; i < CDC_DATA.length; i += 1) {
    const length = i - start + 1;
    let hash = 0;
    if (length >= CDC_MIN) {
      for (let j = i - 3; j <= i; j += 1)
        hash = ((hash * 257 + must(CDC_DATA[j])) & 0xffff) >>> 0;
    }
    const isBoundary =
      length >= CDC_MIN && (hash % CDC_MOD === 0 || length >= CDC_MAX);
    const highlighted = new Map<number, TreeNodeState>();
    for (let p = 0; p < start; p += 1) highlighted.set(p, "inserted");
    for (let p = start; p <= i; p += 1) highlighted.set(p, "visiting");
    if (length >= CDC_MIN)
      for (let p = i - 3; p <= i; p += 1) highlighted.set(p, "rotating");
    if (isBoundary)
      for (let p = start; p <= i; p += 1) highlighted.set(p, "inserted");
    for (const b of boundaries) highlighted.set(b, "rotating");
    if (isBoundary) highlighted.set(i, "rotating");
    frames.push(
      pairFrame(
        pairs,
        highlighted,
        `${label}。位置${i}(値${CDC_DATA[i]})まで読んだ、現在のチャンクは位置${start}〜${i}の${length}バイト${length >= CDC_MIN ? `。ハッシュ窓(ピンク、位置${i - 3}〜${i})のハッシュ${hash}、${hash}%${CDC_MOD}=${hash % CDC_MOD}なので${hash % CDC_MOD === 0 ? `割り切れて境界。チャンク[${start}〜${i}](${length}バイト)が確定した(緑、境界の末尾はピンク)` : length >= CDC_MAX ? `最大長${CDC_MAX}に達したので強制的に境界。チャンク[${start}〜${i}]が確定した(緑、境界の末尾はピンク)` : "境界ではなく読み続ける"}` : `(最小長${CDC_MIN}未満なのでまだ判定しない)`}`,
      ),
    );
    if (isBoundary) {
      boundaries.push(i);
      start = i + 1;
    }
  }
  const lengths: number[] = [];
  let prev = -1;
  for (const b of boundaries) {
    lengths.push(b - prev);
    prev = b;
  }
  if (prev < CDC_DATA.length - 1) lengths.push(CDC_DATA.length - 1 - prev);
  const highlighted = new Map<number, TreeNodeState>();
  for (let p = 0; p < CDC_DATA.length; p += 1)
    highlighted.set(p, p <= prev ? "inserted" : "visiting");
  for (const b of boundaries) highlighted.set(b, "rotating");
  frames.push(
    pairFrame(
      pairs,
      highlighted,
      `${label}。完了。境界は位置[${boundaries.join(", ")}](ピンクが境界の末尾バイト)、チャンク長は[${lengths.join(", ")}]。末尾の黄いチャンクは境界条件を満たさないままデータが終わった残り。内容で境界が決まるため、途中への挿入でも後続の境界がずれにくい`,
    ),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// ゲーム探索共通: 深さ4・分岐2のゲーム木(葉16枚)
// ---------------------------------------------------------------------------
export const GAME_LEAVES = [
  3, 9, 9, 2, 8, 3, 8, 9, 6, 4, 6, 4, 1, 1, 7, 2,
];
export const GAME_DEPTH = 4;

/** 内部ノードの静的評価値(子の平均を丸めたもの)。葉は GAME_LEAVES。 */
export const GAME_NODE_EVAL: number[] = (() => {
  const values = new Array<number>(31).fill(0);
  for (let i = 15; i < 31; i += 1) values[i] = must(GAME_LEAVES[i - 15]);
  for (let i = 14; i >= 0; i -= 1)
    values[i] = Math.round((must(values[2 * i + 1]) + must(values[2 * i + 2])) / 2);
  return values;
})();

function gameFrame(
  highlighted: Map<number, TreeNodeState>,
  description: string,
  values: number[] = GAME_NODE_EVAL,
): TreeFrame {
  const nodes: Record<string, TreeNode> = {};
  const build = (index: number, depth: number): string => {
    const id = `g${index}`;
    nodes[id] = {
      id,
      value: must(values[index]),
      left: depth < GAME_DEPTH ? build(2 * index + 1, depth + 1) : null,
      right: depth < GAME_DEPTH ? build(2 * index + 2, depth + 1) : null,
    };
    return id;
  };
  const rootId = build(0, 0);
  const nodeStates: States = {};
  for (const [index, state] of highlighted) nodeStates[`g${index}`] = state;
  return { nodes, rootId, nodeStates, description };
}

const GAME_INTRO =
  "図は深さ4・分岐2のゲーム木で、偶数深さが最大化、奇数深さが最小化の手番。葉の値が評価値、内部ノードの値は静的評価(子の平均)";

/** アルファベータ探索。葉を訪れるたびに onLeaf を呼ぶ。 */
function alphaBeta(
  index: number,
  depth: number,
  alpha: number,
  beta: number,
  onLeaf: (index: number, value: number) => void,
  order: (depth: number) => number[] = () => [0, 1],
  onCutoff: (index: number, depth: number, move: number, remaining: number) => void = () => {},
): number {
  if (depth === GAME_DEPTH) {
    const value = must(GAME_LEAVES[index - 15]);
    onLeaf(index, value);
    return value;
  }
  const moves = order(depth);
  if (depth % 2 === 0) {
    let value = -99;
    for (let i = 0; i < moves.length; i++) {
      const move = must(moves[i]);
      value = Math.max(
        value,
        alphaBeta(2 * index + 1 + move, depth + 1, alpha, beta, onLeaf, order, onCutoff),
      );
      alpha = Math.max(alpha, value);
      if (alpha >= beta) {
        onCutoff(index, depth, move, moves.length - i - 1);
        break;
      }
    }
    return value;
  }
  let value = 99;
  for (let i = 0; i < moves.length; i++) {
    const move = must(moves[i]);
    value = Math.min(
      value,
      alphaBeta(2 * index + 1 + move, depth + 1, alpha, beta, onLeaf, order, onCutoff),
    );
    beta = Math.min(beta, value);
    if (alpha >= beta) {
      onCutoff(index, depth, move, moves.length - i - 1);
      break;
    }
  }
  return value;
}

// ---------------------------------------------------------------------------
// MTD(f)
// ---------------------------------------------------------------------------
export const MTD_GUESS = 1;

function mtdfSteps(): TreeFrame[] {
  const frames: TreeFrame[] = [
    gameFrame(
      new Map(),
      `${GAME_INTRO}。MTD(f)はゼロウィンドウ探索(α=β-1)を繰り返し、下限と上限を真の値へ挟み込む。初期推定は${MTD_GUESS}`,
    ),
  ];
  let lower = -99;
  let upper = 99;
  let guess = MTD_GUESS;
  let totalLeaves = 0;
  let pass = 0;
  while (lower < upper) {
    pass += 1;
    const beta = guess === lower ? guess + 1 : guess;
    const visited = new Set<number>();
    const result = alphaBeta(0, 0, beta - 1, beta, (index, value) => {
      visited.add(index);
      totalLeaves += 1;
      const highlighted = new Map<number, TreeNodeState>();
      for (const v of visited) highlighted.set(v, "visiting");
      highlighted.set(index, "inserted");
      frames.push(
        gameFrame(
          highlighted,
          `パス${pass}: ゼロウィンドウ(${beta - 1}, ${beta})で探索中。葉${index}の値${value}を見た(このパスで${visited.size}枚目)`,
        ),
      );
    });
    if (result < beta) upper = result;
    else lower = result;
    guess = result;
    frames.push(
      gameFrame(
        new Map([[0, "inserted"]]),
        `パス${pass}の結果は${result}。${result < beta ? `上限を${upper}に更新` : `下限を${lower}に更新`}し、区間は[${lower}, ${upper}]に狭まった`,
      ),
    );
  }
  frames.push(
    gameFrame(
      new Map([[0, "inserted"]]),
      `完了。${pass}回のゼロウィンドウ探索で真の値は${guess}と確定した(葉の訪問は合計${totalLeaves}回)`,
    ),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// Aspiration Window 探索
// ---------------------------------------------------------------------------
export const ASPIRATION_GUESS = 2;
export const ASPIRATION_DELTA = 1;

function aspirationSteps(): TreeFrame[] {
  const frames: TreeFrame[] = [
    gameFrame(
      new Map(),
      `${GAME_INTRO}。Aspiration Windowは前回の探索値${ASPIRATION_GUESS}の周りの狭い窓(${ASPIRATION_GUESS - ASPIRATION_DELTA}, ${ASPIRATION_GUESS + ASPIRATION_DELTA})でまず探索し、外れたら窓を広げて再探索する`,
    ),
  ];
  let delta = ASPIRATION_DELTA;
  let alpha = ASPIRATION_GUESS - delta;
  let beta = ASPIRATION_GUESS + delta;
  let totalLeaves = 0;
  let searches = 0;
  for (;;) {
    searches += 1;
    const visited = new Set<number>();
    const value = alphaBeta(0, 0, alpha, beta, (index, leafValue) => {
      visited.add(index);
      totalLeaves += 1;
      const highlighted = new Map<number, TreeNodeState>();
      for (const v of visited) highlighted.set(v, "visiting");
      highlighted.set(index, "inserted");
      frames.push(
        gameFrame(
          highlighted,
          `探索${searches}: 窓(${alpha}, ${beta})で探索中。葉${index}の値${leafValue}を見た(この探索で${visited.size}枚目)`,
        ),
      );
    });
    if (value <= alpha) {
      frames.push(
        gameFrame(
          new Map([[0, "rotating"]]),
          `探索${searches}は${value}で窓の下限${alpha}以下(fail-low)。下限を${alpha - delta}へ広げて再探索する`,
        ),
      );
      alpha -= delta;
      delta *= 2;
    } else if (value >= beta) {
      frames.push(
        gameFrame(
          new Map([[0, "rotating"]]),
          `探索${searches}は${value}で窓の上限${beta}以上(fail-high)。上限を${beta + delta}へ広げて再探索する`,
        ),
      );
      beta += delta;
      delta *= 2;
    } else {
      frames.push(
        gameFrame(
          new Map([[0, "inserted"]]),
          `完了。探索${searches}回で窓(${alpha}, ${beta})の中に値${value}が入り、真の値は${value}と確定した(葉の訪問は合計${totalLeaves}回)`,
        ),
      );
      return frames;
    }
  }
}

// ---------------------------------------------------------------------------
// Killer ヒューリスティック
// ---------------------------------------------------------------------------
function killerSteps(): TreeFrame[] {
  const frames: TreeFrame[] = [
    gameFrame(
      new Map(),
      `${GAME_INTRO}。Killerヒューリスティックは、同じ深さで枝刈りを起こした手(killer手)を記録し、兄弟局面ではその手を最初に試す`,
    ),
  ];
  const killers = new Array<number>(GAME_DEPTH).fill(-1);
  const visited = new Set<number>();
  let leafCount = 0;
  const value = alphaBeta(
    0,
    0,
    -99,
    99,
    (index, leafValue) => {
      visited.add(index);
      leafCount += 1;
      const highlighted = new Map<number, TreeNodeState>();
      for (const v of visited) highlighted.set(v, "visiting");
      highlighted.set(index, "inserted");
      frames.push(
        gameFrame(
          highlighted,
          `葉${index}の値${leafValue}を評価(${leafCount}枚目)。現在のkiller手は深さ順に[${killers.join(", ")}](-1は未記録、0=左、1=右)`,
        ),
      );
    },
    (depth) => {
      const killer = must(killers[depth]);
      return killer >= 0 ? [killer, 1 - killer] : [0, 1];
    },
    (index, depth, move, remaining) => {
      killers[depth] = move;
      const highlighted = new Map<number, TreeNodeState>([[index, "rotating"]]);
      if (remaining > 0) highlighted.set(2 * index + 1 + (1 - move), "rotating");
      frames.push(
        gameFrame(
          highlighted,
          remaining > 0
            ? `ノード${index}(深さ${depth})で枝刈り発生。手${move}を深さ${depth}のkiller手として記録し、残りの手は読まない`
            : `ノード${index}(深さ${depth})でα>=βになったが、これは最後の手なので実際に省けた手はない。強い手として手${move}を深さ${depth}のkiller手に記録する`,
        ),
      );
    },
  );
  frames.push(
    gameFrame(
      new Map([[0, "inserted"]]),
      `完了。真の値は${value}、葉の訪問は${leafCount}回、最終的なkiller手は深さ順に[${killers.join(", ")}]。良い手を先に読むほど枝刈りが効く`,
    ),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// Late Move Reduction(LMR)
// ---------------------------------------------------------------------------
function lateMoveReductionSteps(): TreeFrame[] {
  const frames: TreeFrame[] = [
    gameFrame(
      new Map(),
      `${GAME_INTRO}。LMRは手番側から見たスコアで探索し、2手目以降はまず深さを1減らしたゼロウィンドウ探索で「見込み」を確かめ、良ければ通常深さで再探索する`,
    ),
  ];
  let nodeCount = 0;
  let reducedCount = 0;
  let researchCount = 0;
  const negamax = (
    index: number,
    depth: number,
    alpha: number,
    beta: number,
    reduced: boolean,
  ): number => {
    nodeCount += 1;
    const nodeDepth = GAME_DEPTH - depth;
    if (depth === 0) {
      const score = (nodeDepth % 2 === 0 ? 1 : -1) * must(GAME_NODE_EVAL[index]);
      frames.push(
        gameFrame(
          new Map([[index, reduced ? "rotating" : "inserted"]]),
          `${reduced ? "削減探索" : "通常探索"}がノード${index}(深さ${nodeDepth})で止まり、静的評価からスコア${score}を返す(訪問ノード${nodeCount}個目)`,
        ),
      );
      return score;
    }
    let best = -99;
    for (let move = 0; move < 2; move += 1) {
      const child = 2 * index + 1 + move;
      let value: number;
      if (move > 0 && depth >= 2) {
        reducedCount += 1;
        frames.push(
          gameFrame(
            new Map([[child, "visiting"]]),
            `ノード${index}の${move + 1}手目(子${child})は、まず深さ${depth - 2}の削減探索で確かめる`,
          ),
        );
        value = -negamax(child, depth - 2, -alpha - 1, -alpha, true);
        if (value > alpha) {
          researchCount += 1;
          frames.push(
            gameFrame(
              new Map([[child, "rotating"]]),
              `削減探索の値${value}がα=${alpha}を超えたため、子${child}を通常深さ${depth - 1}で再探索する`,
            ),
          );
          value = -negamax(child, depth - 1, -beta, -alpha, false);
        }
      } else {
        value = -negamax(child, depth - 1, -beta, -alpha, reduced);
      }
      best = Math.max(best, value);
      alpha = Math.max(alpha, value);
      if (alpha >= beta) break;
    }
    return best;
  };
  const value = negamax(0, GAME_DEPTH, -99, 99, false);
  frames.push(
    gameFrame(
      new Map([[0, "inserted"]]),
      `完了。真の値は${value}、訪問ノードは${nodeCount}個、削減探索${reducedCount}回・再探索${researchCount}回。後ろの手ほど浅く読むことで、良い手の順序付けと組み合わせて速くなる`,
    ),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// Futility Pruning
// ---------------------------------------------------------------------------
export const FUTILITY_MARGIN = 2;

function futilitySteps(): TreeFrame[] {
  const frames: TreeFrame[] = [
    gameFrame(
      new Map(),
      `${GAME_INTRO}。Futility Pruningは、残り深さ1の局面で静的評価+マージン${FUTILITY_MARGIN}がα以下なら、その手はαを超えようがないとして葉を読まずに捨てる`,
    ),
  ];
  const visited = new Set<number>();
  let leafCount = 0;
  const pruned: number[] = [];
  const search = (
    index: number,
    depth: number,
    alpha: number,
    beta: number,
  ): number => {
    if (depth === GAME_DEPTH) {
      leafCount += 1;
      visited.add(index);
      const highlighted = new Map<number, TreeNodeState>();
      for (const v of visited) highlighted.set(v, "visiting");
      highlighted.set(index, "inserted");
      frames.push(
        gameFrame(
          highlighted,
          `葉${index}の値${GAME_LEAVES[index - 15]}を評価(${leafCount}枚目、現在のα=${alpha})`,
        ),
      );
      return must(GAME_LEAVES[index - 15]);
    }
    if (
      depth === GAME_DEPTH - 1 &&
      must(GAME_NODE_EVAL[index]) + FUTILITY_MARGIN <= alpha
    ) {
      pruned.push(index);
      frames.push(
        gameFrame(
          new Map([[index, "rotating"]]),
          `ノード${index}は静的評価${GAME_NODE_EVAL[index]}+マージン${FUTILITY_MARGIN}=${must(GAME_NODE_EVAL[index]) + FUTILITY_MARGIN} <= α=${alpha} なので、子を読まずに枝刈りする`,
        ),
      );
      return alpha;
    }
    if (depth % 2 === 0) {
      let value = -99;
      for (let move = 0; move < 2; move += 1) {
        value = Math.max(value, search(2 * index + 1 + move, depth + 1, alpha, beta));
        alpha = Math.max(alpha, value);
        if (alpha >= beta) break;
      }
      return value;
    }
    let value = 99;
    for (let move = 0; move < 2; move += 1) {
      value = Math.min(value, search(2 * index + 1 + move, depth + 1, alpha, beta));
      beta = Math.min(beta, value);
      if (alpha >= beta) break;
    }
    return value;
  };
  const value = search(0, 0, -99, 99);
  frames.push(
    gameFrame(
      new Map([[0, "inserted"]]),
      `完了。真の値は${value}、葉の訪問は${leafCount}回、futilityで刈ったノードは[${pruned.join(", ")}]。評価が大きく外れると正しい手を捨てる危険がある近似的な枝刈り`,
    ),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// UCT(Upper Confidence bounds applied to Trees)
// ---------------------------------------------------------------------------
export const UCT_OUTCOMES: Record<number, number[]> = {
  3: [1, 1, 0, 1],
  4: [1, 0, 0, 1],
  5: [0, 1, 0, 0],
  6: [0, 0, 1, 0],
};
export const UCT_ITERATIONS = 12;

function uctSteps(): TreeFrame[] {
  const children: Record<number, number[]> = {
    0: [1, 2],
    1: [3, 4],
    2: [5, 6],
    3: [],
    4: [],
    5: [],
    6: [],
  };
  const visits = new Array<number>(7).fill(0);
  const wins = new Array<number>(7).fill(0);
  const pointer: Record<number, number> = { 3: 0, 4: 0, 5: 0, 6: 0 };
  const frames: TreeFrame[] = [];
  const uctFrame = (
    highlighted: Map<number, TreeNodeState>,
    description: string,
  ): TreeFrame => {
    const nodes: Record<string, TreeNode> = {};
    const build = (index: number): string => {
      const id = `g${index}`;
      const kids = must(children[index]);
      nodes[id] = {
        id,
        value: must(visits[index]),
        left: kids.length > 0 ? build(must(kids[0])) : null,
        right: kids.length > 1 ? build(must(kids[1])) : null,
      };
      return id;
    };
    const rootId = build(0);
    const nodeStates: States = {};
    for (const [index, state] of highlighted) nodeStates[`g${index}`] = state;
    return { nodes, rootId, nodeStates, description };
  };
  frames.push(
    uctFrame(
      new Map(),
      `初期状態。図は根と子2つ・孫4つの木で、ノードの値は訪問回数。UCTは各反復でUCB(勝率+√(2 ln 親訪問数/訪問数))が最大の子を選び、葉でプレイアウト結果(根の手番側の勝ち=1)を経路へ伝播する。勝利数は「そのノードへ指した側」の視点で数えるため、相手が指した偶数深さでは結果を反転して加える`,
    ),
  );
  for (let iter = 1; iter <= UCT_ITERATIONS; iter += 1) {
    let node = 0;
    const path = [0];
    const choices: string[] = [];
    while (must(children[node]).length > 0) {
      const kids = must(children[node]);
      const unvisited = kids.filter((c) => visits[c] === 0);
      if (unvisited.length > 0) {
        node = must(unvisited[0]);
        choices.push(`未訪問の子${node}を優先`);
      } else {
        const ucb = kids.map(
          (c) =>
            must(wins[c]) / must(visits[c]) +
            Math.sqrt((2 * Math.log(must(visits[path[path.length - 1] as number]))) / must(visits[c])),
        );
        node = must(kids[ucb[0] >= ucb[1] ? 0 : 1]);
        choices.push(
          `子${kids[0]}のUCB=${must(ucb[0]).toFixed(3)}、子${kids[1]}のUCB=${must(ucb[1]).toFixed(3)}なので子${node}を選択`,
        );
      }
      path.push(node);
    }
    const outcomes = must(UCT_OUTCOMES[node]);
    const result = must(outcomes[must(pointer[node]) % outcomes.length]);
    pointer[node] = must(pointer[node]) + 1;
    path.forEach((n, depth) => {
      visits[n] = must(visits[n]) + 1;
      wins[n] =
        must(wins[n]) + (depth % 2 === 1 || depth === 0 ? result : 1 - result);
    });
    const highlighted = new Map<number, TreeNodeState>();
    for (const n of path) highlighted.set(n, "visiting");
    highlighted.set(node, "inserted");
    frames.push(
      uctFrame(
        highlighted,
        `反復${iter}: ${choices.join("、")}。葉${node}のプレイアウト結果は${result}で、経路[${path.join("→")}]の訪問数と勝利数を更新した`,
      ),
    );
  }
  const bestChild = must(visits[1]) >= must(visits[2]) ? 1 : 2;
  frames.push(
    uctFrame(
      new Map([[bestChild, "inserted"]]),
      `完了。${UCT_ITERATIONS}反復後の訪問数は根${visits[0]}、子1=${visits[1]}(勝利${wins[1]})、子2=${visits[2]}(勝利${wins[2]})で、最も訪問された子${bestChild}を最善手として選ぶ`,
    ),
  );
  return frames;
}

// ---------------------------------------------------------------------------
// Recursive Best-First Search(RBFS)
// ---------------------------------------------------------------------------
export const RBFS_CHILDREN: number[][] = [
  [1, 2],
  [3, 4],
  [5, 6],
  [7, 8],
  [],
  [],
  [],
  [],
  [],
];
export const RBFS_G = [0, 2, 3, 4, 9, 5, 7, 8, 10];
export const RBFS_H = [4, 2, 2, 3, 0, 0, 0, 0, 0];

function rbfsSteps(): TreeFrame[] {
  const fValues = RBFS_G.map((g, i) => g + must(RBFS_H[i]));
  const frames: TreeFrame[] = [];
  const rbfsFrame = (
    highlighted: Map<number, TreeNodeState>,
    description: string,
  ): TreeFrame => {
    const nodes: Record<string, TreeNode> = {};
    const build = (index: number): string => {
      const id = `g${index}`;
      const kids = must(RBFS_CHILDREN[index]);
      nodes[id] = {
        id,
        value: must(fValues[index]),
        left: kids.length > 0 ? build(must(kids[0])) : null,
        right: kids.length > 1 ? build(must(kids[1])) : null,
      };
      return id;
    };
    const rootId = build(0);
    const nodeStates: States = {};
    for (const [index, state] of highlighted) nodeStates[`g${index}`] = state;
    return { nodes, rootId, nodeStates, description };
  };
  frames.push(
    rbfsFrame(
      new Map(),
      `初期状態。図は探索木で、ノードの値はf=g+h(g=[${RBFS_G.join(", ")}]、h=[${RBFS_H.join(", ")}])。RBFSは最良の子へ再帰しつつ、次善の子のfを上限として渡すことで、メモリを深さ×分岐数程度に抑える`,
    ),
  );
  const path: number[] = [];
  const rbfs = (node: number, bound: number, f: number): [number, number] => {
    path.push(node);
    const kids = must(RBFS_CHILDREN[node]);
    if (kids.length === 0) {
      frames.push(
        rbfsFrame(
          new Map([[node, "inserted"]]),
          `目標ノード${node}に到達。経路は[${path.join("→")}]、コストg=${RBFS_G[node]}、f=${f}`,
        ),
      );
      return [node, f];
    }
    const successors: Array<[number, number]> = kids.map((c) => [
      Math.max(must(RBFS_G[c]) + must(RBFS_H[c]), f),
      c,
    ]);
    for (;;) {
      successors.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      const [bestF, best] = must(successors[0]);
      if (bestF > bound) {
        fValues[node] = bestF;
        frames.push(
          rbfsFrame(
            new Map([[node, "rotating"]]),
            `ノード${node}の最良の子${best}のf=${bestF}が上限${bound}を超えたため、f=${bestF}を親へ書き戻して引き返す(再訪時にこの値を思い出す)`,
          ),
        );
        path.pop();
        return [-1, bestF];
      }
      const alternative =
        successors.length > 1 ? must(successors[1])[0] : 99;
      frames.push(
        rbfsFrame(
          new Map([
            [node, "visiting"],
            [best, "inserted"],
          ]),
          `ノード${node}から最良の子${best}(f=${bestF})へ進む。次善のf=${alternative}と上限${bound}の小さい方を新しい上限として渡す`,
        ),
      );
      const [result, newF] = rbfs(best, Math.min(bound, alternative), bestF);
      must(successors[0])[0] = newF;
      if (result >= 0) return [result, newF];
    }
  };
  const [goal, cost] = rbfs(0, 99, must(fValues[0]));
  frames.push(
    rbfsFrame(
      new Map([[goal, "inserted"]]),
      `完了。目標ノード${goal}、最適コストは${cost}。A*のように全フロンティアを持たず、引き返し時に書き戻したf値だけで最良優先の順序を再現する`,
    ),
  );
  return frames;
}

export const ZUKAN4_B12_VISUALIZERS: Record<string, () => TreeFrame[]> = {
  "aa-tree": aaSteps,
  "implicit-treap": implicitTreapSteps,
  "zip-tree": zipTreeSteps,
  "randomized-binary-search-tree": randomizedBstSteps,
  "lsm-tree": lsmTreeSteps,
  "quotient-filter": quotientFilterSteps,
  "xor-filter": xorFilterSteps,
  "binary-fuse-filter": binaryFuseFilterSteps,
  "minimal-perfect-hashing": minimalPerfectHashingSteps,
  "hopscotch-hashing": hopscotchSteps,
  "extendible-hashing": extendibleHashingSteps,
  "linear-hashing": linearHashingSteps,
  "content-defined-chunking": contentDefinedChunkingSteps,
  "mtd-f-search": mtdfSteps,
  "aspiration-window-search": aspirationSteps,
  "killer-heuristic-search": killerSteps,
  "late-move-reduction": lateMoveReductionSteps,
  "futility-pruning": futilitySteps,
  "uct-upper-confidence-tree": uctSteps,
  "recursive-best-first-search": rbfsSteps,
};
