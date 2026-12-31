---
name: ネステロフの加速勾配法
category: 最適化・確率的手法
subcategory: 厳密最適化
complexity: O(1/√ε)
summary: 勢いで進んだ先の傾きを先に見てから曲がり、勾配降下法より速く底に着く。
---

## 概要

勢いをつけると速いが、通りすぎて戻るのに時間がかかる。「勢いで進んだら着く場所」の傾きを使えば、行きすぎる前にブレーキがかかる。1983 年に、勾配だけを使う方法の中でこれより本質的に速いものはないと示された。

## 仕組み

1. いまの勢いで進んだ、仮の場所を求める
2. 仮の場所の勾配で、次の場所を決める
3. 前の場所との差を、次の勢いにする

## 特性・トレードオフ

- **計算量**: 誤差が回数の 2 乗に反比例して減る(勾配降下法は 1 乗)
- **使いどころ**: 機械学習の最適化

## 実装例

`nesterov([-4,3],0.1,20)` の結果は `[0.0125,0]`(図と同じ入力)。

```python
def nesterov(start: list[int], rate: float, rounds: int) -> list[float]:
    # f(x, y) = x² ÷ 2 + 4y²。x の向きだけ、谷がゆるい
    x = start[0] + 0.0
    y = start[1] + 0.0
    px = x
    py = y
    for k in range(1, rounds + 1):
        m = (k - 1) / (k + 2)
        qx = x + m * (x - px)
        qy = y + m * (y - py)
        px = x
        py = y
        x = qx - rate * qx
        y = qy - rate * 8 * qy
    return [x, y]
```

```typescript
function nesterov(start: number[], rate: number, rounds: number): number[] {
  // f(x, y) = x² ÷ 2 + 4y²。x の向きだけ、谷がゆるい
  let x = start[0] + 0.0;
  let y = start[1] + 0.0;
  let px = x;
  let py = y;
  for (let k = 1; k <= rounds; k++) {
    const m = (k - 1) / (k + 2);
    const qx = x + m * (x - px);
    const qy = y + m * (y - py);
    px = x;
    py = y;
    x = qx - rate * qx;
    y = qy - rate * 8 * qy;
  }
  return [x, y];
}
```

```cpp
#include <vector>

std::vector<double> nesterov(const std::vector<int>& start, double rate, int rounds) {
    // f(x, y) = x² ÷ 2 + 4y²。x の向きだけ、谷がゆるい
    double x = start[0] + 0.0;
    double y = start[1] + 0.0;
    double px = x;
    double py = y;
    for (int k = 1; k <= rounds; k++) {
        double m = (double)(k - 1) / (k + 2);
        double qx = x + m * (x - px);
        double qy = y + m * (y - py);
        px = x;
        py = y;
        x = qx - rate * qx;
        y = qy - rate * 8 * qy;
    }
    return std::vector<double>{x, y};
}
```

```rust
fn nesterov(start: &[i32], rate: f64, rounds: i32) -> Vec<f64> {
    // f(x, y) = x² ÷ 2 + 4y²。x の向きだけ、谷がゆるい
    let mut x = start[0] as f64 + 0.0;
    let mut y = start[1] as f64 + 0.0;
    let mut px = x;
    let mut py = y;
    for k in 1..=rounds {
        let m = (k - 1) as f64 / (k + 2) as f64;
        let qx = x + m * (x - px);
        let qy = y + m * (y - py);
        px = x;
        py = y;
        x = qx - rate * qx;
        y = qy - rate * 8.0 * qy;
    }
    vec![x, y]
}
```

```csharp
static List<double> Nesterov(List<int> start, double rate, int rounds)
{
    // f(x, y) = x² ÷ 2 + 4y²。x の向きだけ、谷がゆるい
    double x = start[0] + 0.0;
    double y = start[1] + 0.0;
    double px = x;
    double py = y;
    for (int k = 1; k <= rounds; k++)
    {
        double m = (double)(k - 1) / (k + 2);
        double qx = x + m * (x - px);
        double qy = y + m * (y - py);
        px = x;
        py = y;
        x = qx - rate * qx;
        y = qy - rate * 8 * qy;
    }
    return new List<double> { x, y };
}
```
