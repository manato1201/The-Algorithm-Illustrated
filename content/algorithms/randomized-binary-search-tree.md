---
name: ランダム化二分探索木
category: データ構造
subcategory: 木構造
complexity: 検索・挿入・削除が期待 O(log n)
summary: 確率1/(n+1)で新しいキーを根に据える挿入により、挿入順によらず期待高さO(log n)を保つ二分探索木。
---

## 概要

通常の二分探索木は、ソート済みの列を順に挿入すると一直線に伸びてしまう。ランダム化二分探索木は、挿入のたびに乱数で「このキーを根にするかどうか」を決めることで、木の形の分布を「ランダムな順序で挿入したとき」と同じにする。優先度をノードに保存するTreapと違い、乱数は挿入の瞬間にだけ使い、ノードには部分木サイズだけを持てばよい。

## 仕組み

サイズnの部分木へキーを挿入するとき、確率1/(n+1)でそのキーを部分木の新しい根にする(既存の木をキーで左右に分割して両側につなぐ)。それ以外の場合は通常通り左右どちらかへ再帰し、そこでまた同じ判定を行う。

1. 根として挿入される確率は、部分木の全ノードが対等に根になれるよう調整されている
2. この規則により、どのキーも等しい確率で根になり、期待高さはO(log n)になる
3. 削除は左右の部分木を再帰的に併合する。その際、左の部分木の根を確率(左のサイズ)/(左右のサイズの和)で全体の根に選ぶ、というランダム化した併合を使う(単にどちらかを根にして他方をぶら下げるだけでは二分探索木の条件を満たさない)

部分木サイズを保持することが判定に必要になる。

## 特性・トレードオフ

- **計算量**: ランダム化した挿入・削除で構築された木では、検索・挿入・削除はいずれも期待O(log n)。根挿入が起きたときの分割も期待O(log n)
- **メモリ**: 優先度を持たない分、Treapよりノードが小さい
- **弱点**: 最悪ケースの保証はなく、乱数の質が悪いと偏る。サイズの維持が必須で、更新漏れが確率を狂わせる
- **使いどころ**: 優先度を持ちたくない場面、ランダム化の考え方を学ぶ題材として

## よくある誤解

「たまに根に入れるだけでは偏りが直らない」と思われがちだが、確率1/(n+1)は部分木の全キーと新キーが対等に根になるよう設計されており、分布としてはランダム順序挿入と一致する。

## 実装例

キー[30, 10, 50, 20, 40, 60, 5]を、乱数列[0.9, 0.8, 0.1, 0.7, 0.6, 0.05, 0.9, 0.8, 0.7, 0.6, 0.5, 0.4]を消費しながら挿入する例。20が全体の根になり、40は部分木の根になる(削除は実装例には含めていない)。

```python
class Node:
    def __init__(self, key):
        self.key = key
        self.size = 1
        self.left = None
        self.right = None


def size(t):
    return t.size if t is not None else 0


def upd(t):
    t.size = 1 + size(t.left) + size(t.right)


def split(t, key):
    # key未満とkey以上に分ける
    if t is None:
        return (None, None)
    if key < t.key:
        left, right = split(t.left, key)
        t.left = right
        upd(t)
        return (left, t)
    left, right = split(t.right, key)
    t.right = left
    upd(t)
    return (t, right)


def insert(t, key, rands, index):
    # indexは乱数の消費位置を保持する1要素リスト
    if t is None:
        return Node(key)
    r = rands[index[0]]
    index[0] += 1
    if r < 1.0 / (t.size + 1):
        # 確率1/(n+1)で根として挿入
        left, right = split(t, key)
        node = Node(key)
        node.left = left
        node.right = right
        upd(node)
        return node
    if key < t.key:
        t.left = insert(t.left, key, rands, index)
    else:
        t.right = insert(t.right, key, rands, index)
    upd(t)
    return t


def inorder(t):
    if t is None:
        return []
    return inorder(t.left) + [t.key] + inorder(t.right)
```

```typescript
class Node {
  key: number;
  size = 1;
  left: Node | null = null;
  right: Node | null = null;
  constructor(key: number) {
    this.key = key;
  }
}

function size(t: Node | null): number {
  return t === null ? 0 : t.size;
}

function upd(t: Node): void {
  t.size = 1 + size(t.left) + size(t.right);
}

function split(t: Node | null, key: number): [Node | null, Node | null] {
  // key未満とkey以上に分ける
  if (t === null) return [null, null];
  if (key < t.key) {
    const [left, right] = split(t.left, key);
    t.left = right;
    upd(t);
    return [left, t];
  }
  const [left, right] = split(t.right, key);
  t.right = left;
  upd(t);
  return [t, right];
}

function insert(
  t: Node | null,
  key: number,
  rands: number[],
  index: { value: number },
): Node {
  if (t === null) return new Node(key);
  const r = rands[index.value];
  index.value += 1;
  if (r < 1 / (t.size + 1)) {
    // 確率1/(n+1)で根として挿入
    const [left, right] = split(t, key);
    const node = new Node(key);
    node.left = left;
    node.right = right;
    upd(node);
    return node;
  }
  if (key < t.key) t.left = insert(t.left, key, rands, index);
  else t.right = insert(t.right, key, rands, index);
  upd(t);
  return t;
}

function inorder(t: Node | null): number[] {
  if (t === null) return [];
  return [...inorder(t.left), t.key, ...inorder(t.right)];
}
```

