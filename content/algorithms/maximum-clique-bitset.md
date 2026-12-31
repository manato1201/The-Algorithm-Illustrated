---
name: 最大クリーク(ビット集合)
category: グラフ
subcategory: 連結性・順序
complexity: 指数時間(小さいグラフ向き)
summary: 全員が互いに知り合いの最大の組を、候補をビットで絞りながら探す。
---

## 概要

友だちの友だちではなく「全員が全員と友だち」の組。最大のものを速く見つける方法は知られていないが、候補を 1 つの整数のビットで持てば、「いまの全員と知り合い」が AND 1 回で求まり、小さいグラフなら十分に速い。

## 仕組み

1. 候補から 1 人選んで組に入れる
2. 候補を「その人の知り合い」との AND で絞る
3. 残り全員を入れても最大に届かなければ、そこで打ち切る

## 特性・トレードオフ

- **計算量**: 最悪は指数。打ち切りでかなり減る
- **関係**: つながりを逆にしたグラフの、最大独立集合と同じ
- **応用**: たんぱく質の形の比べ、グループの発見

## 実装例

`maxClique(7,[[0,1],[0,2],[1,2],[1,3],[2,3],[3,4],[2,4],[1,4],[4,5],[5,6]])` の結果は `30`(図と同じ入力)。

```python
def grow(near: list[int], pick: int, rest: int, best: int) -> int:
    if bin(pick).count("1") > bin(best).count("1"):
        best = pick
    if bin(pick).count("1") + bin(rest).count("1") <= bin(best).count("1"):
        return best
    for v in range(len(near)):
        if rest >> v & 1 == 0:
            continue
        next_ = pick | 1 << v
        left = rest & near[v]
        best = grow(near, next_, left, best)
        rest &= ~(1 << v)
    return best


def max_clique(n: int, edges: list[list[int]]) -> int:
    near = [0] * n
    for a, b in edges:
        near[a] |= 1 << b
        near[b] |= 1 << a
    best = grow(near, 0, (1 << n) - 1, 0)
    return best
```

```typescript
/** 1 のビットの数 */
function popcount(x: number): number {
  let n = 0;
  for (let v = x; v > 0; v = Math.floor(v / 2)) n += v % 2;
  return n;
}

function grow(near: number[], pick: number, rest: number, best: number): number {
  if (popcount(pick) > popcount(best)) {
    best = pick;
  }
  if (popcount(pick) + popcount(rest) <= popcount(best)) {
    return best;
  }
  for (let v = 0; v < near.length; v++) {
    if ((rest >> v & 1) === 0) {
      continue;
    }
    const next = pick | 1 << v;
    const left = rest & near[v];
    best = grow(near, next, left, best);
    rest &= ~(1 << v);
  }
  return best;
}

function maxClique(n: number, edges: number[][]): number {
  const near = Array<number>(n).fill(0);
  for (const [a, b] of edges) {
    near[a] |= 1 << b;
    near[b] |= 1 << a;
  }
  const best = grow(near, 0, (1 << n) - 1, 0);
  return best;
}
```

```cpp
#include <bit>
#include <vector>

int grow(const std::vector<int>& near_, int pick, int rest, int best) {
    if (std::popcount((unsigned long long)pick) > std::popcount((unsigned long long)best)) {
        best = pick;
    }
    if (std::popcount((unsigned long long)pick) + std::popcount((unsigned long long)rest) <= std::popcount((unsigned long long)best)) {
        return best;
    }
    for (int v = 0; v < (int)near_.size(); v++) {
        if ((rest >> v & 1) == 0) {
            continue;
        }
        int next = pick | 1 << v;
        int left = rest & near_[v];
        best = grow(near_, next, left, best);
        rest &= ~(1 << v);
    }
    return best;
}

int maxClique(int n, const std::vector<std::vector<int>>& edges) {
    std::vector<int> near_(n, 0);
    for (const auto& item : edges) {
        int a = item[0], b = item[1];
        near_[a] |= 1 << b;
        near_[b] |= 1 << a;
    }
    int best = grow(near_, 0, (1 << n) - 1, 0);
    return best;
}
```

```rust
fn grow(near: &[i32], pick: i32, mut rest: i32, mut best: i32) -> i32 {
    if (pick as u32).count_ones() as i32 > (best as u32).count_ones() as i32 {
        best = pick;
    }
    if (pick as u32).count_ones() as i32 + (rest as u32).count_ones() as i32 <= (best as u32).count_ones() as i32 {
        return best;
    }
    for v in 0..near.len() as i32 {
        if rest >> v & 1 == 0 {
            continue;
        }
        let next = pick | 1 << v;
        let left = rest & near[v as usize];
        best = grow(near, next, left, best);
        rest &= !(1 << v);
    }
    best
}

fn max_clique(n: i32, edges: &[Vec<i32>]) -> i32 {
    let mut near = vec![0; n as usize];
    for item in edges {
        let (a, b) = (item[0], item[1]);
        near[a as usize] |= 1 << b;
        near[b as usize] |= 1 << a;
    }
    let best = grow(&near, 0, (1 << n) - 1, 0);
    best
}
```

```csharp
static int Grow(List<int> near, int pick, int rest, int best)
{
    if (System.Numerics.BitOperations.PopCount((ulong)pick) > System.Numerics.BitOperations.PopCount((ulong)best))
    {
        best = pick;
    }
    if (System.Numerics.BitOperations.PopCount((ulong)pick) + System.Numerics.BitOperations.PopCount((ulong)rest) <= System.Numerics.BitOperations.PopCount((ulong)best))
    {
        return best;
    }
    for (int v = 0; v < near.Count; v++)
    {
        if ((rest >> v & 1) == 0)
        {
            continue;
        }
        int next = pick | 1 << v;
        int left = rest & near[v];
        best = Grow(near, next, left, best);
        rest &= ~(1 << v);
    }
    return best;
}

static int MaxClique(int n, List<List<int>> edges)
{
    List<int> near = Enumerable.Repeat(0, n).ToList();
    foreach (var item in edges)
    {
        int a = item[0], b = item[1];
        near[a] |= 1 << b;
        near[b] |= 1 << a;
    }
    int best = Grow(near, 0, (1 << n) - 1, 0);
    return best;
}
```
