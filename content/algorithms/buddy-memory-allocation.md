---
name: バディ割り当て(半分ずつに分ける)
category: データ構造
subcategory: 空間分割構造
complexity: O(log 全体)
summary: 記憶を 2 の累乗の大きさで管理し、足りる大きさまで半分に割って渡す。返されたら、空いている片割れとくっつけて元に戻す。
---

## 概要

1963 年、マーコウィッツが使い、1965 年にノールトンが広めた。大きさがばらばらの空きを探すのは遅く、すき間も残りやすい。大きさを 2 の累乗にそろえると、片割れの場所は番地の 1 ビットを反転するだけで分かり、くっつけるのも一瞬で済む。Linux のページの割り当てが、この仕組み。

## 仕組み

1. 頼まれた大きさを、2 の累乗に切り上げる
2. ちょうどの空きがなければ、大きい空きを半分に割る
3. 返されたら、片割れ(番地 XOR 大きさ)が空いているかを見る
4. 空いていればくっつけ、さらに上でもくり返す

## 特性・トレードオフ

- **むだ**: 切り上げた分は使われない

## 実装例

`buddy(32,[5,3,8,-1,4,-2,-3,-4])` の結果は `1`(図と同じ入力)。

```python
import math

def buddy(size: int, ask: list[int]) -> int:
    # free2[k] は、大きさ 2^k の空きの番地。割り当ては [番地, 段]
    top = math.floor(math.log2(size) + 0.5)
    free2 = [[] for _ in range(top + 1)]
    at: list[int] = []
    level: list[int] = []
    live: list[int] = []
    free2[top].append(0)
    for q in ask:
        if q > 0:
            k = 0
            while 1 << k < q:
                k += 1
            j = k
            while len(free2[j]) == 0:
                j += 1
            a = free2[j].pop()
            while j > k:
                j -= 1
                free2[j].append(a + (1 << j))
            at.append(a)
            level.append(k)
            live.append(1)
        else:
            i = -q - 1
            a = at[i]
            k = level[i]
            live[i] = 0
            joined = 0
            while k < top:
                mate = a ^ 1 << k
                p = -1
                for q2 in range(len(free2[k])):
                    if free2[k][q2] == mate:
                        p = q2
                if p < 0:
                    break
                free2[k].pop(p)
                a = min(a, mate)
                k += 1
                joined += 1
            free2[k].append(a)
    return len(free2[top])
```

```typescript
function buddy(size: number, ask: number[]): number {
  // free2[k] は、大きさ 2^k の空きの番地。割り当ては [番地, 段]
  const top = Math.round(Math.log2(size));
  const free2 = Array.from({ length: top + 1 }, (): number[] => []);
  const at: number[] = [];
  const level: number[] = [];
  const live: number[] = [];
  free2[top].push(0);
  for (const q of ask) {
    if (q > 0) {
      let k = 0;
      while (1 << k < q) {
        k++;
      }
      let j = k;
      while (free2[j].length === 0) {
        j++;
      }
      const a = free2[j].pop()!;
      while (j > k) {
        j--;
        free2[j].push(a + (1 << j));
      }
      at.push(a);
      level.push(k);
      live.push(1);
    } else {
      const i = -q - 1;
      let a = at[i];
      let k = level[i];
      live[i] = 0;
      let joined = 0;
      while (k < top) {
        const mate = a ^ 1 << k;
        let p = -1;
        for (let q2 = 0; q2 < free2[k].length; q2++) {
          if (free2[k][q2] === mate) {
            p = q2;
          }
        }
        if (p < 0) {
          break;
        }
        free2[k].splice(p, 1);
        a = Math.min(a, mate);
        k++;
        joined++;
      }
      free2[k].push(a);
    }
  }
  return free2[top].length;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <vector>

int buddy(int size, const std::vector<int>& ask) {
    // free2[k] は、大きさ 2^k の空きの番地。割り当ては [番地, 段]
    int top = (int)std::floor(std::log2(size) + 0.5);
    std::vector<std::vector<int>> free2(top + 1);
    std::vector<int> at;
    std::vector<int> level;
    std::vector<int> live;
    free2[top].push_back(0);
    for (int q : ask) {
        if (q > 0) {
            int k = 0;
            while (1 << k < q) {
                k++;
            }
            int j = k;
            while ((int)free2[j].size() == 0) {
                j++;
            }
            int a = free2[j].back();
            free2[j].pop_back();
            while (j > k) {
                j--;
                free2[j].push_back(a + (1 << j));
            }
            at.push_back(a);
            level.push_back(k);
            live.push_back(1);
        } else {
            int i = -q - 1;
            int a = at[i];
            int k = level[i];
            live[i] = 0;
            int joined = 0;
            while (k < top) {
                int mate = a ^ 1 << k;
                int p = -1;
                for (int q2 = 0; q2 < (int)free2[k].size(); q2++) {
                    if (free2[k][q2] == mate) {
                        p = q2;
                    }
                }
                if (p < 0) {
                    break;
                }
                free2[k].erase(free2[k].begin() + p);
                a = std::min(a, mate);
                k++;
                joined++;
            }
            free2[k].push_back(a);
        }
    }
    return (int)free2[top].size();
}
```

