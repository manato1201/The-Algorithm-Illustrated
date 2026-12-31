---
name: 均一な格子で近くの点を探す
category: データ構造
subcategory: 空間分割構造
complexity: "1 点が ほぼ O(近くの点の数)"
summary: 空間を同じ大きさのマスに切り、点をマスごとに並べ直しておくと、近くを調べるときに周りの 9 マスだけを見れば済む。
---

## 概要

粒の動きや群れの計算では、毎回「近くの相手」を探す。全部の組を調べると、1 万個で 1 億回になる。探す半径と同じ大きさのマスに切れば、相手は必ず周りの 9 マスの中にいる。数えて並べ直す作り方は、同時に動く計算機でも速く、粒の流体の計算でよく使われる。

## 仕組み

1. 点ごとに、どのマスに入るかを数える
2. マスごとの始まりの位置を、累積和で出す
3. 点の番号を、マスの順に並べ直す
4. 探すときは、周りの 9 マスの範囲だけを見る

## 特性・トレードオフ

- **マスの大きさ**: 探す半径と同じにする
- **弱点**: 点がかたよると、混んだマスで遅くなる

## 実装例

`gridSearch([[0.5,0.6],[1.4,2.2],[2.2,1.7],[2.8,2.6],[3.6,1.1],[0.8,3.3],[2.4,3.4],[1.9,2.4],[3.4,3.7],[1.2,0.8]],4,7)` の結果は `[2,1,3]`(図と同じ入力)。

```python
import math

def grid_search(p: list[list[float]], g: int, who: int) -> list[int]:
    n = len(p)
    start = [0] * (g * g + 1)
    cell: list[int] = []
    order = [0] * n
    out: list[int] = []
    looked: list[int] = []
    for x, y in p:
        c = math.floor(y) * g + math.floor(x)
        cell.append(c)
        start[c + 1] += 1
    for c in range(g * g):
        start[c + 1] += start[c]
    at = start[0:g * g]
    for i in range(n):
        order[at[cell[i]]] = i
        at[cell[i]] += 1
    cx = cell[who] % g
    cy = cell[who] // g
    for y in range(max(0, cy - 1), min(g - 1, cy + 1) + 1):
        for x in range(max(0, cx - 1), min(g - 1, cx + 1) + 1):
            c = y * g + x
            for k in range(start[c], start[c + 1]):
                j = order[k]
                if j == who:
                    continue
                looked.append(j)
                if math.hypot(p[j][0] - p[who][0], p[j][1] - p[who][1]) <= 1:
                    out.append(j)
    return out
```

```typescript
function gridSearch(p: number[][], g: number, who: number): number[] {
  const n = p.length;
  const start = Array<number>(g * g + 1).fill(0);
  const cell: number[] = [];
  const order = Array<number>(n).fill(0);
  const out: number[] = [];
  const looked: number[] = [];
  for (const [x, y] of p) {
    const c = Math.floor(y) * g + Math.floor(x);
    cell.push(c);
    start[c + 1]++;
  }
  for (let c = 0; c < g * g; c++) {
    start[c + 1] += start[c];
  }
  const at = start.slice(0, g * g);
  for (let i = 0; i < n; i++) {
    order[at[cell[i]]] = i;
    at[cell[i]]++;
  }
  const cx = cell[who] % g;
  const cy = Math.floor(cell[who] / g);
  for (let y = Math.max(0, cy - 1); y <= Math.min(g - 1, cy + 1); y++) {
    for (let x = Math.max(0, cx - 1); x <= Math.min(g - 1, cx + 1); x++) {
      const c = y * g + x;
      for (let k = start[c]; k < start[c + 1]; k++) {
        const j = order[k];
        if (j === who) {
          continue;
        }
        looked.push(j);
        if (Math.hypot(p[j][0] - p[who][0], p[j][1] - p[who][1]) <= 1) {
          out.push(j);
        }
      }
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<int> gridSearch(const std::vector<std::vector<double>>& p, int g, int who) {
    int n = (int)p.size();
    std::vector<int> start(g * g + 1, 0);
    std::vector<int> cell;
    std::vector<int> order(n, 0);
    std::vector<int> out;
    std::vector<int> looked;
    for (const auto& item : p) {
        double x = item[0], y = item[1];
        int c = (int)std::floor(y) * g + (int)std::floor(x);
        cell.push_back(c);
        start[c + 1]++;
    }
    for (int c = 0; c < g * g; c++) {
        start[c + 1] += start[c];
    }
    std::vector<int> at = std::vector<int>(start.begin() + 0, start.begin() + g * g);
    for (int i = 0; i < n; i++) {
        order[at[cell[i]]] = i;
        at[cell[i]]++;
    }
    int cx = cell[who] % g;
    int cy = cell[who] / g;
    for (int y = std::max(0, cy - 1); y <= std::min(g - 1, cy + 1); y++) {
        for (int x = std::max(0, cx - 1); x <= std::min(g - 1, cx + 1); x++) {
            int c = y * g + x;
            for (int k = start[c]; k < start[c + 1]; k++) {
                int j = order[k];
                if (j == who) {
                    continue;
                }
                looked.push_back(j);
                if (std::hypot(p[j][0] - p[who][0], p[j][1] - p[who][1]) <= 1) {
                    out.push_back(j);
                }
            }
        }
    }
    return out;
}
```

