---
name: ケンドールの順位の距離
category: 情報検索・ランキング
subcategory: スコアリング
complexity: O(n log n)
summary: "2 つの順位表で「前後が入れ替わっている組」の数を数え、順位どうしがどれだけ食い違うかを測る。"
---

## 概要

1938 年、統計学者のケンドールは、点数の大きさではなく「どちらが上か」だけで 2 つの順位を比べる方法を示した。入れ替わった組の数は、となりどうしを入れ替えて同じ並びにするのに必要な最小の回数と同じになる。併合ソートの途中で数えれば、全部の組を見なくて済む。

## 仕組み

1. 片方の順に並べ、もう片方での順位を書く
2. 併合ソートをしながら、右から先に取った回数を足す
3. 右を取るとき、左に残っている数だけ逆転がある

## 特性・トレードオフ

- **範囲**: 0(全く同じ)から n(n−1)/2(ちょうど逆)まで
- **相関にするには**: τ = 1 − 2 × 距離 ÷ 全部の組

## 実装例

`kendall([3,1,4,2,7,5,8,6])` の結果は `6`(図と同じ入力)。

```python
def kendall(rank: list[int]) -> int:
    n = len(rank)
    a: list[int] = []
    for v in rank:
        a.append(v)
    swaps = 0
    w = 1
    while w < n:
        for lo in range(0, n, (2 * w)):
            mid = min(lo + w, n)
            hi = min(lo + 2 * w, n)
            out: list[int] = []
            i = lo
            j = mid
            while i < mid or j < hi:
                if j == hi or i < mid and a[i] <= a[j]:
                    out.append(a[i])
                    i += 1
                else:
                    out.append(a[j])
                    swaps += mid - i
                    j += 1
            for k in range(lo, hi):
                a[k] = out[k - lo]
        w *= 2
    return swaps
```

```typescript
function kendall(rank: number[]): number {
  const n = rank.length;
  const a: number[] = [];
  for (const v of rank) {
    a.push(v);
  }
  let swaps = 0;
  for (let w = 1; w < n; w *= 2) {
    for (let lo = 0; lo < n; lo += 2 * w) {
      const mid = Math.min(lo + w, n);
      const hi = Math.min(lo + 2 * w, n);
      const out: number[] = [];
      let i = lo;
      let j = mid;
      while (i < mid || j < hi) {
        if (j === hi || i < mid && a[i] <= a[j]) {
          out.push(a[i]);
          i++;
        } else {
          out.push(a[j]);
          swaps += mid - i;
          j++;
        }
      }
      for (let k = lo; k < hi; k++) {
        a[k] = out[k - lo];
      }
    }
  }
  return swaps;
}
```

```cpp
#include <algorithm>
#include <vector>

int kendall(const std::vector<int>& rank) {
    int n = (int)rank.size();
    std::vector<int> a;
    for (int v : rank) {
        a.push_back(v);
    }
    int swaps = 0;
    for (int w = 1; w < n; w *= 2) {
        for (int lo = 0; lo < n; lo += 2 * w) {
            int mid = std::min(lo + w, n);
            int hi = std::min(lo + 2 * w, n);
            std::vector<int> out;
            int i = lo;
            int j = mid;
            while (i < mid || j < hi) {
                if (j == hi || i < mid && a[i] <= a[j]) {
                    out.push_back(a[i]);
                    i++;
                } else {
                    out.push_back(a[j]);
                    swaps += mid - i;
                    j++;
                }
            }
            for (int k = lo; k < hi; k++) {
                a[k] = out[k - lo];
            }
        }
    }
    return swaps;
}
```

```rust
fn kendall(rank: &[i32]) -> i32 {
    let n = rank.len() as i32;
    let mut a: Vec<i32> = vec![];
    for &v in rank {
        a.push(v);
    }
    let mut swaps: i32 = 0;
    let mut w: i32 = 1;
    while w < n {
        for lo in (0..n).step_by((2 * w) as usize) {
            let mid = (lo + w).min(n);
            let hi = (lo + 2 * w).min(n);
            let mut out: Vec<i32> = vec![];
            let mut i = lo;
            let mut j = mid;
            while i < mid || j < hi {
                if j == hi || i < mid && a[i as usize] <= a[j as usize] {
                    out.push(a[i as usize]);
                    i += 1;
                } else {
                    out.push(a[j as usize]);
                    swaps += mid - i;
                    j += 1;
                }
            }
            for k in lo..hi {
                a[k as usize] = out[(k - lo) as usize];
            }
        }
        w *= 2;
    }
    swaps
}
```

```csharp
static int Kendall(List<int> rank)
{
    int n = rank.Count;
    var a = new List<int>();
    foreach (int v in rank)
    {
        a.Add(v);
    }
    int swaps = 0;
    for (int w = 1; w < n; w *= 2)
    {
        for (int lo = 0; lo < n; lo += 2 * w)
        {
            int mid = Math.Min(lo + w, n);
            int hi = Math.Min(lo + 2 * w, n);
            var @out = new List<int>();
            int i = lo;
            int j = mid;
            while (i < mid || j < hi)
            {
                if (j == hi || i < mid && a[i] <= a[j])
                {
                    @out.Add(a[i]);
                    i++;
                }
                else
                {
                    @out.Add(a[j]);
                    swaps += mid - i;
                    j++;
                }
            }
            for (int k = lo; k < hi; k++)
            {
                a[k] = @out[k - lo];
            }
        }
    }
    return swaps;
}
```
