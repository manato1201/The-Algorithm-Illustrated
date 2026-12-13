---
name: 暗黙的Treap(Implicit Treap)
category: データ構造
subcategory: 木構造
complexity: 分割・併合・区間操作が期待 O(log n)
summary: キーの代わりに中順の位置で配列を表すTreap。列の切り貼りや区間反転を対数時間で行える。
---

## 概要

配列の途中への挿入・削除や、区間の切り取り・貼り付け・反転は、通常の配列では要素の移動にO(n)かかる。暗黙的Treapは列そのものを平衡二分木で表し、「何番目の要素か」という位置を暗黙のキーとして使う。優先度によるヒープ条件で平衡を保ち、部分木のサイズを数えることで位置指定の分割(split)と併合(merge)ができる。テキストエディタのバッファや、区間操作を繰り返す競技プログラミングの問題で使われる。

## 仕組み

各ノードは値・ランダムな優先度・部分木サイズを持つ。中順走査が列の順序になる。

1. **split(t, k)**: 先頭k要素と残りに分ける。左部分木のサイズを見て、どちら側で切るか決める
2. **merge(a, b)**: aの全要素がbより前にある前提で、優先度の高い方を根にしてつなぐ
3. 区間[l, r)の操作は splitで3つに分け、真ん中を処理してmergeで戻す、という型に帰着する
4. 反転は「左右の子を入れ替える」フラグを遅延伝播させることで、区間を切り分けた後の記録自体はO(1)で済む(切り分けと戻しには期待O(log n)かかる)

優先度がランダムなら木の高さは期待O(log n)になる。

## 特性・トレードオフ

- **計算量**: split/merge、位置指定の挿入・削除、区間反転はいずれも期待O(log n)
- **柔軟さ**: 区間加算・区間和などの遅延伝播を載せやすく、列に対する操作を統一的に扱える
- **弱点**: ノードごとのポインタと優先度の分だけメモリを使い、単純な配列走査より定数倍は遅い。ランダムな優先度のため最悪ケースの保証はない
- **使いどころ**: テキストバッファ、区間の切り貼り・反転が頻繁な処理、平衡二分探索木の代用

## 使うときの注意

mergeは「左の列の要素がすべて右の列より前」という前提を破ると列の順序が壊れる。また部分木サイズの更新漏れは位置計算を狂わせるため、子を付け替えたら必ずサイズを再計算すること。

## 実装例

値[10, 20, 30, 40, 50, 60, 70]に優先度[5, 9, 3, 12, 7, 15, 4]を与えてmergeで構築し、先頭3要素でsplitしてからmergeで戻す例(遅延反転フラグは実装例には含めていない)。

```python
class Node:
    def __init__(self, value, priority):
        self.value = value
        self.priority = priority
        self.size = 1
        self.left = None
        self.right = None


def size(t):
    return t.size if t is not None else 0


def upd(t):
    t.size = 1 + size(t.left) + size(t.right)


def merge(a, b):
    # aの要素がすべてbより前にある前提
    if a is None:
        return b
    if b is None:
        return a
    if a.priority > b.priority:
        a.right = merge(a.right, b)
        upd(a)
        return a
    b.left = merge(a, b.left)
    upd(b)
    return b


def split(t, k):
    # 先頭k要素と残りに分ける
    if t is None:
        return (None, None)
    if k <= size(t.left):
        left, right = split(t.left, k)
        t.left = right
        upd(t)
        return (left, t)
    left, right = split(t.right, k - size(t.left) - 1)
    t.right = left
    upd(t)
    return (t, right)


def inorder(t):
    if t is None:
        return []
    return inorder(t.left) + [t.value] + inorder(t.right)
```

```typescript
class Node {
  value: number;
  priority: number;
  size = 1;
  left: Node | null = null;
  right: Node | null = null;
  constructor(value: number, priority: number) {
    this.value = value;
    this.priority = priority;
  }
}

function size(t: Node | null): number {
  return t === null ? 0 : t.size;
}

function upd(t: Node): void {
  t.size = 1 + size(t.left) + size(t.right);
}

function merge(a: Node | null, b: Node | null): Node | null {
  // aの要素がすべてbより前にある前提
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
}

function split(t: Node | null, k: number): [Node | null, Node | null] {
  // 先頭k要素と残りに分ける
  if (t === null) return [null, null];
  if (k <= size(t.left)) {
    const [left, right] = split(t.left, k);
    t.left = right;
    upd(t);
    return [left, t];
  }
  const [left, right] = split(t.right, k - size(t.left) - 1);
  t.right = left;
  upd(t);
  return [t, right];
}

function inorder(t: Node | null): number[] {
  if (t === null) return [];
  return [...inorder(t.left), t.value, ...inorder(t.right)];
}
```

