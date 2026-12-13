---
name: 蔵本モデル
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: O(N²)(全結合・1ステップ、Nは振動子数)
summary: 固有振動数の違う振動子が互いに位相を引き合う模型。結合が臨界を超えると、自発的な同期が生まれる。
---

## 概要

蛍の集団が点滅をそろえたり、心臓のペースメーカー細胞が歩調を合わせたり、電力網の発電機が同期したりする。蔵本モデルは、こうした「リズムの違う要素が結合によってそろう」現象を、位相だけを持つ振動子の集団として表した模型である。各振動子は自分の固有振動数で回りながら、他者の位相との差の正弦に比例して引き寄せられる。結合の強さが臨界値を超えると、ばらばらだった位相が一斉にそろい始める相転移が起きる。

## 仕組み

振動子 `i` の位相を `θ_i`、固有振動数を `ω_i`、結合の強さを `K` とすると、

`dθ_i/dt = ω_i + (K/N) Σ_j sin(θ_j - θ_i)`

1. 位相をランダムに初期化する
2. 全振動子について右辺を計算し、オイラー法などで少し進める
3. 同期の度合いは秩序変数 `R = |(1/N) Σ_j exp(iθ_j)|` で測る。`R=1` で完全同期、`R≈0` でばらばら

`K` が小さい間は各自が固有振動数で回り `R` は小さいまま。`K` が固有振動数のばらつきに見合う大きさを超えると、一部の振動子が引き込まれて同期集団が育つ。

## 特性・トレードオフ

- **計算量**: 全結合では1ステップ `O(N²)`。平均場の形に書き換えると `O(N)` になる(秩序変数を使う)
- **相転移**: 結合の強さに対して同期が急に現れる。臨界値は固有振動数の分布で決まる
- **拡張**: 結合を隣接だけに限ると位相の波や渦が現れる。遅延やネットワーク構造を入れた研究も多い
- **使いどころ**: 生物リズム、電力網、レーザーや発振器の同期、集団現象の教材

## 使うときの注意

- 振動子の数が少ないと `R` は揺らぎが大きく、臨界の判定がぼやける
- 刻み幅が大きいと位相の進みが不正確になる。`K` が大きい場合は刻みを小さくする

可視化は格子上の隣接結合(K/4で隣と引き合う)で、実装例は全結合である点に注意。

## 実装例(全結合の蔵本モデルをオイラー法で進める)

```python
import math


def kuramoto_step(phases: list[float], omegas: list[float], k: float, dt: float) -> list[float]:
    n = len(phases)
    nxt = []
    for i in range(n):
        pull = sum(math.sin(phases[j] - phases[i]) for j in range(n))
        nxt.append(phases[i] + dt * (omegas[i] + k / n * pull))
    return nxt


def order_parameter(phases: list[float]) -> float:
    s = sum(math.sin(p) for p in phases)
    c = sum(math.cos(p) for p in phases)
    return math.hypot(s, c) / len(phases)
```

```typescript
function kuramotoStep(phases: number[], omegas: number[], k: number, dt: number): number[] {
  const n = phases.length;
  return phases.map((p, i) => {
    let pull = 0;
    for (let j = 0; j < n; j++) pull += Math.sin(phases[j] - p);
    return p + dt * (omegas[i] + (k / n) * pull);
  });
}

function orderParameter(phases: number[]): number {
  let s = 0;
  let c = 0;
  for (const p of phases) {
    s += Math.sin(p);
    c += Math.cos(p);
  }
  return Math.hypot(s, c) / phases.length;
}
```

```cpp
#include <cmath>
#include <vector>
using namespace std;

vector<double> kuramotoStep(const vector<double>& phases,
                            const vector<double>& omegas, double k, double dt) {
    int n = (int)phases.size();
    vector<double> nxt(n);
    for (int i = 0; i < n; i++) {
        double pull = 0;
        for (int j = 0; j < n; j++) pull += sin(phases[j] - phases[i]);
        nxt[i] = phases[i] + dt * (omegas[i] + k / n * pull);
    }
    return nxt;
}

double orderParameter(const vector<double>& phases) {
    double s = 0, c = 0;
    for (double p : phases) {
        s += sin(p);
        c += cos(p);
    }
    return hypot(s, c) / (double)phases.size();
}
```

```rust
fn kuramoto_step(phases: &[f64], omegas: &[f64], k: f64, dt: f64) -> Vec<f64> {
    let n = phases.len();
    phases
        .iter()
        .enumerate()
        .map(|(i, &p)| {
            let pull: f64 = phases.iter().map(|&q| (q - p).sin()).sum();
            p + dt * (omegas[i] + k / n as f64 * pull)
        })
        .collect()
}

fn order_parameter(phases: &[f64]) -> f64 {
    let s: f64 = phases.iter().map(|p| p.sin()).sum();
    let c: f64 = phases.iter().map(|p| p.cos()).sum();
    s.hypot(c) / phases.len() as f64
}
```

```csharp
using System;

static double[] KuramotoStep(double[] phases, double[] omegas, double k, double dt)
{
    int n = phases.Length;
    var nxt = new double[n];
    for (int i = 0; i < n; i++)
    {
        double pull = 0;
        for (int j = 0; j < n; j++) pull += Math.Sin(phases[j] - phases[i]);
        nxt[i] = phases[i] + dt * (omegas[i] + k / n * pull);
    }
    return nxt;
}

static double OrderParameter(double[] phases)
{
    double s = 0, c = 0;
    foreach (double p in phases)
    {
        s += Math.Sin(p);
        c += Math.Cos(p);
    }
    return Math.Sqrt(s * s + c * c) / phases.Length;
}
```
