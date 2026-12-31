---
name: 鈴木・笠見のトークン法
category: 並行処理・並列アルゴリズム
subcategory: ロックフリー構造・分散協調
complexity: O(n) 通
summary: "1 つしかない札を持つ計算機だけが仕事をでき、頼まれた札を順番に渡していく。"
---

## 概要

離れた計算機どうしには、共通の鍵を置く場所がない。1985 年、鈴木と笠見は「札を持つ人だけが入れる」方法で、頼む手紙を全員に送り、札の中に順番の列を入れておくことを示した。札を持っていれば、通信なしで何度でも入れる。

## 仕組み

1. 入りたい計算機は、全員に番号付きの頼みを送る
2. 札を持つ計算機は、仕事が終わったら、待っている計算機を札の列に加える
3. 列の先頭に札を渡す

## 特性・トレードオフ

- **通信の数**: 札がなければ n 通、持っていれば 0 通
- **見分け方**: 頼みの番号と済んだ番号を比べ、古い頼みを捨てる

## 実装例

`suzukiKasami(4,[2,1,3,1])` の結果は `[1,2,3,1]`(図と同じ入力)。

```python
def suzuki_kasami(n: int, want: list[int]) -> list[int]:
    ask = [0] * n
    done = [0] * n
    queue: list[int] = []
    out: list[int] = []
    wait = want[:]
    token = 0
    mail = 0
    while len(wait) > 0:
        # 2 台までが、同時に頼む
        batch: list[int] = []
        while len(batch) < 2 and len(wait) > 0:
            w = wait.pop(0)
            batch.append(w)
        for i in batch:
            ask[i] += 1
            if i != token:
                mail += n - 1
        for k in range(n):
            i = (token + k) % n
            if ask[i] == done[i] + 1 and not i in queue:
                queue.append(i)
        while len(queue) > 0:
            to = queue.pop(0)
            if to != token:
                mail += 1
            token = to
            out.append(to)
            done[to] = ask[to]
    return out
```

```typescript
function suzukiKasami(n: number, want: number[]): number[] {
  const ask = Array<number>(n).fill(0);
  const done = Array<number>(n).fill(0);
  const queue: number[] = [];
  const out: number[] = [];
  const wait = [...want];
  let token = 0;
  let mail = 0;
  while (wait.length > 0) {
    // 2 台までが、同時に頼む
    const batch: number[] = [];
    while (batch.length < 2 && wait.length > 0) {
      const w = wait.shift()!;
      batch.push(w);
    }
    for (const i of batch) {
      ask[i]++;
      if (i !== token) {
        mail += n - 1;
      }
    }
    for (let k = 0; k < n; k++) {
      const i = (token + k) % n;
      if (ask[i] === done[i] + 1 && !queue.includes(i)) {
        queue.push(i);
      }
    }
    while (queue.length > 0) {
      const to = queue.shift()!;
      if (to !== token) {
        mail++;
      }
      token = to;
      out.push(to);
      done[to] = ask[to];
    }
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> suzukiKasami(int n, const std::vector<int>& want) {
    std::vector<int> ask(n, 0);
    std::vector<int> done(n, 0);
    std::vector<int> queue;
    std::vector<int> out;
    std::vector<int> wait = want;
    int token = 0;
    int mail = 0;
    while ((int)wait.size() > 0) {
        // 2 台までが、同時に頼む
        std::vector<int> batch;
        while ((int)batch.size() < 2 && (int)wait.size() > 0) {
            int w = wait.front();
            wait.erase(wait.begin());
            batch.push_back(w);
        }
        for (int i : batch) {
            ask[i]++;
            if (i != token) {
                mail += n - 1;
            }
        }
        for (int k = 0; k < n; k++) {
            int i = (token + k) % n;
            if (ask[i] == done[i] + 1 && !(std::find(queue.begin(), queue.end(), i) != queue.end())) {
                queue.push_back(i);
            }
        }
        while ((int)queue.size() > 0) {
            int to = queue.front();
            queue.erase(queue.begin());
            if (to != token) {
                mail++;
            }
            token = to;
            out.push_back(to);
            done[to] = ask[to];
        }
    }
    return out;
}
```

```rust
fn suzuki_kasami(n: i32, want: &[i32]) -> Vec<i32> {
    let mut ask = vec![0; n as usize];
    let mut done = vec![0; n as usize];
    let mut queue: Vec<i32> = vec![];
    let mut out: Vec<i32> = vec![];
    let mut wait = want.to_vec();
    let mut token: i32 = 0;
    let mut mail: i32 = 0;
    while wait.len() as i32 > 0 {
        // 2 台までが、同時に頼む
        let mut batch: Vec<i32> = vec![];
        while (batch.len() as i32) < 2 && wait.len() as i32 > 0 {
            let w = wait.remove(0);
            batch.push(w);
        }
        for &i in &batch {
            ask[i as usize] += 1;
            if i != token {
                mail += n - 1;
            }
        }
        for k in 0..n {
            let i = (token + k) % n;
            if ask[i as usize] == done[i as usize] + 1 && !queue.contains(&i) {
                queue.push(i);
            }
        }
        while queue.len() as i32 > 0 {
            let to = queue.remove(0);
            if to != token {
                mail += 1;
            }
            token = to;
            out.push(to);
            done[to as usize] = ask[to as usize];
        }
    }
    out
}
```

```csharp
static List<int> SuzukiKasami(int n, List<int> want)
{
    List<int> ask = Enumerable.Repeat(0, n).ToList();
    List<int> done = Enumerable.Repeat(0, n).ToList();
    var queue = new List<int>();
    var @out = new List<int>();
    var wait = new List<int>(want);
    int token = 0;
    int mail = 0;
    while (wait.Count > 0)
    {
        // 2 台までが、同時に頼む
        var batch = new List<int>();
        while (batch.Count < 2 && wait.Count > 0)
        {
            int w = wait[0];
            wait.RemoveAt(0);
            batch.Add(w);
        }
        foreach (int i in batch)
        {
            ask[i]++;
            if (i != token)
            {
                mail += n - 1;
            }
        }
        for (int k = 0; k < n; k++)
        {
            int i = (token + k) % n;
            if (ask[i] == done[i] + 1 && !queue.Contains(i))
            {
                queue.Add(i);
            }
        }
        while (queue.Count > 0)
        {
            int to = queue[0];
            queue.RemoveAt(0);
            if (to != token)
            {
                mail++;
            }
            token = to;
            @out.Add(to);
            done[to] = ask[to];
        }
    }
    return @out;
}
```
