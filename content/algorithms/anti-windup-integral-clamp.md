---
name: アンチワインドアップ
category: 制御・ロボティクス
subcategory: フィードバック制御
complexity: "1 回が O(1)"
summary: 出せる力の限界に達している間は、ずれのため込みを止めて、行きすぎを防ぐ。
---

## 概要

PID 制御は、ずれを足し続けて残りを消す。ところがモーターの力には上限があり、限界に張り付いている間もため込みが続くと、目標に着いたあとも大きく行きすぎる。限界に達したらため込みを止めるだけの工夫が、実際の機械では欠かせない。

## 仕組み

1. ずれをためた分も入れて、出したい力を計算する
2. 上限を超えたら、上限に切り詰める
3. 切り詰めた間は、ずれをためない

## 特性・トレードオフ

- **別の方法**: 切り詰めた分だけ、ためた値を戻す(逆算法)
- **起こりやすい場面**: 目標が急に大きく変わったとき

## 実装例

`antiWindup(5,60)` の結果は `[[0.08,0.2352,0.4611,0.7534,1.1082,1.5217,1.9904,2.511,3.0803,3.6822,4.2837,4.8613,5.3989,5.8855,6.3145,6.6826,6.9887,7.2338,7.4201,7.5508,7.6301,7.66…`(図と同じ入力)。

```python
def run(goal: int, steps: int, stop: bool) -> list[float]:
    x = 0.0
    v = 0.0
    sum_ = 0.0
    out: list[float] = []
    for t in range(steps):
        e = goal - x
        want = 1.2 * e + 0.5 * sum_ - 1.5 * v
        u = max(-2.0, min(2.0, want))
        if not stop or want == u:
            sum_ += e * 0.2
        v += (u - 0.3 * v) * 0.2
        x += v * 0.2
        out.append(x)
    return out


def anti_windup(goal: int, steps: int) -> list[list[float]]:
    plain = run(goal, steps, False)
    good = run(goal, steps, True)
    return [plain, good]
```

```typescript
function run(goal: number, steps: number, stop: boolean): number[] {
  let x = 0.0;
  let v = 0.0;
  let sum = 0.0;
  const out: number[] = [];
  for (let t = 0; t < steps; t++) {
    const e = goal - x;
    const want = 1.2 * e + 0.5 * sum - 1.5 * v;
    const u = Math.max(-2.0, Math.min(2.0, want));
    if (!stop || want === u) {
      sum += e * 0.2;
    }
    v += (u - 0.3 * v) * 0.2;
    x += v * 0.2;
    out.push(x);
  }
  return out;
}

function antiWindup(goal: number, steps: number): number[][] {
  const plain = run(goal, steps, false);
  const good = run(goal, steps, true);
  return [plain, good];
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<double> run(int goal, int steps, bool stop) {
    double x = 0.0;
    double v = 0.0;
    double sum = 0.0;
    std::vector<double> out;
    for (int t = 0; t < steps; t++) {
        double e = goal - x;
        double want = 1.2 * e + 0.5 * sum - 1.5 * v;
        double u = std::max(-2.0, std::min(2.0, want));
        if (!stop || want == u) {
            sum += e * 0.2;
        }
        v += (u - 0.3 * v) * 0.2;
        x += v * 0.2;
        out.push_back(x);
    }
    return out;
}

std::vector<std::vector<double>> antiWindup(int goal, int steps) {
    std::vector<double> plain = run(goal, steps, false);
    std::vector<double> good = run(goal, steps, true);
    return std::vector<std::vector<double>>{plain, good};
}
```

```rust
fn run(goal: i32, steps: i32, stop: bool) -> Vec<f64> {
    let mut x: f64 = 0.0;
    let mut v: f64 = 0.0;
    let mut sum: f64 = 0.0;
    let mut out: Vec<f64> = vec![];
    for t in 0..steps {
        let e = goal as f64 - x;
        let want = 1.2 * e + 0.5 * sum - 1.5 * v;
        let u = (-2.0_f64).max(2.0_f64.min(want));
        if !stop || want == u {
            sum += e * 0.2;
        }
        v += (u - 0.3 * v) * 0.2;
        x += v * 0.2;
        out.push(x);
    }
    out
}

fn anti_windup(goal: i32, steps: i32) -> Vec<Vec<f64>> {
    let plain = run(goal, steps, false);
    let good = run(goal, steps, true);
    vec![plain.clone(), good.clone()]
}
```

```csharp
static List<double> Run(int goal, int steps, bool stop)
{
    double x = 0.0;
    double v = 0.0;
    double sum = 0.0;
    var @out = new List<double>();
    for (int t = 0; t < steps; t++)
    {
        double e = goal - x;
        double want = 1.2 * e + 0.5 * sum - 1.5 * v;
        double u = Math.Max(-2.0, Math.Min(2.0, want));
        if (!stop || want == u)
        {
            sum += e * 0.2;
        }
        v += (u - 0.3 * v) * 0.2;
        x += v * 0.2;
        @out.Add(x);
    }
    return @out;
}

static List<List<double>> AntiWindup(int goal, int steps)
{
    List<double> plain = Run(goal, steps, false);
    List<double> good = Run(goal, steps, true);
    return new List<List<double>> { plain, good };
}
```
