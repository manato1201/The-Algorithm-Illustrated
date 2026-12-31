---
name: パターンサーチ
category: 最適化・確率的手法
subcategory: 局所探索
complexity: 評価回数による
summary: いまの場所の上下左右を試し、よければ移り、だめなら歩幅を半分にする。
---

## 概要

1961 年、式の分からない装置の調整を計算機でするために考えられた。人がつまみを少し回して様子を見るのと同じ動きなので、とても分かりやすく、どんな関数にも使える。

## 仕組み

1. いまの場所から、決めた歩幅で上下左右を試す
2. よくなる場所があれば移る
3. どこもよくなければ、歩幅を半分にする

## 特性・トレードオフ

- **長所**: 微分も連続性もいらない
- **弱点**: 変数が増えると、試す回数が増える

## 実装例

`patternSearch([-5,4],4,0.4)` の結果は `[1,-2]`(図と同じ入力)。

```python
def pattern_search(start: list[int], first: float, stop: float) -> list[float]:
    x = start[0] + 0.0
    y = start[1] + 0.0
    step = first
    best = (x - 1) * (x - 1) + 2 * (y + 2) * (y + 2)
    while step >= stop:
        nx = x
        ny = y
        low = best
        for d in range(4):
            tx = x + (step if d == 0 else -step if d == 1 else 0)
            ty = y + (step if d == 2 else -step if d == 3 else 0)
            v = (tx - 1) * (tx - 1) + 2 * (ty + 2) * (ty + 2)
            if v < low:
                low = v
                nx = tx
                ny = ty
        moved = low < best
        if moved:
            x = nx
            y = ny
            best = low
        else:
            step /= 2
    return [x, y]
```

```typescript
function patternSearch(start: number[], first: number, stop: number): number[] {
  let x = start[0] + 0.0;
  let y = start[1] + 0.0;
  let step = first;
  let best = (x - 1) * (x - 1) + 2 * (y + 2) * (y + 2);
  while (step >= stop) {
    let nx = x;
    let ny = y;
    let low = best;
    for (let d = 0; d < 4; d++) {
      const tx = x + (d === 0 ? step : d === 1 ? -step : 0);
      const ty = y + (d === 2 ? step : d === 3 ? -step : 0);
      const v = (tx - 1) * (tx - 1) + 2 * (ty + 2) * (ty + 2);
      if (v < low) {
        low = v;
        nx = tx;
        ny = ty;
      }
    }
    const moved = low < best;
    if (moved) {
      x = nx;
      y = ny;
      best = low;
    } else {
      step /= 2;
    }
  }
  return [x, y];
}
```

```cpp
#include <vector>

std::vector<double> patternSearch(const std::vector<int>& start, double first, double stop) {
    double x = start[0] + 0.0;
    double y = start[1] + 0.0;
    double step = first;
    double best = (x - 1) * (x - 1) + 2 * (y + 2) * (y + 2);
    while (step >= stop) {
        double nx = x;
        double ny = y;
        double low = best;
        for (int d = 0; d < 4; d++) {
            double tx = x + (d == 0 ? step : d == 1 ? -step : 0.0);
            double ty = y + (d == 2 ? step : d == 3 ? -step : 0.0);
            double v = (tx - 1) * (tx - 1) + 2 * (ty + 2) * (ty + 2);
            if (v < low) {
                low = v;
                nx = tx;
                ny = ty;
            }
        }
        bool moved = low < best;
        if (moved) {
            x = nx;
            y = ny;
            best = low;
        } else {
            step /= 2.0;
        }
    }
    return std::vector<double>{x, y};
}
```

```rust
fn pattern_search(start: &[i32], first: f64, stop: f64) -> Vec<f64> {
    let mut x = start[0] as f64 + 0.0;
    let mut y = start[1] as f64 + 0.0;
    let mut step = first;
    let mut best = (x - 1.0) * (x - 1.0) + 2.0 * (y + 2.0) * (y + 2.0);
    while step >= stop {
        let mut nx = x;
        let mut ny = y;
        let mut low = best;
        for d in 0..4 {
            let tx = x + (if d == 0 { step } else { if d == 1 { -step } else { 0.0 } });
            let ty = y + (if d == 2 { step } else { if d == 3 { -step } else { 0.0 } });
            let v = (tx - 1.0) * (tx - 1.0) + 2.0 * (ty + 2.0) * (ty + 2.0);
            if v < low {
                low = v;
                nx = tx;
                ny = ty;
            }
        }
        let moved = low < best;
        if moved {
            x = nx;
            y = ny;
            best = low;
        } else {
            step /= 2.0;
        }
    }
    vec![x, y]
}
```

```csharp
static List<double> PatternSearch(List<int> start, double first, double stop)
{
    double x = start[0] + 0.0;
    double y = start[1] + 0.0;
    double step = first;
    double best = (x - 1) * (x - 1) + 2 * (y + 2) * (y + 2);
    while (step >= stop)
    {
        double nx = x;
        double ny = y;
        double low = best;
        for (int d = 0; d < 4; d++)
        {
            double tx = x + (d == 0 ? step : d == 1 ? -step : 0.0);
            double ty = y + (d == 2 ? step : d == 3 ? -step : 0.0);
            double v = (tx - 1) * (tx - 1) + 2 * (ty + 2) * (ty + 2);
            if (v < low)
            {
                low = v;
                nx = tx;
                ny = ty;
            }
        }
        bool moved = low < best;
        if (moved)
        {
            x = nx;
            y = ny;
            best = low;
        }
        else
        {
            step /= 2.0;
        }
    }
    return new List<double> { x, y };
}
```
