---
name: 埋め戻し(EASY バックフィル)
category: スケジューリング
subcategory: タスク・ジョブスケジューリング
complexity: "1 回の割り当てが O(待っている仕事)"
summary: 大きな仕事が場所の空きを待つ間、その開始を遅らせない小さな仕事だけを、先にすき間へ入れる。
---

## 概要

大きな計算機では、先に来た順に割り当てると、大きな仕事が空きを待つ間、多くの計算機が遊んでしまう。小さい仕事ばかり先に通すと、大きな仕事が永遠に始まらない。1995 年、アルゴンヌ国立研究所の IBM SP で使われた EASY は、先頭の仕事にだけ開始時刻を約束し、それを守る範囲で追い越しを許した。

## 仕組み

1. 先頭の仕事を始められるなら、始める
2. 始められないなら、空きがそろう時刻を計算して約束する
3. 後ろの仕事のうち、約束までに終わるか、約束の時刻にも余る分だけを使う物を先に始める
4. くり返す

## 特性・トレードオフ

- **必要な物**: 仕事が終わる時間の見積もり

## 実装例

`backfill(8,[[5,4],[2,6],[6,3],[1,3],[2,9],[3,2],[1,4]])` の結果は `[0,0,4,0,6,7,7]`(図と同じ入力)。

```python
def backfill(cpus: int, jobs: list[list[int]]) -> list[int]:
    # jobs は [使う台数, 時間]
    n = len(jobs)
    start = [-1] * n
    t = 0
    left = n
    while left > 0 and t < 100:
        free = cpus
        head = -1
        promise = 0
        spare = 0
        for i in range(n):
            if start[i] >= 0 and start[i] + jobs[i][1] > t:
                free -= jobs[i][0]
        for i in range(n):
            if start[i] >= 0:
                continue
            need = jobs[i][0]
            long = jobs[i][1]
            go = False
            if head < 0:
                if need <= free:
                    go = True
                else:
                    # 先頭の仕事を始められる時刻を約束する
                    head = i
                    promise = t
                    room = free
                    while room < need:
                        promise += 1
                        room = cpus
                        for k in range(n):
                            if start[k] >= 0 and start[k] + jobs[k][1] > promise:
                                room -= jobs[k][0]
                    spare = room - need
            elif need <= free and (t + long <= promise or need <= spare):
                go = True
                if t + long > promise:
                    spare -= need
            if go:
                start[i] = t
                free -= need
                left -= 1
        t += 1
        while left > 0 and t < 100:
            ends = False
            for k in range(n):
                if start[k] >= 0 and start[k] + jobs[k][1] == t:
                    ends = True
            if ends:
                break
            t += 1
    return start
```

```typescript
function backfill(cpus: number, jobs: number[][]): number[] {
  // jobs は [使う台数, 時間]
  const n = jobs.length;
  const start = Array<number>(n).fill(-1);
  let t = 0;
  let left = n;
  while (left > 0 && t < 100) {
    let free = cpus;
    let head = -1;
    let promise = 0;
    let spare = 0;
    for (let i = 0; i < n; i++) {
      if (start[i] >= 0 && start[i] + jobs[i][1] > t) {
        free -= jobs[i][0];
      }
    }
    for (let i = 0; i < n; i++) {
      if (start[i] >= 0) {
        continue;
      }
      const need = jobs[i][0];
      const long = jobs[i][1];
      let go = false;
      if (head < 0) {
        if (need <= free) {
          go = true;
        } else {
          // 先頭の仕事を始められる時刻を約束する
          head = i;
          promise = t;
          let room = free;
          while (room < need) {
            promise++;
            room = cpus;
            for (let k = 0; k < n; k++) {
              if (start[k] >= 0 && start[k] + jobs[k][1] > promise) {
                room -= jobs[k][0];
              }
            }
          }
          spare = room - need;
        }
      } else if (need <= free && (t + long <= promise || need <= spare)) {
        go = true;
        if (t + long > promise) {
          spare -= need;
        }
      }
      if (go) {
        start[i] = t;
        free -= need;
        left--;
      }
    }
    t++;
    while (left > 0 && t < 100) {
      let ends = false;
      for (let k = 0; k < n; k++) {
        if (start[k] >= 0 && start[k] + jobs[k][1] === t) {
          ends = true;
        }
      }
      if (ends) {
        break;
      }
      t++;
    }
  }
  return start;
}
```

