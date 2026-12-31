---
name: ロックフリースキップリスト(Lock-Free Skip List)
category: 並行処理・並列アルゴリズム
subcategory: ロックフリー構造・分散協調
complexity: O(log n)(期待値。探索・挿入・削除とも)
summary: 高さの異なる連結リストを複数重ねた確率的なデータ構造であるスキップリストに、各層で「マーク付きポインタによる論理削除」を適用することで、ロックなしで期待O(log n)の探索・挿入・削除を実現する並行データ構造。
---

## 概要

通常のスキップリスト(確率的な多層連結リストで、平衡木に匹敵する期待O(log n)の性能を持つ)を複数スレッドで安全に共有するには、ロックによる保護が最も簡単な方法だが、ロックの粒度をノード単位に細かくしても、レベルの高いノードほど多くのスレッドから競合されやすくボトルネックになりやすい。ロックフリースキップリストは、[Harrisのロックフリー連結リスト](/algorithms/lock-free-linked-list-harris)の「論理削除(マーク付けCAS)→物理削除」という手法を、スキップリストの各層の連結リストにそのまま適用することで、ロックなしの並行アクセスを実現する。最下層(レベル0)のリストが正しい順序で保たれている限り探索の正しさは保証され、上位層はあくまで探索を高速化するための「近道」として、多少の不整合(まだ物理的に消えていないポインタが残っているなど)を許容しながら緩やかに整合させていく設計になっている。

## 仕組み

1. 各ノードはランダムに決定される「レベル(高さ)」を持ち、レベルkのノードはレベル0からレベルkまでの各層に、それぞれ独立した(マーク付き)nextポインタを持つ
2. **探索**: 最上層から開始し、各層で「目的のキー以上のノードに出会うまで」右へ進み、それ以上進めなくなったら1つ下の層に降りる、という操作を最下層まで繰り返す。各層の移動は[Harrisのロックフリー連結リスト](/algorithms/lock-free-linked-list-harris)の探索と同様に、削除マーク済みノードを読み飛ばしながら進む
3. **挿入**: まず新しいノードのレベルをランダムに決定する。最下層(レベル0)から順に、各層で対応する位置にノードをCASで挿入していく——最下層への挿入が完了した時点で、そのノードは論理的にリストに存在するとみなしてよい(上位層への挿入がまだ途中でも、最下層を辿れば正しく見つかる)
4. **削除**: 最上層から最下層に向かって、各層のノードに削除マークを立てていく。最下層の削除マークが立った時点で、そのノードは論理的に削除済みとなる
5. 物理的な後片付け(実際にポインタを張り替えてノードをリストから除去する)は、探索処理が削除マーク済みノードに出会うたびに副作用として行われる(Harrisのアルゴリズムと同じ遅延削除の考え方)

## 特性・トレードオフ

- **計算量**: 期待O(log n)(通常のスキップリストと同じ確率的な性能。レベルの決定にランダム性を使うため最悪ケースでは劣化しうるが、期待値としては対数時間が保証される)
- **最下層優先の正しさの保証**: 「最下層のリストさえ正しく保たれていれば全体として正しい」という設計により、上位層の更新が多少遅れても、探索は必ず正しい答えにたどり着ける。この「下から作り、上を後回しにする(挿入)/上から消し、下を最後に消す(削除)」という非対称な順序が並行性を高める鍵になっている
- **[Harrisのロックフリー連結リスト](/algorithms/lock-free-linked-list-harris)との関係**: 各層の実装そのものはHarrisのアルゴリズムの直接的な応用であり、スキップリストは「複数のHarrisリストを高さ方向に重ねた構造」と捉えることができる
- **平衡木との比較**: 赤黒木のような平衡二分探索木をロックフリーで実装するのは回転操作の複雑さから著しく難しいが、スキップリストは各層が独立した連結リストであるため、ロックフリー化がはるかに現実的である。この実装容易性の高さが、並行マップ・セットの実装でスキップリストが好まれる大きな理由になっている
- **使いどころ**: Javaの`ConcurrentSkipListMap`/`ConcurrentSkipListSet`(標準ライブラリで実際にロックフリースキップリストが使われている)、順序付きの並行集合・辞書が必要な高並行度システム、範囲検索(レンジクエリ)を伴う並行データ構造

