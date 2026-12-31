---
name: 行動の模倣(お手本のまね)
category: 強化学習
subcategory: 方策勾配法
complexity: "1 回が O(お手本の数)"
summary: 人の動きの記録を「場所 → 行動」の問題集とみなし、ふつうの教師あり学習でそのまま覚える。
---

## 概要

得の決め方が難しい運転では、上手な人をまねるのが早い。1989 年のアルビンは、運転手のハンドルの記録だけで道を走った。ただし、少しずれると記録にない場所に出て、ますますずれる。集めた後でずれた場所のお手本を足していく工夫が、のちに生まれた。

## 仕組み

1. 人の動きから、場所と行動の組を集める
2. 場所から行動を当てる式を、記録に合わせて直す
3. 学んだ式で動かしてみる

## 特性・トレードオフ

- **長所**: 得の決め方を考えなくてよい
- **弱点**: 記録にない場所へ出ると、どう動くか分からない

## 実装例

`clone([[-1,0.52],[-0.6,0.27],[-0.2,0.12],[0.1,-0.03],[0.5,-0.27],[0.9,-0.44],[1.1,-0.57]],30)` の結果は `[-0.5075,0.0009]`(図と同じ入力)。

```python
def clone(demo: list[list[float]], rounds: int) -> list[float]:
    a = 0.0
    b = 0.0
    n = len(demo)
    for t in range(rounds):
        ga = 0.0
        gb = 0.0
        err = 0.0
        for x, u in demo:
            d = a * x + b - u
            ga += 2 * d * x / n
            gb += 2 * d / n
            err += d * d / n
        a -= 0.35 * ga
        b -= 0.35 * gb
    return [a, b]
```

```typescript
function clone(demo: number[][], rounds: number): number[] {
  let a = 0.0;
  let b = 0.0;
  const n = demo.length;
  for (let t = 0; t < rounds; t++) {
    let ga = 0.0;
    let gb = 0.0;
    let err = 0.0;
    for (const [x, u] of demo) {
      const d = a * x + b - u;
      ga += 2 * d * x / n;
      gb += 2 * d / n;
      err += d * d / n;
    }
    a -= 0.35 * ga;
    b -= 0.35 * gb;
  }
  return [a, b];
}
```

```cpp
#include <vector>

std::vector<double> clone(const std::vector<std::vector<double>>& demo, int rounds) {
    double a = 0.0;
    double b = 0.0;
    int n = (int)demo.size();
    for (int t = 0; t < rounds; t++) {
        double ga = 0.0;
        double gb = 0.0;
        double err = 0.0;
        for (const auto& item : demo) {
            double x = item[0], u = item[1];
            double d = a * x + b - u;
            ga += 2 * d * x / n;
            gb += 2 * d / n;
            err += d * d / n;
        }
        a -= 0.35 * ga;
        b -= 0.35 * gb;
    }
    return std::vector<double>{a, b};
}
```

```rust
fn clone(demo: &[Vec<f64>], rounds: i32) -> Vec<f64> {
    let mut a: f64 = 0.0;
    let mut b: f64 = 0.0;
    let n = demo.len() as i32;
    for t in 0..rounds {
        let mut ga: f64 = 0.0;
        let mut gb: f64 = 0.0;
        let mut err: f64 = 0.0;
        for item in demo {
            let (x, u) = (item[0], item[1]);
            let d = a * x + b - u;
            ga += 2.0 * d * x / n as f64;
            gb += 2.0 * d / n as f64;
            err += d * d / n as f64;
        }
        a -= 0.35 * ga;
        b -= 0.35 * gb;
    }
    vec![a, b]
}
```

```csharp
static List<double> Clone(List<List<double>> demo, int rounds)
{
    double a = 0.0;
    double b = 0.0;
    int n = demo.Count;
    for (int t = 0; t < rounds; t++)
    {
        double ga = 0.0;
        double gb = 0.0;
        double err = 0.0;
        foreach (var item in demo)
        {
            double x = item[0], u = item[1];
            double d = a * x + b - u;
            ga += 2 * d * x / n;
            gb += 2 * d / n;
            err += d * d / n;
        }
        a -= 0.35 * ga;
        b -= 0.35 * gb;
    }
    return new List<double> { a, b };
}
```
