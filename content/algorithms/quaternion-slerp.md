---
name: 四元数の球面線形補間
category: 制御・ロボティクス
subcategory: 姿勢・軌道生成
complexity: O(1)
summary: 向きを 4 つの数で表し、球の上の最短の道に沿って、一定の速さで向きを変える。
---

## 概要

向きを 3 つの角度で表すと、途中で変な回り方をしたり、動けない角度ができたりする。1843 年にハミルトンが見つけた四元数を使えば、向きは球の上の点になる。1985 年、シューメイクは球の上の最短の道を等速で進む式を示し、アニメーションの標準になった。

## 仕組み

1. 2 つの向きの内積から、間の角度を求める
2. 内積が負なら、片方の符号を変えて近い方を通る
3. sin の割合で 2 つを混ぜる

## 特性・トレードオフ

- **ただの平均との違い**: まっすぐ混ぜると、途中で速くなってしまう
- **近いとき**: 角度がほぼ 0 なら、ふつうに混ぜて長さを直す

## 実装例

`slerp(0,150,8)` の結果は `[0,18.75,37.5,56.25,75,93.75,112.5,131.25,150]`(図と同じ入力)。

```python
import math

def slerp(from_: int, to: int, parts: int) -> list[float]:
    # z 軸のまわりの回転。四元数は (cos, sin) の 2 つだけが 0 でない
    a = [math.cos(from_ * math.pi / 360), math.sin(from_ * math.pi / 360)]
    b = [math.cos(to * math.pi / 360), math.sin(to * math.pi / 360)]
    dot = a[0] * b[0] + a[1] * b[1]
    if dot < 0:
        b = [-b[0], -b[1]]
        dot = -dot
    w = math.acos(dot)
    out: list[float] = []
    for k in range(parts + 1):
        t = k / parts
        p = math.sin((1 - t) * w) / math.sin(w)
        q = math.sin(t * w) / math.sin(w)
        c = p * a[0] + q * b[0]
        s = p * a[1] + q * b[1]
        out.append(2 * math.atan2(s, c) * 180 / math.pi)
    return out
```

```typescript
function slerp(from: number, to: number, parts: number): number[] {
  // z 軸のまわりの回転。四元数は (cos, sin) の 2 つだけが 0 でない
  const a: number[] = [Math.cos(from * Math.PI / 360), Math.sin(from * Math.PI / 360)];
  let b: number[] = [Math.cos(to * Math.PI / 360), Math.sin(to * Math.PI / 360)];
  let dot = a[0] * b[0] + a[1] * b[1];
  if (dot < 0) {
    b = [-b[0], -b[1]];
    dot = -dot;
  }
  const w = Math.acos(dot);
  const out: number[] = [];
  for (let k = 0; k <= parts; k++) {
    const t = k / parts;
    const p = Math.sin((1 - t) * w) / Math.sin(w);
    const q = Math.sin(t * w) / Math.sin(w);
    const c = p * a[0] + q * b[0];
    const s = p * a[1] + q * b[1];
    out.push(2 * Math.atan2(s, c) * 180 / Math.PI);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<double> slerp(int from, int to, int parts) {
    // z 軸のまわりの回転。四元数は (cos, sin) の 2 つだけが 0 でない
    std::vector<double> a = {std::cos(from * std::numbers::pi / 360), std::sin(from * std::numbers::pi / 360)};
    std::vector<double> b = {std::cos(to * std::numbers::pi / 360), std::sin(to * std::numbers::pi / 360)};
    double dot = a[0] * b[0] + a[1] * b[1];
    if (dot < 0) {
        b = std::vector<double>{-b[0], -b[1]};
        dot = -dot;
    }
    double w = std::acos(dot);
    std::vector<double> out;
    for (int k = 0; k <= parts; k++) {
        double t = (double)k / parts;
        double p = std::sin((1 - t) * w) / std::sin(w);
        double q = std::sin(t * w) / std::sin(w);
        double c = p * a[0] + q * b[0];
        double s = p * a[1] + q * b[1];
        out.push_back(2 * std::atan2(s, c) * 180 / std::numbers::pi);
    }
    return out;
}
```

```rust
fn slerp(from: i32, to: i32, parts: i32) -> Vec<f64> {
    // z 軸のまわりの回転。四元数は (cos, sin) の 2 つだけが 0 でない
    let a = vec![(from as f64 * std::f64::consts::PI / 360.0).cos(), (from as f64 * std::f64::consts::PI / 360.0).sin()];
    let mut b = vec![(to as f64 * std::f64::consts::PI / 360.0).cos(), (to as f64 * std::f64::consts::PI / 360.0).sin()];
    let mut dot = a[0] * b[0] + a[1] * b[1];
    if dot < 0.0 {
        b = vec![-b[0], -b[1]];
        dot = -dot;
    }
    let w = dot.acos();
    let mut out: Vec<f64> = vec![];
    for k in 0..=parts {
        let t = k as f64 / parts as f64;
        let p = ((1.0 - t) * w).sin() / w.sin();
        let q = (t * w).sin() / w.sin();
        let c = p * a[0] + q * b[0];
        let s = p * a[1] + q * b[1];
        out.push(2.0 * s.atan2(c) * 180.0 / std::f64::consts::PI);
    }
    out
}
```

```csharp
static List<double> Slerp(int from, int to, int parts)
{
    // z 軸のまわりの回転。四元数は (cos, sin) の 2 つだけが 0 でない
    var a = new List<double> { Math.Cos(from * Math.PI / 360), Math.Sin(from * Math.PI / 360) };
    var b = new List<double> { Math.Cos(to * Math.PI / 360), Math.Sin(to * Math.PI / 360) };
    double dot = a[0] * b[0] + a[1] * b[1];
    if (dot < 0)
    {
        b = new List<double> { -b[0], -b[1] };
        dot = -dot;
    }
    double w = Math.Acos(dot);
    var @out = new List<double>();
    for (int k = 0; k <= parts; k++)
    {
        double t = (double)k / parts;
        double p = Math.Sin((1 - t) * w) / Math.Sin(w);
        double q = Math.Sin(t * w) / Math.Sin(w);
        double c = p * a[0] + q * b[0];
        double s = p * a[1] + q * b[1];
        @out.Add(2 * Math.Atan2(s, c) * 180 / Math.PI);
    }
    return @out;
}
```
