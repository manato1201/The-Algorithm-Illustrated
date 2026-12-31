---
name: 臨界減衰ばね(なめらかな追従)
category: CG・3Dレンダリング
subcategory: アニメーション
complexity: "1 コマが O(1)"
summary: 行きすぎずに最も早く止まる「ちょうどよい強さの抵抗」を付けたばねで、カメラや画面の部品を目標へ追いつかせる。
---

## 概要

「毎コマ、残りの 1 割だけ進む」という簡単な追従は、目標が動いた瞬間に急に飛び出す。ばねなら速さも覚えているので、途中で目標が変わってもなめらかにつながる。抵抗が弱いと揺れ、強いと遅い。その境目が、行きすぎないで最も早い。

## 仕組み

1. 目標との差と、いまの速さを使う
2. 加速 = 強さ² × 差 − 2 × 強さ × 速さ
3. 速さ、場所の順に更新する

## 特性・トレードオフ

- **抵抗が 2 × 強さ のとき**: 揺れずに最も早く着く
- **長所**: 途中で目標が変わっても、がくっとならない

## 実装例

`spring(50,0.1,3)` の結果は `[0.36,0.8316,1.3054,1.7374,2.1139,2.4342,2.7033,2.9276,3.1138,3.2681,3.3957,3.5011,3.5882,3.66,3.7194,3.7684,3.8088,3.8422,3.8698,3.8925,3.9113,3.9268…`(図と同じ入力)。

```python
def spring(steps: int, dt: float, power: float) -> list[float]:
    x = [0.0, 0.0, 0.0]
    v = [0.0, 0.0, 0.0]
    drag = [2.0, 0.4, 5.0]
    out: list[float] = []
    for i in range(steps):
        goal = 4.0 if i < 25 else 1.0
        for k in range(3):
            v[k] += (power * power * (goal - x[k]) - drag[k] * power * v[k]) * dt
            x[k] += v[k] * dt
        out.append(x[0])
    return out
```

```typescript
function spring(steps: number, dt: number, power: number): number[] {
  const x = [0.0, 0.0, 0.0];
  const v = [0.0, 0.0, 0.0];
  const drag = [2.0, 0.4, 5.0];
  const out: number[] = [];
  for (let i = 0; i < steps; i++) {
    const goal = i < 25 ? 4.0 : 1.0;
    for (let k = 0; k < 3; k++) {
      v[k] += (power * power * (goal - x[k]) - drag[k] * power * v[k]) * dt;
      x[k] += v[k] * dt;
    }
    out.push(x[0]);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<double> spring(int steps, double dt, double power) {
    std::vector<double> x = {0.0, 0.0, 0.0};
    std::vector<double> v = {0.0, 0.0, 0.0};
    std::vector<double> drag = {2.0, 0.4, 5.0};
    std::vector<double> out;
    for (int i = 0; i < steps; i++) {
        double goal = i < 25 ? 4.0 : 1.0;
        for (int k = 0; k < 3; k++) {
            v[k] += (power * power * (goal - x[k]) - drag[k] * power * v[k]) * dt;
            x[k] += v[k] * dt;
        }
        out.push_back(x[0]);
    }
    return out;
}
```

```rust
fn spring(steps: i32, dt: f64, power: f64) -> Vec<f64> {
    let mut x = vec![0.0, 0.0, 0.0];
    let mut v = vec![0.0, 0.0, 0.0];
    let drag = vec![2.0, 0.4, 5.0];
    let mut out: Vec<f64> = vec![];
    for i in 0..steps {
        let goal = if i < 25 { 4.0 } else { 1.0 };
        for k in 0..3 {
            v[k as usize] += (power * power * (goal - x[k as usize]) - drag[k as usize] * power * v[k as usize]) * dt;
            x[k as usize] += v[k as usize] * dt;
        }
        out.push(x[0]);
    }
    out
}
```

```csharp
static List<double> Spring(int steps, double dt, double power)
{
    var x = new List<double> { 0.0, 0.0, 0.0 };
    var v = new List<double> { 0.0, 0.0, 0.0 };
    var drag = new List<double> { 2.0, 0.4, 5.0 };
    var @out = new List<double>();
    for (int i = 0; i < steps; i++)
    {
        double goal = i < 25 ? 4.0 : 1.0;
        for (int k = 0; k < 3; k++)
        {
            v[k] += (power * power * (goal - x[k]) - drag[k] * power * v[k]) * dt;
            x[k] += v[k] * dt;
        }
        @out.Add(x[0]);
    }
    return @out;
}
```
