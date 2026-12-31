---
name: 出現場所の選び方
category: キャラクターAI・空間AI
subcategory: メタAI・ペーシング制御
complexity: O(場所の数 × 人数)
summary: 敵からの遠さ・味方の近さ・最近使われたかを点にして足し、倒された人が安全に戻れる場所を選ぶ。
---

## 概要

対戦ゲームで、戻った瞬間にまた倒されるほど腹の立つことはない。場所をくじで決めると、必ずそれが起こる。敵が近いほど大きく減点し、味方が近ければ少し加点し、直前に使われた場所も避ける。点の付け方が、そのまま対戦の遊びやすさになる。

## 仕組み

1. 候補ごとに、いちばん近い敵までの距離を求める
2. 味方の近さを足し、最近使われた場所は減点する
3. いちばん高い場所に出す

## 特性・トレードオフ

- **計算量**: 全部の組の距離を調べるだけ
- **注意**: 点が同じくらいならくじで選ぶと、待ちぶせを防げる

## 実装例

`spawnPoint([[1,1],[9,1],[1,7],[9,7],[5,4]],[[8,6],[6,2]],[[2,5],[3,6]],3)` の結果は `[2,0,2]`(図と同じ入力)。

```python
def spawn_point(spot: list[list[int]], foe: list[list[int]], pal: list[list[int]], times: int) -> list[int]:
    used = [0] * len(spot)
    out: list[int] = []
    for t in range(times):
        best = 0
        score: list[int] = []
        for i in range(len(spot)):
            nf = 10**9
            np = 10**9
            for x, y in foe:
                nf = min(nf, abs(spot[i][0] - x) + abs(spot[i][1] - y))
            for x, y in pal:
                np = min(np, abs(spot[i][0] - x) + abs(spot[i][1] - y))
            v = nf * 3 - np - used[i] * 8
            score.append(v)
            if v > score[best]:
                best = i
        used[best] += 2
        for i in range(len(spot)):
            used[i] = max(0, used[i] - 1)
        out.append(best)
    return out
```

```typescript
function spawnPoint(spot: number[][], foe: number[][], pal: number[][], times: number): number[] {
  const used = Array<number>(spot.length).fill(0);
  const out: number[] = [];
  for (let t = 0; t < times; t++) {
    let best = 0;
    const score: number[] = [];
    for (let i = 0; i < spot.length; i++) {
      let nf = 1e9;
      let np = 1e9;
      for (const [x, y] of foe) {
        nf = Math.min(nf, Math.abs(spot[i][0] - x) + Math.abs(spot[i][1] - y));
      }
      for (const [x, y] of pal) {
        np = Math.min(np, Math.abs(spot[i][0] - x) + Math.abs(spot[i][1] - y));
      }
      const v = nf * 3 - np - used[i] * 8;
      score.push(v);
      if (v > score[best]) {
        best = i;
      }
    }
    used[best] += 2;
    for (let i = 0; i < spot.length; i++) {
      used[i] = Math.max(0, used[i] - 1);
    }
    out.push(best);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

std::vector<int> spawnPoint(const std::vector<std::vector<int>>& spot, const std::vector<std::vector<int>>& foe, const std::vector<std::vector<int>>& pal, int times) {
    std::vector<int> used((int)spot.size(), 0);
    std::vector<int> out;
    for (int t = 0; t < times; t++) {
        int best = 0;
        std::vector<int> score;
        for (int i = 0; i < (int)spot.size(); i++) {
            int nf = 1000000000;
            int np = 1000000000;
            for (const auto& item : foe) {
                int x = item[0], y = item[1];
                nf = std::min(nf, std::abs(spot[i][0] - x) + std::abs(spot[i][1] - y));
            }
            for (const auto& item2 : pal) {
                int x = item2[0], y = item2[1];
                np = std::min(np, std::abs(spot[i][0] - x) + std::abs(spot[i][1] - y));
            }
            int v = nf * 3 - np - used[i] * 8;
            score.push_back(v);
            if (v > score[best]) {
                best = i;
            }
        }
        used[best] += 2;
        for (int i = 0; i < (int)spot.size(); i++) {
            used[i] = std::max(0, used[i] - 1);
        }
        out.push_back(best);
    }
    return out;
}
```

```rust
fn spawn_point(spot: &[Vec<i32>], foe: &[Vec<i32>], pal: &[Vec<i32>], times: i32) -> Vec<i32> {
    let mut used = vec![0; (spot.len() as i32) as usize];
    let mut out: Vec<i32> = vec![];
    for t in 0..times {
        let mut best: i32 = 0;
        let mut score: Vec<i32> = vec![];
        for i in 0..spot.len() as i32 {
            let mut nf = 1_000_000_000;
            let mut np = 1_000_000_000;
            for item in foe {
                let (x, y) = (item[0], item[1]);
                nf = nf.min((spot[i as usize][0] - x).abs() + (spot[i as usize][1] - y).abs());
            }
            for item in pal {
                let (x, y) = (item[0], item[1]);
                np = np.min((spot[i as usize][0] - x).abs() + (spot[i as usize][1] - y).abs());
            }
            let v = nf * 3 - np - used[i as usize] * 8;
            score.push(v);
            if v > score[best as usize] {
                best = i;
            }
        }
        used[best as usize] += 2;
        for i in 0..spot.len() as i32 {
            used[i as usize] = 0_i32.max(used[i as usize] - 1);
        }
        out.push(best);
    }
    out
}
```

```csharp
static List<int> SpawnPoint(List<List<int>> spot, List<List<int>> foe, List<List<int>> pal, int times)
{
    List<int> used = Enumerable.Repeat(0, spot.Count).ToList();
    var @out = new List<int>();
    for (int t = 0; t < times; t++)
    {
        int best = 0;
        var score = new List<int>();
        for (int i = 0; i < spot.Count; i++)
        {
            int nf = 1_000_000_000;
            int np = 1_000_000_000;
            foreach (var item in foe)
            {
                int x = item[0], y = item[1];
                nf = Math.Min(nf, Math.Abs(spot[i][0] - x) + Math.Abs(spot[i][1] - y));
            }
            foreach (var item2 in pal)
            {
                int x = item2[0], y = item2[1];
                np = Math.Min(np, Math.Abs(spot[i][0] - x) + Math.Abs(spot[i][1] - y));
            }
            int v = nf * 3 - np - used[i] * 8;
            score.Add(v);
            if (v > score[best])
            {
                best = i;
            }
        }
        used[best] += 2;
        for (int i = 0; i < spot.Count; i++)
        {
            used[i] = Math.Max(0, used[i] - 1);
        }
        @out.Add(best);
    }
    return @out;
}
```