```cpp
#include <vector>

std::vector<int> backfill(int cpus, const std::vector<std::vector<int>>& jobs) {
    // jobs は [使う台数, 時間]
    int n = (int)jobs.size();
    std::vector<int> start(n, -1);
    int t = 0;
    int left = n;
    while (left > 0 && t < 100) {
        int free = cpus;
        int head = -1;
        int promise = 0;
        int spare = 0;
        for (int i = 0; i < n; i++) {
            if (start[i] >= 0 && start[i] + jobs[i][1] > t) {
                free -= jobs[i][0];
            }
        }
        for (int i = 0; i < n; i++) {
            if (start[i] >= 0) {
                continue;
            }
            int need = jobs[i][0];
            int long_ = jobs[i][1];
            bool go = false;
            if (head < 0) {
                if (need <= free) {
                    go = true;
                } else {
                    // 先頭の仕事を始められる時刻を約束する
                    head = i;
                    promise = t;
                    int room = free;
                    while (room < need) {
                        promise++;
                        room = cpus;
                        for (int k = 0; k < n; k++) {
                            if (start[k] >= 0 && start[k] + jobs[k][1] > promise) {
                                room -= jobs[k][0];
                            }
                        }
                    }
                    spare = room - need;
                }
            } else if (need <= free && (t + long_ <= promise || need <= spare)) {
                go = true;
                if (t + long_ > promise) {
                    spare -= need;
                }
            }
            if (go) {
                start[i] = t;
                free -= need;
                left--;
            }
        }
        t++;
        while (left > 0 && t < 100) {
            bool ends = false;
            for (int k = 0; k < n; k++) {
                if (start[k] >= 0 && start[k] + jobs[k][1] == t) {
                    ends = true;
                }
            }
            if (ends) {
                break;
            }
            t++;
        }
    }
    return start;
}
```

```rust
fn backfill(cpus: i32, jobs: &[Vec<i32>]) -> Vec<i32> {
    // jobs は [使う台数, 時間]
    let n = jobs.len() as i32;
    let mut start = vec![-1; n as usize];
    let mut t: i32 = 0;
    let mut left = n;
    while left > 0 && t < 100 {
        let mut free = cpus;
        let mut head: i32 = -1;
        let mut promise: i32 = 0;
        let mut spare: i32 = 0;
        for i in 0..n {
            if start[i as usize] >= 0 && start[i as usize] + jobs[i as usize][1] > t {
                free -= jobs[i as usize][0];
            }
        }
        for i in 0..n {
            if start[i as usize] >= 0 {
                continue;
            }
            let need = jobs[i as usize][0];
            let long = jobs[i as usize][1];
            let mut go = false;
            if head < 0 {
                if need <= free {
                    go = true;
                } else {
                    // 先頭の仕事を始められる時刻を約束する
                    head = i;
                    promise = t;
                    let mut room = free;
                    while room < need {
                        promise += 1;
                        room = cpus;
                        for k in 0..n {
                            if start[k as usize] >= 0 && start[k as usize] + jobs[k as usize][1] > promise {
                                room -= jobs[k as usize][0];
                            }
                        }
                    }
                    spare = room - need;
                }
            } else if need <= free && (t + long <= promise || need <= spare) {
                go = true;
                if t + long > promise {
                    spare -= need;
                }
            }
            if go {
                start[i as usize] = t;
                free -= need;
                left -= 1;
            }
        }
        t += 1;
        while left > 0 && t < 100 {
            let mut ends = false;
            for k in 0..n {
                if start[k as usize] >= 0 && start[k as usize] + jobs[k as usize][1] == t {
                    ends = true;
                }
            }
            if ends {
                break;
            }
            t += 1;
        }
    }
    start
}
```

```csharp
static List<int> Backfill(int cpus, List<List<int>> jobs)
{
    // jobs は [使う台数, 時間]
    int n = jobs.Count;
    List<int> start = Enumerable.Repeat(-1, n).ToList();
    int t = 0;
    int left = n;
    while (left > 0 && t < 100)
    {
        int free = cpus;
        int head = -1;
        int promise = 0;
        int spare = 0;
        for (int i = 0; i < n; i++)
        {
            if (start[i] >= 0 && start[i] + jobs[i][1] > t)
            {
                free -= jobs[i][0];
            }
        }
        for (int i = 0; i < n; i++)
        {
            if (start[i] >= 0)
            {
                continue;
            }
            int need = jobs[i][0];
            int @long = jobs[i][1];
            bool go = false;
            if (head < 0)
            {
                if (need <= free)
                {
                    go = true;
                }
                else
                {
                    // 先頭の仕事を始められる時刻を約束する
                    head = i;
                    promise = t;
                    int room = free;
                    while (room < need)
                    {
                        promise++;
                        room = cpus;
                        for (int k = 0; k < n; k++)
                        {
                            if (start[k] >= 0 && start[k] + jobs[k][1] > promise)
                            {
                                room -= jobs[k][0];
                            }
                        }
                    }
                    spare = room - need;
                }
            }
            else if (need <= free && (t + @long <= promise || need <= spare))
            {
                go = true;
                if (t + @long > promise)
                {
                    spare -= need;
                }
            }
            if (go)
            {
                start[i] = t;
                free -= need;
                left--;
            }
        }
        t++;
        while (left > 0 && t < 100)
        {
            bool ends = false;
            for (int k = 0; k < n; k++)
            {
                if (start[k] >= 0 && start[k] + jobs[k][1] == t)
                {
                    ends = true;
                }
            }
            if (ends)
            {
                break;
            }
            t++;
        }
    }
    return start;
}
```
