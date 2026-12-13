---
name: AA木
category: データ構造
subcategory: 木構造
complexity: 検索・挿入・削除が最悪 O(log n)
summary: 赤黒木の色の代わりにレベルを使い、skewとsplitの2操作だけで平衡を保つ二分探索木。
---

## 概要

赤黒木は平衡二分探索木の代表格だが、色の付け替えと回転の場合分けが多く、実装を間違えやすい。AA木は赤黒木を「レベル」という整数で捉え直し、規則を「左の子のレベルは親より小さい」「右の子のレベルは親以下」「右の子の右の子のレベルは親より小さい」という形に整理した木である。レベルが親と等しい右の子は、赤黒木でいう赤ノードに相当する水平リンクとみなせる。規則が単純になった分、修復操作もskewとsplitの2つに絞られ、短い再帰で書ける。

## 仕組み

各ノードはキーとレベル(正の整数)を持つ。葉のレベルは1で、木の高さは根のレベル以上、その2倍以下に収まる。

1. **skew**: 左の子と自分のレベルが等しければ右回転し、水平リンクを右側へ移す
2. **split**: 右の子の右の子と自分のレベルが等しければ左回転し、新しく親になったノードのレベルを1上げる
3. 挿入は通常の二分探索木として葉に置き、戻りながら各ノードでskew→splitの順に適用する

削除も同じ2操作で修復できるが、レベルを下げる処理が加わるため挿入より少し長い。

## 特性・トレードオフ

- **計算量**: 検索・挿入・削除はいずれも最悪O(log n)。ただし回転は赤黒木より多くなる傾向がある
- **実装の単純さ**: 場合分けが2操作に集約されるため、赤黒木より短く書け、検証もしやすい
- **弱点**: 赤黒木より回転がやや多くなる傾向があり、定数倍の速さでは不利な場合がある
- **使いどころ**: 平衡木を自分で実装したいとき、教育用、削除まで含めて正しさを確かめたいとき

## 使うときの注意

skewとsplitの適用順序を逆にすると平衡が崩れる。挿入では必ず「skewしてからsplit」の順に、根へ戻る途中の全ノードへ適用すること。

## 実装例

キー[30, 10, 50, 20, 40, 60, 5, 35]を順に挿入する例。根は30になり、中順走査でソート列が得られる。

```python
class AaNode:
    def __init__(self, key):
        self.key = key
        self.level = 1
        self.left = None
        self.right = None


def skew(t):
    # 左の子とレベルが等しければ右回転
    if t is not None and t.left is not None and t.left.level == t.level:
        left = t.left
        t.left = left.right
        left.right = t
        return left
    return t


def split(t):
    # 右の子の右の子とレベルが等しければ左回転+レベル上げ
    if (t is not None and t.right is not None and t.right.right is not None
            and t.right.right.level == t.level):
        right = t.right
        t.right = right.left
        right.left = t
        right.level += 1
        return right
    return t


def insert(t, key):
    if t is None:
        return AaNode(key)
    if key < t.key:
        t.left = insert(t.left, key)
    elif key > t.key:
        t.right = insert(t.right, key)
    return split(skew(t))


def inorder(t):
    if t is None:
        return []
    return inorder(t.left) + [t.key] + inorder(t.right)
```

```typescript
class AaNode {
  key: number;
  level = 1;
  left: AaNode | null = null;
  right: AaNode | null = null;
  constructor(key: number) {
    this.key = key;
  }
}

function skew(t: AaNode | null): AaNode | null {
  // 左の子とレベルが等しければ右回転
  if (t !== null && t.left !== null && t.left.level === t.level) {
    const left = t.left;
    t.left = left.right;
    left.right = t;
    return left;
  }
  return t;
}

function split(t: AaNode | null): AaNode | null {
  // 右の子の右の子とレベルが等しければ左回転+レベル上げ
  if (
    t !== null && t.right !== null && t.right.right !== null &&
    t.right.right.level === t.level
  ) {
    const right = t.right;
    t.right = right.left;
    right.left = t;
    right.level += 1;
    return right;
  }
  return t;
}

function insert(t: AaNode | null, key: number): AaNode | null {
  if (t === null) return new AaNode(key);
  if (key < t.key) t.left = insert(t.left, key);
  else if (key > t.key) t.right = insert(t.right, key);
  return split(skew(t));
}

function inorder(t: AaNode | null): number[] {
  if (t === null) return [];
  return [...inorder(t.left), t.key, ...inorder(t.right)];
}
```