## 実装例

```python
import random

MAX_LEVEL = 16
P = 0.5


def _random_level() -> int:
    level = 0
    while random.random() < P and level < MAX_LEVEL - 1:
        level += 1
    return level


class SLNode:
    def __init__(self, key, level: int) -> None:
        self.key = key
        self.level = level
        # 各層ごとに (next_node, marked) のペアをCAS単位として持つ
        self.next = [(None, False) for _ in range(level + 1)]


class LockFreeSkipList:
    def __init__(self) -> None:
        self.head = SLNode(float("-inf"), MAX_LEVEL - 1)
        tail = SLNode(float("inf"), MAX_LEVEL - 1)
        self.head.next = [(tail, False) for _ in range(MAX_LEVEL)]

    def _cas(self, node: SLNode, level: int, expected_next, expected_marked, new_next, new_marked) -> bool:
        if node.next[level] == (expected_next, expected_marked):
            node.next[level] = (new_next, new_marked)
            return True
        return False

    def _find(self, key):
        """各層の(prev, curr)を求めつつ、削除マーク済みノードを物理的に取り除く"""
        preds: list = [None] * MAX_LEVEL
        succs: list = [None] * MAX_LEVEL
        pred = self.head
        for level in range(MAX_LEVEL - 1, -1, -1):
            curr, _ = pred.next[level]
            while True:
                nxt, marked = curr.next[level]
                while marked:
                    # 物理削除(この層だけ): predのnextをcurrを飛ばしてnxtへ張り替える
                    if not self._cas(pred, level, curr, False, nxt, False):
                        curr, _ = pred.next[level]
                    else:
                        curr = nxt
                    nxt, marked = curr.next[level]
                if curr.key < key:
                    pred = curr
                    curr = nxt
                else:
                    break
            preds[level] = pred
            succs[level] = curr
        return preds, succs

    def insert(self, key) -> bool:
        top_level = _random_level()
        while True:
            preds, succs = self._find(key)
            if succs[0].key == key:
                return False  # 既に存在する
            new_node = SLNode(key, top_level)
            new_node.next = [(succs[i], False) for i in range(top_level + 1)]
            # 最下層への挿入が成功した時点で、論理的にリストへ追加されたとみなせる
            if not self._cas(preds[0], 0, succs[0], False, new_node, False):
                continue
            for level in range(1, top_level + 1):
                while not self._cas(preds[level], level, succs[level], False, new_node, False):
                    preds, succs = self._find(key)
            return True

    def delete(self, key) -> bool:
        _, succs = self._find(key)
        if succs[0].key != key:
            return False
        target = succs[0]
        # 上位層から順にマークを立てる(最下層のマークが「論理削除の確定」)
        for level in range(target.level, 0, -1):
            nxt, marked = target.next[level]
            while not marked:
                self._cas(target, level, nxt, False, nxt, True)
                nxt, marked = target.next[level]
        while True:
            nxt, marked = target.next[0]
            if marked:
                return False
            if self._cas(target, 0, nxt, False, nxt, True):
                self._find(key)  # 物理削除を促す(副作用での後片付け)
                return True

    def contains(self, key) -> bool:
        _, succs = self._find(key)
        return succs[0].key == key
```

