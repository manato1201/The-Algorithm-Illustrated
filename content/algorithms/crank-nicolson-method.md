---
name: クランク–ニコルソン法
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: O(N)(1ステップ、Nは格子点数)
summary: 現在と次の時刻の平均で微分を近似する陰的解法。無条件安定で大きな刻みが取れ、時間精度も2次ある。
---

## 概要

熱方程式の陽的差分法は、安定条件のために時間刻みを小さくせざるを得ない。クランク–ニコルソン法は、時間微分を「現在の状態」と「次の状態」の平均で近似することでこの制約を取り払った陰的解法である。次の状態が方程式の両辺に現れるため連立方程式を解く必要があるが、係数行列は三重対角で、トーマス法で線形時間で解ける。安定性と精度のバランスがよく、拡散問題の定番である。

## 仕組み

1次元熱方程式で `r = α·dt/h²` と置くと、各格子点で

`-r·u[i-1] + (2+2r)·u[i] - r·u[i+1] = r·u_prev[i-1] + (2-2r)·u_prev[i] + r·u_prev[i+1]`

という三重対角系になる。

1. 右辺を現在の分布から計算する
2. トーマス法(前進消去と後退代入)で三重対角系を解き、次の分布を得る
3. 境界条件を適用して繰り返す

2次元では方向ごとに交互に解くADI分割と組み合わせることが多い(可視化はこのADI版)。ADIは分割誤差を含むため、2次元のクランク–ニコルソン法そのものとは一致しない。

## 特性・トレードオフ

- **計算量**: 1ステップ `O(N)`。陽的解法より1ステップは重いが、刻みを大きく取れる
- **安定性**: 無条件安定で、大きな刻みでも発散しない。ただし刻みが大きすぎると振動的な誤差が出ることがある
- **精度**: 時間・空間ともに2次精度。陽的オイラー型より時間精度が高い
- **使いどころ**: 熱伝導・拡散・シュレーディンガー方程式の時間発展、金融の偏微分方程式

## 使うときの注意

- 無条件安定でも、刻みが粗すぎれば精度は落ちる。初期の急峻な分布では小さな刻みから始めるのが定石
- 境界条件は三重対角系の最初と最後の式に組み込む必要がある

## 実装例(1次元熱方程式をトーマス法で解く(境界温度0))

```python
def crank_nicolson(u: list[float], r: float, steps: int) -> list[float]:
    n = len(u)
    for _ in range(steps):
        # 右辺: 現在の分布から作る
        d = [0.0] * n
        for i in range(1, n - 1):
            d[i] = r * u[i - 1] + (2.0 - 2.0 * r) * u[i] + r * u[i + 1]
        # 三重対角系をトーマス法で解く(下・上は -r、対角は 2+2r)
        cp = [0.0] * n
        dp = [0.0] * n
        cp[1] = -r / (2.0 + 2.0 * r)
        dp[1] = d[1] / (2.0 + 2.0 * r)
        for i in range(2, n - 1):
            m = (2.0 + 2.0 * r) + r * cp[i - 1]
            cp[i] = -r / m
            dp[i] = (d[i] + r * dp[i - 1]) / m
        nxt = [0.0] * n
        nxt[n - 2] = dp[n - 2]
        for i in range(n - 3, 0, -1):
            nxt[i] = dp[i] - cp[i] * nxt[i + 1]
        u = nxt
    return u
```

```typescript
function crankNicolson(u0: number[], r: number, steps: number): number[] {
  const n = u0.length;
  let u = [...u0];
  for (let s = 0; s < steps; s++) {
    const d = new Array<number>(n).fill(0); // 右辺
    for (let i = 1; i < n - 1; i++) {
      d[i] = r * u[i - 1] + (2 - 2 * r) * u[i] + r * u[i + 1];
    }
    // 三重対角系をトーマス法で解く(下・上は -r、対角は 2+2r)
    const cp = new Array<number>(n).fill(0);
    const dp = new Array<number>(n).fill(0);
    cp[1] = -r / (2 + 2 * r);
    dp[1] = d[1] / (2 + 2 * r);
    for (let i = 2; i < n - 1; i++) {
      const m = 2 + 2 * r + r * cp[i - 1];
      cp[i] = -r / m;
      dp[i] = (d[i] + r * dp[i - 1]) / m;
    }
    const nxt = new Array<number>(n).fill(0);
    nxt[n - 2] = dp[n - 2];
    for (let i = n - 3; i >= 1; i--) nxt[i] = dp[i] - cp[i] * nxt[i + 1];
    u = nxt;
  }
  return u;
}
```

