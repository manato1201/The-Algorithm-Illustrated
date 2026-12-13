---
name: ロジスティック写像
category: 数値計算
subcategory: 数値積分・微分方程式
complexity: O(n)(nは反復回数)
summary: x←r·x(1−x) の反復だけで、固定点から周期倍化を経てカオスに至る道筋が現れる、決定論的カオスの入口。
---

## 概要

個体数の増減を表す簡単な模型として、来年の個体数が今年の個体数と「増えすぎると減る」効果で決まる式を考えると、`x ← r·x(1−x)` という1次元の写像になる。ところがこの単純な反復は、パラメータ `r` を大きくしていくと固定点から2周期、4周期と周期が倍々に増え、やがて不規則なカオスに至る。単純な決定論的規則から予測不可能な振る舞いが生まれることを示す、最も有名な例である。

## 仕組み

1. `x` を区間 `[0, 1]` の値として、`x ← r·x(1−x)` を繰り返す
2. `1 < r < 3` では固定点 `x* = 1 - 1/r` に収束する(`r ≦ 1` では0へ収束する。ただしx=0から出発した場合はそのまま0)
3. `r` が3を超えると固定点が不安定になり、2つの値を往復する2周期になる
4. さらに `r` を上げると周期が2倍ずつ増え(周期倍化)、約3.57で蓄積してカオス領域に入る
5. カオス領域の中にも、周期に戻る「窓」が点在する

カオス領域では、初期値のわずかな差が反復ごとに拡大し、長期の予測ができなくなる(初期値鋭敏性)。

## 特性・トレードオフ

- **計算量**: 1回の反復は定数時間で `O(n)`。分岐図は `r` の各値で反復して描く
- **周期倍化の普遍性**: 周期が倍になる `r` の間隔の比は、写像の詳細によらない普遍定数に近づくことが知られている
- **乱数への応用**: `r=4` の軌道は乱数らしく振る舞うが、統計的性質の保証は別途必要で、暗号用途には向かない
- **使いどころ**: カオス理論の教材、非線形動力学の入門、分岐図の描画

## 使うときの注意

- `r` が4を超えると、ほとんど全ての初期値で軌道が区間 `[0, 1]` の外へ逃げて発散する(区間内に留まり続ける例外的な初期値の集合も存在する)
- 浮動小数点の丸め誤差も初期値の差として拡大する。カオス領域の軌道は「真の軌道そのもの」ではなく統計的な性質を見るもの

## 実装例(反復して軌道の列を返す)

```python
def logistic_orbit(r: float, x0: float, n: int) -> list[float]:
    orbit = []
    x = x0
    for _ in range(n):
        x = r * x * (1.0 - x)
        orbit.append(x)
    return orbit
```

```typescript
function logisticOrbit(r: number, x0: number, n: number): number[] {
  const orbit: number[] = [];
  let x = x0;
  for (let i = 0; i < n; i++) {
    x = r * x * (1 - x);
    orbit.push(x);
  }
  return orbit;
}
```

```cpp
#include <vector>
using namespace std;

vector<double> logisticOrbit(double r, double x0, int n) {
    vector<double> orbit;
    double x = x0;
    for (int i = 0; i < n; i++) {
        x = r * x * (1.0 - x);
        orbit.push_back(x);
    }
    return orbit;
}
```

```rust
fn logistic_orbit(r: f64, x0: f64, n: usize) -> Vec<f64> {
    let mut orbit = Vec::with_capacity(n);
    let mut x = x0;
    for _ in 0..n {
        x = r * x * (1.0 - x);
        orbit.push(x);
    }
    orbit
}
```

```csharp
using System.Collections.Generic;

static List<double> LogisticOrbit(double r, double x0, int n)
{
    var orbit = new List<double>();
    double x = x0;
    for (int i = 0; i < n; i++)
    {
        x = r * x * (1.0 - x);
        orbit.Add(x);
    }
    return orbit;
}
```