```cpp
#include <memory>
#include <vector>

struct AaNode {
    int key;
    int level = 1;
    std::unique_ptr<AaNode> left, right;
    explicit AaNode(int k) : key(k) {}
};

using AaPtr = std::unique_ptr<AaNode>;

// 左の子とレベルが等しければ右回転
AaPtr skew(AaPtr t) {
    if (t && t->left && t->left->level == t->level) {
        AaPtr left = std::move(t->left);
        t->left = std::move(left->right);
        left->right = std::move(t);
        return left;
    }
    return t;
}

// 右の子の右の子とレベルが等しければ左回転+レベル上げ
AaPtr split(AaPtr t) {
    if (t && t->right && t->right->right &&
        t->right->right->level == t->level) {
        AaPtr right = std::move(t->right);
        t->right = std::move(right->left);
        right->left = std::move(t);
        right->level += 1;
        return right;
    }
    return t;
}

AaPtr insert(AaPtr t, int key) {
    if (!t) return std::make_unique<AaNode>(key);
    if (key < t->key) t->left = insert(std::move(t->left), key);
    else if (key > t->key) t->right = insert(std::move(t->right), key);
    return split(skew(std::move(t)));
}

void inorder(const AaPtr& t, std::vector<int>& out) {
    if (!t) return;
    inorder(t->left, out);
    out.push_back(t->key);
    inorder(t->right, out);
}
```

```rust
struct AaNode {
    key: i32,
    level: i32,
    left: Option<Box<AaNode>>,
    right: Option<Box<AaNode>>,
}

type AaPtr = Option<Box<AaNode>>;

// 左の子とレベルが等しければ右回転
fn skew(t: AaPtr) -> AaPtr {
    if let Some(mut t) = t {
        if t.left.as_ref().map_or(false, |l| l.level == t.level) {
            let mut left = t.left.take().unwrap();
            t.left = left.right.take();
            left.right = Some(t);
            return Some(left);
        }
        return Some(t);
    }
    None
}

// 右の子の右の子とレベルが等しければ左回転+レベル上げ
fn split(t: AaPtr) -> AaPtr {
    if let Some(mut t) = t {
        let need = t
            .right
            .as_ref()
            .and_then(|r| r.right.as_ref())
            .map_or(false, |rr| rr.level == t.level);
        if need {
            let mut right = t.right.take().unwrap();
            t.right = right.left.take();
            right.left = Some(t);
            right.level += 1;
            return Some(right);
        }
        return Some(t);
    }
    None
}

fn insert(t: AaPtr, key: i32) -> AaPtr {
    match t {
        None => Some(Box::new(AaNode { key, level: 1, left: None, right: None })),
        Some(mut t) => {
            if key < t.key {
                t.left = insert(t.left.take(), key);
            } else if key > t.key {
                t.right = insert(t.right.take(), key);
            }
            split(skew(Some(t)))
        }
    }
}

fn inorder(t: &AaPtr, out: &mut Vec<i32>) {
    if let Some(t) = t {
        inorder(&t.left, out);
        out.push(t.key);
        inorder(&t.right, out);
    }
}
```

```csharp
using System.Collections.Generic;

class AaNode
{
    public int Key;
    public int Level = 1;
    public AaNode Left;
    public AaNode Right;
    public AaNode(int key) { Key = key; }
}

static class AaTree
{
    // 左の子とレベルが等しければ右回転
    static AaNode Skew(AaNode t)
    {
        if (t != null && t.Left != null && t.Left.Level == t.Level)
        {
            AaNode left = t.Left;
            t.Left = left.Right;
            left.Right = t;
            return left;
        }
        return t;
    }

    // 右の子の右の子とレベルが等しければ左回転+レベル上げ
    static AaNode Split(AaNode t)
    {
        if (t != null && t.Right != null && t.Right.Right != null
            && t.Right.Right.Level == t.Level)
        {
            AaNode right = t.Right;
            t.Right = right.Left;
            right.Left = t;
            right.Level += 1;
            return right;
        }
        return t;
    }

    public static AaNode Insert(AaNode t, int key)
    {
        if (t == null) return new AaNode(key);
        if (key < t.Key) t.Left = Insert(t.Left, key);
        else if (key > t.Key) t.Right = Insert(t.Right, key);
        return Split(Skew(t));
    }

    public static void Inorder(AaNode t, List<int> outList)
    {
        if (t == null) return;
        Inorder(t.Left, outList);
        outList.Add(t.Key);
        Inorder(t.Right, outList);
    }
}
```
