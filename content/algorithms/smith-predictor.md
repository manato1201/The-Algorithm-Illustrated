---
name: スミス予測器
category: 制御・ロボティクス
subcategory: フィードバック制御
complexity: "1 回が O(1)"
summary: 動かしてから効くまでに時間がかかる相手を、頭の中の模型で先に見て、揺れずに合わせる。
---

## 概要

長い管の先でシャワーの温度を変えるように、効くまでに時間がかかる相手は、待ちきれずに動かしすぎて揺れてしまう。1957 年、スミスは「遅れのない模型」を手元に持ち、その答えを見ながら動かせばよいと示した。模型とのずれだけを、本物から直す。

## 仕組み

1. 手元の模型(遅れなし)と、本物(遅れあり)の両方に同じ力を加える
2. 模型の今の値と、「本物 − 遅らせた模型」のずれを足して、今の値とみなす
3. それを見て、次の力を決める

## 特性・トレードオフ

- **条件**: 遅れの長さと、相手の動き方がおおよそ分かっていること
- **使いどころ**: 化学工場、遠くの機械、通信の遅れるゲーム

## 実装例

`smithPredictor(1,80,6)` の結果は `[[0,0,0,0,0,0,0.1944,0.3799,0.5575,0.7282,0.8928,1.0521,1.2066,1.3192,1.3939,1.434,1.4424,1.4218,1.3742,1.3016,1.2127,1.1155,1.0164,0.9214,0.8354,0.76…`(図と同じ入力)。

```python
def delayed(goal: int, steps: int, delay: int, predict: bool) -> list[float]:
    x = 0.0
    model = 0.0
    sum_ = 0.0
    force = [0.0] * delay
    old = [0.0] * delay
    out: list[float] = []
    for t in range(steps):
        seen = model + (x - old[0]) if predict else x
        e = goal - seen
        sum_ += e * 0.12
        u = 1.5 * e + sum_
        old.append(model)
        old.pop(0)
        model += 0.12 * (u - model)
        force.append(u)
        late = force.pop(0)
        x += 0.12 * (late - x)
        out.append(x)
    return out


def smith_predictor(goal: int, steps: int, delay: int) -> list[list[float]]:
    a = delayed(goal, steps, delay, False)
    b = delayed(goal, steps, delay, True)
    return [a, b]
```

```typescript
function delayed(goal: number, steps: number, delay: number, predict: boolean): number[] {
  let x = 0.0;
  let model = 0.0;
  let sum = 0.0;
  const force = Array<number>(delay).fill(0.0);
  const old = Array<number>(delay).fill(0.0);
  const out: number[] = [];
  for (let t = 0; t < steps; t++) {
    const seen = predict ? model + (x - old[0]) : x;
    const e = goal - seen;
    sum += e * 0.12;
    const u = 1.5 * e + sum;
    old.push(model);
    old.shift()!;
    model += 0.12 * (u - model);
    force.push(u);
    const late = force.shift()!;
    x += 0.12 * (late - x);
    out.push(x);
  }
  return out;
}

function smithPredictor(goal: number, steps: number, delay: number): number[][] {
  const a = delayed(goal, steps, delay, false);
  const b = delayed(goal, steps, delay, true);
  return [a, b];
}
```

```cpp
#include <vector>

std::vector<double> delayed(int goal, int steps, int delay, bool predict) {
    double x = 0.0;
    double model = 0.0;
    double sum = 0.0;
    std::vector<double> force(delay, 0.0);
    std::vector<double> old(delay, 0.0);
    std::vector<double> out;
    for (int t = 0; t < steps; t++) {
        double seen = predict ? model + (x - old[0]) : x;
        double e = goal - seen;
        sum += e * 0.12;
        double u = 1.5 * e + sum;
        old.push_back(model);
        old.erase(old.begin());
        model += 0.12 * (u - model);
        force.push_back(u);
        double late = force.front();
        force.erase(force.begin());
        x += 0.12 * (late - x);
        out.push_back(x);
    }
    return out;
}

std::vector<std::vector<double>> smithPredictor(int goal, int steps, int delay) {
    std::vector<double> a = delayed(goal, steps, delay, false);
    std::vector<double> b = delayed(goal, steps, delay, true);
    return std::vector<std::vector<double>>{a, b};
}
```

```rust
fn delayed(goal: i32, steps: i32, delay: i32, predict: bool) -> Vec<f64> {
    let mut x: f64 = 0.0;
    let mut model: f64 = 0.0;
    let mut sum: f64 = 0.0;
    let mut force = vec![0.0_f64; delay as usize];
    let mut old = vec![0.0_f64; delay as usize];
    let mut out: Vec<f64> = vec![];
    for t in 0..steps {
        let seen = if predict { model + (x - old[0]) } else { x };
        let e = goal as f64 - seen;
        sum += e * 0.12;
        let u = 1.5 * e + sum;
        old.push(model);
        old.remove(0);
        model += 0.12 * (u - model);
        force.push(u);
        let late = force.remove(0);
        x += 0.12 * (late - x);
        out.push(x);
    }
    out
}

fn smith_predictor(goal: i32, steps: i32, delay: i32) -> Vec<Vec<f64>> {
    let a = delayed(goal, steps, delay, false);
    let b = delayed(goal, steps, delay, true);
    vec![a.clone(), b.clone()]
}
```

```csharp
static List<double> Delayed(int goal, int steps, int delay, bool predict)
{
    double x = 0.0;
    double model = 0.0;
    double sum = 0.0;
    List<double> force = Enumerable.Repeat(0.0, delay).ToList();
    List<double> old = Enumerable.Repeat(0.0, delay).ToList();
    var @out = new List<double>();
    for (int t = 0; t < steps; t++)
    {
        double seen = predict ? model + (x - old[0]) : x;
        double e = goal - seen;
        sum += e * 0.12;
        double u = 1.5 * e + sum;
        old.Add(model);
        old.RemoveAt(0);
        model += 0.12 * (u - model);
        force.Add(u);
        double late = force[0];
        force.RemoveAt(0);
        x += 0.12 * (late - x);
        @out.Add(x);
    }
    return @out;
}

static List<List<double>> SmithPredictor(int goal, int steps, int delay)
{
    List<double> a = Delayed(goal, steps, delay, false);
    List<double> b = Delayed(goal, steps, delay, true);
    return new List<List<double>> { a, b };
}
```
