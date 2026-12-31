---
name: ブルーノイズのしきい値の表
category: CG・3Dレンダリング
subcategory: ライティング・シェーディング
complexity: O(マスの数²)
summary: 点の詰まった所から取り、空いた所に足すことをくり返して順位を付け、つぶつぶが目立たないしきい値の表を作る。
---

## 概要

少ない色で濃淡を出すとき、規則正しい表では格子の模様が、ただのくじでは固まったむらが見えてしまう。1993 年、ウリチニーは、点どうしがほどよく離れる「青い雑音」のような順番を、詰まり具合の計算だけで作る方法を示した。いまは、少ない光の筋で描くゲームの映像のノイズを散らすのにも使われる。

## 仕組み

1. 点のまわりに、ぼけた山を置いて合計を取る(端はつなげる)
2. 合計がいちばん低い、空いたマスに次の点を置く
3. 置いた順番を、そのマスの順位にする
4. 全部埋まれば、順位の表がしきい値になる

## 特性・トレードオフ

- **使い方**: 画素の明るさが、表の順位より高ければ白にする

## 実装例

`voidCluster(8,40,11)` の結果は `[[32,16,-1,24,34,18,-1,26],[-1,8,-1,0,-1,10,-1,2],[-1,28,36,20,-1,30,38,22],[-1,4,-1,12,-1,6,-1,14],[35,19,-1,27,33,17,-1,25],[-1,11,-1,3,-1,9,-1,1],[…`(図と同じ入力)。

```python
import math

def void_cluster(n: int, many: int, seed: int) -> list[list[int]]:
    rank = [[-1] * n for _ in range(n)]
    heat = [[0.0] * n for _ in range(n)]
    r = seed // n % n
    c = seed % n
    for k in range(many):
        rank[r][c] = k
        for y in range(n):
            for x in range(n):
                dy = abs(y - r)
                dx = abs(x - c)
                dy = min(dy, n - dy)
                dx = min(dx, n - dx)
                heat[y][x] += math.exp(-(dx * dx + dy * dy) / 4.5)
        best = -1
        for y in range(n):
            for x in range(n):
                if rank[y][x] < 0 and (best < 0 or heat[y][x] < heat[best // n][best % n] - 1e-9):
                    best = y * n + x
        r = best // n
        c = best % n
    return rank
```

```typescript
function voidCluster(n: number, many: number, seed: number): number[][] {
  const rank = Array.from({ length: n }, () => Array<number>(n).fill(-1));
  const heat = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
  let r = Math.floor(seed / n) % n;
  let c = seed % n;
  for (let k = 0; k < many; k++) {
    rank[r][c] = k;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        let dy = Math.abs(y - r);
        let dx = Math.abs(x - c);
        dy = Math.min(dy, n - dy);
        dx = Math.min(dx, n - dx);
        heat[y][x] += Math.exp(-(dx * dx + dy * dy) / 4.5);
      }
    }
    let best = -1;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        if (rank[y][x] < 0 && (best < 0 || heat[y][x] < heat[Math.floor(best / n)][best % n] - 1e-9)) {
          best = y * n + x;
        }
      }
    }
    r = Math.floor(best / n);
    c = best % n;
  }
  return rank;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<std::vector<int>> voidCluster(int n, int many, int seed) {
    std::vector<std::vector<int>> rank(n, std::vector<int>(n, -1));
    std::vector<std::vector<double>> heat(n, std::vector<double>(n, 0.0));
    int r = seed / n % n;
    int c = seed % n;
    for (int k = 0; k < many; k++) {
        rank[r][c] = k;
        for (int y = 0; y < n; y++) {
            for (int x = 0; x < n; x++) {
                int dy = std::abs(y - r);
                int dx = std::abs(x - c);
                dy = std::min(dy, n - dy);
                dx = std::min(dx, n - dx);
                heat[y][x] += std::exp(-(dx * dx + dy * dy) / 4.5);
            }
        }
        int best = -1;
        for (int y = 0; y < n; y++) {
            for (int x = 0; x < n; x++) {
                if (rank[y][x] < 0 && (best < 0 || heat[y][x] < heat[best / n][best % n] - 1e-9)) {
                    best = y * n + x;
                }
            }
        }
        r = best / n;
        c = best % n;
    }
    return rank;
}
```

```rust
fn void_cluster(n: i32, many: i32, seed: i32) -> Vec<Vec<i32>> {
    let mut rank = vec![vec![-1; n as usize]; n as usize];
    let mut heat = vec![vec![0.0_f64; n as usize]; n as usize];
    let mut r = seed / n % n;
    let mut c = seed % n;
    for k in 0..many {
        rank[r as usize][c as usize] = k;
        for y in 0..n {
            for x in 0..n {
                let mut dy = (y - r).abs();
                let mut dx = (x - c).abs();
                dy = dy.min(n - dy);
                dx = dx.min(n - dx);
                heat[y as usize][x as usize] += (-(dx * dx + dy * dy) as f64 / 4.5).exp();
            }
        }
        let mut best: i32 = -1;
        for y in 0..n {
            for x in 0..n {
                if rank[y as usize][x as usize] < 0 && (best < 0 || heat[y as usize][x as usize] < heat[(best / n) as usize][(best % n) as usize] - 1e-9) {
                    best = y * n + x;
                }
            }
        }
        r = best / n;
        c = best % n;
    }
    rank
}
```

```csharp
static List<List<int>> VoidCluster(int n, int many, int seed)
{
    List<List<int>> rank = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(-1, n).ToList()).ToList();
    List<List<double>> heat = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
    int r = seed / n % n;
    int c = seed % n;
    for (int k = 0; k < many; k++)
    {
        rank[r][c] = k;
        for (int y = 0; y < n; y++)
        {
            for (int x = 0; x < n; x++)
            {
                int dy = Math.Abs(y - r);
                int dx = Math.Abs(x - c);
                dy = Math.Min(dy, n - dy);
                dx = Math.Min(dx, n - dx);
                heat[y][x] += Math.Exp(-(dx * dx + dy * dy) / 4.5);
            }
        }
        int best = -1;
        for (int y = 0; y < n; y++)
        {
            for (int x = 0; x < n; x++)
            {
                if (rank[y][x] < 0 && (best < 0 || heat[y][x] < heat[best / n][best % n] - 1e-9))
                {
                    best = y * n + x;
                }
            }
        }
        r = best / n;
        c = best % n;
    }
    return rank;
}
```
