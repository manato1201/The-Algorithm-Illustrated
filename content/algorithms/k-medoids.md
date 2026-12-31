---
name: k-medoids 法
category: 機械学習
subcategory: 教師なし学習
complexity: "1 回が O(k n²)"
summary: 組の中心を、平均ではなく「実際にあるデータ」から選ぶ。
---

## 概要

k-means の中心は計算で作った点なので、実在しないし、飛び離れた 1 点に引っ張られる。中心をデータの中から選び、距離の合計が減るなら入れ替えるようにすれば、外れた点に強く、「代表の 1 件」として見せることもできる。

## 仕組み

1. k 個のデータを仮の中心に選ぶ
2. 中心と、中心でないデータを 1 組入れ替えてみる
3. 距離の合計が減るなら採用し、減らなくなるまで続ける

## 特性・トレードオフ

- **長所**: 距離さえ分かればよい。文字列どうしでも使える
- **弱点**: k-means より計算が重い

## 実装例

`kMedoids([[1,1],[2,2],[1,3],[7,7],[8,8],[9,7],[8,1],[9,2],[14,9]],3)` の結果は `17`(図と同じ入力)。

```python
def cost(p: list[list[int]], center: list[int]) -> int:
    total = 0
    for v in p:
        best = 10**9
        for c in center:
            best = min(best, abs(v[0] - p[c][0]) + abs(v[1] - p[c][1]))
        total += best
    return total


def k_medoids(p: list[list[int]], k: int) -> int:
    center = list(range(k))
    best = cost(p, center)
    again = True
    while again:
        again = False
        for i in range(k):
            for v in range(len(p)):
                if v in center:
                    continue
                old = center[i]
                center[i] = v
                now = cost(p, center)
                if now < best:
                    best = now
                    again = True
                else:
                    center[i] = old
    return best
```

```typescript
function cost(p: number[][], center: number[]): number {
  let total = 0;
  for (const v of p) {
    let best = 1e9;
    for (const c of center) {
      best = Math.min(best, Math.abs(v[0] - p[c][0]) + Math.abs(v[1] - p[c][1]));
    }
    total += best;
  }
  return total;
}

function kMedoids(p: number[][], k: number): number {
  const center = Array.from({ length: k }, (_, i) => i);
  let best = cost(p, center);
  let again = true;
  while (again) {
    again = false;
    for (let i = 0; i < k; i++) {
      for (let v = 0; v < p.length; v++) {
        if (center.includes(v)) {
          continue;
        }
        const old = center[i];
        center[i] = v;
        const now = cost(p, center);
        if (now < best) {
          best = now;
          again = true;
        } else {
          center[i] = old;
        }
      }
    }
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

int cost(const std::vector<std::vector<int>>& p, const std::vector<int>& center) {
    int total = 0;
    for (const std::vector<int>& v : p) {
        int best = 1000000000;
        for (int c : center) {
            best = std::min(best, std::abs(v[0] - p[c][0]) + std::abs(v[1] - p[c][1]));
        }
        total += best;
    }
    return total;
}

int kMedoids(const std::vector<std::vector<int>>& p, int k) {
    std::vector<int> center = range(k);
    int best = cost(p, center);
    bool again = true;
    while (again) {
        again = false;
        for (int i = 0; i < k; i++) {
            for (int v = 0; v < (int)p.size(); v++) {
                if (std::find(center.begin(), center.end(), v) != center.end()) {
                    continue;
                }
                int old = center[i];
                center[i] = v;
                int now = cost(p, center);
                if (now < best) {
                    best = now;
                    again = true;
                } else {
                    center[i] = old;
                }
            }
        }
    }
    return best;
}
```

```rust
fn cost(p: &[Vec<i32>], center: &[i32]) -> i32 {
    let mut total: i32 = 0;
    for v in p {
        let mut best = 1_000_000_000;
        for &c in center {
            best = best.min((v[0] - p[c as usize][0]).abs() + (v[1] - p[c as usize][1]).abs());
        }
        total += best;
    }
    total
}

fn k_medoids(p: &[Vec<i32>], k: i32) -> i32 {
    let mut center = (0..k).collect::<Vec<i32>>();
    let mut best = cost(p, &center);
    let mut again = true;
    while again {
        again = false;
        for i in 0..k {
            for v in 0..p.len() as i32 {
                if center.contains(&v) {
                    continue;
                }
                let old = center[i as usize];
                center[i as usize] = v;
                let now = cost(p, &center);
                if now < best {
                    best = now;
                    again = true;
                } else {
                    center[i as usize] = old;
                }
            }
        }
    }
    best
}
```

```csharp
static int Cost(List<List<int>> p, List<int> center)
{
    int total = 0;
    foreach (List<int> v in p)
    {
        int best = 1_000_000_000;
        foreach (int c in center)
        {
            best = Math.Min(best, Math.Abs(v[0] - p[c][0]) + Math.Abs(v[1] - p[c][1]));
        }
        total += best;
    }
    return total;
}

static int KMedoids(List<List<int>> p, int k)
{
    List<int> center = Enumerable.Range(0, k).ToList();
    int best = Cost(p, center);
    bool again = true;
    while (again)
    {
        again = false;
        for (int i = 0; i < k; i++)
        {
            for (int v = 0; v < p.Count; v++)
            {
                if (center.Contains(v))
                {
                    continue;
                }
                int old = center[i];
                center[i] = v;
                int now = Cost(p, center);
                if (now < best)
                {
                    best = now;
                    again = true;
                }
                else
                {
                    center[i] = old;
                }
            }
        }
    }
    return best;
}
```
