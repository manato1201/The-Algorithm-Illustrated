---
name: ベルレ積分
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: O(n)(nはステップ数、粒子あたり)
summary: 現在と1つ前の位置から次を決める時間積分。時間反転対称性により、長時間でもエネルギーがずれにくい。
---

## 概要

分子動力学や天体シミュレーションでは、短時間の精度よりも、長時間にわたってエネルギーが保存され軌道が破綻しないことが重要になる。ベルレ積分は、速度を直接持たず「現在と1つ前の位置」から次の位置を決める方法で、時間反転対称性を持つため、エネルギーの誤差が一方的に蓄積せず有界に収まる。単純さと長期安定性の両立から、分子動力学とゲーム物理の標準手法になっている。

## 仕組み

位置 `x`、加速度 `a(x)`、刻み `dt` に対して、

`x_next = 2x - x_prev + a(x)·dt²`

1. 初期位置と初期速度から、1つ前の位置 `x_prev = x - v·dt + a(x)·dt²/2` を作る(加速度の項を落とすと最初の1ステップの精度が下がる)
2. 現在の位置で加速度を計算し、上式で次の位置を求める
3. 位置をずらして繰り返す。速度が必要なら `(x_next - x_prev) / (2dt)` で近似する

速度を半ステップずらして持つ速度ベルレ法という等価な変種も広く使われる。

## 特性・トレードオフ

- **計算量**: 1ステップに加速度評価1回で `O(n)`。ルンゲ・クッタ法より安い
- **長期安定性**: エネルギー誤差が振動するだけで増え続けない(シンプレクティック性)
- **精度**: 位置は2次精度。短時間の精度だけなら高次法が勝る
- **使いどころ**: 分子動力学、N体シミュレーション、布やロープなどのゲーム物理

## 使うときの注意

- 刻み幅が変わる可変ステップとは相性が悪い。固定刻みで使うのが基本
- 速度に依存する力(摩擦など)がある場合はそのままでは使えず、工夫が要る
- 最初の1ステップの作り方で精度が変わる

実装例は近距離の発散を避けるため軟化パラメータ(距離の2乗に0.25を加える)を入れており、純粋な中心重力とは軌道が変わる。また初期位置の作り方は加速度の項を落とした簡略版である。

## 実装例(中心重力の周りの軌道を積分する)

```python
import math


def verlet_orbit(x: float, y: float, vx: float, vy: float,
                 mu: float, dt: float, steps: int) -> tuple[float, float]:
    px, py = x - vx * dt, y - vy * dt  # 1つ前の位置
    for _ in range(steps):
        r2 = x * x + y * y + 0.25  # 近距離の発散を避ける軟化
        s = -mu / (r2 * math.sqrt(r2))
        nx = 2.0 * x - px + s * x * dt * dt
        ny = 2.0 * y - py + s * y * dt * dt
        px, py = x, y
        x, y = nx, ny
    return x, y
```

```typescript
function verletOrbit(
  x0: number, y0: number, vx: number, vy: number,
  mu: number, dt: number, steps: number,
): [number, number] {
  let x = x0;
  let y = y0;
  let px = x - vx * dt; // 1つ前の位置
  let py = y - vy * dt;
  for (let i = 0; i < steps; i++) {
    const r2 = x * x + y * y + 0.25; // 近距離の発散を避ける軟化
    const s = -mu / (r2 * Math.sqrt(r2));
    const nx = 2 * x - px + s * x * dt * dt;
    const ny = 2 * y - py + s * y * dt * dt;
    px = x;
    py = y;
    x = nx;
    y = ny;
  }
  return [x, y];
}
```

```cpp
#include <cmath>
#include <utility>
using namespace std;

pair<double, double> verletOrbit(double x, double y, double vx, double vy,
                                 double mu, double dt, int steps) {
    double px = x - vx * dt, py = y - vy * dt;  // 1つ前の位置
    for (int i = 0; i < steps; i++) {
        double r2 = x * x + y * y + 0.25;  // 近距離の発散を避ける軟化
        double s = -mu / (r2 * sqrt(r2));
        double nx = 2.0 * x - px + s * x * dt * dt;
        double ny = 2.0 * y - py + s * y * dt * dt;
        px = x;
        py = y;
        x = nx;
        y = ny;
    }
    return {x, y};
}
```

```rust
fn verlet_orbit(
    mut x: f64, mut y: f64, vx: f64, vy: f64, mu: f64, dt: f64, steps: usize,
) -> (f64, f64) {
    let (mut px, mut py) = (x - vx * dt, y - vy * dt); // 1つ前の位置
    for _ in 0..steps {
        let r2 = x * x + y * y + 0.25; // 近距離の発散を避ける軟化
        let s = -mu / (r2 * r2.sqrt());
        let nx = 2.0 * x - px + s * x * dt * dt;
        let ny = 2.0 * y - py + s * y * dt * dt;
        px = x;
        py = y;
        x = nx;
        y = ny;
    }
    (x, y)
}
```

```csharp
using System;

static (double, double) VerletOrbit(double x, double y, double vx, double vy,
                                    double mu, double dt, int steps)
{
    double px = x - vx * dt, py = y - vy * dt; // 1つ前の位置
    for (int i = 0; i < steps; i++)
    {
        double r2 = x * x + y * y + 0.25; // 近距離の発散を避ける軟化
        double s = -mu / (r2 * Math.Sqrt(r2));
        double nx = 2.0 * x - px + s * x * dt * dt;
        double ny = 2.0 * y - py + s * y * dt * dt;
        px = x;
        py = y;
        x = nx;
        y = ny;
    }
    return (x, y);
}
```
