---
name: ロシア人形封筒問題
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n log n)
summary: 封筒を入れ子にできる最大個数を、幅で整列して高さの最長増加部分列に帰着させる。
---

## 概要

幅と高さの両方が厳密に大きい封筒にだけ入れ子にできる封筒の集合で、最大何重にできるかを求める問題。2次元の包含関係はそのままでは扱いにくいが、幅の昇順に並べれば幅は非減少になり(同幅同士は高さ降順で排除する)、残る条件は高さの増加だけになる。2次元問題を1次元の最長増加部分列(LIS)に帰着させる典型例である。

## 仕組み

1. 封筒を幅の昇順に並べる。幅が等しいもの同士は入れ子にできないため、高さの降順に並べて、同じ幅では高さが増加しないようにする。
2. 並べた順に高さだけを取り出すと、入れ子は「高さの厳密な増加部分列」と一致する。
3. LISは「長さkの増加部分列の末尾の最小値」を保持する配列tailsと二分探索で O(n log n) に求まる。
4. `tails` の長さが最大の入れ子個数になる。

## 特性・トレードオフ

- **計算量**: 整列 O(n log n) + LIS O(n log n)。メモリは O(n)。
- **同幅の降順が要**: 幅が等しい封筒を高さ昇順に並べると、入れ子にできない同幅同士を誤って数えてしまう。降順にすれば高さの増加列に同幅が2つ入ることはない。
- **一般化**: 2次元の支配関係(両座標とも大きい)の最長鎖は、この帰着で解けることが多い。

## 使うときの注意

「厳密に大きい」条件のため、LISでも等しい高さは伸ばせない。二分探索では下限(lower_bound)を使うのがその表れである。

## 実装例

```python
import bisect

def max_envelopes(envelopes: list[tuple[int, int]]) -> int:
    # 幅は昇順、同幅では高さ降順にして同幅同士を数えない
    env = sorted(envelopes, key=lambda e: (e[0], -e[1]))
    tails: list[int] = []  # 長さkの増加列の末尾の最小値
    for _, h in env:
        pos = bisect.bisect_left(tails, h)
        if pos == len(tails):
            tails.append(h)
        else:
            tails[pos] = h
    return len(tails)
```

```typescript
function maxEnvelopes(envelopes: [number, number][]): number {
  // 幅は昇順、同幅では高さ降順にして同幅同士を数えない
  const env = [...envelopes].sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const tails: number[] = []; // 長さkの増加列の末尾の最小値
  for (const [, h] of env) {
    let lo = 0, hi = tails.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (tails[mid] < h) lo = mid + 1; else hi = mid;
    }
    if (lo === tails.length) tails.push(h); else tails[lo] = h;
  }
  return tails.length;
}
```

```cpp
#include <vector>
#include <utility>
#include <algorithm>

int maxEnvelopes(std::vector<std::pair<int, int>> envelopes) {
    // 幅は昇順、同幅では高さ降順にして同幅同士を数えない
    std::sort(envelopes.begin(), envelopes.end(),
              [](const auto& a, const auto& b) {
                  return a.first != b.first ? a.first < b.first
                                            : a.second > b.second;
              });
    std::vector<int> tails;  // 長さkの増加列の末尾の最小値
    for (const auto& e : envelopes) {
        auto it = std::lower_bound(tails.begin(), tails.end(), e.second);
        if (it == tails.end()) tails.push_back(e.second);
        else *it = e.second;
    }
    return static_cast<int>(tails.size());
}
```

```rust
fn max_envelopes(envelopes: &[(i32, i32)]) -> usize {
    // 幅は昇順、同幅では高さ降順にして同幅同士を数えない
    let mut env = envelopes.to_vec();
    env.sort_by(|a, b| a.0.cmp(&b.0).then(b.1.cmp(&a.1)));
    let mut tails: Vec<i32> = Vec::new(); // 長さkの増加列の末尾の最小値
    for &(_, h) in &env {
        let pos = tails.partition_point(|&x| x < h);
        if pos == tails.len() {
            tails.push(h);
        } else {
            tails[pos] = h;
        }
    }
    tails.len()
}
```

```csharp
static int MaxEnvelopes((int, int)[] envelopes)
{
    // 幅は昇順、同幅では高さ降順にして同幅同士を数えない
    var env = ((int, int)[])envelopes.Clone();
    Array.Sort(env, (a, b) => a.Item1 != b.Item1
        ? a.Item1.CompareTo(b.Item1)
        : b.Item2.CompareTo(a.Item2));
    var tails = new List<int>(); // 長さkの増加列の末尾の最小値
    foreach (var e in env)
    {
        int pos = tails.BinarySearch(e.Item2);
        if (pos < 0) pos = ~pos;
        if (pos == tails.Count) tails.Add(e.Item2);
        else tails[pos] = e.Item2;
    }
    return tails.Count;
}
```
