---
name: トップ・トレーディング・サイクル
category: ゲーム
subcategory: 数理ゲーム理論
complexity: O(n²)
summary: 全員が「いま一番ほしい物の持ち主」を指さし、できた輪の中で交換することをくり返す。
---

## 概要

お金を使わずに、部屋や腎臓の提供相手を取りかえたい。1974 年、シャプレーとスカーフが、ゲールの考えとしてこの方法を示した。だれも前より悪くならず、うそをついても得をしないことが証明されている。実際の腎臓の交換の仕組みにも応用され、2012 年のノーベル経済学賞につながった。

## 仕組み

1. 全員が、残っている中で一番ほしい物の持ち主を指さす
2. 矢印をたどると、必ずどこかに輪がある
3. 輪の人どうしで交換して抜ける。残りの人でくり返す

## 特性・トレードオフ

- **保証**: 2 人以上が結託しても、これより得にはできない
- **条件**: 1 人が 1 つの物を持って参加すること

## 実装例

`tradingCycles([[2,1,0,3,4],[0,2,1,4,3],[0,3,2,1,4],[4,2,0,1,3],[1,3,2,4,0]])` の結果は `[2,1,0,4,3]`(図と同じ入力)。

```python
def trading_cycles(want: list[list[int]]) -> list[int]:
    n = len(want)
    out = [-1] * n
    left = n
    while left > 0:
        to = [-1] * n
        for i in range(n):
            if out[i] >= 0:
                continue
            k = 0
            while out[want[i][k]] >= 0:
                k += 1
            to[i] = want[i][k]
        v = 0
        while out[v] >= 0:
            v += 1
        for i in range(n):
            v = to[v]
        ring: list[int] = []
        while out[v] < 0:
            out[v] = to[v]
            ring.append(v)
            v = to[v]
            left -= 1
    return out
```

```typescript
function tradingCycles(want: number[][]): number[] {
  const n = want.length;
  const out = Array<number>(n).fill(-1);
  let left = n;
  while (left > 0) {
    const to = Array<number>(n).fill(-1);
    for (let i = 0; i < n; i++) {
      if (out[i] >= 0) {
        continue;
      }
      let k = 0;
      while (out[want[i][k]] >= 0) {
        k++;
      }
      to[i] = want[i][k];
    }
    let v = 0;
    while (out[v] >= 0) {
      v++;
    }
    for (let i = 0; i < n; i++) {
      v = to[v];
    }
    const ring: number[] = [];
    while (out[v] < 0) {
      out[v] = to[v];
      ring.push(v);
      v = to[v];
      left--;
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> tradingCycles(const std::vector<std::vector<int>>& want) {
    int n = (int)want.size();
    std::vector<int> out(n, -1);
    int left = n;
    while (left > 0) {
        std::vector<int> to(n, -1);
        for (int i = 0; i < n; i++) {
            if (out[i] >= 0) {
                continue;
            }
            int k = 0;
            while (out[want[i][k]] >= 0) {
                k++;
            }
            to[i] = want[i][k];
        }
        int v = 0;
        while (out[v] >= 0) {
            v++;
        }
        for (int i = 0; i < n; i++) {
            v = to[v];
        }
        std::vector<int> ring;
        while (out[v] < 0) {
            out[v] = to[v];
            ring.push_back(v);
            v = to[v];
            left--;
        }
    }
    return out;
}
```

```rust
fn trading_cycles(want: &[Vec<i32>]) -> Vec<i32> {
    let n = want.len() as i32;
    let mut out = vec![-1; n as usize];
    let mut left = n;
    while left > 0 {
        let mut to = vec![-1; n as usize];
        for i in 0..n {
            if out[i as usize] >= 0 {
                continue;
            }
            let mut k: i32 = 0;
            while out[want[i as usize][k as usize] as usize] >= 0 {
                k += 1;
            }
            to[i as usize] = want[i as usize][k as usize];
        }
        let mut v: i32 = 0;
        while out[v as usize] >= 0 {
            v += 1;
        }
        for i in 0..n {
            v = to[v as usize];
        }
        let mut ring: Vec<i32> = vec![];
        while out[v as usize] < 0 {
            out[v as usize] = to[v as usize];
            ring.push(v);
            v = to[v as usize];
            left -= 1;
        }
    }
    out
}
```

```csharp
static List<int> TradingCycles(List<List<int>> want)
{
    int n = want.Count;
    List<int> @out = Enumerable.Repeat(-1, n).ToList();
    int left = n;
    while (left > 0)
    {
        List<int> to = Enumerable.Repeat(-1, n).ToList();
        for (int i = 0; i < n; i++)
        {
            if (@out[i] >= 0)
            {
                continue;
            }
            int k = 0;
            while (@out[want[i][k]] >= 0)
            {
                k++;
            }
            to[i] = want[i][k];
        }
        int v = 0;
        while (@out[v] >= 0)
        {
            v++;
        }
        for (int i = 0; i < n; i++)
        {
            v = to[v];
        }
        var ring = new List<int>();
        while (@out[v] < 0)
        {
            @out[v] = to[v];
            ring.Add(v);
            v = to[v];
            left--;
        }
    }
    return @out;
}
```
