---
name: 積が最大の区間
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n)
summary: 負の数も混ざる列から、続いた区間の積の最大を求める。
---

## 概要

和の最大ならカダネ法で済むが、積では「いちばん小さい負の数」に負の数を掛けると、一気に最大になる。最大だけでなく最小も一緒に持っておけば、次の 1 個で必要なものがそろう。

## 仕組み

1. そこで終わる区間の、積の最大と最小を持つ
2. 次の数は「自分だけ」「最大 × 自分」「最小 × 自分」の 3 つを比べる
3. 最大の記録を更新する

## 特性・トレードオフ

- **計算量**: O(n)
- **考え方**: 次の段で必要になる情報を「状態」として持つ
- **0 の扱い**: 0 が来ると、そこで区間が切れる

## 実装例

`maxProduct([2,-3,-2,4,-1,0,3,2])` の結果は `48`(図と同じ入力)。

```python
def max_product(a: list[int]) -> int:
    hi = a[0]
    lo = a[0]
    best = a[0]
    for i in range(1, len(a)):
        x = hi * a[i]
        y = lo * a[i]
        hi = max(a[i], max(x, y))
        lo = min(a[i], min(x, y))
        best = max(best, hi)
    return best
```

```typescript
function maxProduct(a: number[]): number {
  let hi = a[0];
  let lo = a[0];
  let best = a[0];
  for (let i = 1; i < a.length; i++) {
    const x = hi * a[i];
    const y = lo * a[i];
    hi = Math.max(a[i], Math.max(x, y));
    lo = Math.min(a[i], Math.min(x, y));
    best = Math.max(best, hi);
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <vector>

int maxProduct(const std::vector<int>& a) {
    int hi = a[0];
    int lo = a[0];
    int best = a[0];
    for (int i = 1; i < (int)a.size(); i++) {
        int x = hi * a[i];
        int y = lo * a[i];
        hi = std::max(a[i], std::max(x, y));
        lo = std::min(a[i], std::min(x, y));
        best = std::max(best, hi);
    }
    return best;
}
```

```rust
fn max_product(a: &[i32]) -> i32 {
    let mut hi = a[0];
    let mut lo = a[0];
    let mut best = a[0];
    for i in 1..a.len() as i32 {
        let x = hi * a[i as usize];
        let y = lo * a[i as usize];
        hi = a[i as usize].max(x.max(y));
        lo = a[i as usize].min(x.min(y));
        best = best.max(hi);
    }
    best
}
```

```csharp
static int MaxProduct(List<int> a)
{
    int hi = a[0];
    int lo = a[0];
    int best = a[0];
    for (int i = 1; i < a.Count; i++)
    {
        int x = hi * a[i];
        int y = lo * a[i];
        hi = Math.Max(a[i], Math.Max(x, y));
        lo = Math.Min(a[i], Math.Min(x, y));
        best = Math.Max(best, hi);
    }
    return best;
}
```
