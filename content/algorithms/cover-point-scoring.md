---
name: 隠れる場所の点数付け
category: キャラクターAI・空間AI
subcategory: 空間認識・知覚
complexity: O(場所の数 × 敵の数)
summary: 隠れる候補ごとに「敵から見えないか・近いか・撃ち返せるか」を点にして足し、いちばん高い所へ走らせる。
---

## 概要

撃ち合いのゲームで、敵が開けた場所に立ち続けると賢く見えない。2000 年代、地図に前もって隠れる場所の印を置き、その場で点数を付けて選ぶ方法が広まった。条件を点にして足す形なら、新しい条件を加えても、全体の仕組みを変えずに済む。

## 仕組み

1. 候補の場所ごとに、敵から見えるかを線分で調べる
2. 遠いほど点を減らし、壁に近ければ点を足す
3. いちばん高い場所を選ぶ

## 特性・トレードオフ

- **計算量**: 線分の判定がいちばん重いので、近い候補だけに絞る
- **応用**: 使われている場所は大きく減点して、取り合いを防ぐ

## 実装例

`bestCover([[2,2],[5,1],[4,6],[8,3],[7,7],[1,7]],[[3,0,3,4],[5,5,9,5],[2,6,2,8]],[9,1],[4,3])` の結果は `0`(図と同じ入力)。

```python
def crosses(a: list[int], b: list[int], w: list[int]) -> bool:
    d1 = (b[0] - a[0]) * (w[1] - a[1]) - (b[1] - a[1]) * (w[0] - a[0])
    d2 = (b[0] - a[0]) * (w[3] - a[1]) - (b[1] - a[1]) * (w[2] - a[0])
    d3 = (w[2] - w[0]) * (a[1] - w[1]) - (w[3] - w[1]) * (a[0] - w[0])
    d4 = (w[2] - w[0]) * (b[1] - w[1]) - (w[3] - w[1]) * (b[0] - w[0])
    return d1 * d2 < 0 and d3 * d4 < 0


def best_cover(spot: list[list[int]], walls: list[list[int]], foe: list[int], me: list[int]) -> int:
    best = 0
    high = -10**9
    score: list[int] = []
    for i in range(len(spot)):
        hidden = False
        for w in walls:
            if crosses(foe, spot[i], w):
                hidden = True
        far = abs(spot[i][0] - me[0]) + abs(spot[i][1] - me[1])
        v = (20 if hidden else 0) - far * 2
        score.append(v)
        if v > high:
            high = v
            best = i
    return best
```

```typescript
function crosses(a: number[], b: number[], w: number[]): boolean {
  const d1 = (b[0] - a[0]) * (w[1] - a[1]) - (b[1] - a[1]) * (w[0] - a[0]);
  const d2 = (b[0] - a[0]) * (w[3] - a[1]) - (b[1] - a[1]) * (w[2] - a[0]);
  const d3 = (w[2] - w[0]) * (a[1] - w[1]) - (w[3] - w[1]) * (a[0] - w[0]);
  const d4 = (w[2] - w[0]) * (b[1] - w[1]) - (w[3] - w[1]) * (b[0] - w[0]);
  return d1 * d2 < 0 && d3 * d4 < 0;
}

function bestCover(spot: number[][], walls: number[][], foe: number[], me: number[]): number {
  let best = 0;
  let high = -1e9;
  const score: number[] = [];
  for (let i = 0; i < spot.length; i++) {
    let hidden = false;
    for (const w of walls) {
      if (crosses(foe, spot[i], w)) {
        hidden = true;
      }
    }
    const far = Math.abs(spot[i][0] - me[0]) + Math.abs(spot[i][1] - me[1]);
    const v = (hidden ? 20 : 0) - far * 2;
    score.push(v);
    if (v > high) {
      high = v;
      best = i;
    }
  }
  return best;
}
```

