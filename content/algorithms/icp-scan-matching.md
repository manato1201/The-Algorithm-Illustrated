---
name: ICP(点群の位置合わせ)
category: 制御・ロボティクス
subcategory: 状態推定
complexity: "1 回が O(n²)"
summary: 近い点どうしを仮に組にして重ね、組を作り直すことをくり返し、2 回の測定のずれを求める。
---

## 概要

ロボットが動く前と後で測った点の集まりを重ねれば、どれだけ動いたかが分かる。しかし、どの点がどの点に対応するかは分からない。1992 年、ベスルとマッケイは「いちばん近い点を相手とみなし、合わせて、またやり直す」だけで合っていくことを示した。

## 仕組み

1. それぞれの点から、相手の中でいちばん近い点を探して組にする
2. 組のずれが最も小さくなる回転と移動を求める
3. 動かして、ずれが減らなくなるまでくり返す

## 特性・トレードオフ

- **計算量**: 近い点を木で探せば、1 回が O(n log n)
- **弱点**: 初めのずれが大きいと、違う形に落ち着く

## 実装例

`icp([[0,0],[1,0],[2,0],[3,0],[3,1],[3,2],[3,3],[0,1]],0.35,7)` の結果は `0`(図と同じ入力)。

```python
import math

def icp(base: list[list[int]], turn: float, times: int) -> float:
    n = len(base)
    p: list[list[float]] = []
    for b in base:
        p.append([b[0] * math.cos(turn) - b[1] * math.sin(turn) + 0.6, b[0] * math.sin(turn) + b[1] * math.cos(turn) - 0.5])
    bad = 0.0
    for t in range(times):
        pair: list[int] = []
        ax = 0.0
        ay = 0.0
        bx = 0.0
        by = 0.0
        for q in p:
            k = 0
            for j in range(1, n):
                if math.hypot(base[j][0] - q[0], base[j][1] - q[1]) < math.hypot(base[k][0] - q[0], base[k][1] - q[1]):
                    k = j
            pair.append(k)
            ax += q[0] / n
            ay += q[1] / n
            bx += base[k][0] / n
            by += base[k][1] / n
        s = 0.0
        c = 0.0
        for i in range(n):
            x = p[i][0] - ax
            y = p[i][1] - ay
            u = base[pair[i]][0] - bx
            v = base[pair[i]][1] - by
            c += x * u + y * v
            s += x * v - y * u
        w = math.atan2(s, c)
        bad = 0.0
        for i in range(n):
            x = p[i][0] - ax
            y = p[i][1] - ay
            p[i] = [x * math.cos(w) - y * math.sin(w) + bx, x * math.sin(w) + y * math.cos(w) + by]
            bad += math.hypot(p[i][0] - base[pair[i]][0], p[i][1] - base[pair[i]][1]) / n
        if bad < 0.001:
            break
    return bad
```

```typescript
function icp(base: number[][], turn: number, times: number): number {
  const n = base.length;
  const p: number[][] = [];
  for (const b of base) {
    p.push([b[0] * Math.cos(turn) - b[1] * Math.sin(turn) + 0.6, b[0] * Math.sin(turn) + b[1] * Math.cos(turn) - 0.5]);
  }
  let bad = 0.0;
  for (let t = 0; t < times; t++) {
    const pair: number[] = [];
    let ax = 0.0;
    let ay = 0.0;
    let bx = 0.0;
    let by = 0.0;
    for (const q of p) {
      let k = 0;
      for (let j = 1; j < n; j++) {
        if (Math.hypot(base[j][0] - q[0], base[j][1] - q[1]) < Math.hypot(base[k][0] - q[0], base[k][1] - q[1])) {
          k = j;
        }
      }
      pair.push(k);
      ax += q[0] / n;
      ay += q[1] / n;
      bx += base[k][0] / n;
      by += base[k][1] / n;
    }
    let s = 0.0;
    let c = 0.0;
    for (let i = 0; i < n; i++) {
      const x = p[i][0] - ax;
      const y = p[i][1] - ay;
      const u = base[pair[i]][0] - bx;
      const v = base[pair[i]][1] - by;
      c += x * u + y * v;
      s += x * v - y * u;
    }
    const w = Math.atan2(s, c);
    bad = 0.0;
    for (let i = 0; i < n; i++) {
      const x = p[i][0] - ax;
      const y = p[i][1] - ay;
      p[i] = [x * Math.cos(w) - y * Math.sin(w) + bx, x * Math.sin(w) + y * Math.cos(w) + by];
      bad += Math.hypot(p[i][0] - base[pair[i]][0], p[i][1] - base[pair[i]][1]) / n;
    }
    if (bad < 0.001) {
      break;
    }
  }
  return bad;
}
```

