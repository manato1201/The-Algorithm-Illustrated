---
name: まとめ役が代わりに片付ける
category: 並行処理・並列アルゴリズム
subcategory: ロックフリー構造・分散協調
complexity: "1 回の鍵で たまった仕事の全部"
summary: 鍵を取れた 1 人が、待っている全員の仕事をまとめて片付ける。鍵の取り合いと、写しの行き来が減る。
---

## 概要

みんなが 1 つの列を取り合うと、鍵の受け渡しだけで時間が過ぎる。2010 年、ヘンドラーたちは、鍵を取れなかった人は仕事を紙に書いて待ち、取れた人が全員分を片付ける方が速いことを示した。データがまとめ役の手元に留まるので、細かく鍵を分けるより速いこともある。

## 仕組み

1. 仕事を、自分の紙に書く
2. 鍵を取ろうとする
3. 取れた人は、全部の紙を見て、代わりに片付ける
4. 取れない人は、自分の答えが書かれるのを待つ

## 特性・トレードオフ

- **さらに速く**: 足す仕事と引く仕事は、共有の物に触れずに打ち消せる

## 実装例

`combine([[5,0,3,0],[2,7,0,4],[0,1,6,8]])` の結果は `[36,3]`(図と同じ入力)。

```python
def combine(rounds: list[list[int]]) -> list[int]:
    total = 0
    locks = 0
    for r in range(len(rounds)):
        job = rounds[r][:]
        n = len(job)
        left = job[:] if n > 0 else [0]
        boss = 0
        while job[boss] == 0:
            boss += 1
        locks += 1
        for i in range(n):
            if left[i] == 0:
                continue
            total += left[i]
            left[i] = 0
    return [total, locks]
```

```typescript
function combine(rounds: number[][]): number[] {
  let total = 0;
  let locks = 0;
  for (let r = 0; r < rounds.length; r++) {
    const job = [...rounds[r]];
    const n = job.length;
    const left = n > 0 ? [...job] : [0];
    let boss = 0;
    while (job[boss] === 0) {
      boss++;
    }
    locks++;
    for (let i = 0; i < n; i++) {
      if (left[i] === 0) {
        continue;
      }
      total += left[i];
      left[i] = 0;
    }
  }
  return [total, locks];
}
```

```cpp
#include <vector>

std::vector<int> combine(const std::vector<std::vector<int>>& rounds) {
    int total = 0;
    int locks = 0;
    for (int r = 0; r < (int)rounds.size(); r++) {
        std::vector<int> job = rounds[r];
        int n = (int)job.size();
        std::vector<int> left = n > 0 ? job : std::vector<int>{0};
        int boss = 0;
        while (job[boss] == 0) {
            boss++;
        }
        locks++;
        for (int i = 0; i < n; i++) {
            if (left[i] == 0) {
                continue;
            }
            total += left[i];
            left[i] = 0;
        }
    }
    return std::vector<int>{total, locks};
}
```

```rust
fn combine(rounds: &[Vec<i32>]) -> Vec<i32> {
    let mut total: i32 = 0;
    let mut locks: i32 = 0;
    for r in 0..rounds.len() as i32 {
        let job = rounds[r as usize].clone();
        let n = job.len() as i32;
        let mut left = if n > 0 { job.clone() } else { vec![0] };
        let mut boss: i32 = 0;
        while job[boss as usize] == 0 {
            boss += 1;
        }
        locks += 1;
        for i in 0..n {
            if left[i as usize] == 0 {
                continue;
            }
            total += left[i as usize];
            left[i as usize] = 0;
        }
    }
    vec![total, locks]
}
```

```csharp
static List<int> Combine(List<List<int>> rounds)
{
    int total = 0;
    int locks = 0;
    for (int r = 0; r < rounds.Count; r++)
    {
        var job = new List<int>(rounds[r]);
        int n = job.Count;
        List<int> left = n > 0 ? new List<int>(job) : new List<int> { 0 };
        int boss = 0;
        while (job[boss] == 0)
        {
            boss++;
        }
        locks++;
        for (int i = 0; i < n; i++)
        {
            if (left[i] == 0)
            {
                continue;
            }
            total += left[i];
            left[i] = 0;
        }
    }
    return new List<int> { total, locks };
}
```