```cpp
#include <cmath>
#include <vector>

bool crosses(const std::vector<int>& a, const std::vector<int>& b, const std::vector<int>& w) {
    int d1 = (b[0] - a[0]) * (w[1] - a[1]) - (b[1] - a[1]) * (w[0] - a[0]);
    int d2 = (b[0] - a[0]) * (w[3] - a[1]) - (b[1] - a[1]) * (w[2] - a[0]);
    int d3 = (w[2] - w[0]) * (a[1] - w[1]) - (w[3] - w[1]) * (a[0] - w[0]);
    int d4 = (w[2] - w[0]) * (b[1] - w[1]) - (w[3] - w[1]) * (b[0] - w[0]);
    return d1 * d2 < 0 && d3 * d4 < 0;
}

int bestCover(const std::vector<std::vector<int>>& spot, const std::vector<std::vector<int>>& walls, const std::vector<int>& foe, const std::vector<int>& me) {
    int best = 0;
    int high = -1000000000;
    std::vector<int> score;
    for (int i = 0; i < (int)spot.size(); i++) {
        bool hidden = false;
        for (const std::vector<int>& w : walls) {
            if (crosses(foe, spot[i], w)) {
                hidden = true;
            }
        }
        int far_ = std::abs(spot[i][0] - me[0]) + std::abs(spot[i][1] - me[1]);
        int v = (hidden ? 20 : 0) - far_ * 2;
        score.push_back(v);
        if (v > high) {
            high = v;
            best = i;
        }
    }
    return best;
}
```

```rust
fn crosses(a: &[i32], b: &[i32], w: &[i32]) -> bool {
    let d1 = (b[0] - a[0]) * (w[1] - a[1]) - (b[1] - a[1]) * (w[0] - a[0]);
    let d2 = (b[0] - a[0]) * (w[3] - a[1]) - (b[1] - a[1]) * (w[2] - a[0]);
    let d3 = (w[2] - w[0]) * (a[1] - w[1]) - (w[3] - w[1]) * (a[0] - w[0]);
    let d4 = (w[2] - w[0]) * (b[1] - w[1]) - (w[3] - w[1]) * (b[0] - w[0]);
    d1 * d2 < 0 && d3 * d4 < 0
}

fn best_cover(spot: &[Vec<i32>], walls: &[Vec<i32>], foe: &[i32], me: &[i32]) -> i32 {
    let mut best: i32 = 0;
    let mut high = -1_000_000_000;
    let mut score: Vec<i32> = vec![];
    for i in 0..spot.len() as i32 {
        let mut hidden = false;
        for w in walls {
            if crosses(foe, &spot[i as usize], w) {
                hidden = true;
            }
        }
        let far = (spot[i as usize][0] - me[0]).abs() + (spot[i as usize][1] - me[1]).abs();
        let v = (if hidden { 20 } else { 0 }) - far * 2;
        score.push(v);
        if v > high {
            high = v;
            best = i;
        }
    }
    best
}
```

```csharp
static bool Crosses(List<int> a, List<int> b, List<int> w)
{
    int d1 = (b[0] - a[0]) * (w[1] - a[1]) - (b[1] - a[1]) * (w[0] - a[0]);
    int d2 = (b[0] - a[0]) * (w[3] - a[1]) - (b[1] - a[1]) * (w[2] - a[0]);
    int d3 = (w[2] - w[0]) * (a[1] - w[1]) - (w[3] - w[1]) * (a[0] - w[0]);
    int d4 = (w[2] - w[0]) * (b[1] - w[1]) - (w[3] - w[1]) * (b[0] - w[0]);
    return d1 * d2 < 0 && d3 * d4 < 0;
}

static int BestCover(List<List<int>> spot, List<List<int>> walls, List<int> foe, List<int> me)
{
    int best = 0;
    int high = -1_000_000_000;
    var score = new List<int>();
    for (int i = 0; i < spot.Count; i++)
    {
        bool hidden = false;
        foreach (List<int> w in walls)
        {
            if (Crosses(foe, spot[i], w))
            {
                hidden = true;
            }
        }
        int far = Math.Abs(spot[i][0] - me[0]) + Math.Abs(spot[i][1] - me[1]);
        int v = (hidden ? 20 : 0) - far * 2;
        score.Add(v);
        if (v > high)
        {
            high = v;
            best = i;
        }
    }
    return best;
}
```
