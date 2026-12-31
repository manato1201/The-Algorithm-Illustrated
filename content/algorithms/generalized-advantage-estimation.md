---
name: GAE(一般化アドバンテージ推定)
category: 強化学習
subcategory: 方策勾配法
complexity: O(歩数)
summary: 後ろから 1 回たどるだけで、1 歩先の予想から最後までの合計まで、すべての見方を重み付きで混ぜる。
---

## 概要

行動のよさを「1 歩先の予想」で測るとかたより、「最後までの合計」で測ると揺れが大きい。2015 年、シュルマンたちは、すべての歩数の見方を λ の割合で混ぜれば、後ろから足していくだけで計算できると示した。いまの方策勾配法の多くが、この計算を使っている。

## 仕組み

1. 各時刻の「ずれ」 δ = r + γV(次) − V(いま) を求める
2. 後ろから A = δ + γλA(次) と計算する
3. A が正なら、その行動を増やす

## 特性・トレードオフ

- **λ = 0**: 1 歩先だけを見る(かたよるが、揺れない)
- **λ = 1**: 最後まで全部を足す(かたよらないが、揺れる)

## 実装例

`gae([0,1,0,0,2,0,5],[1,1.5,1,1.5,3,3,4],0.9,0.8)` の結果は `[1.9796,2.2633,2.588,3.1083,2.6504,1.32,1]`(図と同じ入力)。

```python
def gae(r: list[int], v: list[float], gamma: float, lambda_: float) -> list[float]:
    n = len(r)
    out = [0.0] * n
    a = 0.0
    for t in range(n - 1, -1, -1):
        next_ = v[t + 1] if t + 1 < n else 0.0
        d = r[t] + gamma * next_ - v[t]
        a = d + gamma * lambda_ * a
        out[t] = a
    return out
```

```typescript
function gae(r: number[], v: number[], gamma: number, lambda: number): number[] {
  const n = r.length;
  const out = Array<number>(n).fill(0.0);
  let a = 0.0;
  for (let t = n - 1; t >= 0; t--) {
    const next = t + 1 < n ? v[t + 1] : 0.0;
    const d = r[t] + gamma * next - v[t];
    a = d + gamma * lambda * a;
    out[t] = a;
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<double> gae(const std::vector<int>& r, const std::vector<double>& v, double gamma, double lambda) {
    int n = (int)r.size();
    std::vector<double> out(n, 0.0);
    double a = 0.0;
    for (int t = n - 1; t >= 0; t--) {
        double next = t + 1 < n ? v[t + 1] : 0.0;
        double d = r[t] + gamma * next - v[t];
        a = d + gamma * lambda * a;
        out[t] = a;
    }
    return out;
}
```

```rust
fn gae(r: &[i32], v: &[f64], gamma: f64, lambda: f64) -> Vec<f64> {
    let n = r.len() as i32;
    let mut out = vec![0.0_f64; n as usize];
    let mut a: f64 = 0.0;
    for t in (0..=n - 1).rev() {
        let next = if t + 1 < n { v[(t + 1) as usize] } else { 0.0 };
        let d = r[t as usize] as f64 + gamma * next - v[t as usize];
        a = d + gamma * lambda * a;
        out[t as usize] = a;
    }
    out
}
```

```csharp
static List<double> Gae(List<int> r, List<double> v, double gamma, double lambda)
{
    int n = r.Count;
    List<double> @out = Enumerable.Repeat(0.0, n).ToList();
    double a = 0.0;
    for (int t = n - 1; t >= 0; t--)
    {
        double next = t + 1 < n ? v[t + 1] : 0.0;
        double d = r[t] + gamma * next - v[t];
        a = d + gamma * lambda * a;
        @out[t] = a;
    }
    return @out;
}
```