```cpp
#include <cmath>
#include <vector>

double icp(const std::vector<std::vector<int>>& base, double turn, int times) {
    int n = (int)base.size();
    std::vector<std::vector<double>> p;
    for (const std::vector<int>& b : base) {
        p.push_back(std::vector<double>{b[0] * std::cos(turn) - b[1] * std::sin(turn) + 0.6, b[0] * std::sin(turn) + b[1] * std::cos(turn) - 0.5});
    }
    double bad = 0.0;
    for (int t = 0; t < times; t++) {
        std::vector<int> pair;
        double ax = 0.0;
        double ay = 0.0;
        double bx = 0.0;
        double by = 0.0;
        for (const std::vector<double>& q : p) {
            int k = 0;
            for (int j = 1; j < n; j++) {
                if (std::hypot(base[j][0] - q[0], base[j][1] - q[1]) < std::hypot(base[k][0] - q[0], base[k][1] - q[1])) {
                    k = j;
                }
            }
            pair.push_back(k);
            ax += q[0] / n;
            ay += q[1] / n;
            bx += (double)base[k][0] / n;
            by += (double)base[k][1] / n;
        }
        double s = 0.0;
        double c = 0.0;
        for (int i = 0; i < n; i++) {
            double x = p[i][0] - ax;
            double y = p[i][1] - ay;
            double u = base[pair[i]][0] - bx;
            double v = base[pair[i]][1] - by;
            c += x * u + y * v;
            s += x * v - y * u;
        }
        double w = std::atan2(s, c);
        bad = 0.0;
        for (int i = 0; i < n; i++) {
            double x = p[i][0] - ax;
            double y = p[i][1] - ay;
            p[i] = std::vector<double>{x * std::cos(w) - y * std::sin(w) + bx, x * std::sin(w) + y * std::cos(w) + by};
            bad += std::hypot(p[i][0] - base[pair[i]][0], p[i][1] - base[pair[i]][1]) / n;
        }
        if (bad < 0.001) {
            break;
        }
    }
    return bad;
}
```

```rust
fn icp(base: &[Vec<i32>], turn: f64, times: i32) -> f64 {
    let n = base.len() as i32;
    let mut p: Vec<Vec<f64>> = vec![];
    for b in base {
        p.push(vec![b[0] as f64 * turn.cos() - b[1] as f64 * turn.sin() + 0.6, b[0] as f64 * turn.sin() + b[1] as f64 * turn.cos() - 0.5]);
    }
    let mut bad: f64 = 0.0;
    for t in 0..times {
        let mut pair: Vec<i32> = vec![];
        let mut ax: f64 = 0.0;
        let mut ay: f64 = 0.0;
        let mut bx: f64 = 0.0;
        let mut by: f64 = 0.0;
        for q in &p {
            let mut k: i32 = 0;
            for j in 1..n {
                if (base[j as usize][0] as f64 - q[0]).hypot(base[j as usize][1] as f64 - q[1]) < (base[k as usize][0] as f64 - q[0]).hypot(base[k as usize][1] as f64 - q[1]) {
                    k = j;
                }
            }
            pair.push(k);
            ax += q[0] / n as f64;
            ay += q[1] / n as f64;
            bx += base[k as usize][0] as f64 / n as f64;
            by += base[k as usize][1] as f64 / n as f64;
        }
        let mut s: f64 = 0.0;
        let mut c: f64 = 0.0;
        for i in 0..n {
            let x = p[i as usize][0] - ax;
            let y = p[i as usize][1] - ay;
            let u = base[pair[i as usize] as usize][0] as f64 - bx;
            let v = base[pair[i as usize] as usize][1] as f64 - by;
            c += x * u + y * v;
            s += x * v - y * u;
        }
        let w = s.atan2(c);
        bad = 0.0;
        for i in 0..n {
            let x = p[i as usize][0] - ax;
            let y = p[i as usize][1] - ay;
            p[i as usize] = vec![x * w.cos() - y * w.sin() + bx, x * w.sin() + y * w.cos() + by];
            bad += (p[i as usize][0] - base[pair[i as usize] as usize][0] as f64).hypot(p[i as usize][1] - base[pair[i as usize] as usize][1] as f64) / n as f64;
        }
        if bad < 0.001 {
            break;
        }
    }
    bad
}
```

```csharp
static double Icp(List<List<int>> @base, double turn, int times)
{
    int n = @base.Count;
    var p = new List<List<double>>();
    foreach (List<int> b in @base)
    {
        p.Add(new List<double> { b[0] * Math.Cos(turn) - b[1] * Math.Sin(turn) + 0.6, b[0] * Math.Sin(turn) + b[1] * Math.Cos(turn) - 0.5 });
    }
    double bad = 0.0;
    for (int t = 0; t < times; t++)
    {
        var pair = new List<int>();
        double ax = 0.0;
        double ay = 0.0;
        double bx = 0.0;
        double by = 0.0;
        foreach (List<double> q in p)
        {
            int k = 0;
            for (int j = 1; j < n; j++)
            {
                if (Math.Sqrt((@base[j][0] - q[0]) * (@base[j][0] - q[0]) + (@base[j][1] - q[1]) * (@base[j][1] - q[1])) < Math.Sqrt((@base[k][0] - q[0]) * (@base[k][0] - q[0]) + (@base[k][1] - q[1]) * (@base[k][1] - q[1])))
                {
                    k = j;
                }
            }
            pair.Add(k);
            ax += q[0] / n;
            ay += q[1] / n;
            bx += (double)@base[k][0] / n;
            by += (double)@base[k][1] / n;
        }
        double s = 0.0;
        double c = 0.0;
        for (int i = 0; i < n; i++)
        {
            double x = p[i][0] - ax;
            double y = p[i][1] - ay;
            double u = @base[pair[i]][0] - bx;
            double v = @base[pair[i]][1] - by;
            c += x * u + y * v;
            s += x * v - y * u;
        }
        double w = Math.Atan2(s, c);
        bad = 0.0;
        for (int i = 0; i < n; i++)
        {
            double x = p[i][0] - ax;
            double y = p[i][1] - ay;
            p[i] = new List<double> { x * Math.Cos(w) - y * Math.Sin(w) + bx, x * Math.Sin(w) + y * Math.Cos(w) + by };
            bad += Math.Sqrt((p[i][0] - @base[pair[i]][0]) * (p[i][0] - @base[pair[i]][0]) + (p[i][1] - @base[pair[i]][1]) * (p[i][1] - @base[pair[i]][1])) / n;
        }
        if (bad < 0.001)
        {
            break;
        }
    }
    return bad;
}
```
