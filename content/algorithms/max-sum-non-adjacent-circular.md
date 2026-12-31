---
name: 円環の家泥棒
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n)
summary: 輪に並んだ数から、隣り合わないように選んで合計を最大にする。
---

## 概要

一列なら「選ぶ・選ばない」の 2 択を順に決めればよいが、輪だと最初と最後も隣になる。「最初を使わない場合」と「最後を使わない場合」に分ければ、どちらも一列の問題に戻る。輪の問題を直す決まった手。

## 仕組み

1. 最初を除いた列で、一列の問題を解く
2. 最後を除いた列でも解く
3. 大きい方が答え

## 特性・トレードオフ

- **計算量**: 一列を 2 回解くだけの O(n)
- **考え方**: 輪は「1 か所を切る」場合分けで、一列にできる
- **注意**: 1 個だけのときは、その数が答え

## 実装例

`robCircle([6,1,3,7,2,5])` の結果は `13`(図と同じ入力)。

```python
def line(a: list[int], from_: int, to: int) -> int:
    before = 0
    best = 0
    for i in range(from_, to):
        next_ = max(best, before + a[i])
        before = best
        best = next_
    return best


def rob_circle(a: list[int]) -> int:
    n = len(a)
    if n == 1:
        return a[0]
    x = line(a, 1, n)
    y = line(a, 0, n - 1)
    return max(x, y)
```

```typescript
function line(a: number[], from: number, to: number): number {
  let before = 0;
  let best = 0;
  for (let i = from; i < to; i++) {
    const next = Math.max(best, before + a[i]);
    before = best;
    best = next;
  }
  return best;
}

function robCircle(a: number[]): number {
  const n = a.length;
  if (n === 1) {
    return a[0];
  }
  const x = line(a, 1, n);
  const y = line(a, 0, n - 1);
  return Math.max(x, y);
}
```

```cpp
#include <algorithm>
#include <vector>

int line(const std::vector<int>& a, int from, int to) {
    int before = 0;
    int best = 0;
    for (int i = from; i < to; i++) {
        int next = std::max(best, before + a[i]);
        before = best;
        best = next;
    }
    return best;
}

int robCircle(const std::vector<int>& a) {
    int n = (int)a.size();
    if (n == 1) {
        return a[0];
    }
    int x = line(a, 1, n);
    int y = line(a, 0, n - 1);
    return std::max(x, y);
}
```

```rust
fn line(a: &[i32], from: i32, to: i32) -> i32 {
    let mut before: i32 = 0;
    let mut best: i32 = 0;
    for i in from..to {
        let next = best.max(before + a[i as usize]);
        before = best;
        best = next;
    }
    best
}

fn rob_circle(a: &[i32]) -> i32 {
    let n = a.len() as i32;
    if n == 1 {
        return a[0];
    }
    let x = line(a, 1, n);
    let y = line(a, 0, n - 1);
    x.max(y)
}
```

```csharp
static int Line(List<int> a, int from, int to)
{
    int before = 0;
    int best = 0;
    for (int i = from; i < to; i++)
    {
        int next = Math.Max(best, before + a[i]);
        before = best;
        best = next;
    }
    return best;
}

static int RobCircle(List<int> a)
{
    int n = a.Count;
    if (n == 1)
    {
        return a[0];
    }
    int x = Line(a, 1, n);
    int y = Line(a, 0, n - 1);
    return Math.Max(x, y);
}
```
