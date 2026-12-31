---
name: くし形フィルタ(こだまを重ねる)
category: 音響・信号処理
subcategory: 音響効果・DSP
complexity: O(サンプル数)
summary: 少し前の自分の出した音を弱めて足し戻す。同じ間隔のこだまが続き、周波数で見ると、くしの歯のような山が並ぶ。
---

## 概要

1961 年、ベル研究所のシュレーダーは、響きのない録音に、計算だけで部屋の響きを足す方法を考えた。その部品がこのフィルタで、何本かを並べて、人工の残響を作った。弦をはじいた音を作るカープラス・ストロング法も、同じ輪の中にふるいを 1 つ入れた物。

## 仕組み

1. 出す音 = 入ってきた音 + g × (D 個前に出した音)
2. 出した音を覚えておく
3. くり返す。g が 1 より小さければ、だんだん消える

## 特性・トレードオフ

- **周波数で見ると**: 1/D ごとに山が立ち、くしの形になる
- **間隔が短いと**: こだまではなく、金属のような音色に聞こえる

## 実装例

`comb([1,0,0,0.5,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],5,0.7)` の結果は `[1,0,0,0.5,0,0.7,0,0,0.35,0,0.49,0,0,0.245,0,0.343,0,0,0.1715,0]`(図と同じ入力)。

```python
def comb(x: list[float], d: int, g: float) -> list[float]:
    out: list[float] = []
    for i in range(len(x)):
        v = x[i]
        if i >= d:
            v += g * out[i - d]
        out.append(v)
    return out
```

```typescript
function comb(x: number[], d: number, g: number): number[] {
  const out: number[] = [];
  for (let i = 0; i < x.length; i++) {
    let v = x[i];
    if (i >= d) {
      v += g * out[i - d];
    }
    out.push(v);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<double> comb(const std::vector<double>& x, int d, double g) {
    std::vector<double> out;
    for (int i = 0; i < (int)x.size(); i++) {
        double v = x[i];
        if (i >= d) {
            v += g * out[i - d];
        }
        out.push_back(v);
    }
    return out;
}
```

```rust
fn comb(x: &[f64], d: i32, g: f64) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    for i in 0..x.len() as i32 {
        let mut v = x[i as usize];
        if i >= d {
            v += g * out[(i - d) as usize];
        }
        out.push(v);
    }
    out
}
```

```csharp
static List<double> Comb(List<double> x, int d, double g)
{
    var @out = new List<double>();
    for (int i = 0; i < x.Count; i++)
    {
        double v = x[i];
        if (i >= d)
        {
            v += g * @out[i - d];
        }
        @out.Add(v);
    }
    return @out;
}
```
