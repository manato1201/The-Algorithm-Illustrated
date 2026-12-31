---
name: カラーコーディング
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(2ᵏ × 辺の数) を何度か
summary: 点にでたらめに k 色を塗り、「全部違う色の道」を探すことで、k 個の点を通る道を高い確率で見つける。
---

## 概要

同じ点を 2 度通らない長さ k の道を探すには、通った点を全部覚えないといけない。1995 年、アロン・ユスター・ズウィックは、点にでたらめに色を塗り「通った色」だけを覚えればよいと気づいた。道があれば、何度か塗り直すうちに、ほぼ確実に全部違う色になる。

## 仕組み

1. 点に、k 色のどれかをくじで塗る
2. 「使った色の集まり」と「いまの点」で、道があるかを順に調べる
3. 全部の色を使った道があれば見つかる。なければ塗り直す

## 特性・トレードオフ

- **1 回でうまくいく確率**: k! ÷ kᵏ(k = 4 なら約 9%)
- **計算量**: 通った点を覚える nᵏ に比べ、ずっと小さい

## 実装例

`colorCoding(8,[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[0,7],[1,5]],4,2)` の結果は `4`(図と同じ入力)。

```python
def color_coding(n: int, edges: list[list[int]], k: int, seed: int) -> int:
    s = seed
    for round in range(1, 41):
        color = [0] * n
        for i in range(n):
            s = s * 16807 % 2147483647
            color[i] = s // 128 % k
        # can[色の集まり][点] = その点で終わる道があるか
        can = [[0] * n for _ in range(1 << k)]
        for i in range(n):
            can[1 << color[i]][i] = 1
        for m in range(1, 1 << k):
            for a, b in edges:
                for u, v in [[a, b], [b, a]]:
                    c = 1 << color[v]
                    if can[m][u] == 1 and m & c == 0:
                        can[m | c][v] = 1
        full = (1 << k) - 1
        end = -1
        for i in range(n):
            if can[full][i] == 1:
                end = i
        if end >= 0:
            return round
    return 0
```

```typescript
function colorCoding(n: number, edges: number[][], k: number, seed: number): number {
  let s = seed;
  for (let round = 1; round <= 40; round++) {
    const color = Array<number>(n).fill(0);
    for (let i = 0; i < n; i++) {
      s = (s * 16807) % 2147483647;
      color[i] = Math.floor(s / 128) % k;
    }
    // can[色の集まり][点] = その点で終わる道があるか
    const can = Array.from({ length: 1 << k }, () => Array<number>(n).fill(0));
    for (let i = 0; i < n; i++) {
      can[1 << color[i]][i] = 1;
    }
    for (let m = 1; m < 1 << k; m++) {
      for (const [a, b] of edges) {
        for (const [u, v] of [[a, b], [b, a]]) {
          const c = 1 << color[v];
          if (can[m][u] === 1 && (m & c) === 0) {
            can[m | c][v] = 1;
          }
        }
      }
    }
    const full = (1 << k) - 1;
    let end = -1;
    for (let i = 0; i < n; i++) {
      if (can[full][i] === 1) {
        end = i;
      }
    }
    if (end >= 0) {
      return round;
    }
  }
  return 0;
}
```

```cpp
#include <vector>

long long colorCoding(long long n, const std::vector<std::vector<long long>>& edges, long long k, long long seed) {
    long long s = seed;
    for (long long round = 1; round <= 40; round++) {
        std::vector<long long> color(n, 0);
        for (long long i = 0; i < n; i++) {
            s = s * 16807 % 2147483647;
            color[i] = s / 128 % k;
        }
        // can[色の集まり][点] = その点で終わる道があるか
        std::vector<std::vector<long long>> can(1 << k, std::vector<long long>(n, 0));
        for (long long i = 0; i < n; i++) {
            can[1 << color[i]][i] = 1;
        }
        for (long long m = 1; m < 1 << k; m++) {
            for (const auto& item : edges) {
                long long a = item[0], b = item[1];
                for (const auto& item2 : std::vector<std::vector<long long>>{std::vector<long long>{a, b}, std::vector<long long>{b, a}}) {
                    long long u = item2[0], v = item2[1];
                    long long c = 1 << color[v];
                    if (can[m][u] == 1 && (m & c) == 0) {
                        can[m | c][v] = 1;
                    }
                }
            }
        }
        long long full = (1 << k) - 1;
        long long end = -1;
        for (long long i = 0; i < n; i++) {
            if (can[full][i] == 1) {
                end = i;
            }
        }
        if (end >= 0) {
            return round;
        }
    }
    return 0;
}
```

```rust
fn color_coding(n: i64, edges: &[Vec<i64>], k: i64, seed: i64) -> i64 {
    let mut s = seed;
    for round in 1..=40 {
        let mut color = vec![0; n as usize];
        for i in 0..n {
            s = s * 16807 % 2147483647;
            color[i as usize] = s / 128 % k;
        }
        // can[色の集まり][点] = その点で終わる道があるか
        let mut can = vec![vec![0; n as usize]; (1 << k) as usize];
        for i in 0..n {
            can[(1 << color[i as usize]) as usize][i as usize] = 1;
        }
        for m in 1..1 << k {
            for item in edges {
                let (a, b) = (item[0], item[1]);
                for item in vec![vec![a, b], vec![b, a]] {
                    let (u, v) = (item[0], item[1]);
                    let c = 1 << color[v as usize];
                    if can[m as usize][u as usize] == 1 && m & c == 0 {
                        can[(m | c) as usize][v as usize] = 1;
                    }
                }
            }
        }
        let full = (1 << k) - 1;
        let mut end: i64 = -1;
        for i in 0..n {
            if can[full as usize][i as usize] == 1 {
                end = i;
            }
        }
        if end >= 0 {
            return round;
        }
    }
    0
}
```

```csharp
static long ColorCoding(long n, List<List<long>> edges, long k, long seed)
{
    long s = seed;
    for (long round = 1; round <= 40; round++)
    {
        List<long> color = Enumerable.Repeat((long)0, (int)n).ToList();
        for (long i = 0; i < n; i++)
        {
            s = s * 16807 % 2147483647;
            color[(int)i] = s / 128 % k;
        }
        // can[色の集まり][点] = その点で終わる道があるか
        List<List<long>> can = Enumerable.Range(0, (int)(1 << (int)k)).Select(_ => Enumerable.Repeat((long)0, (int)n).ToList()).ToList();
        for (long i = 0; i < n; i++)
        {
            can[(int)(1 << (int)color[(int)i])][(int)i] = 1;
        }
        for (long m = 1; m < 1 << (int)k; m++)
        {
            foreach (var item in edges)
            {
                long a = item[0], b = item[1];
                foreach (var item2 in new List<List<long>> { new List<long> { a, b }, new List<long> { b, a } }) {
                    long u = item2[0], v = item2[1];
                    long c = 1 << (int)color[(int)v];
                    if (can[(int)m][(int)u] == 1 && (m & c) == 0)
                    {
                        can[(int)(m | c)][(int)v] = 1;
                    }
                }
            }
        }
        long full = (1 << (int)k) - 1;
        long end = -1;
        for (long i = 0; i < n; i++)
        {
            if (can[(int)full][(int)i] == 1)
            {
                end = i;
            }
        }
        if (end >= 0)
        {
            return round;
        }
    }
    return 0;
}
```
