---
name: 不足分ラウンドロビン
category: スケジューリング
subcategory: CPUスケジューリング
complexity: "1 個が O(1)"
summary: 順番に持ち点を足し、足りなければ次の番まで貯めることで、大きさの違う荷物を公平に送る。
---

## 概要

通信の順番を 1 個ずつ回すと、大きな荷物を送る人が得をしてしまう。正確に公平にするには時刻の計算と並べ替えがいる。1995 年、シュリーダルとヴァルギーズは「持ち点を貯める」だけで、ほぼ公平にできる簡単な方法を示した。Linux の通信でも使われている。

## 仕組み

1. 順番が来た列に、決まった持ち点を足す
2. 先頭の荷物が持ち点以下なら送り、その分を引く
3. 足りなければ持ち点を残して次の列へ。空になったら 0 にする

## 特性・トレードオフ

- **計算量**: 1 個につき一定の手間
- **公平さ**: どの列も、送った量の差が荷物 1 つ分ほどに収まる

## 実装例

`deficit([[200,700,200],[300,300,300],[600,400]],500)` の結果は `[1100,900,1000]`(図と同じ入力)。

```python
def deficit(queue: list[list[int]], quantum: int) -> list[int]:
    n = len(queue)
    q = [row[:] for row in queue]
    credit = [0] * n
    sent = [0] * n
    left = 0
    for a in q:
        left += len(a)
    while left > 0:
        for i in range(n):
            if len(q[i]) == 0:
                continue
            credit[i] += quantum
            while len(q[i]) > 0 and q[i][0] <= credit[i]:
                p = q[i].pop(0)
                credit[i] -= p
                sent[i] += p
                left -= 1
            if len(q[i]) == 0:
                credit[i] = 0
    return sent
```

```typescript
function deficit(queue: number[][], quantum: number): number[] {
  const n = queue.length;
  const q = queue.map((row) => [...row]);
  const credit = Array<number>(n).fill(0);
  const sent = Array<number>(n).fill(0);
  let left = 0;
  for (const a of q) {
    left += a.length;
  }
  while (left > 0) {
    for (let i = 0; i < n; i++) {
      if (q[i].length === 0) {
        continue;
      }
      credit[i] += quantum;
      while (q[i].length > 0 && q[i][0] <= credit[i]) {
        const p = q[i].shift()!;
        credit[i] -= p;
        sent[i] += p;
        left--;
      }
      if (q[i].length === 0) {
        credit[i] = 0;
      }
    }
  }
  return sent;
}
```

```cpp
#include <vector>

std::vector<int> deficit(const std::vector<std::vector<int>>& queue, int quantum) {
    int n = (int)queue.size();
    std::vector<std::vector<int>> q = queue;
    std::vector<int> credit(n, 0);
    std::vector<int> sent(n, 0);
    int left = 0;
    for (const std::vector<int>& a : q) {
        left += (int)a.size();
    }
    while (left > 0) {
        for (int i = 0; i < n; i++) {
            if ((int)q[i].size() == 0) {
                continue;
            }
            credit[i] += quantum;
            while ((int)q[i].size() > 0 && q[i][0] <= credit[i]) {
                int p = q[i].front();
                q[i].erase(q[i].begin());
                credit[i] -= p;
                sent[i] += p;
                left--;
            }
            if ((int)q[i].size() == 0) {
                credit[i] = 0;
            }
        }
    }
    return sent;
}
```

```rust
fn deficit(queue: &[Vec<i32>], quantum: i32) -> Vec<i32> {
    let n = queue.len() as i32;
    let mut q = queue.to_vec();
    let mut credit = vec![0; n as usize];
    let mut sent = vec![0; n as usize];
    let mut left: i32 = 0;
    for a in &q {
        left += a.len() as i32;
    }
    while left > 0 {
        for i in 0..n {
            if q[i as usize].len() as i32 == 0 {
                continue;
            }
            credit[i as usize] += quantum;
            while q[i as usize].len() as i32 > 0 && q[i as usize][0] <= credit[i as usize] {
                let p = q[i as usize].remove(0);
                credit[i as usize] -= p;
                sent[i as usize] += p;
                left -= 1;
            }
            if q[i as usize].len() as i32 == 0 {
                credit[i as usize] = 0;
            }
        }
    }
    sent
}
```

```csharp
static List<int> Deficit(List<List<int>> queue, int quantum)
{
    int n = queue.Count;
    List<List<int>> q = queue.Select(row => new List<int>(row)).ToList();
    List<int> credit = Enumerable.Repeat(0, n).ToList();
    List<int> sent = Enumerable.Repeat(0, n).ToList();
    int left = 0;
    foreach (List<int> a in q)
    {
        left += a.Count;
    }
    while (left > 0)
    {
        for (int i = 0; i < n; i++)
        {
            if (q[i].Count == 0)
            {
                continue;
            }
            credit[i] += quantum;
            while (q[i].Count > 0 && q[i][0] <= credit[i])
            {
                int p = q[i][0];
                q[i].RemoveAt(0);
                credit[i] -= p;
                sent[i] += p;
                left--;
            }
            if (q[i].Count == 0)
            {
                credit[i] = 0;
            }
        }
    }
    return sent;
}
```
