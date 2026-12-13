---
name: Zip木
category: データ構造
subcategory: 木構造
complexity: 検索・挿入・削除が期待 O(log n)
summary: 幾何分布のランクを優先度に使うTreapの変種。優先度を小さな整数に圧縮でき、比較も単純になる。
---

## 概要

Treapはランダムな優先度で平衡を保つが、優先度は通常64bitの乱数として各ノードに持つ。Zip木は「優先度の分布を幾何分布にしても平衡性は保たれる」という観察から生まれた。ランクは0が約半分、1が約4分の1、2が約8分の1という分布の小さな整数で、ほとんどのノードは数bitで表せる。挿入・削除は根から葉への経路を「ジッパー」のように開いて閉じる操作(unzip/zip)で表せることが名前の由来である。

## 仕組み

各ノードはキーとランクを持つ。キーについては二分探索木、ランクについてはヒープ条件を満たし、ランクが等しい場合は小さいキーが上になるよう決める。

1. ランクはコインを表が出るまで投げた回数など、幾何分布で決める
2. 挿入は、新ノードよりランクの高いノードが続く間は通常通り降り、ランクで勝った地点で部分木を左右に振り分ける(unzip)か、split/mergeで等価に書ける
3. 削除は左右の部分木をランクの高い方を根にして併合する(zip)

期待高さはO(log n)で、Treapと同程度の性能になることが解析で示されている。

## 特性・トレードオフ

- **計算量**: 検索・挿入・削除はいずれも期待O(log n)。更新時の構造変更の期待回数も小さいことが解析で示されている
- **メモリ**: ランクは小さな整数なので、優先度を圧縮して持てる。キャッシュ効率の面で有利な場合がある
- **弱点**: 乱数に依存するため最悪ケースの保証はなく、ランクの同点処理を間違えるとヒープ条件が崩れる
- **使いどころ**: メモリを節約したい平衡木、Treapの実装を軽くしたいとき

## 使うときの注意

ランクが等しいときの規則(小さいキーが上)を決めずに実装すると、同じランクのノード同士で親子関係が不定になり、削除時の併合が壊れることがある。

## 実装例

キー[10, 20, 30, 40, 50, 60, 70]にランク[1, 3, 0, 2, 4, 1, 2]を与え、split/mergeで挿入していく例。根はランク最大の50になる(削除は実装例には含めていない)。

```python
class ZipNode:
    def __init__(self, key, rank):
        self.key = key
        self.rank = rank
        self.left = None
        self.right = None


def split(t, key):
    # key未満とkey以上に分ける
    if t is None:
        return (None, None)
    if key <= t.key:
        left, right = split(t.left, key)
        t.left = right
        return (left, t)
    left, right = split(t.right, key)
    t.right = left
    return (t, right)


def merge(a, b):
    # ランクが高い方を根にする。同ランクでは小さいキーが上
    if a is None:
        return b
    if b is None:
        return a
    if a.rank > b.rank or (a.rank == b.rank and a.key < b.key):
        a.right = merge(a.right, b)
        return a
    b.left = merge(a, b.left)
    return b


def insert(t, key, rank):
    left, right = split(t, key)
    return merge(merge(left, ZipNode(key, rank)), right)


def inorder(t):
    if t is None:
        return []
    return inorder(t.left) + [t.key] + inorder(t.right)
```

```typescript
class ZipNode {
  key: number;
  rank: number;
  left: ZipNode | null = null;
  right: ZipNode | null = null;
  constructor(key: number, rank: number) {
    this.key = key;
    this.rank = rank;
  }
}

function split(
  t: ZipNode | null,
  key: number,
): [ZipNode | null, ZipNode | null] {
  // key未満とkey以上に分ける
  if (t === null) return [null, null];
  if (key <= t.key) {
    const [left, right] = split(t.left, key);
    t.left = right;
    return [left, t];
  }
  const [left, right] = split(t.right, key);
  t.right = left;
  return [t, right];
}

function merge(a: ZipNode | null, b: ZipNode | null): ZipNode | null {
  // ランクが高い方を根にする。同ランクでは小さいキーが上
  if (a === null) return b;
  if (b === null) return a;
  if (a.rank > b.rank || (a.rank === b.rank && a.key < b.key)) {
    a.right = merge(a.right, b);
    return a;
  }
  b.left = merge(a, b.left);
  return b;
}

function insert(t: ZipNode | null, key: number, rank: number): ZipNode | null {
  const [left, right] = split(t, key);
  return merge(merge(left, new ZipNode(key, rank)), right);
}

function inorder(t: ZipNode | null): number[] {
  if (t === null) return [];
  return [...inorder(t.left), t.key, ...inorder(t.right)];
}
```