```rust
fn buddy(size: i32, ask: &[i32]) -> i32 {
    // free2[k] は、大きさ 2^k の空きの番地。割り当ては [番地, 段]
    let top = ((size as f64).log2() + 0.5).floor() as i32;
    let mut free2: Vec<Vec<i32>> = vec![Vec::new(); (top + 1) as usize];
    let mut at: Vec<i32> = vec![];
    let mut level: Vec<i32> = vec![];
    let mut live: Vec<i32> = vec![];
    free2[top as usize].push(0);
    for &q in ask {
        if q > 0 {
            let mut k: i32 = 0;
            while 1 << k < q {
                k += 1;
            }
            let mut j = k;
            while free2[j as usize].len() as i32 == 0 {
                j += 1;
            }
            let mut a = free2[j as usize].pop().unwrap();
            while j > k {
                j -= 1;
                free2[j as usize].push(a + (1 << j));
            }
            at.push(a);
            level.push(k);
            live.push(1);
        } else {
            let i = -q - 1;
            let mut a = at[i as usize];
            let mut k = level[i as usize];
            live[i as usize] = 0;
            let mut joined: i32 = 0;
            while k < top {
                let mate = a ^ 1 << k;
                let mut p: i32 = -1;
                for q2 in 0..free2[k as usize].len() as i32 {
                    if free2[k as usize][q2 as usize] == mate {
                        p = q2;
                    }
                }
                if p < 0 {
                    break;
                }
                free2[k as usize].remove(p as usize);
                a = a.min(mate);
                k += 1;
                joined += 1;
            }
            free2[k as usize].push(a);
        }
    }
    free2[top as usize].len() as i32
}
```

```csharp
static int Buddy(int size, List<int> ask)
{
    // free2[k] は、大きさ 2^k の空きの番地。割り当ては [番地, 段]
    int top = (int)Math.Floor(Math.Log2(size) + 0.5);
    List<List<int>> free2 = Enumerable.Range(0, top + 1).Select(_ => new List<int>()).ToList();
    var at = new List<int>();
    var level = new List<int>();
    var live = new List<int>();
    free2[top].Add(0);
    foreach (int q in ask)
    {
        if (q > 0)
        {
            int k = 0;
            while (1 << k < q)
            {
                k++;
            }
            int j = k;
            while (free2[j].Count == 0)
            {
                j++;
            }
            int a = free2[j][^1];
            free2[j].RemoveAt(free2[j].Count - 1);
            while (j > k)
            {
                j--;
                free2[j].Add(a + (1 << j));
            }
            at.Add(a);
            level.Add(k);
            live.Add(1);
        }
        else
        {
            int i = -q - 1;
            int a = at[i];
            int k = level[i];
            live[i] = 0;
            int joined = 0;
            while (k < top)
            {
                int mate = a ^ 1 << k;
                int p = -1;
                for (int q2 = 0; q2 < free2[k].Count; q2++)
                {
                    if (free2[k][q2] == mate)
                    {
                        p = q2;
                    }
                }
                if (p < 0)
                {
                    break;
                }
                free2[k].RemoveAt((int)(p));
                a = Math.Min(a, mate);
                k++;
                joined++;
            }
            free2[k].Add(a);
        }
    }
    return free2[top].Count;
}
```
