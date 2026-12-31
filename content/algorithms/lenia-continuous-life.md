---
name: レニア(なめらかなライフゲーム)
category: シミュレーション・群知能
subcategory: セルオートマトン
complexity: "1 歩が O(マス × 近所)"
summary: 生き死にを 0〜1 のなめらかな値に、近所の数え方を輪の形の重みに替えた、生き物のような模様が動き出す仕組み。
---

## 概要

ライフゲームは、マスも時間も生き死にも、とびとびの世界。2018 年、チャンは、それを全部なめらかにした「レニア」を発表し、泳いだり回ったりする、顕微鏡の中の生き物のような形を何百種類も見つけた。簡単な決まりから、生き物らしさがどこまで生まれるかを探る研究になっている。

## 仕組み

1. マスごとに、輪の形の重みで近所の値を平均する
2. 平均が「ちょうどよい値」に近ければ増やし、外れれば減らす
3. その変化を少しだけ足し、0〜1 に収める
4. くり返す

## 特性・トレードオフ

- **ライフゲームとの関係**: 値を 0 と 1、輪を周り 8 マスにすると元に戻る

## 実装例

`lenia(16,24,5)` の結果は `[[0,1,1,0.2205,0,1,0.7294,0,0,0,0,0.3866,1,0.8485,0,0],[1,0.7537,0,0,0,0.3534,1,1,1,0.7964,0,0,1,1,0,0.4466],[1,0,0,1,1,0,0,1,1,1,0,0,0.2904,0.5098,0.…`(図と同じ入力)。

```python
import math

def lenia(n: int, steps: int, seed: int) -> list[list[float]]:
    a = [[0.0] * n for _ in range(n)]
    s = seed
    for r in range(4, 12):
        for c in range(4, 12):
            s = s * 16807 % 2147483647 * 16807 % 2147483647
            a[r][c] = s % 1000 / 1000
    ring = [[0.0] * 7 for _ in range(7)]
    all = 0.0
    for y in range(7):
        for x in range(7):
            d = math.hypot(y - 3, x - 3) / 3.5
            if d > 0 and d < 1:
                ring[y][x] = math.exp(-math.pow(d - 0.5, 2) / 0.045)
            all += ring[y][x]
    for t in range(steps + 1):
        next_ = [[0.0] * n for _ in range(n)]
        for r in range(n):
            for c in range(n):
                u = 0.0
                for y in range(7):
                    for x in range(7):
                        u += ring[y][x] * a[(r + y - 3 + n) % n][(c + x - 3 + n) % n]
                g = 2 * math.exp(-math.pow(u / all - 0.3, 2) / 0.0128) - 1
                next_[r][c] = max(0, min(1, a[r][c] + 0.2 * g))
        a = next_
    return a
```

```typescript
function lenia(n: number, steps: number, seed: number): number[][] {
  let a = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
  let s = seed;
  for (let r = 4; r < 12; r++) {
    for (let c = 4; c < 12; c++) {
      s = ((s * 16807) % 2147483647 * 16807) % 2147483647;
      a[r][c] = s % 1000 / 1000;
    }
  }
  const ring = Array.from({ length: 7 }, () => Array<number>(7).fill(0.0));
  let all = 0.0;
  for (let y = 0; y < 7; y++) {
    for (let x = 0; x < 7; x++) {
      const d = Math.hypot(y - 3, x - 3) / 3.5;
      if (d > 0 && d < 1) {
        ring[y][x] = Math.exp(-Math.pow(d - 0.5, 2) / 0.045);
      }
      all += ring[y][x];
    }
  }
  for (let t = 0; t <= steps; t++) {
    const next = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        let u = 0.0;
        for (let y = 0; y < 7; y++) {
          for (let x = 0; x < 7; x++) {
            u += ring[y][x] * a[(r + y - 3 + n) % n][(c + x - 3 + n) % n];
          }
        }
        const g = 2 * Math.exp(-Math.pow(u / all - 0.3, 2) / 0.0128) - 1;
        next[r][c] = Math.max(0, Math.min(1, a[r][c] + 0.2 * g));
      }
    }
    a = next;
  }
  return a;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<std::vector<double>> lenia(long long n, long long steps, long long seed) {
    std::vector<std::vector<double>> a(n, std::vector<double>(n, 0.0));
    long long s = seed;
    for (long long r = 4; r < 12; r++) {
        for (long long c = 4; c < 12; c++) {
            s = s * 16807 % 2147483647 * 16807 % 2147483647;
            a[r][c] = s % 1000 / 1000.0;
        }
    }
    std::vector<std::vector<double>> ring(7, std::vector<double>(7, 0.0));
    double all = 0.0;
    for (long long y = 0; y < 7; y++) {
        for (long long x = 0; x < 7; x++) {
            double d = std::hypot(y - 3, x - 3) / 3.5;
            if (d > 0 && d < 1) {
                ring[y][x] = std::exp(-std::pow(d - 0.5, 2) / 0.045);
            }
            all += ring[y][x];
        }
    }
    for (long long t = 0; t <= steps; t++) {
        std::vector<std::vector<double>> next(n, std::vector<double>(n, 0.0));
        for (long long r = 0; r < n; r++) {
            for (long long c = 0; c < n; c++) {
                double u = 0.0;
                for (long long y = 0; y < 7; y++) {
                    for (long long x = 0; x < 7; x++) {
                        u += ring[y][x] * a[(r + y - 3 + n) % n][(c + x - 3 + n) % n];
                    }
                }
                double g = 2 * std::exp(-std::pow(u / all - 0.3, 2) / 0.0128) - 1;
                next[r][c] = std::max<double>(0.0, std::min<double>(1.0, a[r][c] + 0.2 * g));
            }
        }
        a = next;
    }
    return a;
}
```

