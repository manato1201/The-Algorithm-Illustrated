---
name: "2-opt 法"
category: 最適化・確率的手法
subcategory: 局所探索
complexity: "1 回が O(n²)"
summary: 巡回路の 2 本の道をつなぎ替え、交差をほどきながら短くする。
---

## 概要

すべての町を回る道で、道が交差していたら必ず損をしている。2 本の道を外して、間の順番を逆にしてつなぎ直すと、交差がほどけて短くなる。1958 年からある単純な改善だが、これだけで最適の数 % 以内になることが多い。

## 仕組み

1. 2 本の道を選ぶ
2. 間を逆順にしてつなぐと短くなるか調べる
3. 短くなるなら入れ替える。改善できなくなるまで続ける

## 特性・トレードオフ

- **計算量**: 1 周で O(n²) 組を調べる
- **行き止まり**: 局所的によい解で止まる。3-opt や焼きなましと組み合わせる

## 実装例

`twoOpt([[1,1],[8,7],[2,7],[9,2],[5,9],[5,1],[1,4],[9,5]])` の結果は `[0,6,2,4,1,7,3,5]`(図と同じ入力)。

```python
import math

def dist(a: list[int], b: list[int]) -> float:
    return math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]))


def two_opt(p: list[list[int]]) -> list[int]:
    n = len(p)
    tour = list(range(n))
    again = True
    while again:
        again = False
        for i in range(n - 1):
            for j in range(i + 2, n):
                if i == 0 and j == n - 1:
                    continue
                a = tour[i]
                b = tour[i + 1]
                c = tour[j]
                d = tour[(j + 1) % n]
                gain = dist(p[a], p[b]) + dist(p[c], p[d]) - dist(p[a], p[c]) - dist(p[b], p[d])
                if gain < 1e-9:
                    continue
                l = i + 1
                r = j
                while l < r:
                    tour[l], tour[r] = tour[r], tour[l]
                    l += 1
                    r -= 1
                again = True
    return tour
```

```typescript
function dist(a: number[], b: number[]): number {
  return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]));
}

function twoOpt(p: number[][]): number[] {
  const n = p.length;
  const tour = Array.from({ length: n }, (_, i) => i);
  let again = true;
  while (again) {
    again = false;
    for (let i = 0; i < n - 1; i++) {
      for (let j = i + 2; j < n; j++) {
        if (i === 0 && j === n - 1) {
          continue;
        }
        const a = tour[i];
        const b = tour[i + 1];
        const c = tour[j];
        const d = tour[(j + 1) % n];
        const gain = dist(p[a], p[b]) + dist(p[c], p[d]) - dist(p[a], p[c]) - dist(p[b], p[d]);
        if (gain < 1e-9) {
          continue;
        }
        let l = i + 1;
        let r = j;
        while (l < r) {
          [tour[l], tour[r]] = [tour[r], tour[l]];
          l++;
          r--;
        }
        again = true;
      }
    }
  }
  return tour;
}
```

```cpp
#include <cmath>
#include <numeric>
#include <utility>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

double dist(const std::vector<int>& a, const std::vector<int>& b) {
    return std::sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]));
}

std::vector<int> twoOpt(const std::vector<std::vector<int>>& p) {
    int n = (int)p.size();
    std::vector<int> tour = range(n);
    bool again = true;
    while (again) {
        again = false;
        for (int i = 0; i < n - 1; i++) {
            for (int j = i + 2; j < n; j++) {
                if (i == 0 && j == n - 1) {
                    continue;
                }
                int a = tour[i];
                int b = tour[i + 1];
                int c = tour[j];
                int d = tour[(j + 1) % n];
                double gain = dist(p[a], p[b]) + dist(p[c], p[d]) - dist(p[a], p[c]) - dist(p[b], p[d]);
                if (gain < 1e-9) {
                    continue;
                }
                int l = i + 1;
                int r = j;
                while (l < r) {
                    std::swap(tour[l], tour[r]);
                    l++;
                    r--;
                }
                again = true;
            }
        }
    }
    return tour;
}
```

```rust
fn dist(a: &[i32], b: &[i32]) -> f64 {
    (((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])) as f64).sqrt()
}

fn two_opt(p: &[Vec<i32>]) -> Vec<i32> {
    let n = p.len() as i32;
    let mut tour = (0..n).collect::<Vec<i32>>();
    let mut again = true;
    while again {
        again = false;
        for i in 0..n - 1 {
            for j in i + 2..n {
                if i == 0 && j == n - 1 {
                    continue;
                }
                let a = tour[i as usize];
                let b = tour[(i + 1) as usize];
                let c = tour[j as usize];
                let d = tour[((j + 1) % n) as usize];
                let gain = dist(&p[a as usize], &p[b as usize]) + dist(&p[c as usize], &p[d as usize]) - dist(&p[a as usize], &p[c as usize]) - dist(&p[b as usize], &p[d as usize]);
                if gain < 1e-9 {
                    continue;
                }
                let mut l = i + 1;
                let mut r = j;
                while l < r {
                    tour.swap(l as usize, r as usize);
                    l += 1;
                    r -= 1;
                }
                again = true;
            }
        }
    }
    tour
}
```

```csharp
static double Dist(List<int> a, List<int> b)
{
    return Math.Sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]));
}

static List<int> TwoOpt(List<List<int>> p)
{
    int n = p.Count;
    List<int> tour = Enumerable.Range(0, n).ToList();
    bool again = true;
    while (again)
    {
        again = false;
        for (int i = 0; i < n - 1; i++)
        {
            for (int j = i + 2; j < n; j++)
            {
                if (i == 0 && j == n - 1)
                {
                    continue;
                }
                int a = tour[i];
                int b = tour[i + 1];
                int c = tour[j];
                int d = tour[(j + 1) % n];
                double gain = Dist(p[a], p[b]) + Dist(p[c], p[d]) - Dist(p[a], p[c]) - Dist(p[b], p[d]);
                if (gain < 1e-9)
                {
                    continue;
                }
                int l = i + 1;
                int r = j;
                while (l < r)
                {
                    (tour[l], tour[r]) = (tour[r], tour[l]);
                    l++;
                    r--;
                }
                again = true;
            }
        }
    }
    return tour;
}
```