```cpp
#include <memory>
#include <utility>
#include <vector>

struct ZipNode {
    int key;
    int rank;
    std::unique_ptr<ZipNode> left, right;
    ZipNode(int k, int r) : key(k), rank(r) {}
};

using ZipPtr = std::unique_ptr<ZipNode>;

// key未満とkey以上に分ける
std::pair<ZipPtr, ZipPtr> split(ZipPtr t, int key) {
    if (!t) return {nullptr, nullptr};
    if (key <= t->key) {
        auto [left, right] = split(std::move(t->left), key);
        t->left = std::move(right);
        return {std::move(left), std::move(t)};
    }
    auto [left, right] = split(std::move(t->right), key);
    t->right = std::move(left);
    return {std::move(t), std::move(right)};
}

// ランクが高い方を根にする。同ランクでは小さいキーが上
ZipPtr merge(ZipPtr a, ZipPtr b) {
    if (!a) return b;
    if (!b) return a;
    if (a->rank > b->rank || (a->rank == b->rank && a->key < b->key)) {
        a->right = merge(std::move(a->right), std::move(b));
        return a;
    }
    b->left = merge(std::move(a), std::move(b->left));
    return b;
}

ZipPtr insert(ZipPtr t, int key, int rank) {
    auto [left, right] = split(std::move(t), key);
    auto node = std::make_unique<ZipNode>(key, rank);
    return merge(merge(std::move(left), std::move(node)),
                 std::move(right));
}

void inorder(const ZipPtr& t, std::vector<int>& out) {
    if (!t) return;
    inorder(t->left, out);
    out.push_back(t->key);
    inorder(t->right, out);
}
```

```rust
struct ZipNode {
    key: i32,
    rank: i32,
    left: Option<Box<ZipNode>>,
    right: Option<Box<ZipNode>>,
}

type ZipPtr = Option<Box<ZipNode>>;

// key未満とkey以上に分ける
fn split(t: ZipPtr, key: i32) -> (ZipPtr, ZipPtr) {
    match t {
        None => (None, None),
        Some(mut t) => {
            if key <= t.key {
                let (left, right) = split(t.left.take(), key);
                t.left = right;
                (left, Some(t))
            } else {
                let (left, right) = split(t.right.take(), key);
                t.right = left;
                (Some(t), right)
            }
        }
    }
}

// ランクが高い方を根にする。同ランクでは小さいキーが上
fn merge(a: ZipPtr, b: ZipPtr) -> ZipPtr {
    match (a, b) {
        (None, b) => b,
        (a, None) => a,
        (Some(mut a), Some(mut b)) => {
            if a.rank > b.rank || (a.rank == b.rank && a.key < b.key) {
                a.right = merge(a.right.take(), Some(b));
                Some(a)
            } else {
                b.left = merge(Some(a), b.left.take());
                Some(b)
            }
        }
    }
}

fn insert(t: ZipPtr, key: i32, rank: i32) -> ZipPtr {
    let (left, right) = split(t, key);
    let node = Some(Box::new(ZipNode { key, rank, left: None, right: None }));
    merge(merge(left, node), right)
}

fn inorder(t: &ZipPtr, out: &mut Vec<i32>) {
    if let Some(t) = t {
        inorder(&t.left, out);
        out.push(t.key);
        inorder(&t.right, out);
    }
}
```

```csharp
using System.Collections.Generic;

class ZipNode
{
    public int Key;
    public int Rank;
    public ZipNode Left;
    public ZipNode Right;
    public ZipNode(int key, int rank) { Key = key; Rank = rank; }
}

static class ZipTree
{
    // key未満とkey以上に分ける
    static void Split(ZipNode t, int key, out ZipNode left, out ZipNode right)
    {
        if (t == null) { left = null; right = null; return; }
        if (key <= t.Key)
        {
            Split(t.Left, key, out left, out ZipNode mid);
            t.Left = mid;
            right = t;
        }
        else
        {
            Split(t.Right, key, out ZipNode mid, out right);
            t.Right = mid;
            left = t;
        }
    }

    // ランクが高い方を根にする。同ランクでは小さいキーが上
    static ZipNode Merge(ZipNode a, ZipNode b)
    {
        if (a == null) return b;
        if (b == null) return a;
        if (a.Rank > b.Rank || (a.Rank == b.Rank && a.Key < b.Key))
        {
            a.Right = Merge(a.Right, b);
            return a;
        }
        b.Left = Merge(a, b.Left);
        return b;
    }

    public static ZipNode Insert(ZipNode t, int key, int rank)
    {
        Split(t, key, out ZipNode left, out ZipNode right);
        return Merge(Merge(left, new ZipNode(key, rank)), right);
    }

    public static void Inorder(ZipNode t, List<int> outList)
    {
        if (t == null) return;
        Inorder(t.Left, outList);
        outList.Add(t.Key);
        Inorder(t.Right, outList);
    }
}
```
