---
name: ADMM
category: 最適化・確率的手法
subcategory: 厳密最適化
complexity: O(1/ε)
summary: "1 つの問題を 2 つの変数に分け、交互に解きながら、食い違いをならしていく。"
---

## 概要

「データに合わせたい」と「単純にしたい」が 1 つの変数にまとまっていると解きにくい。変数を 2 つに写して別々に解き、2 つがそろうように食い違いをためて押し戻す。部分ごとに分けて解けるので、大きな問題を何台もの計算機で解くのに向く。

## 仕組み

1. x: データに合わせる問題を解く
2. z: 単純にする問題を解く(0 へ縮める)
3. u: 食い違い x − z をためて、次の回に押し戻す

## 特性・トレードオフ

- **長所**: 部分ごとに簡単な問題になる
- **弱点**: 細かい精度までは時間がかかる

## 実装例

`admm([3,0.4,-2,1.2],0.6,16)` の結果は `[2.3883,0,-1.3922,0.5953]`(図と同じ入力)。

```python
def admm(b: list[float], lam: float, rounds: int) -> list[float]:
    n = len(b)
    x = [0.0] * n
    z = [0.0] * n
    u = [0.0] * n
    for k in range(rounds):
        gap = 0.0
        for i in range(n):
            x[i] = (b[i] + z[i] - u[i]) / 2
            v = x[i] + u[i]
            z[i] = v - lam if v > lam else v + lam if v < -lam else 0
            u[i] += x[i] - z[i]
            gap = max(gap, abs(x[i] - z[i]))
        if gap < 0.003:
            break
    return z
```

```typescript
function admm(b: number[], lam: number, rounds: number): number[] {
  const n = b.length;
  const x: number[] = Array<number>(n).fill(0.0);
  const z: number[] = Array<number>(n).fill(0.0);
  const u: number[] = Array<number>(n).fill(0.0);
  for (let k = 0; k < rounds; k++) {
    let gap = 0.0;
    for (let i = 0; i < n; i++) {
      x[i] = (b[i] + z[i] - u[i]) / 2;
      const v = x[i] + u[i];
      z[i] = v > lam ? v - lam : v < -lam ? v + lam : 0;
      u[i] += x[i] - z[i];
      gap = Math.max(gap, Math.abs(x[i] - z[i]));
    }
    if (gap < 0.003) {
      break;
    }
  }
  return z;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<double> admm(const std::vector<double>& b, double lam, int rounds) {
    int n = (int)b.size();
    std::vector<double> x(n, 0.0);
    std::vector<double> z(n, 0.0);
    std::vector<double> u(n, 0.0);
    for (int k = 0; k < rounds; k++) {
        double gap = 0.0;
        for (int i = 0; i < n; i++) {
            x[i] = (b[i] + z[i] - u[i]) / 2;
            double v = x[i] + u[i];
            z[i] = v > lam ? v - lam : v < -lam ? v + lam : 0.0;
            u[i] += x[i] - z[i];
            gap = std::max(gap, std::abs(x[i] - z[i]));
        }
        if (gap < 0.003) {
            break;
        }
    }
    return z;
}
```

```rust
fn admm(b: &[f64], lam: f64, rounds: i32) -> Vec<f64> {
    let n = b.len() as i32;
    let mut x = vec![0.0_f64; n as usize];
    let mut z = vec![0.0_f64; n as usize];
    let mut u = vec![0.0_f64; n as usize];
    for k in 0..rounds {
        let mut gap: f64 = 0.0;
        for i in 0..n {
            x[i as usize] = (b[i as usize] + z[i as usize] - u[i as usize]) / 2.0;
            let v = x[i as usize] + u[i as usize];
            z[i as usize] = if v > lam { v - lam } else { if v < -lam { v + lam } else { 0.0 } };
            u[i as usize] += x[i as usize] - z[i as usize];
            gap = gap.max((x[i as usize] - z[i as usize]).abs());
        }
        if gap < 0.003 {
            break;
        }
    }
    z
}
```

```csharp
static List<double> Admm(List<double> b, double lam, int rounds)
{
    int n = b.Count;
    List<double> x = Enumerable.Repeat(0.0, n).ToList();
    List<double> z = Enumerable.Repeat(0.0, n).ToList();
    List<double> u = Enumerable.Repeat(0.0, n).ToList();
    for (int k = 0; k < rounds; k++)
    {
        double gap = 0.0;
        for (int i = 0; i < n; i++)
        {
            x[i] = (b[i] + z[i] - u[i]) / 2;
            double v = x[i] + u[i];
            z[i] = v > lam ? v - lam : v < -lam ? v + lam : 0.0;
            u[i] += x[i] - z[i];
            gap = Math.Max(gap, Math.Abs(x[i] - z[i]));
        }
        if (gap < 0.003)
        {
            break;
        }
    }
    return z;
}
```
