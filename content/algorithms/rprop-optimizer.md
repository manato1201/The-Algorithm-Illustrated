---
name: RProp(向きだけを使う学習)
category: 機械学習
subcategory: 最適化基礎
complexity: "1 回が O(値の数)"
summary: 傾きの大きさは無視して符号だけを見る。同じ向きが続けば歩幅を広げ、反対になれば縮める。
---

## 概要

傾きの大きさは、場所によって何万倍も違い、1 つの歩幅では合わせられない。1993 年、リードミラーとブラウンは、大きさをすっぱり捨てて符号だけを使い、値ごとに歩幅を育てる方法を出した。この考えを、少しずつのデータでも使えるようにしたのが RMSProp である。

## 仕組み

1. 傾きの符号が前と同じなら、歩幅を 1.2 倍にする
2. 反対になったら、谷を越えたので歩幅を半分にする
3. 符号の向きと反対へ、歩幅の分だけ動く

## 特性・トレードオフ

- **長所**: 縦と横で傾きの大きさが違っても、同じように進む
- **弱点**: 少しずつのデータで揺れる傾きには向かない

## 実装例

`rprop(-3.5,2.6,26)` の結果は `[-0.0007,-0.0006]`(図と同じ入力)。

```python
def rprop(x0: float, y0: float, steps: int) -> list[float]:
    # 縦が横の 30 倍も急な谷: x² + 30y²
    p = [x0, y0]
    step = [0.3, 0.3]
    old = [0.0, 0.0]
    for t in range(1, steps + 1):
        g = [2 * p[0], 60 * p[1]]
        for k in range(2):
            if g[k] * old[k] > 0:
                step[k] = min(1.5, step[k] * 1.2)
            elif g[k] * old[k] < 0:
                step[k] *= 0.5
            p[k] -= ((g[k] > 0) - (g[k] < 0)) * step[k]
            old[k] = g[k]
    return p
```

```typescript
function rprop(x0: number, y0: number, steps: number): number[] {
  // 縦が横の 30 倍も急な谷: x² + 30y²
  const p = [x0, y0];
  const step = [0.3, 0.3];
  const old = [0.0, 0.0];
  for (let t = 1; t <= steps; t++) {
    const g = [2 * p[0], 60 * p[1]];
    for (let k = 0; k < 2; k++) {
      if (g[k] * old[k] > 0) {
        step[k] = Math.min(1.5, step[k] * 1.2);
      } else if (g[k] * old[k] < 0) {
        step[k] *= 0.5;
      }
      p[k] -= Math.sign(g[k]) * step[k];
      old[k] = g[k];
    }
  }
  return p;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<double> rprop(double x0, double y0_, int steps) {
    // 縦が横の 30 倍も急な谷: x² + 30y²
    std::vector<double> p = {x0, y0_};
    std::vector<double> step = {0.3, 0.3};
    std::vector<double> old = {0.0, 0.0};
    for (int t = 1; t <= steps; t++) {
        std::vector<double> g = {2 * p[0], 60 * p[1]};
        for (int k = 0; k < 2; k++) {
            if (g[k] * old[k] > 0) {
                step[k] = std::min(1.5, step[k] * 1.2);
            } else if (g[k] * old[k] < 0) {
                step[k] *= 0.5;
            }
            p[k] -= ((g[k] > 0) - (g[k] < 0)) * step[k];
            old[k] = g[k];
        }
    }
    return p;
}
```

```rust
fn sign(x: f64) -> i32 {
    (x > 0.0) as i32 - (x < 0.0) as i32
}

fn rprop(x0: f64, y0: f64, steps: i32) -> Vec<f64> {
    // 縦が横の 30 倍も急な谷: x² + 30y²
    let mut p = vec![x0, y0];
    let mut step = vec![0.3, 0.3];
    let mut old = vec![0.0, 0.0];
    for t in 1..=steps {
        let g = vec![2.0 * p[0], 60.0 * p[1]];
        for k in 0..2 {
            if g[k as usize] * old[k as usize] > 0.0 {
                step[k as usize] = 1.5_f64.min(step[k as usize] * 1.2);
            } else if g[k as usize] * old[k as usize] < 0.0 {
                step[k as usize] *= 0.5;
            }
            p[k as usize] -= sign(g[k as usize]) as f64 * step[k as usize];
            old[k as usize] = g[k as usize];
        }
    }
    p
}
```

```csharp
static List<double> Rprop(double x0, double y0, int steps)
{
    // 縦が横の 30 倍も急な谷: x² + 30y²
    var p = new List<double> { x0, y0 };
    var step = new List<double> { 0.3, 0.3 };
    var old = new List<double> { 0.0, 0.0 };
    for (int t = 1; t <= steps; t++)
    {
        var g = new List<double> { 2 * p[0], 60 * p[1] };
        for (int k = 0; k < 2; k++)
        {
            if (g[k] * old[k] > 0)
            {
                step[k] = Math.Min(1.5, step[k] * 1.2);
            }
            else if (g[k] * old[k] < 0)
            {
                step[k] *= 0.5;
            }
            p[k] -= Math.Sign(g[k]) * step[k];
            old[k] = g[k];
        }
    }
    return p;
}
```