```cpp
#include <vector>
using namespace std;

vector<double> crankNicolson(vector<double> u, double r, int steps) {
    int n = (int)u.size();
    for (int s = 0; s < steps; s++) {
        vector<double> d(n, 0.0);  // 右辺
        for (int i = 1; i < n - 1; i++) {
            d[i] = r * u[i - 1] + (2.0 - 2.0 * r) * u[i] + r * u[i + 1];
        }
        // 三重対角系をトーマス法で解く(下・上は -r、対角は 2+2r)
        vector<double> cp(n, 0.0), dp(n, 0.0);
        cp[1] = -r / (2.0 + 2.0 * r);
        dp[1] = d[1] / (2.0 + 2.0 * r);
        for (int i = 2; i < n - 1; i++) {
            double m = (2.0 + 2.0 * r) + r * cp[i - 1];
            cp[i] = -r / m;
            dp[i] = (d[i] + r * dp[i - 1]) / m;
        }
        vector<double> nxt(n, 0.0);
        nxt[n - 2] = dp[n - 2];
        for (int i = n - 3; i >= 1; i--) nxt[i] = dp[i] - cp[i] * nxt[i + 1];
        u = nxt;
    }
    return u;
}
```

```rust
fn crank_nicolson(mut u: Vec<f64>, r: f64, steps: usize) -> Vec<f64> {
    let n = u.len();
    for _ in 0..steps {
        let mut d = vec![0.0; n]; // 右辺
        for i in 1..n - 1 {
            d[i] = r * u[i - 1] + (2.0 - 2.0 * r) * u[i] + r * u[i + 1];
        }
        // 三重対角系をトーマス法で解く(下・上は -r、対角は 2+2r)
        let mut cp = vec![0.0; n];
        let mut dp = vec![0.0; n];
        cp[1] = -r / (2.0 + 2.0 * r);
        dp[1] = d[1] / (2.0 + 2.0 * r);
        for i in 2..n - 1 {
            let m = (2.0 + 2.0 * r) + r * cp[i - 1];
            cp[i] = -r / m;
            dp[i] = (d[i] + r * dp[i - 1]) / m;
        }
        let mut nxt = vec![0.0; n];
        nxt[n - 2] = dp[n - 2];
        for i in (1..n - 2).rev() {
            nxt[i] = dp[i] - cp[i] * nxt[i + 1];
        }
        u = nxt;
    }
    u
}
```

```csharp
using System;

static double[] CrankNicolson(double[] u, double r, int steps)
{
    int n = u.Length;
    for (int s = 0; s < steps; s++)
    {
        var d = new double[n]; // 右辺
        for (int i = 1; i < n - 1; i++)
        {
            d[i] = r * u[i - 1] + (2.0 - 2.0 * r) * u[i] + r * u[i + 1];
        }
        // 三重対角系をトーマス法で解く(下・上は -r、対角は 2+2r)
        var cp = new double[n];
        var dp = new double[n];
        cp[1] = -r / (2.0 + 2.0 * r);
        dp[1] = d[1] / (2.0 + 2.0 * r);
        for (int i = 2; i < n - 1; i++)
        {
            double m = (2.0 + 2.0 * r) + r * cp[i - 1];
            cp[i] = -r / m;
            dp[i] = (d[i] + r * dp[i - 1]) / m;
        }
        var nxt = new double[n];
        nxt[n - 2] = dp[n - 2];
        for (int i = n - 3; i >= 1; i--) nxt[i] = dp[i] - cp[i] * nxt[i + 1];
        u = nxt;
    }
    return u;
}
```
