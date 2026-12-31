---
name: 二進トライ木と最大の排他的論理和
category: データ構造
subcategory: 木構造
complexity: O(n × ビット数)
summary: 数を 2 進数の上の桁から木に入れ、排他的論理和が最大になる相手を探す。
---

## 概要

どの 2 つの数を選ぶと排他的論理和が最大か。全部の組を試すと O(n²)。上の桁ほど値に大きく効くので、上の桁から「自分と反対のビット」へ進めるときは必ず進む、という欲張りな選び方が正しい。木にしておけば、ビットの数だけ下りるだけで決まる。

## 仕組み

1. 数を、上の桁から順に木へ入れる
2. 相手を探すとき、反対のビットの枝があればそちらへ進む
3. なければ同じビットの枝へ進む

## 特性・トレードオフ

- **計算量**: 1 回の質問がビットの数だけ
- **なぜ欲張ってよいか**: 上の 1 桁は、下の桁全部の合計より大きい

## 実装例

`maxXor([3,10,5,12,6],4)` の結果は `15`(図と同じ入力)。

```python
def max_xor(a: list[int], bits: int) -> int:
    next_ = [[-1, -1]]
    for v in a:
        u = 0
        for b in range(bits - 1, -1, -1):
            c = v >> b & 1
            if next_[u][c] < 0:
                next_[u][c] = len(next_)
                next_.append([-1, -1])
            u = next_[u][c]
    best = 0
    for v in a:
        u = 0
        got = 0
        for b in range(bits - 1, -1, -1):
            want = 1 - (v >> b & 1)
            c = want if next_[u][want] >= 0 else 1 - want
            if c == want:
                got += 1 << b
            u = next_[u][c]
        best = max(best, got)
    return best
```

```typescript
function maxXor(a: number[], bits: number): number {
  const next: number[][] = [[-1, -1]];
  for (const v of a) {
    let u = 0;
    for (let b = bits - 1; b >= 0; b--) {
      const c = v >> b & 1;
      if (next[u][c] < 0) {
        next[u][c] = next.length;
        next.push([-1, -1]);
      }
      u = next[u][c];
    }
  }
  let best = 0;
  for (const v of a) {
    let u = 0;
    let got = 0;
    for (let b = bits - 1; b >= 0; b--) {
      const want = 1 - (v >> b & 1);
      const c = next[u][want] >= 0 ? want : 1 - want;
      if (c === want) {
        got += 1 << b;
      }
      u = next[u][c];
    }
    best = Math.max(best, got);
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <vector>

int maxXor(const std::vector<int>& a, int bits) {
    std::vector<std::vector<int>> next = {std::vector<int>{-1, -1}};
    for (int v : a) {
        int u = 0;
        for (int b = bits - 1; b >= 0; b--) {
            int c = v >> b & 1;
            if (next[u][c] < 0) {
                next[u][c] = (int)next.size();
                next.push_back(std::vector<int>{-1, -1});
            }
            u = next[u][c];
        }
    }
    int best = 0;
    for (int v : a) {
        int u = 0;
        int got = 0;
        for (int b = bits - 1; b >= 0; b--) {
            int want = 1 - (v >> b & 1);
            int c = next[u][want] >= 0 ? want : 1 - want;
            if (c == want) {
                got += 1 << b;
            }
            u = next[u][c];
        }
        best = std::max(best, got);
    }
    return best;
}
```

```rust
fn max_xor(a: &[i32], bits: i32) -> i32 {
    let mut next = vec![vec![-1, -1]];
    for &v in a {
        let mut u: i32 = 0;
        for b in (0..=bits - 1).rev() {
            let c = v >> b & 1;
            if next[u as usize][c as usize] < 0 {
                next[u as usize][c as usize] = next.len() as i32;
                next.push(vec![-1, -1]);
            }
            u = next[u as usize][c as usize];
        }
    }
    let mut best: i32 = 0;
    for &v in a {
        let mut u: i32 = 0;
        let mut got: i32 = 0;
        for b in (0..=bits - 1).rev() {
            let want = 1 - (v >> b & 1);
            let c = if next[u as usize][want as usize] >= 0 { want } else { 1 - want };
            if c == want {
                got += 1 << b;
            }
            u = next[u as usize][c as usize];
        }
        best = best.max(got);
    }
    best
}
```

```csharp
static int MaxXor(List<int> a, int bits)
{
    var next = new List<List<int>> { new List<int> { -1, -1 } };
    foreach (int v in a)
    {
        int u = 0;
        for (int b = bits - 1; b >= 0; b--)
        {
            int c = v >> b & 1;
            if (next[u][c] < 0)
            {
                next[u][c] = next.Count;
                next.Add(new List<int> { -1, -1 });
            }
            u = next[u][c];
        }
    }
    int best = 0;
    foreach (int v in a)
    {
        int u = 0;
        int got = 0;
        for (int b = bits - 1; b >= 0; b--)
        {
            int want = 1 - (v >> b & 1);
            int c = next[u][want] >= 0 ? want : 1 - want;
            if (c == want)
            {
                got += 1 << b;
            }
            u = next[u][c];
        }
        best = Math.Max(best, got);
    }
    return best;
}
```
