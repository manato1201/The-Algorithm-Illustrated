---
name: FitzHugh–Nagumoモデル
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: O(n)(nは積分ステップ数)
summary: 神経の活動電位を、速い膜電位と遅い回復変数の2変数に削ぎ落とした模型。しきい値を超えると大きく一巡して戻る。
---

## 概要

神経細胞の活動電位は、刺激がしきい値を超えると大きく跳ね上がり、しばらく反応できない不応期を経て静止に戻る「全か無か」の現象である。詳細なイオンチャネルの模型は変数が多く扱いにくいため、FitzHughとNagumoはこれを、速く変化する膜電位 `u` と遅く変化する回復変数 `v` の2変数に削ぎ落とした。相平面でヌルクラインを描くと、興奮の一巡が幾何学的に理解できるのが強みである。

## 仕組み

`du/dt = u - u³/3 - v`、`dv/dt = ε(u + a - b·v)`(定番は `ε=0.08, a=0.7, b=0.8`)。

1. `u` ヌルクライン `v = u - u³/3` は3次曲線、`v` ヌルクライン `v = (u+a)/b` は直線で、交点が静止点
2. 小さな刺激では軌道はすぐ静止点に戻る
3. しきい値を超える刺激では、`u` が3次曲線の右枝まで大きく跳ぶ(興奮)
4. 遅い `v` が増えて軌道を左枝へ押し戻し、静止点に帰る。これが不応期にあたる

`ε` が小さいほど `u` と `v` の時間スケールが分離し、跳躍が鋭くなる。拡散項を加えて格子に広げると、興奮波や渦巻き波の模型になる。

## 特性・トレードオフ

- **計算量**: 1ステップ定数時間で `O(n)`。格子に広げた場合はセル数に比例
- **幾何学的な理解**: ヌルクラインと相平面で、しきい値・興奮・不応期が一目で分かる
- **パラメータの効果**: `a` などを変えると、静止・興奮・自発振動の regime が切り替わる
- **使いどころ**: 神経・心筋の興奮模型の教材、興奮性媒体の入門、非線形動力学の標準例

## 使うときの注意

- 変数は無次元化されており、実際の膜電位(mV)そのものではない。定量的な予測には詳細模型が要る
- `ε` が小さいと時間スケールの分離が強くなり、速い跳躍の区間を解像できない大きな刻みでは跳躍のタイミングがずれる

## 実装例(RK4で積分して最終状態を返す)

```python
def fitzhugh_nagumo(u: float, v: float, dt: float, steps: int) -> tuple[float, float]:
    eps, a, b = 0.08, 0.7, 0.8

    def deriv(u: float, v: float) -> tuple[float, float]:
        return u - u ** 3 / 3.0 - v, eps * (u + a - b * v)

    for _ in range(steps):
        k1 = deriv(u, v)
        k2 = deriv(u + dt / 2 * k1[0], v + dt / 2 * k1[1])
        k3 = deriv(u + dt / 2 * k2[0], v + dt / 2 * k2[1])
        k4 = deriv(u + dt * k3[0], v + dt * k3[1])
        u += dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0])
        v += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1])
    return u, v
```

```typescript
function fitzhughNagumo(u0: number, v0: number, dt: number, steps: number): [number, number] {
  const eps = 0.08;
  const a = 0.7;
  const b = 0.8;
  const deriv = (u: number, v: number): [number, number] =>
    [u - u ** 3 / 3 - v, eps * (u + a - b * v)];
  let u = u0;
  let v = v0;
  for (let i = 0; i < steps; i++) {
    const k1 = deriv(u, v);
    const k2 = deriv(u + (dt / 2) * k1[0], v + (dt / 2) * k1[1]);
    const k3 = deriv(u + (dt / 2) * k2[0], v + (dt / 2) * k2[1]);
    const k4 = deriv(u + dt * k3[0], v + dt * k3[1]);
    u += (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
    v += (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
  }
  return [u, v];
}
```

```cpp
#include <utility>
using namespace std;

pair<double, double> fitzhughNagumo(double u, double v, double dt, int steps) {
    const double eps = 0.08, a = 0.7, b = 0.8;
    auto deriv = [&](double u, double v) {
        return make_pair(u - u * u * u / 3.0 - v, eps * (u + a - b * v));
    };
    for (int i = 0; i < steps; i++) {
        auto k1 = deriv(u, v);
        auto k2 = deriv(u + dt / 2 * k1.first, v + dt / 2 * k1.second);
        auto k3 = deriv(u + dt / 2 * k2.first, v + dt / 2 * k2.second);
        auto k4 = deriv(u + dt * k3.first, v + dt * k3.second);
        u += dt / 6 * (k1.first + 2 * k2.first + 2 * k3.first + k4.first);
        v += dt / 6 * (k1.second + 2 * k2.second + 2 * k3.second + k4.second);
    }
    return {u, v};
}
```

```rust
fn fitzhugh_nagumo(mut u: f64, mut v: f64, dt: f64, steps: usize) -> (f64, f64) {
    let (eps, a, b) = (0.08, 0.7, 0.8);
    let deriv = |u: f64, v: f64| (u - u.powi(3) / 3.0 - v, eps * (u + a - b * v));
    for _ in 0..steps {
        let k1 = deriv(u, v);
        let k2 = deriv(u + dt / 2.0 * k1.0, v + dt / 2.0 * k1.1);
        let k3 = deriv(u + dt / 2.0 * k2.0, v + dt / 2.0 * k2.1);
        let k4 = deriv(u + dt * k3.0, v + dt * k3.1);
        u += dt / 6.0 * (k1.0 + 2.0 * k2.0 + 2.0 * k3.0 + k4.0);
        v += dt / 6.0 * (k1.1 + 2.0 * k2.1 + 2.0 * k3.1 + k4.1);
    }
    (u, v)
}
```

```csharp
using System;

static (double, double) FitzhughNagumo(double u, double v, double dt, int steps)
{
    const double eps = 0.08, a = 0.7, b = 0.8;
    (double, double) Deriv(double u, double v) =>
        (u - u * u * u / 3.0 - v, eps * (u + a - b * v));
    for (int i = 0; i < steps; i++)
    {
        var k1 = Deriv(u, v);
        var k2 = Deriv(u + dt / 2 * k1.Item1, v + dt / 2 * k1.Item2);
        var k3 = Deriv(u + dt / 2 * k2.Item1, v + dt / 2 * k2.Item2);
        var k4 = Deriv(u + dt * k3.Item1, v + dt * k3.Item2);
        u += dt / 6 * (k1.Item1 + 2 * k2.Item1 + 2 * k3.Item1 + k4.Item1);
        v += dt / 6 * (k1.Item2 + 2 * k2.Item2 + 2 * k3.Item2 + k4.Item2);
    }
    return (u, v);
}
```
