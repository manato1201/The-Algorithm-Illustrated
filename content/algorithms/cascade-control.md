---
name: カスケード制御
category: 制御・ロボティクス
subcategory: フィードバック制御
complexity: "1 回が O(1)"
summary: 外側の制御が「出したい速さ」を決め、内側の制御がその速さを守る、二重の輪で素早く正確に動かす。
---

## 概要

位置だけを見て力を決めると、風や重さの変化に気づくのは、位置がずれたあとになる。内側に速さを守る輪を置けば、位置がずれる前に直せる。ドローンやロボットの関節、化学工場の温度など、ほとんどの機械がこの形で動いている。

## 仕組み

1. 外側: 位置のずれから、出したい速さを決める
2. 内側: 速さのずれから、力を決める
3. 内側を、外側の何倍も速くくり返す

## 特性・トレードオフ

- **長所**: 輪を 1 つずつ調整できる
- **条件**: 内側が外側より 3〜10 倍速いこと

## 実装例

`cascade(4,50,25)` の結果は `[[0.0897,0.3015,0.6011,0.9585,1.3481,1.7488,2.1437,2.5197,2.8674,3.1803,3.4546,3.6889,3.8834,4.0397,4.1604,4.2491,4.3093,4.3453,4.3609,4.36,4.3463,4.3…`(図と同じ入力)。

```python
def hold(goal: int, steps: int, wind: int, inner: bool) -> list[float]:
    x = 0.0
    v = 0.0
    out: list[float] = []
    for t in range(steps):
        push = -1.5 if t >= wind else 0.0
        want = 1.0 * (goal - x)
        # 内側の輪は、1 回の間に 5 回動く
        for k in range(5):
            u = 6.0 * (want - v) if inner else 1.0 * (goal - x) - 1.2 * v
            v += (u + push) * 0.04
            x += v * 0.04
        out.append(x)
    return out


def cascade(goal: int, steps: int, wind: int) -> list[list[float]]:
    one = hold(goal, steps, wind, False)
    two = hold(goal, steps, wind, True)
    return [one, two]
```

```typescript
function hold(goal: number, steps: number, wind: number, inner: boolean): number[] {
  let x = 0.0;
  let v = 0.0;
  const out: number[] = [];
  for (let t = 0; t < steps; t++) {
    const push = t >= wind ? -1.5 : 0.0;
    const want = 1.0 * (goal - x);
    // 内側の輪は、1 回の間に 5 回動く
    for (let k = 0; k < 5; k++) {
      const u = inner ? 6.0 * (want - v) : 1.0 * (goal - x) - 1.2 * v;
      v += (u + push) * 0.04;
      x += v * 0.04;
    }
    out.push(x);
  }
  return out;
}

function cascade(goal: number, steps: number, wind: number): number[][] {
  const one = hold(goal, steps, wind, false);
  const two = hold(goal, steps, wind, true);
  return [one, two];
}
```

```cpp
#include <vector>

std::vector<double> hold(int goal, int steps, int wind, bool inner) {
    double x = 0.0;
    double v = 0.0;
    std::vector<double> out;
    for (int t = 0; t < steps; t++) {
        double push = t >= wind ? -1.5 : 0.0;
        double want = 1.0 * (goal - x);
        // 内側の輪は、1 回の間に 5 回動く
        for (int k = 0; k < 5; k++) {
            double u = inner ? 6.0 * (want - v) : 1.0 * (goal - x) - 1.2 * v;
            v += (u + push) * 0.04;
            x += v * 0.04;
        }
        out.push_back(x);
    }
    return out;
}

std::vector<std::vector<double>> cascade(int goal, int steps, int wind) {
    std::vector<double> one = hold(goal, steps, wind, false);
    std::vector<double> two = hold(goal, steps, wind, true);
    return std::vector<std::vector<double>>{one, two};
}
```

```rust
fn hold(goal: i32, steps: i32, wind: i32, inner: bool) -> Vec<f64> {
    let mut x: f64 = 0.0;
    let mut v: f64 = 0.0;
    let mut out: Vec<f64> = vec![];
    for t in 0..steps {
        let push = if t >= wind { -1.5 } else { 0.0 };
        let want = 1.0 * (goal as f64 - x);
        // 内側の輪は、1 回の間に 5 回動く
        for k in 0..5 {
            let u = if inner { 6.0 * (want - v) } else { 1.0 * (goal as f64 - x) - 1.2 * v };
            v += (u + push) * 0.04;
            x += v * 0.04;
        }
        out.push(x);
    }
    out
}

fn cascade(goal: i32, steps: i32, wind: i32) -> Vec<Vec<f64>> {
    let one = hold(goal, steps, wind, false);
    let two = hold(goal, steps, wind, true);
    vec![one.clone(), two.clone()]
}
```

```csharp
static List<double> Hold(int goal, int steps, int wind, bool inner)
{
    double x = 0.0;
    double v = 0.0;
    var @out = new List<double>();
    for (int t = 0; t < steps; t++)
    {
        double push = t >= wind ? -1.5 : 0.0;
        double want = 1.0 * (goal - x);
        // 内側の輪は、1 回の間に 5 回動く
        for (int k = 0; k < 5; k++)
        {
            double u = inner ? 6.0 * (want - v) : 1.0 * (goal - x) - 1.2 * v;
            v += (u + push) * 0.04;
            x += v * 0.04;
        }
        @out.Add(x);
    }
    return @out;
}

static List<List<double>> Cascade(int goal, int steps, int wind)
{
    List<double> one = Hold(goal, steps, wind, false);
    List<double> two = Hold(goal, steps, wind, true);
    return new List<List<double>> { one, two };
}
```