```cpp
#include <memory>
#include <utility>
#include <vector>

struct Node {
    int value;
    int priority;
    int size = 1;
    std::unique_ptr<Node> left, right;
    Node(int v, int p) : value(v), priority(p) {}
};

using NodePtr = std::unique_ptr<Node>;

int size(const NodePtr& t) { return t ? t->size : 0; }

void upd(NodePtr& t) { t->size = 1 + size(t->left) + size(t->right); }

// aの要素がすべてbより前にある前提
NodePtr merge(NodePtr a, NodePtr b) {
    if (!a) return b;
    if (!b) return a;
    if (a->priority > b->priority) {
        a->right = merge(std::move(a->right), std::move(b));
        upd(a);
        return a;
    }
    b->left = merge(std::move(a), std::move(b->left));
    upd(b);
    return b;
}

// 先頭k要素と残りに分ける
std::pair<NodePtr, NodePtr> split(NodePtr t, int k) {
    if (!t) return {nullptr, nullptr};
    if (k <= size(t->left)) {
        auto [left, right] = split(std::move(t->left), k);
        t->left = std::move(right);
        upd(t);
        return {std::move(left), std::move(t)};
    }
    auto [left, right] =
        split(std::move(t->right), k - size(t->left) - 1);
    t->right = std::move(left);
    upd(t);
    return {std::move(t), std::move(right)};
}

void inorder(const NodePtr& t, std::vector<int>& out) {
    if (!t) return;
    inorder(t->left, out);
    out.push_back(t->value);
    inorder(t->right, out);
}
```

```rust
struct Node {
    value: i32,
    priority: i32,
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

// aの要素がすべてbより前にある前提
fn merge(a: NodePtr, b: NodePtr) -> NodePtr {
    match (a, b) {
        (None, b) => b,
        (a, None) => a,
        (Some(mut a), Some(mut b)) => {
            if a.priority > b.priority {
                a.right = merge(a.right.take(), Some(b));
                upd(&mut a);
                Some(a)
            } else {
                b.left = merge(Some(a), b.left.take());
                upd(&mut b);
                Some(b)
            }
        }
    }
}

// 先頭k要素と残りに分ける
fn split(t: NodePtr, k: i32) -> (NodePtr, NodePtr) {
    match t {
        None => (None, None),
        Some(mut t) => {
            if k <= size(&t.left) {
                let (left, right) = split(t.left.take(), k);
                t.left = right;
                upd(&mut t);
                (left, Some(t))
            } else {
                let rest = k - size(&t.left) - 1;
                let (left, right) = split(t.right.take(), rest);
                t.right = left;
                upd(&mut t);
                (Some(t), right)
            }
        }
    }
}

fn inorder(t: &NodePtr, out: &mut Vec<i32>) {
    if let Some(t) = t {
        inorder(&t.left, out);
        out.push(t.value);
        inorder(&t.right, out);
    }
}
```

```csharp
using System.Collections.Generic;

class Node
{
    public int Value;
    public int Priority;
    public int Size = 1;
    public Node Left;
    public Node Right;
    public Node(int value, int priority) { Value = value; Priority = priority; }
}

static class ImplicitTreap
{
    static int Size(Node t) { return t == null ? 0 : t.Size; }

    static void Upd(Node t) { t.Size = 1 + Size(t.Left) + Size(t.Right); }

    // aの要素がすべてbより前にある前提
    public static Node Merge(Node a, Node b)
    {
        if (a == null) return b;
        if (b == null) return a;
        if (a.Priority > b.Priority)
        {
            a.Right = Merge(a.Right, b);
            Upd(a);
            return a;
        }
        b.Left = Merge(a, b.Left);
        Upd(b);
        return b;
    }

    // 先頭k要素と残りに分ける
    public static void Split(Node t, int k, out Node left, out Node right)
    {
        if (t == null) { left = null; right = null; return; }
        if (k <= Size(t.Left))
        {
            Split(t.Left, k, out left, out Node mid);
            t.Left = mid;
            Upd(t);
            right = t;
        }
        else
        {
            Split(t.Right, k - Size(t.Left) - 1, out Node mid, out right);
            t.Right = mid;
            Upd(t);
            left = t;
        }
    }

    public static void Inorder(Node t, List<int> outList)
    {
        if (t == null) return;
        Inorder(t.Left, outList);
        outList.Add(t.Value);
        Inorder(t.Right, outList);
    }
}
```
