---
name: オイラーツアー
category: グラフ
subcategory: 連結性・順序
complexity: 前処理 O(V)、部分木の問い O(1)
summary: 木を 1 筆でなぞった順に番号を振り、部分木を「続いた区間」に変える。
---

## 概要

木の問題は、配列の問題に直せると一気に楽になる。深さ優先探索で入った時刻と出た時刻を記録すると、ある点の下の部分木は、入った時刻の続いた区間になる。区間の和なら、累積和やセグメント木が使える。

## 仕組み

1. 根から深さ優先でたどり、入った順に番号を振る
2. 部分木を見終えたときの番号も覚える
3. 部分木の合計は、その区間の合計になる

## 特性・トレードオフ

- **祖先の判定**: 入った時刻と出た時刻の区間が含まれるかで、O(1) で分かる
- **更新**: 値を変えるなら、フェニック木と組み合わせる
- **仲間**: 辺を通るたびに書く形にすると、共通の祖先が区間の最小になる

## 実装例

`subtreeSum(8,[-1,0,0,1,1,2,5,5],[3,1,4,1,5,9,2,6],2)` の結果は `21`(図と同じ入力)。

```python
def walk(v: int, parent: list[int], order: list[int], first: list[int], last: list[int]) -> None:
    first[v] = len(order)
    order.append(v)
    for c in range(len(parent)):
        if parent[c] == v:
            walk(c, parent, order, first, last)
    last[v] = len(order)


def subtree_sum(n: int, parent: list[int], value: list[int], q: int) -> int:
    order: list[int] = []
    first = [-1] * n
    last = [-1] * n
    prefix = [0]
    walk(0, parent, order, first, last)
    for v in order:
        prefix.append(prefix[len(prefix) - 1] + value[v])
    out = prefix[last[q]] - prefix[first[q]]
    return out
```

```typescript
function walk(v: number, parent: number[], order: number[], first: number[], last: number[]): void {
  first[v] = order.length;
  order.push(v);
  for (let c = 0; c < parent.length; c++) {
    if (parent[c] === v) {
      walk(c, parent, order, first, last);
    }
  }
  last[v] = order.length;
}

function subtreeSum(n: number, parent: number[], value: number[], q: number): number {
  const order: number[] = [];
  const first = Array<number>(n).fill(-1);
  const last = Array<number>(n).fill(-1);
  const prefix: number[] = [0];
  walk(0, parent, order, first, last);
  for (const v of order) {
    prefix.push(prefix[prefix.length - 1] + value[v]);
  }
  const out = prefix[last[q]] - prefix[first[q]];
  return out;
}
```

```cpp
#include <vector>

void walk(int v, const std::vector<int>& parent, std::vector<int>& order, std::vector<int>& first, std::vector<int>& last) {
    first[v] = (int)order.size();
    order.push_back(v);
    for (int c = 0; c < (int)parent.size(); c++) {
        if (parent[c] == v) {
            walk(c, parent, order, first, last);
        }
    }
    last[v] = (int)order.size();
}

int subtreeSum(int n, const std::vector<int>& parent, const std::vector<int>& value, int q) {
    std::vector<int> order;
    std::vector<int> first(n, -1);
    std::vector<int> last(n, -1);
    std::vector<int> prefix = {0};
    walk(0, parent, order, first, last);
    for (int v : order) {
        prefix.push_back(prefix[(int)prefix.size() - 1] + value[v]);
    }
    int out = prefix[last[q]] - prefix[first[q]];
    return out;
}
```

```rust
fn walk(v: i32, parent: &[i32], order: &mut Vec<i32>, first: &mut Vec<i32>, last: &mut Vec<i32>) {
    first[v as usize] = order.len() as i32;
    order.push(v);
    for c in 0..parent.len() as i32 {
        if parent[c as usize] == v {
            walk(c, parent, order, first, last);
        }
    }
    last[v as usize] = order.len() as i32;
}

fn subtree_sum(n: i32, parent: &[i32], value: &[i32], q: i32) -> i32 {
    let mut order: Vec<i32> = vec![];
    let mut first = vec![-1; n as usize];
    let mut last = vec![-1; n as usize];
    let mut prefix = vec![0];
    walk(0, parent, &mut order, &mut first, &mut last);
    for &v in &order {
        prefix.push(prefix[(prefix.len() as i32 - 1) as usize] + value[v as usize]);
    }
    let out = prefix[last[q as usize] as usize] - prefix[first[q as usize] as usize];
    out
}
```

```csharp
static void Walk(int v, List<int> parent, List<int> order, List<int> first, List<int> last)
{
    first[v] = order.Count;
    order.Add(v);
    for (int c = 0; c < parent.Count; c++)
    {
        if (parent[c] == v)
        {
            Walk(c, parent, order, first, last);
        }
    }
    last[v] = order.Count;
}

static int SubtreeSum(int n, List<int> parent, List<int> value, int q)
{
    var order = new List<int>();
    List<int> first = Enumerable.Repeat(-1, n).ToList();
    List<int> last = Enumerable.Repeat(-1, n).ToList();
    var prefix = new List<int> { 0 };
    Walk(0, parent, order, first, last);
    foreach (int v in order)
    {
        prefix.Add(prefix[prefix.Count - 1] + value[v]);
    }
    int @out = prefix[last[q]] - prefix[first[q]];
    return @out;
}
```