```cpp
#include <memory>
#include <utility>
#include <vector>

struct Node {
    int key;
    int size = 1;
    std::unique_ptr<Node> left, right;
    explicit Node(int k) : key(k) {}
};

using NodePtr = std::unique_ptr<Node>;

int size(const NodePtr& t) { return t ? t->size : 0; }

void upd(NodePtr& t) { t->size = 1 + size(t->left) + size(t->right); }

// key未満とkey以上に分ける
std::pair<NodePtr, NodePtr> split(NodePtr t, int key) {
    if (!t) return {nullptr, nullptr};
    if (key < t->key) {
        auto [left, right] = split(std::move(t->left), key);
        t->left = std::move(right);
        upd(t);
        return {std::move(left), std::move(t)};
    }
    auto [left, right] = split(std::move(t->right), key);
    t->right = std::move(left);
    upd(t);
    return {std::move(t), std::move(right)};
}

NodePtr insert(NodePtr t, int key, const std::vector<double>& rands,
               int& index) {
    if (!t) return std::make_unique<Node>(key);
    double r = rands[index++];
    if (r < 1.0 / (t->size + 1)) {
        // 確率1/(n+1)で根として挿入
        auto [left, right] = split(std::move(t), key);
        auto node = std::make_unique<Node>(key);
        node->left = std::move(left);
        node->right = std::move(right);
        upd(node);
        return node;
    }
    if (key < t->key) t->left = insert(std::move(t->left), key, rands, index);
    else t->right = insert(std::move(t->right), key, rands, index);
    upd(t);
    return t;
}

void inorder(const NodePtr& t, std::vector<int>& out) {
    if (!t) return;
    inorder(t->left, out);
    out.push_back(t->key);
    inorder(t->right, out);
}
```

```rust
struct Node {
    key: i32,
    size: i32,
    left: Option<Box<Node>>,
    right: Option<Box<Node>>,
}

type NodePtr = Option<Box<Node>>;

fn size(t: &NodePtr) -> i32 {
    t.as_ref().map_or(0, |n| n.size)
}

fn upd(t: &mut Node) {
    t.size = 1 + size(&t.left) + size(&t.right);
}

// key未満とkey以上に分ける
fn split(t: NodePtr, key: i32) -> (NodePtr, NodePtr) {
    match t {
        None => (None, None),
        Some(mut t) => {
            if key < t.key {
                let (left, right) = split(t.left.take(), key);
                t.left = right;
                upd(&mut t);
                (left, Some(t))
            } else {
                let (left, right) = split(t.right.take(), key);
                t.right = left;
                upd(&mut t);
                (Some(t), right)
            }
        }
    }
}

fn insert(t: NodePtr, key: i32, rands: &[f64], index: &mut usize) -> NodePtr {
    match t {
        None => Some(Box::new(Node { key, size: 1, left: None, right: None })),
        Some(mut t) => {
            let r = rands[*index];
            *index += 1;
            if r < 1.0 / (t.size + 1) as f64 {
                // 確率1/(n+1)で根として挿入
                let (left, right) = split(Some(t), key);
                let mut node = Box::new(Node { key, size: 1, left, right });
                upd(&mut node);
                return Some(node);
            }
            if key < t.key {
                t.left = insert(t.left.take(), key, rands, index);
            } else {
                t.right = insert(t.right.take(), key, rands, index);
            }
            upd(&mut t);
            Some(t)
        }
    }
}

fn inorder(t: &NodePtr, out: &mut Vec<i32>) {
    if let Some(t) = t {
        inorder(&t.left, out);
        out.push(t.key);
        inorder(&t.right, out);
    }
}
```

```csharp
using System.Collections.Generic;

class Node
{
    public int Key;
    public int Size = 1;
    public Node Left;
    public Node Right;
    public Node(int key) { Key = key; }
}

static class RandomizedBst
{
    static int Size(Node t) { return t == null ? 0 : t.Size; }

    static void Upd(Node t) { t.Size = 1 + Size(t.Left) + Size(t.Right); }

    // key未満とkey以上に分ける
    static void Split(Node t, int key, out Node left, out Node right)
    {
        if (t == null) { left = null; right = null; return; }
        if (key < t.Key)
        {
            Split(t.Left, key, out left, out Node mid);
            t.Left = mid;
            Upd(t);
            right = t;
        }
        else
        {
            Split(t.Right, key, out Node mid, out right);
            t.Right = mid;
            Upd(t);
            left = t;
        }
    }

    public static Node Insert(Node t, int key, double[] rands, ref int index)
    {
        if (t == null) return new Node(key);
        double r = rands[index++];
        if (r < 1.0 / (t.Size + 1))
        {
            // 確率1/(n+1)で根として挿入
            Split(t, key, out Node left, out Node right);
            Node node = new Node(key) { Left = left, Right = right };
            Upd(node);
            return node;
        }
        if (key < t.Key) t.Left = Insert(t.Left, key, rands, ref index);
        else t.Right = Insert(t.Right, key, rands, ref index);
        Upd(t);
        return t;
    }

    public static void Inorder(Node t, List<int> outList)
    {
        if (t == null) return;
        Inorder(t.Left, outList);
        outList.Add(t.Key);
        Inorder(t.Right, outList);
    }
}
```
