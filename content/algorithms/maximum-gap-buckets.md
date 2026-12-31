---
name: 並べずに最大のすき間を測る
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n)
summary: 小さい順に並べたときの、となりどうしの最大の差を、並べ替えずに、入れ物ごとの最小と最大だけで求める。
---

## 概要

並べ替えれば簡単だが、n log n の手間がかかる。n 個の数の全体の幅を n − 1 で割った長さより、最大のすき間は必ず大きいか等しい。だからその幅の入れ物に分ければ、同じ入れ物の中の差は答えになりえず、入れ物の境目だけを見ればよい。はとの巣の考えの、きれいな使い方。

## 仕組み

1. 幅 = (最大 − 最小) ÷ (n − 1) の入れ物を並べる
2. 入れ物ごとに、最小と最大だけを覚える
3. 左から見て、前の入れ物の最大と、次の最小の差を比べる
4. その最大が答え

## 特性・トレードオフ

- **空の入れ物**: とばして、次の空でない入れ物と比べる

## 実装例

`maximumGap([13,2,41,25,9,30,5,44,22])` の結果は `11`(図と同じ入力)。

```python
def maximum_gap(a: list[int]) -> int:
    n = len(a)
    lo = a[0]
    hi = a[0]
    for x in a:
        lo = min(lo, x)
        hi = max(hi, x)
    wide = max(1, (hi - lo + n - 2) // (n - 1))
    m = (hi - lo) // wide + 1
    small = [10**9] * m
    large = [-1] * m
    for i in range(n):
        b = (a[i] - lo) // wide
        small[b] = min(small[b], a[i])
        large[b] = max(large[b], a[i])
    best = 0
    last = lo
    for b in range(m):
        if large[b] < 0:
            continue
        if small[b] - last > best:
            best = small[b] - last
        last = large[b]
    return best
```

```typescript
function maximumGap(a: number[]): number {
  const n = a.length;
  let lo = a[0];
  let hi = a[0];
  for (const x of a) {
    lo = Math.min(lo, x);
    hi = Math.max(hi, x);
  }
  const wide = Math.max(1, Math.floor((hi - lo + n - 2) / (n - 1)));
  const m = Math.floor((hi - lo) / wide) + 1;
  const small = Array<number>(m).fill(1e9);
  const large = Array<number>(m).fill(-1);
  for (let i = 0; i < n; i++) {
    const b = Math.floor((a[i] - lo) / wide);
    small[b] = Math.min(small[b], a[i]);
    large[b] = Math.max(large[b], a[i]);
  }
  let best = 0;
  let last = lo;
  for (let b = 0; b < m; b++) {
    if (large[b] < 0) {
      continue;
    }
    if (small[b] - last > best) {
      best = small[b] - last;
    }
    last = large[b];
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <vector>

int maximumGap(const std::vector<int>& a) {
    int n = (int)a.size();
    int lo = a[0];
    int hi = a[0];
    for (int x : a) {
        lo = std::min(lo, x);
        hi = std::max(hi, x);
    }
    int wide = std::max(1, (hi - lo + n - 2) / (n - 1));
    int m = (hi - lo) / wide + 1;
    std::vector<int> small_(m, 1000000000);
    std::vector<int> large(m, -1);
    for (int i = 0; i < n; i++) {
        int b = (a[i] - lo) / wide;
        small_[b] = std::min(small_[b], a[i]);
        large[b] = std::max(large[b], a[i]);
    }
    int best = 0;
    int last = lo;
    for (int b = 0; b < m; b++) {
        if (large[b] < 0) {
            continue;
        }
        if (small_[b] - last > best) {
            best = small_[b] - last;
        }
        last = large[b];
    }
    return best;
}
```

```rust
fn maximum_gap(a: &[i32]) -> i32 {
    let n = a.len() as i32;
    let mut lo = a[0];
    let mut hi = a[0];
    for &x in a {
        lo = lo.min(x);
        hi = hi.max(x);
    }
    let wide = 1_i32.max((hi - lo + n - 2) / (n - 1));
    let m = (hi - lo) / wide + 1;
    let mut small = vec![1_000_000_000; m as usize];
    let mut large = vec![-1; m as usize];
    for i in 0..n {
        let mut b = (a[i as usize] - lo) / wide;
        small[b as usize] = small[b as usize].min(a[i as usize]);
        large[b as usize] = large[b as usize].max(a[i as usize]);
    }
    let mut best: i32 = 0;
    let mut last = lo;
    for b in 0..m {
        if large[b as usize] < 0 {
            continue;
        }
        if small[b as usize] - last > best {
            best = small[b as usize] - last;
        }
        last = large[b as usize];
    }
    best
}
```

```csharp
static int MaximumGap(List<int> a)
{
    int n = a.Count;
    int lo = a[0];
    int hi = a[0];
    foreach (int x in a)
    {
        lo = Math.Min(lo, x);
        hi = Math.Max(hi, x);
    }
    int wide = Math.Max(1, (hi - lo + n - 2) / (n - 1));
    int m = (hi - lo) / wide + 1;
    List<int> small = Enumerable.Repeat(1_000_000_000, m).ToList();
    List<int> large = Enumerable.Repeat(-1, m).ToList();
    for (int i = 0; i < n; i++)
    {
        int b = (a[i] - lo) / wide;
        small[b] = Math.Min(small[b], a[i]);
        large[b] = Math.Max(large[b], a[i]);
    }
    int best = 0;
    int last = lo;
    for (int b = 0; b < m; b++)
    {
        if (large[b] < 0)
        {
            continue;
        }
        if (small[b] - last > best)
        {
            best = small[b] - last;
        }
        last = large[b];
    }
    return best;
}
```
