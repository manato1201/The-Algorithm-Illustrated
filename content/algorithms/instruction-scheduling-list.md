---
name: 命令のリストスケジューリング
category: コンパイラ・構文解析
subcategory: コード生成・最適化
complexity: O(命令の数²)
summary: 待ち時間の長い道にある命令から先に出し、CPU の空き時間を減らす。
---

## 概要

メモリから読む命令は、答えが出るまで何周期もかかる。その間に関係のない命令を入れれば、待ち時間を無駄にしない。最適な並べ方を求めるのは難しい問題なので、「いちばん長い道にある命令を先に」という貪欲な決め方が、長く使われている。

## 仕組み

1. 命令ごとに、最後までのいちばん長い道の長さを求める
2. 周期ごとに、準備のできた命令から、その値が最大のものを出す
3. なければ 1 周期待つ

## 特性・トレードオフ

- **計算量**: 命令の数の 2 乗ほど
- **いま**: CPU も実行中に並べ替えるが、見える範囲が限られる

## 実装例

`listSchedule([3,1,3,1,1,1],[[0,1],[1,4],[2,3],[3,4],[4,5]])` の結果は `7`(図と同じ入力)。

```python
def list_schedule(delay: list[int], edges: list[list[int]]) -> int:
    n = len(delay)
    rank = [0] * n
    ready = [0] * n
    done = [False] * n
    for i in range(n - 1, -1, -1):
        rank[i] = delay[i]
        for e in edges:
            if e[0] == i:
                rank[i] = max(rank[i], delay[i] + rank[e[1]])
    left = n
    time = 0
    while left > 0:
        best = -1
        for i in range(n):
            if done[i]:
                continue
            ok = ready[i] <= time
            for e in edges:
                if e[1] == i and not done[e[0]]:
                    ok = False
            if ok and (best < 0 or rank[i] > rank[best]):
                best = i
        if best >= 0:
            done[best] = True
            left -= 1
            for e in edges:
                if e[0] == best:
                    ready[e[1]] = max(ready[e[1]], time + delay[best])
        time += 1
    return time
```

```typescript
function listSchedule(delay: number[], edges: number[][]): number {
  const n = delay.length;
  const rank = Array<number>(n).fill(0);
  const ready = Array<number>(n).fill(0);
  const done = Array<boolean>(n).fill(false);
  for (let i = n - 1; i >= 0; i--) {
    rank[i] = delay[i];
    for (const e of edges) {
      if (e[0] === i) {
        rank[i] = Math.max(rank[i], delay[i] + rank[e[1]]);
      }
    }
  }
  let left = n;
  let time = 0;
  while (left > 0) {
    let best = -1;
    for (let i = 0; i < n; i++) {
      if (done[i]) {
        continue;
      }
      let ok = ready[i] <= time;
      for (const e of edges) {
        if (e[1] === i && !done[e[0]]) {
          ok = false;
        }
      }
      if (ok && (best < 0 || rank[i] > rank[best])) {
        best = i;
      }
    }
    if (best >= 0) {
      done[best] = true;
      left--;
      for (const e of edges) {
        if (e[0] === best) {
          ready[e[1]] = Math.max(ready[e[1]], time + delay[best]);
        }
      }
    }
    time++;
  }
  return time;
}
```

```cpp
#include <algorithm>
#include <vector>

int listSchedule(const std::vector<int>& delay, const std::vector<std::vector<int>>& edges) {
    int n = (int)delay.size();
    std::vector<int> rank(n, 0);
    std::vector<int> ready(n, 0);
    std::vector<bool> done(n, false);
    for (int i = n - 1; i >= 0; i--) {
        rank[i] = delay[i];
        for (const std::vector<int>& e : edges) {
            if (e[0] == i) {
                rank[i] = std::max(rank[i], delay[i] + rank[e[1]]);
            }
        }
    }
    int left = n;
    int time_ = 0;
    while (left > 0) {
        int best = -1;
        for (int i = 0; i < n; i++) {
            if (done[i]) {
                continue;
            }
            bool ok = ready[i] <= time_;
            for (const std::vector<int>& e : edges) {
                if (e[1] == i && !done[e[0]]) {
                    ok = false;
                }
            }
            if (ok && (best < 0 || rank[i] > rank[best])) {
                best = i;
            }
        }
        if (best >= 0) {
            done[best] = true;
            left--;
            for (const std::vector<int>& e : edges) {
                if (e[0] == best) {
                    ready[e[1]] = std::max(ready[e[1]], time_ + delay[best]);
                }
            }
        }
        time_++;
    }
    return time_;
}
```

```rust
fn list_schedule(delay: &[i32], edges: &[Vec<i32>]) -> i32 {
    let n = delay.len() as i32;
    let mut rank = vec![0; n as usize];
    let mut ready = vec![0; n as usize];
    let mut done = vec![false; n as usize];
    for i in (0..=n - 1).rev() {
        rank[i as usize] = delay[i as usize];
        for e in edges {
            if e[0] == i {
                rank[i as usize] = rank[i as usize].max(delay[i as usize] + rank[e[1] as usize]);
            }
        }
    }
    let mut left = n;
    let mut time: i32 = 0;
    while left > 0 {
        let mut best: i32 = -1;
        for i in 0..n {
            if done[i as usize] {
                continue;
            }
            let mut ok = ready[i as usize] <= time;
            for e in edges {
                if e[1] == i && !done[e[0] as usize] {
                    ok = false;
                }
            }
            if ok && (best < 0 || rank[i as usize] > rank[best as usize]) {
                best = i;
            }
        }
        if best >= 0 {
            done[best as usize] = true;
            left -= 1;
            for e in edges {
                if e[0] == best {
                    ready[e[1] as usize] = ready[e[1] as usize].max(time + delay[best as usize]);
                }
            }
        }
        time += 1;
    }
    time
}
```

```csharp
static int ListSchedule(List<int> delay, List<List<int>> edges)
{
    int n = delay.Count;
    List<int> rank = Enumerable.Repeat(0, n).ToList();
    List<int> ready = Enumerable.Repeat(0, n).ToList();
    List<bool> done = Enumerable.Repeat(false, n).ToList();
    for (int i = n - 1; i >= 0; i--)
    {
        rank[i] = delay[i];
        foreach (List<int> e in edges)
        {
            if (e[0] == i)
            {
                rank[i] = Math.Max(rank[i], delay[i] + rank[e[1]]);
            }
        }
    }
    int left = n;
    int time = 0;
    while (left > 0)
    {
        int best = -1;
        for (int i = 0; i < n; i++)
        {
            if (done[i])
            {
                continue;
            }
            bool ok = ready[i] <= time;
            foreach (List<int> e in edges)
            {
                if (e[1] == i && !done[e[0]])
                {
                    ok = false;
                }
            }
            if (ok && (best < 0 || rank[i] > rank[best]))
            {
                best = i;
            }
        }
        if (best >= 0)
        {
            done[best] = true;
            left--;
            foreach (List<int> e in edges)
            {
                if (e[0] == best)
                {
                    ready[e[1]] = Math.Max(ready[e[1]], time + delay[best]);
                }
            }
        }
        time++;
    }
    return time;
}
```
