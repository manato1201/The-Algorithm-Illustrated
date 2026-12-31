---
name: ゲインスケジューリング
category: 制御・ロボティクス
subcategory: フィードバック制御
complexity: "1 回が O(1)"
summary: 状態に合わせて制御の強さの設定を切り替え、性質の変わる相手をいつも同じように動かす。
---

## 概要

飛行機のかじは、速く飛ぶほどよく効く。遅いときに合わせた強さのまま速く飛ぶと、効きすぎて揺れてしまう。1950 年代の飛行機で、速さごとに合う設定を表にしておき、飛びながら切り替える方法が使われ始めた。仕組みが分かりやすく、今も広く使われる。

## 仕組み

1. いくつかの状態で、よい設定を調べて表にする
2. 動かしながら今の状態を測る
3. 表の間を補って、設定を決める

## 特性・トレードオフ

- **長所**: 作りが単純で、確かめやすい
- **弱点**: 状態が急に変わると、保証がなくなる

## 実装例

`gainSchedule(60)` の結果は `[[0.0285,0.087,0.1771,0.2794,0.3798,0.4707,0.5497,0.6169,0.6734,0.7211,0.7614,0.7956,0.8246,0.8494,0.8705,0.8033,0.6739,0.5878,0.5031,0.436,0.3749,0.3…`(図と同じ入力)。

```python
def fly(steps: int, adapt: bool) -> list[float]:
    angle = 0.0
    rate = 0.0
    out: list[float] = []
    for t in range(steps):
        # だんだん速くなり、かじの効きは速さの 2 乗で強くなる
        speed = 1.0 + t * 0.05
        goal = 1.0 if t // 15 % 2 == 0 else 0.0
        scale = 1.0 / (speed * speed) if adapt else 1.0
        u = max(-3.0, min(3.0, scale * (6.0 * (goal - angle) - 4.0 * rate)))
        rate += speed * speed * u * 0.1
        rate *= 0.95
        angle += rate * 0.1
        out.append(angle)
    return out


def gain_schedule(steps: int) -> list[list[float]]:
    a = fly(steps, False)
    b = fly(steps, True)
    return [a, b]
```

```typescript
function fly(steps: number, adapt: boolean): number[] {
  let angle = 0.0;
  let rate = 0.0;
  const out: number[] = [];
  for (let t = 0; t < steps; t++) {
    // だんだん速くなり、かじの効きは速さの 2 乗で強くなる
    const speed = 1.0 + t * 0.05;
    const goal = Math.floor(t / 15) % 2 === 0 ? 1.0 : 0.0;
    const scale = adapt ? 1.0 / (speed * speed) : 1.0;
    const u = Math.max(-3.0, Math.min(3.0, scale * (6.0 * (goal - angle) - 4.0 * rate)));
    rate += speed * speed * u * 0.1;
    rate *= 0.95;
    angle += rate * 0.1;
    out.push(angle);
  }
  return out;
}

function gainSchedule(steps: number): number[][] {
  const a = fly(steps, false);
  const b = fly(steps, true);
  return [a, b];
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<double> fly(int steps, bool adapt) {
    double angle = 0.0;
    double rate = 0.0;
    std::vector<double> out;
    for (int t = 0; t < steps; t++) {
        // だんだん速くなり、かじの効きは速さの 2 乗で強くなる
        double speed = 1.0 + t * 0.05;
        double goal = t / 15 % 2 == 0 ? 1.0 : 0.0;
        double scale = adapt ? 1.0 / (speed * speed) : 1.0;
        double u = std::max(-3.0, std::min(3.0, scale * (6.0 * (goal - angle) - 4.0 * rate)));
        rate += speed * speed * u * 0.1;
        rate *= 0.95;
        angle += rate * 0.1;
        out.push_back(angle);
    }
    return out;
}

std::vector<std::vector<double>> gainSchedule(int steps) {
    std::vector<double> a = fly(steps, false);
    std::vector<double> b = fly(steps, true);
    return std::vector<std::vector<double>>{a, b};
}
```

```rust
fn fly(steps: i32, adapt: bool) -> Vec<f64> {
    let mut angle: f64 = 0.0;
    let mut rate: f64 = 0.0;
    let mut out: Vec<f64> = vec![];
    for t in 0..steps {
        // だんだん速くなり、かじの効きは速さの 2 乗で強くなる
        let speed = 1.0 + t as f64 * 0.05;
        let goal = if t / 15 % 2 == 0 { 1.0 } else { 0.0 };
        let scale = if adapt { 1.0 / (speed * speed) } else { 1.0 };
        let u = (-3.0_f64).max(3.0_f64.min(scale * (6.0 * (goal - angle) - 4.0 * rate)));
        rate += speed * speed * u * 0.1;
        rate *= 0.95;
        angle += rate * 0.1;
        out.push(angle);
    }
    out
}

fn gain_schedule(steps: i32) -> Vec<Vec<f64>> {
    let a = fly(steps, false);
    let b = fly(steps, true);
    vec![a.clone(), b.clone()]
}
```

```csharp
static List<double> Fly(int steps, bool adapt)
{
    double angle = 0.0;
    double rate = 0.0;
    var @out = new List<double>();
    for (int t = 0; t < steps; t++)
    {
        // だんだん速くなり、かじの効きは速さの 2 乗で強くなる
        double speed = 1.0 + t * 0.05;
        double goal = t / 15 % 2 == 0 ? 1.0 : 0.0;
        double scale = adapt ? 1.0 / (speed * speed) : 1.0;
        double u = Math.Max(-3.0, Math.Min(3.0, scale * (6.0 * (goal - angle) - 4.0 * rate)));
        rate += speed * speed * u * 0.1;
        rate *= 0.95;
        angle += rate * 0.1;
        @out.Add(angle);
    }
    return @out;
}

static List<List<double>> GainSchedule(int steps)
{
    List<double> a = Fly(steps, false);
    List<double> b = Fly(steps, true);
    return new List<List<double>> { a, b };
}
```
