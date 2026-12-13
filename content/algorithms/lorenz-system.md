---
name: ローレンツ系
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: O(n)(nは積分ステップ数)
summary: 大気対流を切り詰めた3変数の微分方程式が、蝶の羽のようなアトラクタと初期値鋭敏性(バタフライ効果)を示す。
---

## 概要

気象の数値予報を研究していたローレンツは、大気の対流を表す方程式を極端に切り詰めた3変数のモデルで、決定的な方程式なのに長期予測ができないことを見出した。軌道は蝶の羽のような形の集合(ストレンジアトラクタ)の上を回り続け、2つの羽のどちらへ移るかは不規則に決まる。初期値のわずかな差が指数的に拡大するという性質は「バタフライ効果」と呼ばれ、カオス研究の出発点になった。

## 仕組み

状態 `(x, y, z)` に対して、

- `dx/dt = σ(y - x)`
- `dy/dt = x(ρ - z) - y`
- `dz/dt = xy - βz`

定番のパラメータは `σ=10`、`ρ=28`、`β=8/3`。数値積分には4次ルンゲ・クッタ法(RK4)がよく使われる。

1. 初期状態からRK4で少しずつ進める
2. 最初の過渡を捨てると、軌道はアトラクタに乗る
3. `x-z` 平面に射影すると、2つの羽の周りを回って不規則に跳び移る様子が見える

## 特性・トレードオフ

- **計算量**: 1ステップは定数時間で `O(n)`。RK4は1ステップに4回の微分評価
- **有界だが予測不能**: 軌道はアトラクタに閉じ込められるのに、初期値の誤差が指数的に拡大する
- **パラメータ依存性**: `ρ` が小さいと固定点に収束し、大きくするとカオスになる
- **使いどころ**: カオス理論の教材、数値積分の検証、非線形動力学の標準問題

## 使うときの注意

- 刻み幅が大きいと軌道がアトラクタから外れたり発散したりする。定番パラメータでは `dt=0.01` 程度が目安
- 長時間積分した軌道の各点は、丸め誤差の拡大により「真の軌道」とは一致しない。統計的性質を見るものと割り切る

## 実装例(RK4で積分して最終状態を返す)

```python
def lorenz_integrate(x: float, y: float, z: float, dt: float, steps: int) -> tuple[float, float, float]:
    sigma, rho, beta = 10.0, 28.0, 8.0 / 3.0

    def deriv(x: float, y: float, z: float) -> tuple[float, float, float]:
        return sigma * (y - x), x * (rho - z) - y, x * y - beta * z

    for _ in range(steps):
        k1 = deriv(x, y, z)
        k2 = deriv(x + dt / 2 * k1[0], y + dt / 2 * k1[1], z + dt / 2 * k1[2])
        k3 = deriv(x + dt / 2 * k2[0], y + dt / 2 * k2[1], z + dt / 2 * k2[2])
        k4 = deriv(x + dt * k3[0], y + dt * k3[1], z + dt * k3[2])
        x += dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0])
        y += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])
        z += dt / 6 * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2])
    return x, y, z
```

```typescript
function lorenzIntegrate(
  x0: number, y0: number, z0: number, dt: number, steps: number,
): [number, number, number] {
  const sigma = 10;
  const rho = 28;
  const beta = 8 / 3;
  const deriv = (x: number, y: number, z: number): [number, number, number] =>
    [sigma * (y - x), x * (rho - z) - y, x * y - beta * z];
  let x = x0;
  let y = y0;
  let z = z0;
  for (let i = 0; i < steps; i++) {
    const k1 = deriv(x, y, z);
    const k2 = deriv(x + (dt / 2) * k1[0], y + (dt / 2) * k1[1], z + (dt / 2) * k1[2]);
    const k3 = deriv(x + (dt / 2) * k2[0], y + (dt / 2) * k2[1], z + (dt / 2) * k2[2]);
    const k4 = deriv(x + dt * k3[0], y + dt * k3[1], z + dt * k3[2]);
    x += (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
    y += (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
    z += (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
  }
  return [x, y, z];
}
```

```cpp
#include <array>
using namespace std;

array<double, 3> lorenzIntegrate(double x, double y, double z, double dt, int steps) {
    const double sigma = 10.0, rho = 28.0, beta = 8.0 / 3.0;
    auto deriv = [&](double x, double y, double z) {
        return array<double, 3>{sigma * (y - x), x * (rho - z) - y, x * y - beta * z};
    };
    for (int i = 0; i < steps; i++) {
        auto k1 = deriv(x, y, z);
        auto k2 = deriv(x + dt / 2 * k1[0], y + dt / 2 * k1[1], z + dt / 2 * k1[2]);
        auto k3 = deriv(x + dt / 2 * k2[0], y + dt / 2 * k2[1], z + dt / 2 * k2[2]);
        auto k4 = deriv(x + dt * k3[0], y + dt * k3[1], z + dt * k3[2]);
        x += dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
        y += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
        z += dt / 6 * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
    }
    return {x, y, z};
}
```

```rust
fn lorenz_integrate(mut x: f64, mut y: f64, mut z: f64, dt: f64, steps: usize) -> (f64, f64, f64) {
    let (sigma, rho, beta) = (10.0, 28.0, 8.0 / 3.0);
    let deriv = |x: f64, y: f64, z: f64| (sigma * (y - x), x * (rho - z) - y, x * y - beta * z);
    for _ in 0..steps {
        let k1 = deriv(x, y, z);
        let k2 = deriv(x + dt / 2.0 * k1.0, y + dt / 2.0 * k1.1, z + dt / 2.0 * k1.2);
        let k3 = deriv(x + dt / 2.0 * k2.0, y + dt / 2.0 * k2.1, z + dt / 2.0 * k2.2);
        let k4 = deriv(x + dt * k3.0, y + dt * k3.1, z + dt * k3.2);
        x += dt / 6.0 * (k1.0 + 2.0 * k2.0 + 2.0 * k3.0 + k4.0);
        y += dt / 6.0 * (k1.1 + 2.0 * k2.1 + 2.0 * k3.1 + k4.1);
        z += dt / 6.0 * (k1.2 + 2.0 * k2.2 + 2.0 * k3.2 + k4.2);
    }
    (x, y, z)
}
```

```csharp
using System;

static (double, double, double) LorenzIntegrate(double x, double y, double z, double dt, int steps)
{
    const double sigma = 10.0, rho = 28.0, beta = 8.0 / 3.0;
    (double, double, double) Deriv(double x, double y, double z) =>
        (sigma * (y - x), x * (rho - z) - y, x * y - beta * z);
    for (int i = 0; i < steps; i++)
    {
        var k1 = Deriv(x, y, z);
        var k2 = Deriv(x + dt / 2 * k1.Item1, y + dt / 2 * k1.Item2, z + dt / 2 * k1.Item3);
        var k3 = Deriv(x + dt / 2 * k2.Item1, y + dt / 2 * k2.Item2, z + dt / 2 * k2.Item3);
        var k4 = Deriv(x + dt * k3.Item1, y + dt * k3.Item2, z + dt * k3.Item3);
        x += dt / 6 * (k1.Item1 + 2 * k2.Item1 + 2 * k3.Item1 + k4.Item1);
        y += dt / 6 * (k1.Item2 + 2 * k2.Item2 + 2 * k3.Item2 + k4.Item2);
        z += dt / 6 * (k1.Item3 + 2 * k2.Item3 + 2 * k3.Item3 + k4.Item3);
    }
    return (x, y, z);
}
```
