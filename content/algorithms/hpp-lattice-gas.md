---
name: HPP 格子気体
category: シミュレーション・群知能
subcategory: セルオートマトン
complexity: "1 歩が O(マスの数)"
summary: 上下左右に動く粒が、正面からぶつかったら直角に曲がる、という決まりだけで、気体の広がりをまねる。
---

## 概要

1973 年、アルディたちは、粒の場所も速さも格子に限れば、整数だけで正確に計算できる気体を作れると示した。数も勢いも必ず保たれる。四角い格子では向きのくせが残るので、のちに六角形の格子になり、いまの流れの計算の方法の 1 つへ育っていった。

## 仕組み

1. それぞれのマスに、4 つの向きの粒が 1 つずつ入る
2. 正面からの 2 つだけなら、直角の向きに変える
3. 全部の粒が、自分の向きへ 1 マス進む

## 特性・トレードオフ

- **保たれるもの**: 粒の数と、勢いの合計
- **弱点**: 四角い格子の向きのくせが、流れに出る

## 実装例

`latticeGas(16,24)` の結果は `100`(図と同じ入力)。

```python
def lattice_gas(n: int, steps: int) -> int:
    # 向きを 1, 2, 4, 8(右・上・左・下)の足し算で持つ
    g = [[0] * n for _ in range(n)]
    for y in range(5, 10):
        for x in range(5, 10):
            g[y][x] = 15
    total = 0
    for t in range(1, steps + 1):
        next_ = [[0] * n for _ in range(n)]
        for y in range(n):
            for x in range(n):
                v = g[y][x]
                if v == 5:
                    v = 10
                elif v == 10:
                    v = 5
                if v & 1 != 0:
                    next_[y][(x + 1) % n] |= 1
                if v & 2 != 0:
                    next_[(y + n - 1) % n][x] |= 2
                if v & 4 != 0:
                    next_[y][(x + n - 1) % n] |= 4
                if v & 8 != 0:
                    next_[(y + 1) % n][x] |= 8
        g = next_
        total = 0
        for r in g:
            for v in r:
                total += bin(v).count("1")
    return total
```

```typescript
/** 1 のビットの数 */
function popcount(x: number): number {
  let n = 0;
  for (let v = x; v > 0; v = Math.floor(v / 2)) n += v % 2;
  return n;
}

function latticeGas(n: number, steps: number): number {
  // 向きを 1, 2, 4, 8(右・上・左・下)の足し算で持つ
  let g = Array.from({ length: n }, () => Array<number>(n).fill(0));
  for (let y = 5; y < 10; y++) {
    for (let x = 5; x < 10; x++) {
      g[y][x] = 15;
    }
  }
  let total = 0;
  for (let t = 1; t <= steps; t++) {
    const next = Array.from({ length: n }, () => Array<number>(n).fill(0));
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        let v = g[y][x];
        if (v === 5) {
          v = 10;
        } else if (v === 10) {
          v = 5;
        }
        if ((v & 1) !== 0) {
          next[y][(x + 1) % n] |= 1;
        }
        if ((v & 2) !== 0) {
          next[(y + n - 1) % n][x] |= 2;
        }
        if ((v & 4) !== 0) {
          next[y][(x + n - 1) % n] |= 4;
        }
        if ((v & 8) !== 0) {
          next[(y + 1) % n][x] |= 8;
        }
      }
    }
    g = next;
    total = 0;
    for (const r of g) {
      for (const v of r) {
        total += popcount(v);
      }
    }
  }
  return total;
}
```

```cpp
#include <bit>
#include <vector>

int latticeGas(int n, int steps) {
    // 向きを 1, 2, 4, 8(右・上・左・下)の足し算で持つ
    std::vector<std::vector<int>> g(n, std::vector<int>(n, 0));
    for (int y = 5; y < 10; y++) {
        for (int x = 5; x < 10; x++) {
            g[y][x] = 15;
        }
    }
    int total = 0;
    for (int t = 1; t <= steps; t++) {
        std::vector<std::vector<int>> next(n, std::vector<int>(n, 0));
        for (int y = 0; y < n; y++) {
            for (int x = 0; x < n; x++) {
                int v = g[y][x];
                if (v == 5) {
                    v = 10;
                } else if (v == 10) {
                    v = 5;
                }
                if ((v & 1) != 0) {
                    next[y][(x + 1) % n] |= 1;
                }
                if ((v & 2) != 0) {
                    next[(y + n - 1) % n][x] |= 2;
                }
                if ((v & 4) != 0) {
                    next[y][(x + n - 1) % n] |= 4;
                }
                if ((v & 8) != 0) {
                    next[(y + 1) % n][x] |= 8;
                }
            }
        }
        g = next;
        total = 0;
        for (const std::vector<int>& r : g) {
            for (int v : r) {
                total += std::popcount((unsigned long long)v);
            }
        }
    }
    return total;
}
```

```rust
fn lattice_gas(n: i32, steps: i32) -> i32 {
    // 向きを 1, 2, 4, 8(右・上・左・下)の足し算で持つ
    let mut g = vec![vec![0; n as usize]; n as usize];
    for y in 5..10 {
        for x in 5..10 {
            g[y as usize][x as usize] = 15;
        }
    }
    let mut total: i32 = 0;
    for t in 1..=steps {
        let mut next = vec![vec![0; n as usize]; n as usize];
        for y in 0..n {
            for x in 0..n {
                let mut v = g[y as usize][x as usize];
                if v == 5 {
                    v = 10;
                } else if v == 10 {
                    v = 5;
                }
                if v & 1 != 0 {
                    next[y as usize][((x + 1) % n) as usize] |= 1;
                }
                if v & 2 != 0 {
                    next[((y + n - 1) % n) as usize][x as usize] |= 2;
                }
                if v & 4 != 0 {
                    next[y as usize][((x + n - 1) % n) as usize] |= 4;
                }
                if v & 8 != 0 {
                    next[((y + 1) % n) as usize][x as usize] |= 8;
                }
            }
        }
        g = next.clone();
        total = 0;
        for r in &g {
            for &v in r {
                total += (v as u32).count_ones() as i32;
            }
        }
    }
    total
}
```

```csharp
static int LatticeGas(int n, int steps)
{
    // 向きを 1, 2, 4, 8(右・上・左・下)の足し算で持つ
    List<List<int>> g = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    for (int y = 5; y < 10; y++)
    {
        for (int x = 5; x < 10; x++)
        {
            g[y][x] = 15;
        }
    }
    int total = 0;
    for (int t = 1; t <= steps; t++)
    {
        List<List<int>> next = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
        for (int y = 0; y < n; y++)
        {
            for (int x = 0; x < n; x++)
            {
                int v = g[y][x];
                if (v == 5)
                {
                    v = 10;
                }
                else if (v == 10)
                {
                    v = 5;
                }
                if ((v & 1) != 0)
                {
                    next[y][(x + 1) % n] |= 1;
                }
                if ((v & 2) != 0)
                {
                    next[(y + n - 1) % n][x] |= 2;
                }
                if ((v & 4) != 0)
                {
                    next[y][(x + n - 1) % n] |= 4;
                }
                if ((v & 8) != 0)
                {
                    next[(y + 1) % n][x] |= 8;
                }
            }
        }
        g = next;
        total = 0;
        foreach (List<int> r in g)
        {
            foreach (int v in r)
            {
                total += System.Numerics.BitOperations.PopCount((ulong)v);
            }
        }
    }
    return total;
}
```
