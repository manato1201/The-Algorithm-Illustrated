---
name: 順運動学
category: 制御・ロボティクス
subcategory: 姿勢・軌道生成
complexity: O(関節の数)
summary: 根元から順に、関節の角度を足しながら腕をつなぎ、手先の位置を求める。
---

## 概要

関節の角度が分かっているとき、手先はどこにあるか。根元から「向きを変えて、腕の長さだけ進む」をくり返せばよい。1955 年、デナヴィットとハーテンバーグは、どんな形の関節も 4 つの数で表す決まりを作り、行列の掛け算だけで求められるようにした。

## 仕組み

1. 向きを 0 度、位置を根元にする
2. 関節の角度を向きに足し、その向きに腕の長さだけ進む
3. 最後の位置が手先

## 特性・トレードオフ

- **計算量**: 関節の数に比例
- **逆の問題**: 手先の位置から角度を求めるのは、ずっと難しい(逆運動学)

## 実装例

`forward([3,2,1],[40,35,-60],4)` の結果は `[40,75,15,3.7817,4.119]`(図と同じ入力)。

```python
import math

def forward(len_: list[int], angle: list[int], poses: int) -> list[float]:
    out: list[float] = []
    for k in range(1, poses + 1):
        x = 0.0
        y = 0.0
        dir = 0.0
        way: list[float] = []
        for i in range(len(len_)):
            dir += angle[i] * k / poses
            way.append(dir)
            x += len_[i] * math.cos(dir * math.pi / 180)
            y += len_[i] * math.sin(dir * math.pi / 180)
        way.append(x)
        way.append(y)
        out = way
    return out
```

```typescript
function forward(len: number[], angle: number[], poses: number): number[] {
  let out: number[] = [];
  for (let k = 1; k <= poses; k++) {
    let x = 0.0;
    let y = 0.0;
    let dir = 0.0;
    const way: number[] = [];
    for (let i = 0; i < len.length; i++) {
      dir += angle[i] * k / poses;
      way.push(dir);
      x += len[i] * Math.cos(dir * Math.PI / 180);
      y += len[i] * Math.sin(dir * Math.PI / 180);
    }
    way.push(x);
    way.push(y);
    out = way;
  }
  return out;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<double> forward(const std::vector<int>& len, const std::vector<int>& angle, int poses) {
    std::vector<double> out;
    for (int k = 1; k <= poses; k++) {
        double x = 0.0;
        double y = 0.0;
        double dir = 0.0;
        std::vector<double> way;
        for (int i = 0; i < (int)len.size(); i++) {
            dir += (double)(angle[i] * k) / poses;
            way.push_back(dir);
            x += len[i] * std::cos(dir * std::numbers::pi / 180);
            y += len[i] * std::sin(dir * std::numbers::pi / 180);
        }
        way.push_back(x);
        way.push_back(y);
        out = way;
    }
    return out;
}
```

```rust
fn forward(len: &[i32], angle: &[i32], poses: i32) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    for k in 1..=poses {
        let mut x: f64 = 0.0;
        let mut y: f64 = 0.0;
        let mut dir: f64 = 0.0;
        let mut way: Vec<f64> = vec![];
        for i in 0..len.len() as i32 {
            dir += (angle[i as usize] * k) as f64 / poses as f64;
            way.push(dir);
            x += len[i as usize] as f64 * (dir * std::f64::consts::PI / 180.0).cos();
            y += len[i as usize] as f64 * (dir * std::f64::consts::PI / 180.0).sin();
        }
        way.push(x);
        way.push(y);
        out = way.clone();
    }
    out
}
```

```csharp
static List<double> Forward(List<int> len, List<int> angle, int poses)
{
    var @out = new List<double>();
    for (int k = 1; k <= poses; k++)
    {
        double x = 0.0;
        double y = 0.0;
        double dir = 0.0;
        var way = new List<double>();
        for (int i = 0; i < len.Count; i++)
        {
            dir += (double)(angle[i] * k) / poses;
            way.Add(dir);
            x += len[i] * Math.Cos(dir * Math.PI / 180);
            y += len[i] * Math.Sin(dir * Math.PI / 180);
        }
        way.Add(x);
        way.Add(y);
        @out = way;
    }
    return @out;
}
```