```typescript
const MAX_LEVEL = 16;
const P = 0.5;

function randomLevel(): number {
  let level = 0;
  while (Math.random() < P && level < MAX_LEVEL - 1) level++;
  return level;
}

type Link<T> = { next: SLNode<T> | null; marked: boolean };

class SLNode<T> {
  next: Link<T>[];
  constructor(
    public key: number,
    public level: number,
  ) {
    this.next = new Array(level + 1).fill(null).map(() => ({ next: null, marked: false }));
  }
}

class LockFreeSkipList {
  private head: SLNode<number>;

  constructor() {
    const tail = new SLNode<number>(Infinity, MAX_LEVEL - 1);
    this.head = new SLNode<number>(-Infinity, MAX_LEVEL - 1);
    for (let i = 0; i < MAX_LEVEL; i++) {
      this.head.next[i] = { next: tail, marked: false };
    }
  }

  private cas(node: SLNode<number>, level: number, expected: Link<number>, next: Link<number>): boolean {
    const cur = node.next[level];
    if (cur.next === expected.next && cur.marked === expected.marked) {
      node.next[level] = next;
      return true;
    }
    return false;
  }

  // 各層の(prev, curr)を求めつつ、削除マーク済みノードを物理的に取り除く
  private find(key: number): { preds: SLNode<number>[]; succs: SLNode<number>[] } {
    const preds: SLNode<number>[] = new Array(MAX_LEVEL);
    const succs: SLNode<number>[] = new Array(MAX_LEVEL);
    let pred = this.head;
    for (let level = MAX_LEVEL - 1; level >= 0; level--) {
      let curr = pred.next[level].next!;
      for (;;) {
        let { next: nxt, marked } = curr.next[level];
        while (marked) {
          // 物理削除(この層だけ): predのnextをcurrを飛ばしてnxtへ張り替える
          if (!this.cas(pred, level, { next: curr, marked: false }, { next: nxt, marked: false })) {
            curr = pred.next[level].next!;
          } else {
            curr = nxt!;
          }
          ({ next: nxt, marked } = curr.next[level]);
        }
        if (curr.key < key) {
          pred = curr;
          curr = nxt!;
        } else {
          break;
        }
      }
      preds[level] = pred;
      succs[level] = curr;
    }
    return { preds, succs };
  }

  insert(key: number): boolean {
    const topLevel = randomLevel();
    for (;;) {
      let { preds, succs } = this.find(key);
      if (succs[0].key === key) return false;
      const newNode = new SLNode<number>(key, topLevel);
      for (let i = 0; i <= topLevel; i++) {
        newNode.next[i] = { next: succs[i], marked: false };
      }
      // 最下層への挿入が成功した時点で、論理的にリストへ追加されたとみなせる
      if (!this.cas(preds[0], 0, { next: succs[0], marked: false }, { next: newNode, marked: false })) {
        continue;
      }
      for (let level = 1; level <= topLevel; level++) {
        while (
          !this.cas(preds[level], level, { next: succs[level], marked: false }, { next: newNode, marked: false })
        ) {
          ({ preds, succs } = this.find(key));
        }
      }
      return true;
    }
  }

  delete(key: number): boolean {
    const { succs } = this.find(key);
    if (succs[0].key !== key) return false;
    const target = succs[0];
    // 上位層から順にマークを立てる(最下層のマークが「論理削除の確定」)
    for (let level = target.level; level >= 1; level--) {
      let { next: nxt, marked } = target.next[level];
      while (!marked) {
        this.cas(target, level, { next: nxt, marked: false }, { next: nxt, marked: true });
        ({ next: nxt, marked } = target.next[level]);
      }
    }
    for (;;) {
      const { next: nxt, marked } = target.next[0];
      if (marked) return false;
      if (this.cas(target, 0, { next: nxt, marked: false }, { next: nxt, marked: true })) {
        this.find(key); // 物理削除を促す(副作用での後片付け)
        return true;
      }
    }
  }

  contains(key: number): boolean {
    const { succs } = this.find(key);
    return succs[0].key === key;
  }
}
```

