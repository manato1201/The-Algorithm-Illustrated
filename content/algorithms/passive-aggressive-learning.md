---
name: 受け身で攻めの学習(PA 法)
category: 機械学習
subcategory: 教師あり学習
complexity: "1 件が O(特徴の数)"
summary: 余裕を持って正しければ何もせず、足りないときだけ、ちょうど足りるまで一気に直す、流れてくるデータ向けの学習。
---

## 概要

迷惑メールの判定のように、データが次々に流れてくる場面では、全部をためて学び直すのは大変だ。2006 年、クラマーたちは、パーセプトロンの「間違えたら少し直す」を、「この 1 件をちょうど満たす最も小さい直し方」に置きかえた。短い式 1 つで、直す量が自動で決まる。

## 仕組み

1. 点数 × 正解の向き が 1 以上なら、何もしない(受け身)
2. 足りなければ、足りない分 ÷ 特徴の長さ² だけ動かす(攻め)
3. 次の 1 件へ進む

## 特性・トレードオフ

- **長所**: 学ぶ速さの調整がいらない
- **弱点**: まちがった正解にも全力で合わせる。上限を付けて防ぐ

## 実装例

`passiveAggressive(18,5)` の結果は `[0.706,0.4627,-0.5032]`(図と同じ入力)。

```python
def passive_aggressive(n: int, seed: int) -> list[float]:
    w = [0.2, -1.0, 0.0]
    s = seed
    for t in range(n):
        s = s * 16807 % 2147483647
        x = s / 2147483647 * 6 - 3
        s = s * 16807 % 2147483647
        y = s / 2147483647 * 6 - 3
        label = 1.0 if x + y * 0.6 - 0.4 > 0 else -1.0
        x += label * 0.4
        y += label * 0.3
        got = label * (w[0] * x + w[1] * y + w[2])
        loss = max(0.0, 1 - got)
        if loss > 0:
            step = loss / (x * x + y * y + 1) * label
            w[0] += step * x
            w[1] += step * y
            w[2] += step
    return w
```

```typescript
function passiveAggressive(n: number, seed: number): number[] {
  const w = [0.2, -1.0, 0.0];
  let s = seed;
  for (let t = 0; t < n; t++) {
    s = (s * 16807) % 2147483647;
    let x = s / 2147483647 * 6 - 3;
    s = (s * 16807) % 2147483647;
    let y = s / 2147483647 * 6 - 3;
    const label = x + y * 0.6 - 0.4 > 0 ? 1.0 : -1.0;
    x += label * 0.4;
    y += label * 0.3;
    const got = label * (w[0] * x + w[1] * y + w[2]);
    const loss = Math.max(0.0, 1 - got);
    if (loss > 0) {
      const step = loss / (x * x + y * y + 1) * label;
      w[0] += step * x;
      w[1] += step * y;
      w[2] += step;
    }
  }
  return w;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<double> passiveAggressive(long long n, long long seed) {
    std::vector<double> w = {0.2, -1.0, 0.0};
    long long s = seed;
    for (long long t = 0; t < n; t++) {
        s = s * 16807 % 2147483647;
        double x = s / 2147483647.0 * 6 - 3;
        s = s * 16807 % 2147483647;
        double y = s / 2147483647.0 * 6 - 3;
        double label = x + y * 0.6 - 0.4 > 0 ? 1.0 : -1.0;
        x += label * 0.4;
        y += label * 0.3;
        double got = label * (w[0] * x + w[1] * y + w[2]);
        double loss = std::max<double>(0.0, 1 - got);
        if (loss > 0) {
            double step = loss / (x * x + y * y + 1) * label;
            w[0] += step * x;
            w[1] += step * y;
            w[2] += step;
        }
    }
    return w;
}
```

```rust
fn passive_aggressive(n: i64, seed: i64) -> Vec<f64> {
    let mut w = vec![0.2, -1.0, 0.0];
    let mut s = seed;
    for t in 0..n {
        s = s * 16807 % 2147483647;
        let mut x = s as f64 / 2147483647.0 * 6.0 - 3.0;
        s = s * 16807 % 2147483647;
        let mut y = s as f64 / 2147483647.0 * 6.0 - 3.0;
        let label = if x + y * 0.6 - 0.4 > 0.0 { 1.0 } else { -1.0 };
        x += label * 0.4;
        y += label * 0.3;
        let got = label * (w[0] * x + w[1] * y + w[2]);
        let loss = 0.0_f64.max(1.0 - got);
        if loss > 0.0 {
            let step = loss / (x * x + y * y + 1.0) * label;
            w[0] += step * x;
            w[1] += step * y;
            w[2] += step;
        }
    }
    w
}
```

```csharp
static List<double> PassiveAggressive(long n, long seed)
{
    var w = new List<double> { 0.2, -1.0, 0.0 };
    long s = seed;
    for (long t = 0; t < n; t++)
    {
        s = s * 16807 % 2147483647;
        double x = s / 2147483647.0 * 6 - 3;
        s = s * 16807 % 2147483647;
        double y = s / 2147483647.0 * 6 - 3;
        double label = x + y * 0.6 - 0.4 > 0 ? 1.0 : -1.0;
        x += label * 0.4;
        y += label * 0.3;
        double got = label * (w[0] * x + w[1] * y + w[2]);
        double loss = Math.Max(0.0, 1 - got);
        if (loss > 0)
        {
            double step = loss / (x * x + y * y + 1) * label;
            w[0] += step * x;
            w[1] += step * y;
            w[2] += step;
        }
    }
    return w;
}
```
