---
name: 楕円体法
category: 最適化・確率的手法
subcategory: 厳密最適化
complexity: O(次元² × 桁数) 回
summary: 答えのある場所を楕円で囲み、半分に切っては、その半分を包む小さな楕円に替えていく。
---

## 概要

1947 年からの単体法はふつう速いが、意地の悪い問題ではとても遅くなる。「線形計画は、いつでも速く解けるのか」という問いに、1979 年、ハチヤンが、この方法を使って「解ける」と答え、新聞にも載った。実際の計算では遅いが、理論の上での意味はとても大きい。

## 仕組み

1. 答えを含む大きな楕円から始める
2. 中心が条件を破っていれば、その条件の線で半分に切る
3. 残った半分を包む、いちばん小さい楕円を作る
4. 中心が条件を全部守ったら終わり

## 特性・トレードオフ

- **縮み方**: 1 回ごとに面積が決まった割合以下になる
- **その後**: 1984 年の内点法が、理論でも実際でも速い方法になった

## 実装例

`ellipsoid([[1,1,1.4],[-1,0.2,-0.55],[0.3,-1,-0.45]])` の結果は `[0.6877,0.6773]`(図と同じ入力)。

```python
import math

def ellipsoid(cons: list[list[float]]) -> list[float]:
    # a x + b y ≤ c を全部守る点を探す。P は楕円の形
    x = 0.0
    y = 0.0
    p = 4.0
    q = 0.0
    r = 4.0
    for t in range(60):
        bad = -1
        for k in range(len(cons)):
            if cons[k][0] * x + cons[k][1] * y > cons[k][2]:
                bad = k
                break
        if bad < 0:
            break
        a = cons[bad][0]
        b = cons[bad][1]
        u = p * a + q * b
        v = q * a + r * b
        len_ = math.sqrt(a * u + b * v)
        # 2 次元のときの、半分を包む最小の楕円
        x -= u / len_ / 3
        y -= v / len_ / 3
        k = 4.0 / 3
        w = 2.0 / 3
        p = k * (p - w * u * u / (len_ * len_))
        q = k * (q - w * u * v / (len_ * len_))
        r = k * (r - w * v * v / (len_ * len_))
    return [x, y]
```

```typescript
function ellipsoid(cons: number[][]): number[] {
  // a x + b y ≤ c を全部守る点を探す。P は楕円の形
  let x = 0.0;
  let y = 0.0;
  let p = 4.0;
  let q = 0.0;
  let r = 4.0;
  for (let t = 0; t < 60; t++) {
    let bad = -1;
    for (let k = 0; k < cons.length; k++) {
      if (cons[k][0] * x + cons[k][1] * y > cons[k][2]) {
        bad = k;
        break;
      }
    }
    if (bad < 0) {
      break;
    }
    const a = cons[bad][0];
    const b = cons[bad][1];
    const u = p * a + q * b;
    const v = q * a + r * b;
    const len = Math.sqrt(a * u + b * v);
    // 2 次元のときの、半分を包む最小の楕円
    x -= u / len / 3;
    y -= v / len / 3;
    const k = 4.0 / 3;
    const w = 2.0 / 3;
    p = k * (p - w * u * u / (len * len));
    q = k * (q - w * u * v / (len * len));
    r = k * (r - w * v * v / (len * len));
  }
  return [x, y];
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> ellipsoid(const std::vector<std::vector<double>>& cons) {
    // a x + b y ≤ c を全部守る点を探す。P は楕円の形
    double x = 0.0;
    double y = 0.0;
    double p = 4.0;
    double q = 0.0;
    double r = 4.0;
    for (int t = 0; t < 60; t++) {
        int bad = -1;
        for (int k = 0; k < (int)cons.size(); k++) {
            if (cons[k][0] * x + cons[k][1] * y > cons[k][2]) {
                bad = k;
                break;
            }
        }
        if (bad < 0) {
            break;
        }
        double a = cons[bad][0];
        double b = cons[bad][1];
        double u = p * a + q * b;
        double v = q * a + r * b;
        double len = std::sqrt(a * u + b * v);
        // 2 次元のときの、半分を包む最小の楕円
        x -= u / len / 3;
        y -= v / len / 3;
        double k = 4.0 / 3;
        double w = 2.0 / 3;
        p = k * (p - w * u * u / (len * len));
        q = k * (q - w * u * v / (len * len));
        r = k * (r - w * v * v / (len * len));
    }
    return std::vector<double>{x, y};
}
```

```rust
fn ellipsoid(cons: &[Vec<f64>]) -> Vec<f64> {
    // a x + b y ≤ c を全部守る点を探す。P は楕円の形
    let mut x: f64 = 0.0;
    let mut y: f64 = 0.0;
    let mut p: f64 = 4.0;
    let mut q: f64 = 0.0;
    let mut r: f64 = 4.0;
    for t in 0..60 {
        let mut bad: i32 = -1;
        for k in 0..cons.len() as i32 {
            if cons[k as usize][0] * x + cons[k as usize][1] * y > cons[k as usize][2] {
                bad = k;
                break;
            }
        }
        if bad < 0 {
            break;
        }
        let a = cons[bad as usize][0];
        let b = cons[bad as usize][1];
        let u = p * a + q * b;
        let v = q * a + r * b;
        let len = (a * u + b * v).sqrt();
        // 2 次元のときの、半分を包む最小の楕円
        x -= u / len / 3.0;
        y -= v / len / 3.0;
        let mut k = 4.0 / 3.0;
        let w = 2.0 / 3.0;
        p = k * (p - w * u * u / (len * len));
        q = k * (q - w * u * v / (len * len));
        r = k * (r - w * v * v / (len * len));
    }
    vec![x, y]
}
```

```csharp
static List<double> Ellipsoid(List<List<double>> cons)
{
    // a x + b y ≤ c を全部守る点を探す。P は楕円の形
    double x = 0.0;
    double y = 0.0;
    double p = 4.0;
    double q = 0.0;
    double r = 4.0;
    for (int t = 0; t < 60; t++)
    {
        int bad = -1;
        for (int k2 = 0; k2 < cons.Count; k2++)
        {
            if (cons[k2][0] * x + cons[k2][1] * y > cons[k2][2])
            {
                bad = k2;
                break;
            }
        }
        if (bad < 0)
        {
            break;
        }
        double a = cons[bad][0];
        double b = cons[bad][1];
        double u = p * a + q * b;
        double v = q * a + r * b;
        double len = Math.Sqrt(a * u + b * v);
        // 2 次元のときの、半分を包む最小の楕円
        x -= u / len / 3;
        y -= v / len / 3;
        double k = 4.0 / 3;
        double w = 2.0 / 3;
        p = k * (p - w * u * u / (len * len));
        q = k * (q - w * u * v / (len * len));
        r = k * (r - w * v * v / (len * len));
    }
    return new List<double> { x, y };
}
```
