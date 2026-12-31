---
name: フランク・ウルフ法
category: 最適化・確率的手法
subcategory: 厳密最適化
complexity: O(1/ε)
summary: 範囲の外に出てから戻す代わりに、いつも範囲の角へ向かって少し進む。
---

## 概要

決められた範囲の中で最小を探すとき、勾配で進むと外へはみ出し、戻す計算が難しいことがある。「いまの傾きで、いちばん低い角」を探してそちらへ少し進めば、はみ出すことがない。1956 年の方法で、大きな問題で見直されている。

## 仕組み

1. いまの場所の勾配を求める
2. 勾配の向きにいちばん低い、範囲の角を選ぶ
3. その角へ向かって、2/(k + 2) の割合だけ進む

## 特性・トレードオフ

- **長所**: 戻す計算(射影)がいらない。答えが少しの角の混ぜ合わせになる
- **弱点**: 最後の詰めが遅い

## 実装例

`frankWolfe([[0,0],[8,0],[9,5],[4,8],[0,6]],[7,7],12)` の結果は `[6.7179,6.2564]`(図と同じ入力)。

```python
def frank_wolfe(corner: list[list[int]], goal: list[int], rounds: int) -> list[float]:
    x = corner[0][0] + 0.0
    y = corner[0][1] + 0.0
    for k in range(rounds):
        gx = 2 * (x - goal[0])
        gy = 2 * (y - goal[1])
        at = 0
        for i in range(1, len(corner)):
            if gx * corner[i][0] + gy * corner[i][1] < gx * corner[at][0] + gy * corner[at][1]:
                at = i
        t = 2 / (k + 2)
        x += t * (corner[at][0] - x)
        y += t * (corner[at][1] - y)
    return [x, y]
```

```typescript
function frankWolfe(corner: number[][], goal: number[], rounds: number): number[] {
  let x = corner[0][0] + 0.0;
  let y = corner[0][1] + 0.0;
  for (let k = 0; k < rounds; k++) {
    const gx = 2 * (x - goal[0]);
    const gy = 2 * (y - goal[1]);
    let at = 0;
    for (let i = 1; i < corner.length; i++) {
      if (gx * corner[i][0] + gy * corner[i][1] < gx * corner[at][0] + gy * corner[at][1]) {
        at = i;
      }
    }
    const t = 2 / (k + 2);
    x += t * (corner[at][0] - x);
    y += t * (corner[at][1] - y);
  }
  return [x, y];
}
```

```cpp
#include <vector>

std::vector<double> frankWolfe(const std::vector<std::vector<int>>& corner, const std::vector<int>& goal, int rounds) {
    double x = corner[0][0] + 0.0;
    double y = corner[0][1] + 0.0;
    for (int k = 0; k < rounds; k++) {
        double gx = 2 * (x - goal[0]);
        double gy = 2 * (y - goal[1]);
        int at = 0;
        for (int i = 1; i < (int)corner.size(); i++) {
            if (gx * corner[i][0] + gy * corner[i][1] < gx * corner[at][0] + gy * corner[at][1]) {
                at = i;
            }
        }
        double t = (double)2 / (k + 2);
        x += t * (corner[at][0] - x);
        y += t * (corner[at][1] - y);
    }
    return std::vector<double>{x, y};
}
```

```rust
fn frank_wolfe(corner: &[Vec<i32>], goal: &[i32], rounds: i32) -> Vec<f64> {
    let mut x = corner[0][0] as f64 + 0.0;
    let mut y = corner[0][1] as f64 + 0.0;
    for k in 0..rounds {
        let gx = 2.0 * (x - goal[0] as f64);
        let gy = 2.0 * (y - goal[1] as f64);
        let mut at: i32 = 0;
        for i in 1..corner.len() as i32 {
            if (gx * corner[i as usize][0] as f64 + gy * corner[i as usize][1] as f64) < gx * corner[at as usize][0] as f64 + gy * corner[at as usize][1] as f64 {
                at = i;
            }
        }
        let t = 2.0 / (k + 2) as f64;
        x += t * (corner[at as usize][0] as f64 - x);
        y += t * (corner[at as usize][1] as f64 - y);
    }
    vec![x, y]
}
```

```csharp
static List<double> FrankWolfe(List<List<int>> corner, List<int> goal, int rounds)
{
    double x = corner[0][0] + 0.0;
    double y = corner[0][1] + 0.0;
    for (int k = 0; k < rounds; k++)
    {
        double gx = 2 * (x - goal[0]);
        double gy = 2 * (y - goal[1]);
        int at = 0;
        for (int i = 1; i < corner.Count; i++)
        {
            if (gx * corner[i][0] + gy * corner[i][1] < gx * corner[at][0] + gy * corner[at][1])
            {
                at = i;
            }
        }
        double t = (double)2 / (k + 2);
        x += t * (corner[at][0] - x);
        y += t * (corner[at][1] - y);
    }
    return new List<double> { x, y };
}
```
