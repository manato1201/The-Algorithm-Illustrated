---
name: 温度つきソフトマックス
category: 自然言語処理
subcategory: 言語モデル・分散表現
complexity: O(語の種類)
summary: 点数を「温度」で割ってから確率に直す。温度が低いと決まった答えに、高いと変化のある答えになる。
---

## 概要

統計力学で、熱いほど粒がいろいろな状態を取ることを表す式が、19 世紀にボルツマンによって作られた。点数を確率に直すソフトマックスは、これと同じ形をしている。文章を作る AI でも、同じ点数の表のまま、温度を変えるだけで、堅い文と自由な文を作り分けられる。

## 仕組み

1. 点数を温度で割る
2. それぞれ e の何乗かを計算する
3. 合計で割って、確率にする

## 特性・トレードオフ

- **温度 → 0**: いちばん点の高い物だけが選ばれる
- **温度 → 大**: どれも同じ確率に近づく

## 実装例

`temperature([3,2,1.5,0.5,0],[0.2,0.5,1,1.5,3,10])` の結果は `[0.0648,0.8222,1.6701,1.9886,2.2313,2.3137]`(図と同じ入力)。

```python
import math

def temperature(score: list[float], temps: list[float]) -> list[float]:
    out: list[float] = []
    for t in temps:
        p: list[float] = []
        all = 0.0
        h = 0.0
        for v in score:
            p.append(math.exp(v / t))
            all += math.exp(v / t)
        for i in range(len(p)):
            p[i] /= all
            h -= p[i] * math.log2(p[i])
        out.append(h)
    return out
```

```typescript
function temperature(score: number[], temps: number[]): number[] {
  const out: number[] = [];
  for (const t of temps) {
    const p: number[] = [];
    let all = 0.0;
    let h = 0.0;
    for (const v of score) {
      p.push(Math.exp(v / t));
      all += Math.exp(v / t);
    }
    for (let i = 0; i < p.length; i++) {
      p[i] /= all;
      h -= p[i] * Math.log2(p[i]);
    }
    out.push(h);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> temperature(const std::vector<double>& score, const std::vector<double>& temps) {
    std::vector<double> out;
    for (double t : temps) {
        std::vector<double> p;
        double all = 0.0;
        double h = 0.0;
        for (double v : score) {
            p.push_back(std::exp(v / t));
            all += std::exp(v / t);
        }
        for (int i = 0; i < (int)p.size(); i++) {
            p[i] /= all;
            h -= p[i] * std::log2(p[i]);
        }
        out.push_back(h);
    }
    return out;
}
```

```rust
fn temperature(score: &[f64], temps: &[f64]) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    for &t in temps {
        let mut p: Vec<f64> = vec![];
        let mut all: f64 = 0.0;
        let mut h: f64 = 0.0;
        for &v in score {
            p.push((v / t).exp());
            all += (v / t).exp();
        }
        for i in 0..p.len() as i32 {
            p[i as usize] /= all;
            h -= p[i as usize] * p[i as usize].log2();
        }
        out.push(h);
    }
    out
}
```

```csharp
static List<double> Temperature(List<double> score, List<double> temps)
{
    var @out = new List<double>();
    foreach (double t in temps)
    {
        var p = new List<double>();
        double all = 0.0;
        double h = 0.0;
        foreach (double v in score)
        {
            p.Add(Math.Exp(v / t));
            all += Math.Exp(v / t);
        }
        for (int i = 0; i < p.Count; i++)
        {
            p[i] /= all;
            h -= p[i] * Math.Log2(p[i]);
        }
        @out.Add(h);
    }
    return @out;
}
```
