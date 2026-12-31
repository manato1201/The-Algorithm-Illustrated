---
name: "2 つの整列配列の中央値"
category: 探索
subcategory: 配列探索
complexity: O(log min(m, n))
summary: 混ぜずに、切る位置だけを二分探索して全体の中央値を求める。
---

## 概要

混ぜれば O(m + n) で求まるが、必要なのは真ん中だけ。短い方をどこで切るかを決めると、長い方の切る位置は個数から決まる。「左のどれも右のどれ以下」になる切り方を、二分探索で見つける。

## 仕組み

1. 短い方の配列で、切る位置 i を真ん中にとる
2. 左側の個数が全体の半分になるように、長い方の切る位置 j を決める
3. 短い方の左端の値が大きすぎれば i を減らし、小さすぎれば増やす
4. 境目の値から中央値を計算する

## 特性・トレードオフ

- **計算量**: 短い方だけを二分探索するので O(log min(m, n))
- **端の扱い**: 切った外側は −∞ と ∞ とみなす
- **一般化**: 同じ考えで、2 つの列の k 番目も求められる

## 実装例

`medianOfTwo([11,12,13,14,18,20,21,30],[1,2,3,5,7,8,9,10,15,16])` の結果は `11.5`(図と同じ入力)。

```python
def median_of_two(a: list[int], b: list[int]) -> float:
    m = len(a)
    n = len(b)
    half = (m + n + 1) // 2
    lo = 0
    hi = m
    while lo <= hi:
        i = (lo + hi) // 2
        j = half - i
        a_left = a[i - 1] if i > 0 else -10**9
        a_right = a[i] if i < m else 10**9
        b_left = b[j - 1] if j > 0 else -10**9
        b_right = b[j] if j < n else 10**9
        if a_left > b_right:
            hi = i - 1
        elif b_left > a_right:
            lo = i + 1
        else:
            left = max(a_left, b_left)
            right = min(a_right, b_right)
            median = left * 1.0 if (m + n) % 2 == 1 else (left + right) / 2
            return median
    return 0.0
```

```typescript
function medianOfTwo(a: number[], b: number[]): number {
  const m = a.length;
  const n = b.length;
  const half = Math.floor((m + n + 1) / 2);
  let lo = 0;
  let hi = m;
  while (lo <= hi) {
    const i = Math.floor((lo + hi) / 2);
    const j = half - i;
    const aLeft = i > 0 ? a[i - 1] : -1e9;
    const aRight = i < m ? a[i] : 1e9;
    const bLeft = j > 0 ? b[j - 1] : -1e9;
    const bRight = j < n ? b[j] : 1e9;
    if (aLeft > bRight) {
      hi = i - 1;
    } else if (bLeft > aRight) {
      lo = i + 1;
    } else {
      const left = Math.max(aLeft, bLeft);
      const right = Math.min(aRight, bRight);
      const median = (m + n) % 2 === 1 ? left * 1.0 : (left + right) / 2;
      return median;
    }
  }
  return 0.0;
}
```

```cpp
#include <algorithm>
#include <vector>

double medianOfTwo(const std::vector<int>& a, const std::vector<int>& b) {
    int m = (int)a.size();
    int n = (int)b.size();
    int half = (m + n + 1) / 2;
    int lo = 0;
    int hi = m;
    while (lo <= hi) {
        int i = (lo + hi) / 2;
        int j = half - i;
        int aLeft = i > 0 ? a[i - 1] : -1000000000;
        int aRight = i < m ? a[i] : 1000000000;
        int bLeft = j > 0 ? b[j - 1] : -1000000000;
        int bRight = j < n ? b[j] : 1000000000;
        if (aLeft > bRight) {
            hi = i - 1;
        } else if (bLeft > aRight) {
            lo = i + 1;
        } else {
            int left = std::max(aLeft, bLeft);
            int right = std::min(aRight, bRight);
            double median = (m + n) % 2 == 1 ? left * 1.0 : (left + right) / 2.0;
            return median;
        }
    }
    return 0.0;
}
```

```rust
fn median_of_two(a: &[i32], b: &[i32]) -> f64 {
    let m = a.len() as i32;
    let n = b.len() as i32;
    let half = (m + n + 1) / 2;
    let mut lo: i32 = 0;
    let mut hi = m;
    while lo <= hi {
        let i = (lo + hi) / 2;
        let j = half - i;
        let a_left = if i > 0 { a[(i - 1) as usize] } else { -1_000_000_000 };
        let a_right = if i < m { a[i as usize] } else { 1_000_000_000 };
        let b_left = if j > 0 { b[(j - 1) as usize] } else { -1_000_000_000 };
        let b_right = if j < n { b[j as usize] } else { 1_000_000_000 };
        if a_left > b_right {
            hi = i - 1;
        } else if b_left > a_right {
            lo = i + 1;
        } else {
            let left = a_left.max(b_left);
            let right = a_right.min(b_right);
            let median = if (m + n) % 2 == 1 { left as f64 * 1.0 } else { (left + right) as f64 / 2.0 };
            return median;
        }
    }
    0.0
}
```

```csharp
static double MedianOfTwo(List<int> a, List<int> b)
{
    int m = a.Count;
    int n = b.Count;
    int half = (m + n + 1) / 2;
    int lo = 0;
    int hi = m;
    while (lo <= hi)
    {
        int i = (lo + hi) / 2;
        int j = half - i;
        int aLeft = i > 0 ? a[i - 1] : -1_000_000_000;
        int aRight = i < m ? a[i] : 1_000_000_000;
        int bLeft = j > 0 ? b[j - 1] : -1_000_000_000;
        int bRight = j < n ? b[j] : 1_000_000_000;
        if (aLeft > bRight)
        {
            hi = i - 1;
        }
        else if (bLeft > aRight)
        {
            lo = i + 1;
        }
        else
        {
            int left = Math.Max(aLeft, bLeft);
            int right = Math.Min(aRight, bRight);
            double median = (m + n) % 2 == 1 ? left * 1.0 : (left + right) / 2.0;
            return median;
        }
    }
    return 0.0;
}
```
