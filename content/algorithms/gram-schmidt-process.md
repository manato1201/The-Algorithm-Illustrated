---
name: グラム・シュミットの直交化
category: 数値計算
subcategory: 線形代数計算
complexity: O(n³)
summary: ばらばらな向きのベクトルから、前の向きの成分を引いて、互いに直角な組を作る。
---

## 概要

斜めに交わる軸では、座標を求めるのに連立方程式がいる。直角な軸なら、ただの内積で済む。1 本ずつ「前の軸の影」を引いていけば、残りは必ず直角になる。名前はグラムとシュミットだが、ラプラスも使っていた。

## 仕組み

1. 1 本目を、長さ 1 にそろえる
2. 次のベクトルから、前の軸への影を全部引く
3. 残りを長さ 1 にそろえて、新しい軸にする

## 特性・トレードオフ

- **計算量**: n 本で O(n³)
- **注意**: 誤差がたまると直角が崩れる。影を引くたびに計算し直す「修正版」が安定

## 実装例

`gramSchmidt([[3,1],[2,3]])` の結果は `[[0.9487,0.3162],[-0.3162,0.9487]]`(図と同じ入力)。

```python
import math

def gram_schmidt(v: list[list[int]]) -> list[list[float]]:
    out: list[list[float]] = []
    for i in range(len(v)):
        w = [v[i][0] + 0.0, v[i][1] + 0.0]
        for q in out:
            dot = w[0] * q[0] + w[1] * q[1]
            w[0] -= dot * q[0]
            w[1] -= dot * q[1]
        len_ = math.sqrt(w[0] * w[0] + w[1] * w[1])
        out.append([w[0] / len_, w[1] / len_])
    return out
```

```typescript
function gramSchmidt(v: number[][]): number[][] {
  const out: number[][] = [];
  for (let i = 0; i < v.length; i++) {
    const w: number[] = [v[i][0] + 0.0, v[i][1] + 0.0];
    for (const q of out) {
      const dot = w[0] * q[0] + w[1] * q[1];
      w[0] -= dot * q[0];
      w[1] -= dot * q[1];
    }
    const len = Math.sqrt(w[0] * w[0] + w[1] * w[1]);
    out.push([w[0] / len, w[1] / len]);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<std::vector<double>> gramSchmidt(const std::vector<std::vector<int>>& v) {
    std::vector<std::vector<double>> out;
    for (int i = 0; i < (int)v.size(); i++) {
        std::vector<double> w = {v[i][0] + 0.0, v[i][1] + 0.0};
        for (const std::vector<double>& q : out) {
            double dot = w[0] * q[0] + w[1] * q[1];
            w[0] -= dot * q[0];
            w[1] -= dot * q[1];
        }
        double len = std::sqrt(w[0] * w[0] + w[1] * w[1]);
        out.push_back(std::vector<double>{w[0] / len, w[1] / len});
    }
    return out;
}
```

```rust
fn gram_schmidt(v: &[Vec<i32>]) -> Vec<Vec<f64>> {
    let mut out: Vec<Vec<f64>> = vec![];
    for i in 0..v.len() as i32 {
        let mut w = vec![v[i as usize][0] as f64 + 0.0, v[i as usize][1] as f64 + 0.0];
        for q in &out {
            let dot = w[0] * q[0] + w[1] * q[1];
            w[0] -= dot * q[0];
            w[1] -= dot * q[1];
        }
        let len = (w[0] * w[0] + w[1] * w[1]).sqrt();
        out.push(vec![w[0] / len, w[1] / len]);
    }
    out
}
```

```csharp
static List<List<double>> GramSchmidt(List<List<int>> v)
{
    var @out = new List<List<double>>();
    for (int i = 0; i < v.Count; i++)
    {
        var w = new List<double> { v[i][0] + 0.0, v[i][1] + 0.0 };
        foreach (List<double> q in @out)
        {
            double dot = w[0] * q[0] + w[1] * q[1];
            w[0] -= dot * q[0];
            w[1] -= dot * q[1];
        }
        double len = Math.Sqrt(w[0] * w[0] + w[1] * w[1]);
        @out.Add(new List<double> { w[0] / len, w[1] / len });
    }
    return @out;
}
```
