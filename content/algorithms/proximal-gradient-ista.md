---
name: 近接勾配法(ISTA)
category: 最適化・確率的手法
subcategory: 厳密最適化
complexity: O(1/ε)
summary: なめらかな部分は勾配で進み、絶対値の部分は「0 へ縮める」操作でまとめて処理する。
---

## 概要

いらない変数をちょうど 0 にしたいとき、絶対値の罰を足す。ところが絶対値は 0 で角ができ、ふつうの勾配では 0 の周りを行き来するだけで止まれない。罰の部分だけは「λ だけ 0 に近づけ、通りすぎるなら 0 にする」という正確な答えを使えばよい。

## 仕組み

1. なめらかな部分の勾配で、1 歩進む
2. 各変数を λ × 歩幅だけ 0 に近づける。符号が変わるなら 0
3. 変わらなくなるまでくり返す

## 特性・トレードオフ

- **結果**: いらない変数が、きっちり 0 になる
- **速い版**: 勢いをつける FISTA は O(1/√ε)
- **使いどころ**: Lasso、画像の復元

## 実装例

`ista([3,0.4,-2,0.2,1.5,-0.3],0.5,8)` の結果は `[2.4902,0,-1.4941,0,0.9961,0]`(図と同じ入力)。

```python
def ista(b: list[float], lam: float, rounds: int) -> list[float]:
    x = [0.0] * len(b)
    step = 0.5
    for k in range(rounds):
        for i in range(len(x)):
            x[i] -= step * (x[i] - b[i])
        for i in range(len(x)):
            cut = lam * step
            x[i] = x[i] - cut if x[i] > cut else x[i] + cut if x[i] < -cut else 0
    return x
```

```typescript
function ista(b: number[], lam: number, rounds: number): number[] {
  const x: number[] = Array<number>(b.length).fill(0.0);
  const step = 0.5;
  for (let k = 0; k < rounds; k++) {
    for (let i = 0; i < x.length; i++) {
      x[i] -= step * (x[i] - b[i]);
    }
    for (let i = 0; i < x.length; i++) {
      const cut = lam * step;
      x[i] = x[i] > cut ? x[i] - cut : x[i] < -cut ? x[i] + cut : 0;
    }
  }
  return x;
}
```

```cpp
#include <vector>

std::vector<double> ista(const std::vector<double>& b, double lam, int rounds) {
    std::vector<double> x((int)b.size(), 0.0);
    double step = 0.5;
    for (int k = 0; k < rounds; k++) {
        for (int i = 0; i < (int)x.size(); i++) {
            x[i] -= step * (x[i] - b[i]);
        }
        for (int i = 0; i < (int)x.size(); i++) {
            double cut = lam * step;
            x[i] = x[i] > cut ? x[i] - cut : x[i] < -cut ? x[i] + cut : 0.0;
        }
    }
    return x;
}
```

```rust
fn ista(b: &[f64], lam: f64, rounds: i32) -> Vec<f64> {
    let mut x = vec![0.0_f64; (b.len() as i32) as usize];
    let step = 0.5;
    for k in 0..rounds {
        for i in 0..x.len() as i32 {
            x[i as usize] -= step * (x[i as usize] - b[i as usize]);
        }
        for i in 0..x.len() as i32 {
            let cut = lam * step;
            x[i as usize] = if x[i as usize] > cut { x[i as usize] - cut } else { if x[i as usize] < -cut { x[i as usize] + cut } else { 0.0 } };
        }
    }
    x
}
```

```csharp
static List<double> Ista(List<double> b, double lam, int rounds)
{
    List<double> x = Enumerable.Repeat(0.0, b.Count).ToList();
    double step = 0.5;
    for (int k = 0; k < rounds; k++)
    {
        for (int i = 0; i < x.Count; i++)
        {
            x[i] -= step * (x[i] - b[i]);
        }
        for (int i = 0; i < x.Count; i++)
        {
            double cut = lam * step;
            x[i] = x[i] > cut ? x[i] - cut : x[i] < -cut ? x[i] + cut : 0.0;
        }
    }
    return x;
}
```