```rust
fn grid_search(p: &[Vec<f64>], g: i32, who: i32) -> Vec<i32> {
    let n = p.len() as i32;
    let mut start = vec![0; (g * g + 1) as usize];
    let mut cell: Vec<i32> = vec![];
    let mut order = vec![0; n as usize];
    let mut out: Vec<i32> = vec![];
    let mut looked: Vec<i32> = vec![];
    for item in p {
        let (x, y) = (item[0], item[1]);
        let mut c = y.floor() as i32 * g + x.floor() as i32;
        cell.push(c);
        start[(c + 1) as usize] += 1;
    }
    for c in 0..g * g {
        start[(c + 1) as usize] += start[c as usize];
    }
    let mut at = start[0..(g * g) as usize].to_vec();
    for i in 0..n {
        order[at[cell[i as usize] as usize] as usize] = i;
        at[cell[i as usize] as usize] += 1;
    }
    let cx = cell[who as usize] % g;
    let cy = cell[who as usize] / g;
    for y in 0_i32.max(cy - 1)..=(g - 1).min(cy + 1) {
        for x in 0_i32.max(cx - 1)..=(g - 1).min(cx + 1) {
            let mut c = y * g + x;
            for k in start[c as usize]..start[(c + 1) as usize] {
                let j = order[k as usize];
                if j == who {
                    continue;
                }
                looked.push(j);
                if (p[j as usize][0] - p[who as usize][0]).hypot(p[j as usize][1] - p[who as usize][1]) <= 1.0 {
                    out.push(j);
                }
            }
        }
    }
    out
}
```

```csharp
static List<int> GridSearch(List<List<double>> p, int g, int who)
{
    int n = p.Count;
    List<int> start = Enumerable.Repeat(0, g * g + 1).ToList();
    var cell = new List<int>();
    List<int> order = Enumerable.Repeat(0, n).ToList();
    var @out = new List<int>();
    var looked = new List<int>();
    foreach (var item in p)
    {
        double x = item[0], y = item[1];
        int c = (int)Math.Floor(y) * g + (int)Math.Floor(x);
        cell.Add(c);
        start[c + 1]++;
    }
    for (int c = 0; c < g * g; c++)
    {
        start[c + 1] += start[c];
    }
    List<int> at = start.GetRange(0, g * g - 0);
    for (int i = 0; i < n; i++)
    {
        order[at[cell[i]]] = i;
        at[cell[i]]++;
    }
    int cx = cell[who] % g;
    int cy = cell[who] / g;
    for (int y = Math.Max(0, cy - 1); y <= Math.Min(g - 1, cy + 1); y++)
    {
        for (int x = Math.Max(0, cx - 1); x <= Math.Min(g - 1, cx + 1); x++)
        {
            int c = y * g + x;
            for (int k = start[c]; k < start[c + 1]; k++)
            {
                int j = order[k];
                if (j == who)
                {
                    continue;
                }
                looked.Add(j);
                if (Math.Sqrt((p[j][0] - p[who][0]) * (p[j][0] - p[who][0]) + (p[j][1] - p[who][1]) * (p[j][1] - p[who][1])) <= 1)
                {
                    @out.Add(j);
                }
            }
        }
    }
    return @out;
}
```
