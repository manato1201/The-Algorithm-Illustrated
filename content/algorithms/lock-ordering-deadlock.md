---
name: 鍵の順番づけ(デッドロックの防止)
category: 並行処理・並列アルゴリズム
subcategory: 同期・相互排他
complexity: O(鍵の数)
summary: 全員が鍵を同じ順番で取ると決め、たがいに待ち合って止まることを、しくみの上で起こらなくする。
---

## 概要

A を持って B を待つ人と、B を持って A を待つ人がいると、永遠に止まる。1971 年、コフマンたちは止まるための 4 つの条件をまとめた。どれか 1 つを崩せばよく、いちばん簡単なのが「番号の小さい鍵から取る」という約束で、輪になった待ち合いができなくなる。

## 仕組み

1. すべての鍵に番号を付ける
2. いくつか必要なときは、番号の小さい順に取る
3. 待ち合いの矢印が必ず大きい番号へ向かうので、輪ができない

## 特性・トレードオフ

- **4 つの条件**: 独り占め、持ったまま待つ、奪えない、輪になった待ち
- **例**: 口座どうしの送金では、口座番号の小さい方から鍵をかける

## 実装例

`lockOrdering([[0,1],[1,0]])` の結果は `[0,2]`(図と同じ入力)。

```python
def transfer(want: list[list[int]], order: bool) -> int:
    n = len(want)
    owner = [-1] * 2
    step = [0] * n
    list_: list[list[int]] = []
    for w in want:
        a = w[:]
        if order:
            a.sort()
        list_.append(a)
    done = 0
    stuck = 0
    turn = 0
    while done < n and stuck < n:
        i = turn % n
        turn += 1
        if step[i] > 1:
            continue
        k = list_[i][step[i]]
        if owner[k] >= 0:
            stuck += 1
            continue
        owner[k] = i
        stuck = 0
        step[i] += 1
        if step[i] == 2:
            done += 1
            for q in range(2):
                if owner[q] == i:
                    owner[q] = -1
    return done


def lock_ordering(want: list[list[int]]) -> list[int]:
    a = transfer(want, False)
    b = transfer(want, True)
    return [a, b]
```

```typescript
function transfer(want: number[][], order: boolean): number {
  const n = want.length;
  const owner = Array<number>(2).fill(-1);
  const step = Array<number>(n).fill(0);
  const list: number[][] = [];
  for (const w of want) {
    const a = [...w];
    if (order) {
      a.sort((x, y) => x - y);
    }
    list.push(a);
  }
  let done = 0;
  let stuck = 0;
  let turn = 0;
  while (done < n && stuck < n) {
    const i = turn % n;
    turn++;
    if (step[i] > 1) {
      continue;
    }
    const k = list[i][step[i]];
    if (owner[k] >= 0) {
      stuck++;
      continue;
    }
    owner[k] = i;
    stuck = 0;
    step[i]++;
    if (step[i] === 2) {
      done++;
      for (let q = 0; q < 2; q++) {
        if (owner[q] === i) {
          owner[q] = -1;
        }
      }
    }
  }
  return done;
}

function lockOrdering(want: number[][]): number[] {
  const a = transfer(want, false);
  const b = transfer(want, true);
  return [a, b];
}
```

```cpp
#include <algorithm>
#include <vector>

int transfer(const std::vector<std::vector<int>>& want, bool order) {
    int n = (int)want.size();
    std::vector<int> owner(2, -1);
    std::vector<int> step(n, 0);
    std::vector<std::vector<int>> list;
    for (const std::vector<int>& w : want) {
        std::vector<int> a = w;
        if (order) {
            std::sort(a.begin(), a.end());
        }
        list.push_back(a);
    }
    int done = 0;
    int stuck = 0;
    int turn = 0;
    while (done < n && stuck < n) {
        int i = turn % n;
        turn++;
        if (step[i] > 1) {
            continue;
        }
        int k = list[i][step[i]];
        if (owner[k] >= 0) {
            stuck++;
            continue;
        }
        owner[k] = i;
        stuck = 0;
        step[i]++;
        if (step[i] == 2) {
            done++;
            for (int q = 0; q < 2; q++) {
                if (owner[q] == i) {
                    owner[q] = -1;
                }
            }
        }
    }
    return done;
}

std::vector<int> lockOrdering(const std::vector<std::vector<int>>& want) {
    int a = transfer(want, false);
    int b = transfer(want, true);
    return std::vector<int>{a, b};
}
```

```rust
fn transfer(want: &[Vec<i32>], order: bool) -> i32 {
    let n = want.len() as i32;
    let mut owner = vec![-1; 2];
    let mut step = vec![0; n as usize];
    let mut list: Vec<Vec<i32>> = vec![];
    for w in want {
        let mut a = w.clone();
        if order {
            a.sort();
        }
        list.push(a.clone());
    }
    let mut done: i32 = 0;
    let mut stuck: i32 = 0;
    let mut turn: i32 = 0;
    while done < n && stuck < n {
        let i = turn % n;
        turn += 1;
        if step[i as usize] > 1 {
            continue;
        }
        let k = list[i as usize][step[i as usize] as usize];
        if owner[k as usize] >= 0 {
            stuck += 1;
            continue;
        }
        owner[k as usize] = i;
        stuck = 0;
        step[i as usize] += 1;
        if step[i as usize] == 2 {
            done += 1;
            for q in 0..2 {
                if owner[q as usize] == i {
                    owner[q as usize] = -1;
                }
            }
        }
    }
    done
}

fn lock_ordering(want: &[Vec<i32>]) -> Vec<i32> {
    let a = transfer(want, false);
    let b = transfer(want, true);
    vec![a, b]
}
```

```csharp
static int Transfer(List<List<int>> want, bool order)
{
    int n = want.Count;
    List<int> owner = Enumerable.Repeat(-1, 2).ToList();
    List<int> step = Enumerable.Repeat(0, n).ToList();
    var list = new List<List<int>>();
    foreach (List<int> w in want)
    {
        var a = new List<int>(w);
        if (order)
        {
            a.Sort();
        }
        list.Add(a);
    }
    int done = 0;
    int stuck = 0;
    int turn = 0;
    while (done < n && stuck < n)
    {
        int i = turn % n;
        turn++;
        if (step[i] > 1)
        {
            continue;
        }
        int k = list[i][step[i]];
        if (owner[k] >= 0)
        {
            stuck++;
            continue;
        }
        owner[k] = i;
        stuck = 0;
        step[i]++;
        if (step[i] == 2)
        {
            done++;
            for (int q = 0; q < 2; q++)
            {
                if (owner[q] == i)
                {
                    owner[q] = -1;
                }
            }
        }
    }
    return done;
}

static List<int> LockOrdering(List<List<int>> want)
{
    int a = Transfer(want, false);
    int b = Transfer(want, true);
    return new List<int> { a, b };
}
```
