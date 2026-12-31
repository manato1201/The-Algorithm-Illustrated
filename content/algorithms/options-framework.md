---
name: オプション(ひとまとまりの行動)
category: 強化学習
subcategory: モデルベース・探索
complexity: "1 回が O(部屋の数 × 行動の数)"
summary: 「扉まで行く」のような長い行動をひとまとめにして選ばせ、遠いゴールでも少ない回数で価値を広げる。
---

## 概要

1 歩ずつの行動だけだと、ゴールの価値は 1 回の計算で 1 マスしか広がらない。1999 年、サットンたちは、何歩も続く行動を 1 つの行動として扱っても、同じ式がそのまま使えることを示した。人が「歩く」ではなく「駅へ行く」と考えるのと同じで、先の計画が短くなる。

## 仕組み

1. 「扉まで行く」などのまとまりを用意する
2. まとまりが終わる場所と、かかる歩数を求める
3. 価値 = γ^歩数 × 着いた場所の価値、で更新する

## 特性・トレードオフ

- **効果**: 価値が 1 回で部屋 1 つ分広がる
- **難しい所**: よいまとまりを自動で見つけること

## 実装例

`sweepCount(12,[0,4,8,11],0.9)` の結果は `[11,3]`(図と同じ入力)。

```python
import math

def sweep_count(n: int, doors: list[int], gamma: float) -> list[int]:
    out: list[int] = []
    for big in [False, True]:
        v = [0.0] * n
        v[n - 1] = 1.0
        sweeps = 0
        moved = True
        while moved:
            moved = False
            next_ = v[:]
            for x in range(n - 1):
                best = gamma * v[x + 1]
                if big:
                    for d in doors:
                        if d > x:
                            best = max(best, math.pow(gamma, d - x) * v[d])
                            break
                if best > next_[x] + 1e-9:
                    next_[x] = best
                    moved = True
            if moved:
                sweeps += 1
            for x in range(n):
                v[x] = next_[x]
        out.append(sweeps)
    return out
```

```typescript
function sweepCount(n: number, doors: number[], gamma: number): number[] {
  const out: number[] = [];
  for (const big of [false, true]) {
    const v = Array<number>(n).fill(0.0);
    v[n - 1] = 1.0;
    let sweeps = 0;
    let moved = true;
    while (moved) {
      moved = false;
      const next = [...v];
      for (let x = 0; x < n - 1; x++) {
        let best = gamma * v[x + 1];
        if (big) {
          for (const d of doors) {
            if (d > x) {
              best = Math.max(best, Math.pow(gamma, d - x) * v[d]);
              break;
            }
          }
        }
        if (best > next[x] + 1e-9) {
          next[x] = best;
          moved = true;
        }
      }
      if (moved) {
        sweeps++;
      }
      for (let x = 0; x < n; x++) {
        v[x] = next[x];
      }
    }
    out.push(sweeps);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<int> sweepCount(int n, const std::vector<int>& doors, double gamma) {
    std::vector<int> out;
    for (bool big : std::vector<bool>{false, true}) {
        std::vector<double> v(n, 0.0);
        v[n - 1] = 1.0;
        int sweeps = 0;
        bool moved = true;
        while (moved) {
            moved = false;
            std::vector<double> next = v;
            for (int x = 0; x < n - 1; x++) {
                double best = gamma * v[x + 1];
                if (big) {
                    for (int d : doors) {
                        if (d > x) {
                            best = std::max(best, std::pow(gamma, d - x) * v[d]);
                            break;
                        }
                    }
                }
                if (best > next[x] + 1e-9) {
                    next[x] = best;
                    moved = true;
                }
            }
            if (moved) {
                sweeps++;
            }
            for (int x = 0; x < n; x++) {
                v[x] = next[x];
            }
        }
        out.push_back(sweeps);
    }
    return out;
}
```

```rust
fn sweep_count(n: i32, doors: &[i32], gamma: f64) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    for big in vec![false, true] {
        let mut v = vec![0.0_f64; n as usize];
        v[(n - 1) as usize] = 1.0;
        let mut sweeps: i32 = 0;
        let mut moved = true;
        while moved {
            moved = false;
            let mut next = v.clone();
            for x in 0..n - 1 {
                let mut best = gamma * v[(x + 1) as usize];
                if big {
                    for &d in doors {
                        if d > x {
                            best = best.max(gamma.powf((d - x) as f64) * v[d as usize]);
                            break;
                        }
                    }
                }
                if best > next[x as usize] + 1e-9 {
                    next[x as usize] = best;
                    moved = true;
                }
            }
            if moved {
                sweeps += 1;
            }
            for x in 0..n {
                v[x as usize] = next[x as usize];
            }
        }
        out.push(sweeps);
    }
    out
}
```

```csharp
static List<int> SweepCount(int n, List<int> doors, double gamma)
{
    var @out = new List<int>();
    foreach (bool big in new List<bool> { false, true }) {
        List<double> v = Enumerable.Repeat(0.0, n).ToList();
        v[n - 1] = 1.0;
        int sweeps = 0;
        bool moved = true;
        while (moved)
        {
            moved = false;
            var next = new List<double>(v);
            for (int x = 0; x < n - 1; x++)
            {
                double best = gamma * v[x + 1];
                if (big)
                {
                    foreach (int d in doors)
                    {
                        if (d > x)
                        {
                            best = Math.Max(best, Math.Pow(gamma, d - x) * v[d]);
                            break;
                        }
                    }
                }
                if (best > next[x] + 1e-9)
                {
                    next[x] = best;
                    moved = true;
                }
            }
            if (moved)
            {
                sweeps++;
            }
            for (int x = 0; x < n; x++)
            {
                v[x] = next[x];
            }
        }
        @out.Add(sweeps);
    }
    return @out;
}
```
