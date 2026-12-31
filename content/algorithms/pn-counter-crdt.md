---
name: PN カウンター(増減できる CRDT)
category: 分散システム
subcategory: データ分散・整合性
complexity: 合わせるのに O(台数)
summary: 「足した数」と「引いた数」を台ごとに別々に数え、大きい方を採って合わせると、増減しても必ず一致する。
---

## 概要

「いいね」の数を何台ものサーバーで数え、あとで合わせたい。増えるだけなら台ごとの数の大きい方を採ればよいが、減ることもあると、小さい値が「古い」のか「減った」のか分からない。そこで、増えるだけの数え方を 2 組使い、差を答えにする。

## 仕組み

1. 台ごとに、足した数 P と引いた数 N を持つ
2. 自分の列だけを増やす
3. ほかの台から届いたら、列ごとに大きい方を採る
4. 答えは P の合計 − N の合計

## 特性・トレードオフ

- **長所**: 届く順番が違っても、同じ知らせが 2 度来ても、同じ答えになる
- **注意**: 0 より小さくならない保証はない

## 実装例

`pnCounter(3,[[0,3],[1,2],[0,-1],[2,4],[1,-2],[2,-1]],[[0,1],[2,1],[1,0],[0,2],[1,2]])` の結果は `[5,5,5]`(図と同じ入力)。

```python
def pn_counter(n: int, ops: list[list[int]], sync: list[list[int]]) -> list[int]:
    # 行 = 持っている台、列 = 数えた台
    p = [[] for _ in range(n)]
    m = [[] for _ in range(n)]
    for i in range(n):
        p[i] = [0] * n
        m[i] = [0] * n
    for k, v in ops:
        if v > 0:
            p[k][k] += v
        else:
            m[k][k] -= v
    for a, b in sync:
        for j in range(n):
            p[b][j] = max(p[b][j], p[a][j])
            m[b][j] = max(m[b][j], m[a][j])
    out: list[int] = []
    for i in range(n):
        out.append(sum(p[i]) - sum(m[i]))
    return out
```

```typescript
function pnCounter(n: number, ops: number[][], sync: number[][]): number[] {
  // 行 = 持っている台、列 = 数えた台
  const p = Array.from({ length: n }, (): number[] => []);
  const m = Array.from({ length: n }, (): number[] => []);
  for (let i = 0; i < n; i++) {
    p[i] = Array<number>(n).fill(0);
    m[i] = Array<number>(n).fill(0);
  }
  for (const [k, v] of ops) {
    if (v > 0) {
      p[k][k] += v;
    } else {
      m[k][k] -= v;
    }
  }
  for (const [a, b] of sync) {
    for (let j = 0; j < n; j++) {
      p[b][j] = Math.max(p[b][j], p[a][j]);
      m[b][j] = Math.max(m[b][j], m[a][j]);
    }
  }
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    out.push(p[i].reduce((s, x) => s + x, 0) - m[i].reduce((s, x) => s + x, 0));
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <vector>

std::vector<int> pnCounter(int n, const std::vector<std::vector<int>>& ops, const std::vector<std::vector<int>>& sync) {
    // 行 = 持っている台、列 = 数えた台
    std::vector<std::vector<int>> p(n);
    std::vector<std::vector<int>> m(n);
    for (int i = 0; i < n; i++) {
        p[i] = std::vector<int>(n, 0);
        m[i] = std::vector<int>(n, 0);
    }
    for (const auto& item : ops) {
        int k = item[0], v = item[1];
        if (v > 0) {
            p[k][k] += v;
        } else {
            m[k][k] -= v;
        }
    }
    for (const auto& item2 : sync) {
        int a = item2[0], b = item2[1];
        for (int j = 0; j < n; j++) {
            p[b][j] = std::max(p[b][j], p[a][j]);
            m[b][j] = std::max(m[b][j], m[a][j]);
        }
    }
    std::vector<int> out;
    for (int i = 0; i < n; i++) {
        out.push_back(std::accumulate(p[i].begin(), p[i].end(), 0) - std::accumulate(m[i].begin(), m[i].end(), 0));
    }
    return out;
}
```

```rust
fn pn_counter(n: i32, ops: &[Vec<i32>], sync: &[Vec<i32>]) -> Vec<i32> {
    // 行 = 持っている台、列 = 数えた台
    let mut p: Vec<Vec<i32>> = vec![Vec::new(); n as usize];
    let mut m: Vec<Vec<i32>> = vec![Vec::new(); n as usize];
    for i in 0..n {
        p[i as usize] = vec![0; n as usize];
        m[i as usize] = vec![0; n as usize];
    }
    for item in ops {
        let (k, v) = (item[0], item[1]);
        if v > 0 {
            p[k as usize][k as usize] += v;
        } else {
            m[k as usize][k as usize] -= v;
        }
    }
    for item in sync {
        let (a, b) = (item[0], item[1]);
        for j in 0..n {
            p[b as usize][j as usize] = p[b as usize][j as usize].max(p[a as usize][j as usize]);
            m[b as usize][j as usize] = m[b as usize][j as usize].max(m[a as usize][j as usize]);
        }
    }
    let mut out: Vec<i32> = vec![];
    for i in 0..n {
        out.push(p[i as usize].iter().sum::<i32>() - m[i as usize].iter().sum::<i32>());
    }
    out
}
```

```csharp
static List<int> PnCounter(int n, List<List<int>> ops, List<List<int>> sync)
{
    // 行 = 持っている台、列 = 数えた台
    List<List<int>> p = Enumerable.Range(0, n).Select(_ => new List<int>()).ToList();
    List<List<int>> m = Enumerable.Range(0, n).Select(_ => new List<int>()).ToList();
    for (int i = 0; i < n; i++)
    {
        p[i] = Enumerable.Repeat(0, n).ToList();
        m[i] = Enumerable.Repeat(0, n).ToList();
    }
    foreach (var item in ops)
    {
        int k = item[0], v = item[1];
        if (v > 0)
        {
            p[k][k] += v;
        }
        else
        {
            m[k][k] -= v;
        }
    }
    foreach (var item2 in sync)
    {
        int a = item2[0], b = item2[1];
        for (int j = 0; j < n; j++)
        {
            p[b][j] = Math.Max(p[b][j], p[a][j]);
            m[b][j] = Math.Max(m[b][j], m[a][j]);
        }
    }
    var @out = new List<int>();
    for (int i = 0; i < n; i++)
    {
        @out.Add(p[i].Sum() - m[i].Sum());
    }
    return @out;
}
```
