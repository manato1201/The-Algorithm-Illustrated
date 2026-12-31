---
name: 占有格子地図
category: 制御・ロボティクス
subcategory: 状態推定
complexity: "1 本の光が O(通るマス)"
summary: 光の届いた道は「空き」、止まった所は「壁」として点数を足し、少しずつ確かな地図を作る。
---

## 概要

1985 年、モラベックとエルフェスは、間違いの多い音の測距計から地図を作るため、マスごとに「物がある確からしさ」を持たせた。1 回の間違いでは変わらず、何度も同じ結果が出れば確かになる。点数を足すだけで済む形にしたので計算も速い。掃除ロボットの地図も同じ考え。

## 仕組み

1. 光を出して、当たった所までの距離を測る
2. 通ったマスの点数を下げ、当たったマスの点数を上げる
3. 点数が高いマスを壁、低いマスを空きとみなす

## 特性・トレードオフ

- **足し算でよい理由**: 確率の比の対数で数えるため
- **条件**: 自分の居場所が分かっていること

## 実装例

`occupancy([[1,1,1,1,1,1,1],[1,0,0,0,0,0,1],[1,0,0,0,1,0,1],[1,0,0,0,0,0,1],[1,1,1,1,1,1,1]],[2,2],16)` の結果は `[[3,3,3,3,3,0,3],[3,-3,-3,-3,-1,-1,0],[3,-3,-16,-3,3,0,0],[3,-3,-3,-3,-1,-1,0],[3,3,3,3,3,0,3]]`(図と同じ入力)。

```python
import math

def occupancy(world: list[list[int]], at: list[int], rays: int) -> list[list[int]]:
    h = len(world)
    w = len(world[0])
    score = [[0] * w for _ in range(h)]
    for k in range(rays):
        a = k * 2 * math.pi / rays
        y = at[0]
        x = at[1]
        step = 0.0
        while world[y][x] == 0:
            step += 0.25
            ny = math.floor(at[0] + math.sin(a) * step + 0.5)
            nx = math.floor(at[1] + math.cos(a) * step + 0.5)
            if ny != y or nx != x:
                score[y][x] -= 1
                y = ny
                x = nx
        score[y][x] += 3
    return score
```

```typescript
function occupancy(world: number[][], at: number[], rays: number): number[][] {
  const h = world.length;
  const w = world[0].length;
  const score = Array.from({ length: h }, () => Array<number>(w).fill(0));
  for (let k = 0; k < rays; k++) {
    const a = k * 2 * Math.PI / rays;
    let y = at[0];
    let x = at[1];
    let step = 0.0;
    while (world[y][x] === 0) {
      step += 0.25;
      const ny = Math.round(at[0] + Math.sin(a) * step);
      const nx = Math.round(at[1] + Math.cos(a) * step);
      if (ny !== y || nx !== x) {
        score[y][x]--;
        y = ny;
        x = nx;
      }
    }
    score[y][x] += 3;
  }
  return score;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<std::vector<int>> occupancy(const std::vector<std::vector<int>>& world, const std::vector<int>& at, int rays) {
    int h = (int)world.size();
    int w = (int)world[0].size();
    std::vector<std::vector<int>> score(h, std::vector<int>(w, 0));
    for (int k = 0; k < rays; k++) {
        double a = k * 2 * std::numbers::pi / rays;
        int y = at[0];
        int x = at[1];
        double step = 0.0;
        while (world[y][x] == 0) {
            step += 0.25;
            int ny = (int)std::floor(at[0] + std::sin(a) * step + 0.5);
            int nx = (int)std::floor(at[1] + std::cos(a) * step + 0.5);
            if (ny != y || nx != x) {
                score[y][x]--;
                y = ny;
                x = nx;
            }
        }
        score[y][x] += 3;
    }
    return score;
}
```

```rust
fn occupancy(world: &[Vec<i32>], at: &[i32], rays: i32) -> Vec<Vec<i32>> {
    let h = world.len() as i32;
    let w = world[0].len() as i32;
    let mut score = vec![vec![0; w as usize]; h as usize];
    for k in 0..rays {
        let a = (k * 2) as f64 * std::f64::consts::PI / rays as f64;
        let mut y = at[0];
        let mut x = at[1];
        let mut step: f64 = 0.0;
        while world[y as usize][x as usize] == 0 {
            step += 0.25;
            let ny = (at[0] as f64 + a.sin() * step + 0.5).floor() as i32;
            let nx = (at[1] as f64 + a.cos() * step + 0.5).floor() as i32;
            if ny != y || nx != x {
                score[y as usize][x as usize] -= 1;
                y = ny;
                x = nx;
            }
        }
        score[y as usize][x as usize] += 3;
    }
    score
}
```

```csharp
static List<List<int>> Occupancy(List<List<int>> world, List<int> at, int rays)
{
    int h = world.Count;
    int w = world[0].Count;
    List<List<int>> score = Enumerable.Range(0, h).Select(_ => Enumerable.Repeat(0, w).ToList()).ToList();
    for (int k = 0; k < rays; k++)
    {
        double a = k * 2 * Math.PI / rays;
        int y = at[0];
        int x = at[1];
        double step = 0.0;
        while (world[y][x] == 0)
        {
            step += 0.25;
            int ny = (int)Math.Floor(at[0] + Math.Sin(a) * step + 0.5);
            int nx = (int)Math.Floor(at[1] + Math.Cos(a) * step + 0.5);
            if (ny != y || nx != x)
            {
                score[y][x]--;
                y = ny;
                x = nx;
            }
        }
        score[y][x] += 3;
    }
    return score;
}
```
