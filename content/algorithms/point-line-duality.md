---
name: 点と直線の入れ替え(双対)
category: 計算幾何
subcategory: 分割統治・走査
complexity: O(点の数)
summary: 点 (a, b) を直線 y = ax − b に、直線を点に置きかえる。上下の関係はそのまま残り、難しい問題がやさしい形に変わる。
---

## 概要

「3 点が 1 直線に並ぶか」は、入れ替えると「3 本の直線が 1 点で交わるか」になる。昔から射影幾何で知られた考えを、1980 年代に計算幾何の人たちが道具として使い始めた。点の集まりの問題を、直線を並べた地図の問題に変えて解く、たくさんの方法の土台になっている。

## 仕組み

1. 点 (a, b) を、直線 y = ax − b に替える
2. 直線 y = mx − c を、点 (m, c) に替える
3. 点が直線の上にあれば、替えた後も「点が直線の上」
4. 上下の関係が、逆さにならずに入れ替わる

## 特性・トレードオフ

- **使い道**: 凸包は、直線の集まりのいちばん外側の線になる
- **注意**: 縦の直線だけは、この式では表せない

## 実装例

`duality([[-1,0.5],[0.5,1.25],[1.5,1.75],[1,-0.6],[-0.6,-1]])` の結果は `[0,1,2]`(図と同じ入力)。

```python
def duality(p: list[list[float]]) -> list[int]:
    n = len(p)
    best: list[int] = []
    for i in range(n):
        for j in range(i + 1, n):
            # 2 本の直線の交点を通る直線を集める
            x = (p[i][1] - p[j][1]) / (p[i][0] - p[j][0])
            y = p[i][0] * x - p[i][1]
            on: list[int] = []
            for k in range(n):
                if abs(p[k][0] * x - p[k][1] - y) < 1e-9:
                    on.append(k)
            if len(on) > len(best):
                best = on
    return best
```

```typescript
function duality(p: number[][]): number[] {
  const n = p.length;
  let best: number[] = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      // 2 本の直線の交点を通る直線を集める
      const x = (p[i][1] - p[j][1]) / (p[i][0] - p[j][0]);
      const y = p[i][0] * x - p[i][1];
      const on: number[] = [];
      for (let k = 0; k < n; k++) {
        if (Math.abs(p[k][0] * x - p[k][1] - y) < 1e-9) {
          on.push(k);
        }
      }
      if (on.length > best.length) {
        best = on;
      }
    }
  }
  return best;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<int> duality(const std::vector<std::vector<double>>& p) {
    int n = (int)p.size();
    std::vector<int> best;
    for (int i = 0; i < n; i++) {
        for (int j = i + 1; j < n; j++) {
            // 2 本の直線の交点を通る直線を集める
            double x = (p[i][1] - p[j][1]) / (p[i][0] - p[j][0]);
            double y = p[i][0] * x - p[i][1];
            std::vector<int> on;
            for (int k = 0; k < n; k++) {
                if (std::abs(p[k][0] * x - p[k][1] - y) < 1e-9) {
                    on.push_back(k);
                }
            }
            if ((int)on.size() > (int)best.size()) {
                best = on;
            }
        }
    }
    return best;
}
```

```rust
fn duality(p: &[Vec<f64>]) -> Vec<i32> {
    let n = p.len() as i32;
    let mut best: Vec<i32> = vec![];
    for i in 0..n {
        for j in i + 1..n {
            // 2 本の直線の交点を通る直線を集める
            let x = (p[i as usize][1] - p[j as usize][1]) / (p[i as usize][0] - p[j as usize][0]);
            let y = p[i as usize][0] * x - p[i as usize][1];
            let mut on: Vec<i32> = vec![];
            for k in 0..n {
                if (p[k as usize][0] * x - p[k as usize][1] - y).abs() < 1e-9 {
                    on.push(k);
                }
            }
            if on.len() as i32 > best.len() as i32 {
                best = on.clone();
            }
        }
    }
    best
}
```

```csharp
static List<int> Duality(List<List<double>> p)
{
    int n = p.Count;
    var best = new List<int>();
    for (int i = 0; i < n; i++)
    {
        for (int j = i + 1; j < n; j++)
        {
            // 2 本の直線の交点を通る直線を集める
            double x = (p[i][1] - p[j][1]) / (p[i][0] - p[j][0]);
            double y = p[i][0] * x - p[i][1];
            var on = new List<int>();
            for (int k = 0; k < n; k++)
            {
                if (Math.Abs(p[k][0] * x - p[k][1] - y) < 1e-9)
                {
                    on.Add(k);
                }
            }
            if (on.Count > best.Count)
            {
                best = on;
            }
        }
    }
    return best;
}
```
