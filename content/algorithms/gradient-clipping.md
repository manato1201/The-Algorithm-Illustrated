---
name: 勾配クリッピング
category: 機械学習
subcategory: 最適化基礎
complexity: O(変数の数)
summary: 勾配が大きすぎるとき、向きはそのままで長さだけを縮める。
---

## 概要

損失の地形には、急な崖がある。崖に当たると勾配がとても大きくなり、1 歩で遠くまで飛ばされて、それまでの学習が消える。長さに上限を付けるだけで、向きを変えずに防げる。文章を扱う再帰型のネットワークで、特に大切になった(2012 年)。

## 仕組み

1. 全部の勾配の長さ(2 乗の合計の平方根)を求める
2. 上限を超えていたら、上限 ÷ 長さ を全部に掛ける
3. 縮めた勾配で重みを動かす

## 特性・トレードオフ

- **長所**: 向きが変わらない(1 つずつ切り詰めると変わる)
- **決めるもの**: 上限の値。1.0 がよく使われる

## 実装例

`clipAll([[1,0.5],[3,4],[-6,2],[0.4,-0.8],[-2,-5]],2)` の結果は `[[1,0.5],[1.2,1.6],[-1.8974,0.6325],[0.4,-0.8],[-0.7428,-1.857]]`(図と同じ入力)。

```python
import math

def clip_all(grads: list[list[float]], limit: int) -> list[list[float]]:
    out: list[list[float]] = []
    for g in grads:
        len_ = 0.0
        for v in g:
            len_ += v * v
        len_ = math.sqrt(len_)
        rate = limit / len_ if len_ > limit else 1.0
        out.append([g[0] * rate, g[1] * rate])
    return out
```

```typescript
function clipAll(grads: number[][], limit: number): number[][] {
  const out: number[][] = [];
  for (const g of grads) {
    let len = 0.0;
    for (const v of g) {
      len += v * v;
    }
    len = Math.sqrt(len);
    const rate = len > limit ? limit / len : 1.0;
    out.push([g[0] * rate, g[1] * rate]);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<std::vector<double>> clipAll(const std::vector<std::vector<double>>& grads, int limit) {
    std::vector<std::vector<double>> out;
    for (const std::vector<double>& g : grads) {
        double len = 0.0;
        for (double v : g) {
            len += v * v;
        }
        len = std::sqrt(len);
        double rate = len > limit ? limit / len : 1.0;
        out.push_back(std::vector<double>{g[0] * rate, g[1] * rate});
    }
    return out;
}
```

```rust
fn clip_all(grads: &[Vec<f64>], limit: i32) -> Vec<Vec<f64>> {
    let mut out: Vec<Vec<f64>> = vec![];
    for g in grads {
        let mut len: f64 = 0.0;
        for &v in g {
            len += v * v;
        }
        len = len.sqrt();
        let rate = if len > limit as f64 { limit as f64 / len } else { 1.0 };
        out.push(vec![g[0] * rate, g[1] * rate]);
    }
    out
}
```

```csharp
static List<List<double>> ClipAll(List<List<double>> grads, int limit)
{
    var @out = new List<List<double>>();
    foreach (List<double> g in grads)
    {
        double len = 0.0;
        foreach (double v in g)
        {
            len += v * v;
        }
        len = Math.Sqrt(len);
        double rate = len > limit ? limit / len : 1.0;
        @out.Add(new List<double> { g[0] * rate, g[1] * rate });
    }
    return @out;
}
```
