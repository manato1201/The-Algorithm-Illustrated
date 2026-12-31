---
name: IoU による追跡
category: コンピュータビジョン
subcategory: セグメンテーション・追跡
complexity: "1 枚が O(n²)"
summary: 前の枠といまの枠の重なり具合を比べ、同じ物に同じ番号を付け続ける。
---

## 概要

物体検出は 1 枚ごとに枠を出すだけで、「さっきの人と同じか」は教えてくれない。動画では、1 枚の間に物はあまり動かないので、いちばん重なる枠を同じ物とみなせばよい。重なりの面積を全体の面積で割った値は IoU と呼ばれ、検出の採点にも使われる。

## 仕組み

1. 前の枠と、新しい枠のすべての組で IoU を求める
2. 大きい組から順に、同じ番号を付ける
3. 残った新しい枠には、新しい番号を付ける

## 特性・トレードオフ

- **計算量**: 枠の数の 2 乗ほど
- **弱点**: 速く動く物や、隠れた物を見失う。動きの予測と組み合わせる

## 実装例

`track([[[1,1,4,5],[7,2,10,6]],[[2,1,5,5],[6,3,9,7]],[[3,2,6,6],[5,4,8,8],[10,0,12,3]],[[4,2,7,6],[4,5,7,9],[9,1,11,4]]])` の結果は `[[0,1],[0,1],[0,1,2],[0,1,2]]`(図と同じ入力)。

```python
def iou(a: list[int], b: list[int]) -> float:
    w = min(a[2], b[2]) - max(a[0], b[0])
    h = min(a[3], b[3]) - max(a[1], b[1])
    if w <= 0 or h <= 0:
        return 0
    both = w * h
    all = (a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - both
    return both / all


def track(frames: list[list[list[int]]]) -> list[list[int]]:
    first = list(range(len(frames[0])))
    out = [first]
    next_ = len(frames[0])
    for t in range(1, len(frames)):
        old = frames[t - 1]
        now = frames[t]
        id_ = [-1] * len(now)
        used = [False] * len(old)
        while True:
            bi = -1
            bj = -1
            high = 0.1
            for i in range(len(old)):
                for j in range(len(now)):
                    if used[i] or id_[j] >= 0:
                        continue
                    v = iou(old[i], now[j])
                    if v > high:
                        high = v
                        bi = i
                        bj = j
            if bi < 0:
                break
            used[bi] = True
            id_[bj] = out[t - 1][bi]
        for j in range(len(now)):
            if id_[j] >= 0:
                continue
            id_[j] = next_
            next_ += 1
        out.append(id_)
    return out
```

```typescript
function iou(a: number[], b: number[]): number {
  const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]);
  const h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
  if (w <= 0 || h <= 0) {
    return 0;
  }
  const both = w * h;
  const all = (a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - both;
  return both / all;
}

function track(frames: number[][][]): number[][] {
  const first = Array.from({ length: frames[0].length }, (_, i) => i);
  const out: number[][] = [first];
  let next = frames[0].length;
  for (let t = 1; t < frames.length; t++) {
    const old = frames[t - 1];
    const now = frames[t];
    const id = Array<number>(now.length).fill(-1);
    const used = Array<boolean>(old.length).fill(false);
    while (true) {
      let bi = -1;
      let bj = -1;
      let high = 0.1;
      for (let i = 0; i < old.length; i++) {
        for (let j = 0; j < now.length; j++) {
          if (used[i] || id[j] >= 0) {
            continue;
          }
          const v = iou(old[i], now[j]);
          if (v > high) {
            high = v;
            bi = i;
            bj = j;
          }
        }
      }
      if (bi < 0) {
        break;
      }
      used[bi] = true;
      id[bj] = out[t - 1][bi];
    }
    for (let j = 0; j < now.length; j++) {
      if (id[j] >= 0) {
        continue;
      }
      id[j] = next;
      next++;
    }
    out.push(id);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

double iou(const std::vector<int>& a, const std::vector<int>& b) {
    int w = std::min(a[2], b[2]) - std::max(a[0], b[0]);
    int h = std::min(a[3], b[3]) - std::max(a[1], b[1]);
    if (w <= 0 || h <= 0) {
        return 0.0;
    }
    int both = w * h;
    int all = (a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - both;
    return (double)both / all;
}

std::vector<std::vector<int>> track(const std::vector<std::vector<std::vector<int>>>& frames) {
    std::vector<int> first = range((int)frames[0].size());
    std::vector<std::vector<int>> out = {first};
    int next = (int)frames[0].size();
    for (int t = 1; t < (int)frames.size(); t++) {
        std::vector<std::vector<int>> old = frames[t - 1];
        std::vector<std::vector<int>> now = frames[t];
        std::vector<int> id((int)now.size(), -1);
        std::vector<bool> used((int)old.size(), false);
        while (true) {
            int bi = -1;
            int bj = -1;
            double high = 0.1;
            for (int i = 0; i < (int)old.size(); i++) {
                for (int j = 0; j < (int)now.size(); j++) {
                    if (used[i] || id[j] >= 0) {
                        continue;
                    }
                    double v = iou(old[i], now[j]);
                    if (v > high) {
                        high = v;
                        bi = i;
                        bj = j;
                    }
                }
            }
            if (bi < 0) {
                break;
            }
            used[bi] = true;
            id[bj] = out[t - 1][bi];
        }
        for (int j = 0; j < (int)now.size(); j++) {
            if (id[j] >= 0) {
                continue;
            }
            id[j] = next;
            next++;
        }
        out.push_back(id);
    }
    return out;
}
```

