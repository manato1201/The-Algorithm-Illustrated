---
name: アイツィンガー配置の探索
category: 探索
subcategory: 配列探索
complexity: O(log n)
summary: 二分探索の木を幅優先の順に配列へ並べ、キャッシュに乗りやすくした探索。
---

## 概要

整列した配列の二分探索は、最初の数回で遠くへ飛ぶので、毎回キャッシュの外を読む。木を上の段から順に並べておくと、よく通る上の段が先頭に固まり、次に見る 2 つの候補も隣り合う。大きな配列で数倍速くなることがある。

## 仕組み

1. 整列した値を、番号 k の子が 2k と 2k+1 になる並びに置き直す
2. 1 番から始め、小さければ 2k+1、そうでなければ 2k へ進む
3. 木の外に出たら、最後に左へ曲がった所が「以上」の最初の値

## 特性・トレードオフ

- **計算量**: 比較の回数は二分探索と同じ。読む場所の近さだけが違う
- **名前**: 家系図の番号の付け方(1590 年の書物)から
- **弱い所**: 値の追加には向かない。変わらない表に使う

## 実装例

`eytzingerSearch([2,5,8,12,17,23,31],11)` の結果は `12`(図と同じ入力)。

```python
def place(a: list[int], tree: list[int], k: int, next_: int) -> int:
    if k >= len(tree):
        return next_
    i = place(a, tree, 2 * k, next_)
    tree[k] = a[i]
    return place(a, tree, 2 * k + 1, i + 1)


def eytzinger_search(a: list[int], x: int) -> int:
    n = len(a)
    tree = [0] * (n + 1)
    place(a, tree, 1, 0)
    k = 1
    best = -1
    while k <= n:
        right = tree[k] < x
        if right:
            k = 2 * k + 1
        else:
            best = tree[k]
            k = 2 * k
    return best
```

```typescript
function place(a: number[], tree: number[], k: number, next: number): number {
  if (k >= tree.length) {
    return next;
  }
  const i = place(a, tree, 2 * k, next);
  tree[k] = a[i];
  return place(a, tree, 2 * k + 1, i + 1);
}

function eytzingerSearch(a: number[], x: number): number {
  const n = a.length;
  const tree = Array<number>(n + 1).fill(0);
  place(a, tree, 1, 0);
  let k = 1;
  let best = -1;
  while (k <= n) {
    const right = tree[k] < x;
    if (right) {
      k = 2 * k + 1;
    } else {
      best = tree[k];
      k = 2 * k;
    }
  }
  return best;
}
```

```cpp
#include <vector>

int place(const std::vector<int>& a, std::vector<int>& tree, int k, int next) {
    if (k >= (int)tree.size()) {
        return next;
    }
    int i = place(a, tree, 2 * k, next);
    tree[k] = a[i];
    return place(a, tree, 2 * k + 1, i + 1);
}

int eytzingerSearch(const std::vector<int>& a, int x) {
    int n = (int)a.size();
    std::vector<int> tree(n + 1, 0);
    place(a, tree, 1, 0);
    int k = 1;
    int best = -1;
    while (k <= n) {
        bool right = tree[k] < x;
        if (right) {
            k = 2 * k + 1;
        } else {
            best = tree[k];
            k = 2 * k;
        }
    }
    return best;
}
```

```rust
fn place(a: &[i32], tree: &mut Vec<i32>, k: i32, next: i32) -> i32 {
    if k >= tree.len() as i32 {
        return next;
    }
    let i = place(a, tree, 2 * k, next);
    tree[k as usize] = a[i as usize];
    place(a, tree, 2 * k + 1, i + 1)
}

fn eytzinger_search(a: &[i32], x: i32) -> i32 {
    let n = a.len() as i32;
    let mut tree = vec![0; (n + 1) as usize];
    place(a, &mut tree, 1, 0);
    let mut k: i32 = 1;
    let mut best: i32 = -1;
    while k <= n {
        let right = tree[k as usize] < x;
        if right {
            k = 2 * k + 1;
        } else {
            best = tree[k as usize];
            k = 2 * k;
        }
    }
    best
}
```

```csharp
static int Place(List<int> a, List<int> tree, int k, int next)
{
    if (k >= tree.Count)
    {
        return next;
    }
    int i = Place(a, tree, 2 * k, next);
    tree[k] = a[i];
    return Place(a, tree, 2 * k + 1, i + 1);
}

static int EytzingerSearch(List<int> a, int x)
{
    int n = a.Count;
    List<int> tree = Enumerable.Repeat(0, n + 1).ToList();
    Place(a, tree, 1, 0);
    int k = 1;
    int best = -1;
    while (k <= n)
    {
        bool right = tree[k] < x;
        if (right)
        {
            k = 2 * k + 1;
        }
        else
        {
            best = tree[k];
            k = 2 * k;
        }
    }
    return best;
}
```
