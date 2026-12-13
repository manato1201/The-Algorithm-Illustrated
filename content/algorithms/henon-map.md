---
name: エノン写像
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: O(n)(nは反復回数)
summary: 2次元の写像の反復が、薄い帯状のフラクタル集合(ストレンジアトラクタ)に閉じ込められるカオスの代表例。
---

## 概要

ローレンツ系のような連続時間のカオスを、離散時間の写像で捉え直そうとして提案されたのがエノン写像である。`x ← 1 - a·x² + y`、`y ← b·x` という2次元の反復だけで、典型的な軌道は周期に落ち着かず、薄い帯を折り重ねたような集合の上に閉じ込められる(固定点や周期点自体は存在する)。この集合を拡大するとさらに細い帯に分かれるフラクタル構造を持ち、ストレンジアトラクタの典型例として知られる。

## 仕組み

1. 点 `(x, y)` から始めて `x' = 1 - a·x² + y`、`y' = b·x` を繰り返す(定番は `a=1.4`、`b=0.3`)
2. 最初の数百回は過渡として捨てる
3. その後の点はアトラクタの上に乗り、帯状の領域を行き来する
4. 1回の反復で面積は `|b|` 倍に縮む(散逸)ため、軌道は面積ゼロの集合に引き寄せられる

引き伸ばし(カオスの原因)と折り畳み(有界に保つ)が組み合わさることで、フラクタルな帯構造が生まれる。

## 特性・トレードオフ

- **計算量**: 1回の反復は定数時間で `O(n)`。アトラクタの描画は数万回の反復で十分
- **初期値鋭敏性**: 近い2点の距離が反復ごとに指数的に開くため、長期予測はできない
- **パラメータ依存性**: `a` を変えると周期軌道からカオスへ移る分岐が見られる
- **使いどころ**: カオス理論・フラクタルの教材、非線形動力学の数値実験

## 使うときの注意

- パラメータによっては軌道が無限遠へ逃げる。定番の `a=1.4, b=0.3` 以外を使う場合は有界性を確認すること
- 過渡を捨てずに描くと、アトラクタ外の点が混ざって形がぼやける

## 実装例(反復して点の列を返す)

```python
def henon_orbit(a: float, b: float, x0: float, y0: float, n: int) -> list[tuple[float, float]]:
    orbit = []
    x, y = x0, y0
    for _ in range(n):
        x, y = 1.0 - a * x * x + y, b * x
        orbit.append((x, y))
    return orbit
```

```typescript
function henonOrbit(a: number, b: number, x0: number, y0: number, n: number): [number, number][] {
  const orbit: [number, number][] = [];
  let x = x0;
  let y = y0;
  for (let i = 0; i < n; i++) {
    const nx = 1 - a * x * x + y;
    y = b * x;
    x = nx;
    orbit.push([x, y]);
  }
  return orbit;
}
```

```cpp
#include <utility>
#include <vector>
using namespace std;

vector<pair<double, double>> henonOrbit(double a, double b, double x0, double y0, int n) {
    vector<pair<double, double>> orbit;
    double x = x0, y = y0;
    for (int i = 0; i < n; i++) {
        double nx = 1.0 - a * x * x + y;
        y = b * x;
        x = nx;
        orbit.push_back({x, y});
    }
    return orbit;
}
```

```rust
fn henon_orbit(a: f64, b: f64, x0: f64, y0: f64, n: usize) -> Vec<(f64, f64)> {
    let mut orbit = Vec::with_capacity(n);
    let (mut x, mut y) = (x0, y0);
    for _ in 0..n {
        let nx = 1.0 - a * x * x + y;
        y = b * x;
        x = nx;
        orbit.push((x, y));
    }
    orbit
}
```

```csharp
using System.Collections.Generic;

static List<(double, double)> HenonOrbit(double a, double b, double x0, double y0, int n)
{
    var orbit = new List<(double, double)>();
    double x = x0, y = y0;
    for (int i = 0; i < n; i++)
    {
        double nx = 1.0 - a * x * x + y;
        y = b * x;
        x = nx;
        orbit.Add((x, y));
    }
    return orbit;
}
```