```rust
fn iou(a: &[i32], b: &[i32]) -> f64 {
    let w = a[2].min(b[2]) - a[0].max(b[0]);
    let h = a[3].min(b[3]) - a[1].max(b[1]);
    if w <= 0 || h <= 0 {
        return 0.0;
    }
    let both = w * h;
    let all = (a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - both;
    both as f64 / all as f64
}

fn track(frames: &[Vec<Vec<i32>>]) -> Vec<Vec<i32>> {
    let first = (0..frames[0].len() as i32).collect::<Vec<i32>>();
    let mut out = vec![first.clone()];
    let mut next = frames[0].len() as i32;
    for t in 1..frames.len() as i32 {
        let old = frames[(t - 1) as usize].clone();
        let now = frames[t as usize].clone();
        let mut id = vec![-1; (now.len() as i32) as usize];
        let mut used = vec![false; (old.len() as i32) as usize];
        loop {
            let mut bi: i32 = -1;
            let mut bj: i32 = -1;
            let mut high: f64 = 0.1;
            for i in 0..old.len() as i32 {
                for j in 0..now.len() as i32 {
                    if used[i as usize] || id[j as usize] >= 0 {
                        continue;
                    }
                    let v = iou(&old[i as usize], &now[j as usize]);
                    if v > high {
                        high = v;
                        bi = i;
                        bj = j;
                    }
                }
            }
            if bi < 0 {
                break;
            }
            used[bi as usize] = true;
            id[bj as usize] = out[(t - 1) as usize][bi as usize];
        }
        for j in 0..now.len() as i32 {
            if id[j as usize] >= 0 {
                continue;
            }
            id[j as usize] = next;
            next += 1;
        }
        out.push(id.clone());
    }
    out
}
```

```csharp
static double Iou(List<int> a, List<int> b)
{
    int w = Math.Min(a[2], b[2]) - Math.Max(a[0], b[0]);
    int h = Math.Min(a[3], b[3]) - Math.Max(a[1], b[1]);
    if (w <= 0 || h <= 0)
    {
        return 0.0;
    }
    int both = w * h;
    int all = (a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - both;
    return (double)both / all;
}

static List<List<int>> Track(List<List<List<int>>> frames)
{
    List<int> first = Enumerable.Range(0, frames[0].Count).ToList();
    var @out = new List<List<int>> { first };
    int next = frames[0].Count;
    for (int t = 1; t < frames.Count; t++)
    {
        List<List<int>> old = frames[t - 1];
        List<List<int>> now = frames[t];
        List<int> id = Enumerable.Repeat(-1, now.Count).ToList();
        List<bool> used = Enumerable.Repeat(false, old.Count).ToList();
        while (true)
        {
            int bi = -1;
            int bj = -1;
            double high = 0.1;
            for (int i = 0; i < old.Count; i++)
            {
                for (int j = 0; j < now.Count; j++)
                {
                    if (used[i] || id[j] >= 0)
                    {
                        continue;
                    }
                    double v = Iou(old[i], now[j]);
                    if (v > high)
                    {
                        high = v;
                        bi = i;
                        bj = j;
                    }
                }
            }
            if (bi < 0)
            {
                break;
            }
            used[bi] = true;
            id[bj] = @out[t - 1][bi];
        }
        for (int j = 0; j < now.Count; j++)
        {
            if (id[j] >= 0)
            {
                continue;
            }
            id[j] = next;
            next++;
        }
        @out.Add(id);
    }
    return @out;
}
```