```cpp
#include <atomic>
#include <cstdint>
#include <limits>
#include <utility>
#include <vector>
#include <tuple>
constexpr int MAX_LEVEL = 16;
// 各層の next は「ポインタ + 最下位ビットの削除マーク」を1語に詰めてCASする
struct SLNode {
    int key;
    int level;
    std::vector<std::atomic<std::uintptr_t>> next;
    SLNode(int k, int lv) : key(k), level(lv), next(lv + 1) {
        for (auto& n : next) n.store(0);
    }  // ノードは回収しない(安全な回収にはハザードポインタ等が別途必要)
};
class LockFreeSkipList {
public:
    LockFreeSkipList() : rngState_(12345) {
        auto* tail = new SLNode(std::numeric_limits<int>::max(), MAX_LEVEL - 1);
        head_ = new SLNode(std::numeric_limits<int>::min(), MAX_LEVEL - 1);
        for (int i = 0; i < MAX_LEVEL; i++) head_->next[i].store(pack(tail, false));
    }
    bool insert(int key) {
        int topLevel = randomLevel();
        while (true) {
            auto [preds, succs] = find(key);
            if (succs[0]->key == key) return false;  // 既に存在する
            auto* newNode = new SLNode(key, topLevel);
            for (int i = 0; i <= topLevel; i++) newNode->next[i].store(pack(succs[i], false));
            // 最下層への挿入が成功した時点で、論理的にリストへ追加されたとみなせる
            if (!cas(preds[0], 0, succs[0], false, newNode, false)) continue;
            for (int level = 1; level <= topLevel; level++) {
                while (!cas(preds[level], level, succs[level], false, newNode, false)) {
                    auto found = find(key);  // 競合したら位置を取り直して再試行
                    preds = found.first; succs = found.second;
                    newNode->next[level].store(pack(succs[level], false));
                }
            }
            return true;
        }
    }
    bool erase(int key) {  // Python版の delete
        auto succs = find(key).second;
        if (succs[0]->key != key) return false;
        SLNode* target = succs[0];
        // 上位層から順にマークを立てる(最下層のマークが「論理削除の確定」)
        for (int level = target->level; level >= 1; level--) {
            auto [nxt, marked] = unpack(target->next[level].load());
            while (!marked) {
                cas(target, level, nxt, false, nxt, true);
                std::tie(nxt, marked) = unpack(target->next[level].load());
            }
        }
        while (true) {
            auto [nxt, marked] = unpack(target->next[0].load());
            if (marked) return false;
            if (cas(target, 0, nxt, false, nxt, true)) {
                find(key);  // 物理削除を促す(副作用での後片付け)
                return true;
            }
        }
    }
    bool contains(int key) { return find(key).second[0]->key == key; }
private:
    SLNode* head_;
    std::atomic<std::uint32_t> rngState_;
    static std::uintptr_t pack(SLNode* node, bool marked) {
        return reinterpret_cast<std::uintptr_t>(node) | (marked ? 1u : 0u);
    }
    static std::pair<SLNode*, bool> unpack(std::uintptr_t v) {
        return {reinterpret_cast<SLNode*>(v & ~std::uintptr_t(1)), (v & 1u) != 0};
    }
    bool cas(SLNode* node, int level, SLNode* expected, bool expectedMarked,
             SLNode* next, bool nextMarked) {
        std::uintptr_t exp = pack(expected, expectedMarked);
        return node->next[level].compare_exchange_strong(exp, pack(next, nextMarked));
    }
    int randomLevel() {  // 固定シードの xorshift で再現可能にする
        std::uint32_t x = rngState_.load();
        int level = 0;
        while (level < MAX_LEVEL - 1) {
            x ^= x << 13; x ^= x >> 17; x ^= x << 5;
            if ((x & 1u) == 0) break;
            level++;
        }
        rngState_.store(x);
        return level;
    }
    // 各層の(pred, curr)を求めつつ、削除マーク済みノードを物理的に取り除く
    std::pair<std::vector<SLNode*>, std::vector<SLNode*>> find(int key) {
    restart: std::vector<SLNode*> preds(MAX_LEVEL), succs(MAX_LEVEL);
        SLNode* pred = head_;
        for (int level = MAX_LEVEL - 1; level >= 0; level--) {
            SLNode* curr = unpack(pred->next[level].load()).first;
            while (true) {
                auto [nxt, marked] = unpack(curr->next[level].load());
                while (marked) {
                    // 物理削除(この層だけ): predのnextをcurrを飛ばしてnxtへ張り替える
                    if (cas(pred, level, curr, false, nxt, false)) {
                        curr = nxt;
                    } else {
                        auto predLink = unpack(pred->next[level].load());
                        if (predLink.second) goto restart;  // pred自体が削除中なら最初から
                        curr = predLink.first;
                    }
                    std::tie(nxt, marked) = unpack(curr->next[level].load());
                }
                if (curr->key < key) {
                    pred = curr;
                    curr = nxt;
                } else {
                    break;
                }
            }
            preds[level] = pred;
            succs[level] = curr;
        }
        return {preds, succs};
    }
};
```