```rust
fn lenia(n: i64, steps: i64, seed: i64) -> Vec<Vec<f64>> {
    let mut a = vec![vec![0.0_f64; n as usize]; n as usize];
    let mut s = seed;
    for r in 4..12 {
        for c in 4..12 {
            s = s * 16807 % 2147483647 * 16807 % 2147483647;
            a[r as usize][c as usize] = (s % 1000) as f64 / 1000.0;
        }
    }
    let mut ring = vec![vec![0.0_f64; 7]; 7];
    let mut all: f64 = 0.0;
    for y in 0..7 {
        for x in 0..7 {
            let d = ((y - 3) as f64).hypot((x - 3) as f64) / 3.5;
            if d > 0.0 && d < 1.0 {
                ring[y as usize][x as usize] = (-(d - 0.5).powf(2.0) / 0.045).exp();
            }
            all += ring[y as usize][x as usize];
        }
    }
    for t in 0..=steps {
        let mut next = vec![vec![0.0_f64; n as usize]; n as usize];
        for r in 0..n {
            for c in 0..n {
                let mut u: f64 = 0.0;
                for y in 0..7 {
                    for x in 0..7 {
                        u += ring[y as usize][x as usize] * a[((r + y - 3 + n) % n) as usize][((c + x - 3 + n) % n) as usize];
                    }
                }
                let g = 2.0 * (-(u / all - 0.3).powf(2.0) / 0.0128).exp() - 1.0;
                next[r as usize][c as usize] = 0.0_f64.max(1.0_f64.min(a[r as usize][c as usize] + 0.2 * g));
            }
        }
        a = next.clone();
    }
    a
}
```

```csharp
static List<List<double>> Lenia(long n, long steps, long seed)
{
    List<List<double>> a = Enumerable.Range(0, (int)n).Select(_ => Enumerable.Repeat(0.0, (int)n).ToList()).ToList();
    long s = seed;
    for (long r = 4; r < 12; r++)
    {
        for (long c = 4; c < 12; c++)
        {
            s = s * 16807 % 2147483647 * 16807 % 2147483647;
            a[(int)r][(int)c] = s % 1000 / 1000.0;
        }
    }
    List<List<double>> ring = Enumerable.Range(0, 7).Select(_ => Enumerable.Repeat(0.0, 7).ToList()).ToList();
    double all = 0.0;
    for (long y = 0; y < 7; y++)
    {
        for (long x = 0; x < 7; x++)
        {
            double d = Math.Sqrt((y - 3) * (y - 3) + (x - 3) * (x - 3)) / 3.5;
            if (d > 0 && d < 1)
            {
                ring[(int)y][(int)x] = Math.Exp(-Math.Pow(d - 0.5, 2) / 0.045);
            }
            all += ring[(int)y][(int)x];
        }
    }
    for (long t = 0; t <= steps; t++)
    {
        List<List<double>> next = Enumerable.Range(0, (int)n).Select(_ => Enumerable.Repeat(0.0, (int)n).ToList()).ToList();
        for (long r = 0; r < n; r++)
        {
            for (long c = 0; c < n; c++)
            {
                double u = 0.0;
                for (long y = 0; y < 7; y++)
                {
                    for (long x = 0; x < 7; x++)
                    {
                        u += ring[(int)y][(int)x] * a[(int)((r + y - 3 + n) % n)][(int)((c + x - 3 + n) % n)];
                    }
                }
                double g = 2 * Math.Exp(-Math.Pow(u / all - 0.3, 2) / 0.0128) - 1;
                next[(int)r][(int)c] = Math.Max(0.0, Math.Min(1.0, a[(int)r][(int)c] + 0.2 * g));
            }
        }
        a = next;
    }
    return a;
}
```
