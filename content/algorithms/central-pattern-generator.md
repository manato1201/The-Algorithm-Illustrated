---
name: 中枢パターン発生器
category: 制御・ロボティクス
subcategory: 姿勢・軌道生成
complexity: "1 歩が O(足の数²)"
summary: 自分で揺れ続ける小さな振り子どうしを弱くつなぎ、足並みのそろった歩き方を自然に生み出す。
---

## 概要

頭を切り離した猫でも、動く床の上では歩く。歩き方のリズムは、背骨の中の神経の回路が作っていると分かった。ロボットでも、足ごとに揺れる仕組みを持たせ、「前の足と半周期ずらす」などの好みでつなぐだけで、押されても元のリズムに戻る歩き方になる。

## 仕組み

1. 足ごとに、自分のリズムで進む角度を持つ
2. ほかの足とのずれが、決めたずれに近づくように少し引き合う
3. 角度から、足を上げるか下ろすかを決める

## 特性・トレードオフ

- **歩き方の切り替え**: 決めるずれを変えるだけで、歩く・走る・跳ねるになる
- **計算量**: つながりの数に比例

## 実装例

`walkRhythm([0,3,1,5],[0,2,1,3],60)` の結果は `[17.8938,21.0354,19.4646,22.6062]`(図と同じ入力)。

```python
import math

def walk_rhythm(start: list[int], gait: list[int], steps: int) -> list[float]:
    n = len(start)
    a: list[float] = []
    for s in start:
        a.append(s + 0.0)
    for t in range(steps):
        d = [0.0] * n
        for i in range(n):
            for j in range(n):
                d[i] += 0.8 * math.sin(a[j] - a[i] - (gait[j] - gait[i]) * math.pi / 2)
        for i in range(n):
            a[i] += (2.0 + d[i]) * 0.15
    return a
```

```typescript
function walkRhythm(start: number[], gait: number[], steps: number): number[] {
  const n = start.length;
  const a: number[] = [];
  for (const s of start) {
    a.push(s + 0.0);
  }
  for (let t = 0; t < steps; t++) {
    const d = Array<number>(n).fill(0.0);
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        d[i] += 0.8 * Math.sin(a[j] - a[i] - (gait[j] - gait[i]) * Math.PI / 2);
      }
    }
    for (let i = 0; i < n; i++) {
      a[i] += (2.0 + d[i]) * 0.15;
    }
  }
  return a;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<double> walkRhythm(const std::vector<int>& start, const std::vector<int>& gait, int steps) {
    int n = (int)start.size();
    std::vector<double> a;
    for (int s : start) {
        a.push_back(s + 0.0);
    }
    for (int t = 0; t < steps; t++) {
        std::vector<double> d(n, 0.0);
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                d[i] += 0.8 * std::sin(a[j] - a[i] - (gait[j] - gait[i]) * std::numbers::pi / 2);
            }
        }
        for (int i = 0; i < n; i++) {
            a[i] += (2.0 + d[i]) * 0.15;
        }
    }
    return a;
}
```

```rust
fn walk_rhythm(start: &[i32], gait: &[i32], steps: i32) -> Vec<f64> {
    let n = start.len() as i32;
    let mut a: Vec<f64> = vec![];
    for &s in start {
        a.push(s as f64 + 0.0);
    }
    for t in 0..steps {
        let mut d = vec![0.0_f64; n as usize];
        for i in 0..n {
            for j in 0..n {
                d[i as usize] += 0.8 * (a[j as usize] - a[i as usize] - (gait[j as usize] - gait[i as usize]) as f64 * std::f64::consts::PI / 2.0).sin();
            }
        }
        for i in 0..n {
            a[i as usize] += (2.0 + d[i as usize]) * 0.15;
        }
    }
    a
}
```

```csharp
static List<double> WalkRhythm(List<int> start, List<int> gait, int steps)
{
    int n = start.Count;
    var a = new List<double>();
    foreach (int s in start)
    {
        a.Add(s + 0.0);
    }
    for (int t = 0; t < steps; t++)
    {
        List<double> d = Enumerable.Repeat(0.0, n).ToList();
        for (int i = 0; i < n; i++)
        {
            for (int j = 0; j < n; j++)
            {
                d[i] += 0.8 * Math.Sin(a[j] - a[i] - (gait[j] - gait[i]) * Math.PI / 2);
            }
        }
        for (int i = 0; i < n; i++)
        {
            a[i] += (2.0 + d[i]) * 0.15;
        }
    }
    return a;
}
```
