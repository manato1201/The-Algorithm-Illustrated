---
name: ハノイの塔
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(2^n) 手
summary: いちばん下の円盤を動かすために、上の n − 1 枚を別の棒へどける。同じ問題の小さい形をくり返す、再帰の代表。
---

## 概要

1883 年、数学者のリュカが、寺の僧が 64 枚の円盤を移し終えると世界が終わる、というお話をつけて売り出したパズル。必要な手数は 2 の n 乗 − 1 で、64 枚なら 1 秒に 1 手でも 5800 億年かかる。「小さい問題が解けたことにする」という再帰の考えを学ぶのに、いまも使われる。

## 仕組み

1. 上の n − 1 枚を、余っている棒へ移す
2. いちばん大きい 1 枚を、行き先の棒へ動かす
3. n − 1 枚を、その上へ移す

## 特性・トレードオフ

- **手数**: T(n) = 2T(n − 1) + 1 なので 2^n − 1
- **再帰なしで**: いちばん小さい円盤と、それ以外を代わる代わる動かす

## 実装例

`hanoi(4)` の結果は `15`(図と同じ入力)。

```python
def hanoi(n: int) -> int:
    rod = [[] for _ in range(3)]
    jobs = [[n, 0, 2, 1]]
    for d in range(n, 0, -1):
        rod[0].append(d)
    moves = 0
    while len(jobs) > 0:
        job = jobs.pop()
        k = job[0]
        a = job[1]
        b = job[2]
        c = job[3]
        if k < 0:
            # 円盤 −k を a から b へ 1 枚だけ動かす
            disk = rod[a].pop()
            rod[b].append(disk)
            moves += 1
            continue
        if k == 0:
            continue
        jobs.append([k - 1, c, b, a])
        jobs.append([-k, a, b, c])
        jobs.append([k - 1, a, c, b])
    return moves
```

```typescript
function hanoi(n: number): number {
  const rod = Array.from({ length: 3 }, (): number[] => []);
  const jobs = [[n, 0, 2, 1]];
  for (let d = n; d >= 1; d--) {
    rod[0].push(d);
  }
  let moves = 0;
  while (jobs.length > 0) {
    const job = jobs.pop()!;
    const k = job[0];
    const a = job[1];
    const b = job[2];
    const c = job[3];
    if (k < 0) {
      // 円盤 −k を a から b へ 1 枚だけ動かす
      const disk = rod[a].pop()!;
      rod[b].push(disk);
      moves++;
      continue;
    }
    if (k === 0) {
      continue;
    }
    jobs.push([k - 1, c, b, a]);
    jobs.push([-k, a, b, c]);
    jobs.push([k - 1, a, c, b]);
  }
  return moves;
}
```

```cpp
#include <vector>

int hanoi(int n) {
    std::vector<std::vector<int>> rod(3);
    std::vector<std::vector<int>> jobs = {std::vector<int>{n, 0, 2, 1}};
    for (int d = n; d >= 1; d--) {
        rod[0].push_back(d);
    }
    int moves = 0;
    while ((int)jobs.size() > 0) {
        std::vector<int> job = jobs.back();
        jobs.pop_back();
        int k = job[0];
        int a = job[1];
        int b = job[2];
        int c = job[3];
        if (k < 0) {
            // 円盤 −k を a から b へ 1 枚だけ動かす
            int disk = rod[a].back();
            rod[a].pop_back();
            rod[b].push_back(disk);
            moves++;
            continue;
        }
        if (k == 0) {
            continue;
        }
        jobs.push_back(std::vector<int>{k - 1, c, b, a});
        jobs.push_back(std::vector<int>{-k, a, b, c});
        jobs.push_back(std::vector<int>{k - 1, a, c, b});
    }
    return moves;
}
```

```rust
fn hanoi(n: i32) -> i32 {
    let mut rod: Vec<Vec<i32>> = vec![Vec::new(); 3];
    let mut jobs = vec![vec![n, 0, 2, 1]];
    for d in (1..=n).rev() {
        rod[0].push(d);
    }
    let mut moves: i32 = 0;
    while jobs.len() as i32 > 0 {
        let job = jobs.pop().unwrap();
        let k = job[0];
        let a = job[1];
        let b = job[2];
        let c = job[3];
        if k < 0 {
            // 円盤 −k を a から b へ 1 枚だけ動かす
            let disk = rod[a as usize].pop().unwrap();
            rod[b as usize].push(disk);
            moves += 1;
            continue;
        }
        if k == 0 {
            continue;
        }
        jobs.push(vec![k - 1, c, b, a]);
        jobs.push(vec![-k, a, b, c]);
        jobs.push(vec![k - 1, a, c, b]);
    }
    moves
}
```

```csharp
static int Hanoi(int n)
{
    List<List<int>> rod = Enumerable.Range(0, 3).Select(_ => new List<int>()).ToList();
    var jobs = new List<List<int>> { new List<int> { n, 0, 2, 1 } };
    for (int d = n; d >= 1; d--)
    {
        rod[0].Add(d);
    }
    int moves = 0;
    while (jobs.Count > 0)
    {
        List<int> job = jobs[^1];
        jobs.RemoveAt(jobs.Count - 1);
        int k = job[0];
        int a = job[1];
        int b = job[2];
        int c = job[3];
        if (k < 0)
        {
            // 円盤 −k を a から b へ 1 枚だけ動かす
            int disk = rod[a][^1];
            rod[a].RemoveAt(rod[a].Count - 1);
            rod[b].Add(disk);
            moves++;
            continue;
        }
        if (k == 0)
        {
            continue;
        }
        jobs.Add(new List<int> { k - 1, c, b, a });
        jobs.Add(new List<int> { -k, a, b, c });
        jobs.Add(new List<int> { k - 1, a, c, b });
    }
    return moves;
}
```