```rust
use std::sync::atomic::{AtomicU32, AtomicUsize, Ordering};
pub const MAX_LEVEL: usize = 16;
// 各層の next は「ポインタ + 最下位ビットの削除マーク」を1語に詰めてCASする。
// ノードは回収しない(安全な回収にはハザードポインタ等が別途必要)
struct SLNode { key: i32, level: usize, next: Vec<AtomicUsize> }
impl SLNode {
    fn new(key: i32, level: usize) -> *mut SLNode {
        let next = (0..=level).map(|_| AtomicUsize::new(0)).collect();
        Box::into_raw(Box::new(SLNode { key, level, next })) }
}
pub struct LockFreeSkipList { head: *mut SLNode, rng_state: AtomicU32 }
// 内部のポインタはアトミック操作でのみ共有する
unsafe impl Send for LockFreeSkipList {}
unsafe impl Sync for LockFreeSkipList {} // アトミック操作でのみ共有
fn pack(node: *mut SLNode, marked: bool) -> usize { node as usize | marked as usize }
fn unpack(v: usize) -> (*mut SLNode, bool) { ((v & !1) as *mut SLNode, v & 1 != 0) }
fn next_at<'a>(node: *mut SLNode, level: usize) -> &'a AtomicUsize {
    unsafe { &(&(*node).next)[level] } // ノードは回収しないので参照は有効
}
fn load(node: *mut SLNode, level: usize) -> (*mut SLNode, bool) {
    unpack(next_at(node, level).load(Ordering::SeqCst))
} // (next, marked) を読む
fn key_of(node: *mut SLNode) -> i32 { unsafe { (*node).key } }
impl LockFreeSkipList {
    pub fn new() -> Self {
        let (tail, head) = (SLNode::new(i32::MAX, MAX_LEVEL - 1),
                            SLNode::new(i32::MIN, MAX_LEVEL - 1));
        for i in 0..MAX_LEVEL {
            next_at(head, i).store(pack(tail, false), Ordering::SeqCst); }
        LockFreeSkipList { head, rng_state: AtomicU32::new(12345) }
    }
    fn cas(&self, node: *mut SLNode, level: usize, expected: (*mut SLNode, bool),
           next: (*mut SLNode, bool)) -> bool {
        next_at(node, level).compare_exchange(
            pack(expected.0, expected.1), pack(next.0, next.1),
            Ordering::SeqCst, Ordering::SeqCst).is_ok()
    }
    fn random_level(&self) -> usize { // 固定シードの xorshift で再現可能にする
        let mut x = self.rng_state.load(Ordering::Relaxed);
        let mut level = 0;
        while level < MAX_LEVEL - 1 {
            x ^= x << 13; x ^= x >> 17; x ^= x << 5;
            if x & 1 == 0 { break; }
            level += 1;
        }
        self.rng_state.store(x, Ordering::Relaxed);
        level
    }
    // 各層の(pred, curr)を求めつつ、削除マーク済みノードを物理的に取り除く
    fn find(&self, key: i32) -> (Vec<*mut SLNode>, Vec<*mut SLNode>) {
        'restart: loop { // predが削除中だったらここへ戻る
            let mut preds = vec![std::ptr::null_mut(); MAX_LEVEL];
            let mut succs = preds.clone();
            let mut pred = self.head;
            for level in (0..MAX_LEVEL).rev() {
                let mut curr = load(pred, level).0;
                loop {
                    let (mut nxt, mut marked) = load(curr, level);
                    while marked {
                        // 物理削除(この層だけ): predのnextをcurrを飛ばしてnxtへ張り替える
                        if self.cas(pred, level, (curr, false), (nxt, false)) {
                            curr = nxt;
                        } else {
                            let pred_link = load(pred, level);
                            // pred自体が削除中なら最初からやり直す
                            if pred_link.1 { continue 'restart; }
                            curr = pred_link.0;
                        }
                        (nxt, marked) = load(curr, level);
                    }
                    if key_of(curr) < key { pred = curr; curr = nxt; } else { break; }
                }
                preds[level] = pred; succs[level] = curr;
            }
            break (preds, succs);
        } }
    pub fn insert(&self, key: i32) -> bool {
        let top_level = self.random_level();
        loop {
            let (mut preds, mut succs) = self.find(key);
            if key_of(succs[0]) == key { return false; } // 既に存在する
            let new_node = SLNode::new(key, top_level); // 挿入候補
            for i in 0..=top_level {
                next_at(new_node, i).store(pack(succs[i], false), Ordering::SeqCst); }
            // 最下層への挿入が成功した時点で、論理的にリストへ追加されたとみなせる
            if !self.cas(preds[0], 0, (succs[0], false), (new_node, false)) { continue; }
            for level in 1..=top_level {
                while !self.cas(preds[level], level, (succs[level], false), (new_node, false)) {
                    let found = self.find(key); // 競合したら位置を取り直して再試行
                    preds = found.0; succs = found.1;
                    next_at(new_node, level)
                        .store(pack(succs[level], false), Ordering::SeqCst);
                }
            }
            return true;
        }
    }
    pub fn remove(&self, key: i32) -> bool { // Python版の delete
        let succs = self.find(key).1;
        if key_of(succs[0]) != key { return false; }
        let target = succs[0]; // 削除対象
        // 上位層から順にマークを立てる(最下層のマークが「論理削除の確定」)
        for level in (1..=unsafe { (*target).level }).rev() {
            let (mut nxt, mut marked) = load(target, level);
            while !marked {
                self.cas(target, level, (nxt, false), (nxt, true));
                (nxt, marked) = load(target, level);
            }
        }
        loop {
            let (nxt, marked) = load(target, 0);
            if marked { return false; }
            if self.cas(target, 0, (nxt, false), (nxt, true)) {
                self.find(key); // 物理削除を促す(副作用での後片付け)
                return true;
            }
        }
    }
    pub fn contains(&self, key: i32) -> bool { key_of(self.find(key).1[0]) == key }
}
```

