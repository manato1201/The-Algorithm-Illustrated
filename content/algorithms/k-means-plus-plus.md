---
name: k-means++ の初期値
category: 機械学習
subcategory: 教師なし学習
complexity: O(k n)
summary: 前の中心から遠いデータほど選ばれやすいくじで、離れた初期値を選ぶ。
---

## 概要

k-means は、初めの中心がかたよると、ひどい分け方のまま止まる。「いまある中心から遠い点ほど選ばれやすく」すれば、自然に散らばった初期値になる。2007 年に、これだけで平均的なよさが保証されることが示された。

## 仕組み

1. 1 つ目の中心を、くじで選ぶ
2. 各データから、いちばん近い中心までの距離の 2 乗を求める
3. その値に比例した確率で、次の中心を選ぶ。k 個になるまで続ける

## 特性・トレードオフ

- **保証**: 平均して最適の O(log k) 倍以内
- **いちばん遠い点を選ばない理由**: 外れた点ばかり選んでしまうから

## 実装例

`seeds([[1,1],[2,2],[1,2],[8,8],[9,8],[8,9],[9,1],[8,2]],3,21)` の結果は `[3,1,6]`(図と同じ入力)。

```python
def seeds(p: list[list[int]], k: int, seed: int) -> list[int]:
    s = seed * 16807 % 2147483647
    center = [s % len(p)]
    near2 = [10**9] * len(p)
    while len(center) < k:
        c = center[len(center) - 1]
        total = 0
        for i in range(len(p)):
            near2[i] = min(near2[i], (p[i][0] - p[c][0]) * (p[i][0] - p[c][0]) + (p[i][1] - p[c][1]) * (p[i][1] - p[c][1]))
            total += near2[i]
        s = s * 16807 % 2147483647
        ball = s % total
        i = 0
        while ball >= near2[i]:
            ball -= near2[i]
            i += 1
        center.append(i)
    return center
```

```typescript
function seeds(p: number[][], k: number, seed: number): number[] {
  let s = (seed * 16807) % 2147483647;
  const center = [s % p.length];
  const near2 = Array<number>(p.length).fill(1e9);
  while (center.length < k) {
    const c = center[center.length - 1];
    let total = 0;
    for (let i = 0; i < p.length; i++) {
      near2[i] = Math.min(near2[i], (p[i][0] - p[c][0]) * (p[i][0] - p[c][0]) + (p[i][1] - p[c][1]) * (p[i][1] - p[c][1]));
      total += near2[i];
    }
    s = (s * 16807) % 2147483647;
    let ball = s % total;
    let i = 0;
    while (ball >= near2[i]) {
      ball -= near2[i];
      i++;
    }
    center.push(i);
  }
  return center;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<long long> seeds(const std::vector<std::vector<long long>>& p, long long k, long long seed) {
    long long s = seed * 16807 % 2147483647;
    std::vector<long long> center = {s % (long long)p.size()};
    std::vector<long long> near2((long long)p.size(), 1000000000);
    while ((long long)center.size() < k) {
        long long c = center[(long long)center.size() - 1];
        long long total = 0;
        for (long long i = 0; i < (long long)p.size(); i++) {
            near2[i] = std::min<long long>(near2[i], (p[i][0] - p[c][0]) * (p[i][0] - p[c][0]) + (p[i][1] - p[c][1]) * (p[i][1] - p[c][1]));
            total += near2[i];
        }
        s = s * 16807 % 2147483647;
        long long ball = s % total;
        long long i = 0;
        while (ball >= near2[i]) {
            ball -= near2[i];
            i++;
        }
        center.push_back(i);
    }
    return center;
}
```

```rust
fn seeds(p: &[Vec<i64>], k: i64, seed: i64) -> Vec<i64> {
    let mut s = seed * 16807 % 2147483647;
    let mut center = vec![s % p.len() as i64];
    let mut near2 = vec![1_000_000_000; (p.len() as i64) as usize];
    while (center.len() as i64) < k {
        let c = center[(center.len() as i64 - 1) as usize];
        let mut total: i64 = 0;
        for i in 0..p.len() as i64 {
            near2[i as usize] = near2[i as usize].min((p[i as usize][0] - p[c as usize][0]) * (p[i as usize][0] - p[c as usize][0]) + (p[i as usize][1] - p[c as usize][1]) * (p[i as usize][1] - p[c as usize][1]));
            total += near2[i as usize];
        }
        s = s * 16807 % 2147483647;
        let mut ball = s % total;
        let mut i: i64 = 0;
        while ball >= near2[i as usize] {
            ball -= near2[i as usize];
            i += 1;
        }
        center.push(i);
    }
    center
}
```

```csharp
static List<long> Seeds(List<List<long>> p, long k, long seed)
{
    long s = seed * 16807 % 2147483647;
    var center = new List<long> { s % p.Count };
    List<long> near2 = Enumerable.Repeat((long)1_000_000_000, (int)p.Count).ToList();
    while (center.Count < k)
    {
        long c = center[(int)(center.Count - 1)];
        long total = 0;
        for (long i2 = 0; i2 < p.Count; i2++)
        {
            near2[(int)i2] = Math.Min(near2[(int)i2], (p[(int)i2][0] - p[(int)c][0]) * (p[(int)i2][0] - p[(int)c][0]) + (p[(int)i2][1] - p[(int)c][1]) * (p[(int)i2][1] - p[(int)c][1]));
            total += near2[(int)i2];
        }
        s = s * 16807 % 2147483647;
        long ball = s % total;
        long i = 0;
        while (ball >= near2[(int)i])
        {
            ball -= near2[(int)i];
            i++;
        }
        center.Add(i);
    }
    return center;
}
```
