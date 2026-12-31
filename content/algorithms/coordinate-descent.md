---
name: 座標降下法
category: 最適化・確率的手法
subcategory: 厳密最適化
complexity: "1 回が O(変数の数)"
summary: 変数を 1 つずつ順番に、ほかを止めたまま最もよい値へ動かす。
---

## 概要

たくさんの変数を同時に動かす向きを決めるには、勾配や行列の計算がいる。1 つだけ動かすなら、ただの 2 次式の頂点を求めるだけで済むことが多い。単純だが、Lasso 回帰などでは今も最速の方法の 1 つ。

## 仕組み

1. 動かす変数を 1 つ選ぶ
2. ほかを止めて、その変数だけの最小の場所へ移る
3. 次の変数へ。変わらなくなるまでくり返す

## 特性・トレードオフ

- **長所**: 学習率がいらない
- **弱点**: 谷が斜めだと、階段のように細かく進む

## 実装例

`coordinateDescent([-4,4],8)` の結果は `[0.9609,-0.9805]`(図と同じ入力)。

```python
def coordinate_descent(start: list[int], rounds: int) -> list[float]:
    # f(x, y) = x² + xy + y² − x + y を最小にする
    x = start[0] + 0.0
    y = start[1] + 0.0
    for k in range(rounds):
        if k % 2 == 0:
            x = (1 - y) / 2
        else:
            y = (-1 - x) / 2
    return [x, y]
```

```typescript
function coordinateDescent(start: number[], rounds: number): number[] {
  // f(x, y) = x² + xy + y² − x + y を最小にする
  let x = start[0] + 0.0;
  let y = start[1] + 0.0;
  for (let k = 0; k < rounds; k++) {
    if (k % 2 === 0) {
      x = (1 - y) / 2;
    } else {
      y = (-1 - x) / 2;
    }
  }
  return [x, y];
}
```

```cpp
#include <vector>

std::vector<double> coordinateDescent(const std::vector<int>& start, int rounds) {
    // f(x, y) = x² + xy + y² − x + y を最小にする
    double x = start[0] + 0.0;
    double y = start[1] + 0.0;
    for (int k = 0; k < rounds; k++) {
        if (k % 2 == 0) {
            x = (1 - y) / 2;
        } else {
            y = (-1 - x) / 2;
        }
    }
    return std::vector<double>{x, y};
}
```

```rust
fn coordinate_descent(start: &[i32], rounds: i32) -> Vec<f64> {
    // f(x, y) = x² + xy + y² − x + y を最小にする
    let mut x = start[0] as f64 + 0.0;
    let mut y = start[1] as f64 + 0.0;
    for k in 0..rounds {
        if k % 2 == 0 {
            x = (1.0 - y) / 2.0;
        } else {
            y = (-1.0 - x) / 2.0;
        }
    }
    vec![x, y]
}
```

```csharp
static List<double> CoordinateDescent(List<int> start, int rounds)
{
    // f(x, y) = x² + xy + y² − x + y を最小にする
    double x = start[0] + 0.0;
    double y = start[1] + 0.0;
    for (int k = 0; k < rounds; k++)
    {
        if (k % 2 == 0)
        {
            x = (1 - y) / 2;
        }
        else
        {
            y = (-1 - x) / 2;
        }
    }
    return new List<double> { x, y };
}
```