```csharp
using System.Threading;
class SLNode {
    public int Key, Level;
    // 各層ごとに (next, marked) の組を不変オブジェクトとして持ち、参照ごとCASする
    public Link[] Next;
    public SLNode(int key, int level) {
        Key = key; Level = level; Next = new Link[level + 1];
        for (int i = 0; i <= level; i++) Next[i] = new Link(null, false);
    }
}
class Link {
    public SLNode? Next; public bool Marked;
    public Link(SLNode? next, bool marked) { Next = next; Marked = marked; }
}
class LockFreeSkipList {
    public const int MaxLevel = 16;
    private readonly SLNode _head;
    private uint _rngState = 12345; // 固定シード
    public LockFreeSkipList() {
        var tail = new SLNode(int.MaxValue, MaxLevel - 1);
        _head = new SLNode(int.MinValue, MaxLevel - 1);
        for (int i = 0; i < MaxLevel; i++) _head.Next[i] = new Link(tail, false);
    }
    private bool Cas(SLNode node, int level, SLNode? expectedNext, bool expectedMarked,
                     SLNode? newNext, bool newMarked) {
        Link cur = Volatile.Read(ref node.Next[level]);
        if (cur.Next != expectedNext || cur.Marked != expectedMarked) return false;
        return Interlocked.CompareExchange(
            ref node.Next[level], new Link(newNext, newMarked), cur) == cur;
    }
    private int RandomLevel() { // xorshift で再現可能にする
        uint x = _rngState; int level = 0;
        while (level < MaxLevel - 1)
        {
            x ^= x << 13; x ^= x >> 17; x ^= x << 5;
            if ((x & 1) == 0) break;
            level++;
        } // P=0.5 で1層上がる
        _rngState = x; return level;
    }
    // 各層の(pred, curr)を求めつつ、削除マーク済みノードを物理的に取り除く
    private (SLNode[] preds, SLNode[] succs) Find(int key) {
    Restart: var preds = new SLNode[MaxLevel]; var succs = new SLNode[MaxLevel];
        SLNode pred = _head;
        for (int level = MaxLevel - 1; level >= 0; level--)
        {
            SLNode curr = Volatile.Read(ref pred.Next[level]).Next!;
            while (true)
            {
                Link link = Volatile.Read(ref curr.Next[level]);
                SLNode? nxt = link.Next; bool marked = link.Marked;
                while (marked)
                {
                    // 物理削除(この層だけ): predのnextをcurrを飛ばしてnxtへ張り替える
                    if (Cas(pred, level, curr, false, nxt, false)) curr = nxt!;
                    else
                    {
                        Link predLink = Volatile.Read(ref pred.Next[level]);
                        if (predLink.Marked) goto Restart; // pred自体が削除中なら最初から
                        curr = predLink.Next!;
                    }
                    link = Volatile.Read(ref curr.Next[level]);
                    nxt = link.Next; marked = link.Marked;
                }
                if (curr.Key < key) { pred = curr; curr = nxt!; }
                else break;
            }
            preds[level] = pred; succs[level] = curr;
        }
        return (preds, succs);
    }
    public bool Insert(int key) {
        int topLevel = RandomLevel();
        while (true)
        {
            var (preds, succs) = Find(key);
            if (succs[0].Key == key) return false; // 既に存在する
            var newNode = new SLNode(key, topLevel);
            for (int i = 0; i <= topLevel; i++) newNode.Next[i] = new Link(succs[i], false);
            // 最下層への挿入が成功した時点で、論理的にリストへ追加されたとみなせる
            if (!Cas(preds[0], 0, succs[0], false, newNode, false)) continue;
            for (int level = 1; level <= topLevel; level++)
            {
                while (!Cas(preds[level], level, succs[level], false, newNode, false))
                {
                    (preds, succs) = Find(key); // 競合したら位置を取り直して再試行
                    newNode.Next[level] = new Link(succs[level], false);
                }
            }
            return true;
        }
    }
    public bool Delete(int key) {
        var (_, succs) = Find(key);
        if (succs[0].Key != key) return false;
        SLNode target = succs[0]; // 削除対象
        // 上位層から順にマークを立てる(最下層のマークが「論理削除の確定」)
        for (int level = target.Level; level >= 1; level--)
        {
            Link link = Volatile.Read(ref target.Next[level]);
            while (!link.Marked)
            {
                Cas(target, level, link.Next, false, link.Next, true);
                link = Volatile.Read(ref target.Next[level]);
            }
        }
        while (true)
        {
            Link link = Volatile.Read(ref target.Next[0]);
            if (link.Marked) return false;
            if (Cas(target, 0, link.Next, false, link.Next, true))
            {
                Find(key); // 物理削除を促す(副作用での後片付け)
                return true;
            }
        }
    }
    public bool Contains(int key) => Find(key).succs[0].Key == key;
}
```
