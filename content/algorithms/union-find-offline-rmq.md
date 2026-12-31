---
name: 区間最小の一括処理
category: データ構造
subcategory: 区間・累積クエリ構造
complexity: ほぼ O(n + q)
summary: 質問を右端の順に並べておき、Union-Find だけで区間の最小値に答える。
---

## 概要

質問が先に全部分かっているなら、表も木もいらない。右端を 1 つずつ進めながら「自分より小さい値が右に来たら、そこにまとめてもらう」と、どの場所の代表も「そこから右端までの最小の場所」になる。タージャンが 1979 年に示した、先読みできる場合の技。

## 仕組み

1. 右端 r を 1 つずつ進める
2. 値 r 以上の前の場所を、r のグループにまとめる
3. 右端が r の質問 [l, r] の答えは、l の代表の値

## 特性・トレードオフ

- **計算量**: ほとんど線形
- **条件**: 質問を先に全部もらえること(オフライン)

## 実装例

`offlineMin([5,3,8,2,7,4,9],[[0,2],[2,4],[1,5],[4,6]])` の結果は `[3,2,2,4]`(図と同じ入力)。

```python
def find(boss: list[int], v: int) -> int:
    while boss[v] != v:
        boss[v] = boss[boss[v]]
        v = boss[v]
    return v


def offline_min(a: list[int], asks: list[list[int]]) -> list[int]:
    n = len(a)
    boss = list(range(n))
    out = [0] * len(asks)
    stack: list[int] = []
    for r in range(n):
        while len(stack) > 0 and a[stack[len(stack) - 1]] >= a[r]:
            v = stack.pop()
            boss[v] = r
        stack.append(r)
        for q in range(len(asks)):
            if asks[q][1] != r:
                continue
            out[q] = a[find(boss, asks[q][0])]
    return out
```

```typescript
function find(boss: number[], v: number): number {
  while (boss[v] !== v) {
    boss[v] = boss[boss[v]];
    v = boss[v];
  }
  return v;
}

function offlineMin(a: number[], asks: number[][]): number[] {
  const n = a.length;
  const boss = Array.from({ length: n }, (_, i) => i);
  const out = Array<number>(asks.length).fill(0);
  const stack: number[] = [];
  for (let r = 0; r < n; r++) {
    while (stack.length > 0 && a[stack[stack.length - 1]] >= a[r]) {
      const v = stack.pop()!;
      boss[v] = r;
    }
    stack.push(r);
    for (let q = 0; q < asks.length; q++) {
      if (asks[q][1] !== r) {
        continue;
      }
      out[q] = a[find(boss, asks[q][0])];
    }
  }
  return out;
}
```

```cpp
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

int find(std::vector<int>& boss, int v) {
    while (boss[v] != v) {
        boss[v] = boss[boss[v]];
        v = boss[v];
    }
    return v;
}

std::vector<int> offlineMin(const std::vector<int>& a, const std::vector<std::vector<int>>& asks) {
    int n = (int)a.size();
    std::vector<int> boss = range(n);
    std::vector<int> out((int)asks.size(), 0);
    std::vector<int> stack;
    for (int r = 0; r < n; r++) {
        while ((int)stack.size() > 0 && a[stack[(int)stack.size() - 1]] >= a[r]) {
            int v = stack.back();
            stack.pop_back();
            boss[v] = r;
        }
        stack.push_back(r);
        for (int q = 0; q < (int)asks.size(); q++) {
            if (asks[q][1] != r) {
                continue;
            }
            out[q] = a[find(boss, asks[q][0])];
        }
    }
    return out;
}
```

```rust
fn find(boss: &mut Vec<i32>, mut v: i32) -> i32 {
    while boss[v as usize] != v {
        boss[v as usize] = boss[boss[v as usize] as usize];
        v = boss[v as usize];
    }
    v
}

fn offline_min(a: &[i32], asks: &[Vec<i32>]) -> Vec<i32> {
    let n = a.len() as i32;
    let mut boss = (0..n).collect::<Vec<i32>>();
    let mut out = vec![0; (asks.len() as i32) as usize];
    let mut stack: Vec<i32> = vec![];
    for r in 0..n {
        while stack.len() as i32 > 0 && a[stack[(stack.len() as i32 - 1) as usize] as usize] >= a[r as usize] {
            let v = stack.pop().unwrap();
            boss[v as usize] = r;
        }
        stack.push(r);
        for q in 0..asks.len() as i32 {
            if asks[q as usize][1] != r {
                continue;
            }
            out[q as usize] = a[find(&mut boss, asks[q as usize][0]) as usize];
        }
    }
    out
}
```

```csharp
static int Find(List<int> boss, int v)
{
    while (boss[v] != v)
    {
        boss[v] = boss[boss[v]];
        v = boss[v];
    }
    return v;
}

static List<int> OfflineMin(List<int> a, List<List<int>> asks)
{
    int n = a.Count;
    List<int> boss = Enumerable.Range(0, n).ToList();
    List<int> @out = Enumerable.Repeat(0, asks.Count).ToList();
    var stack = new List<int>();
    for (int r = 0; r < n; r++)
    {
        while (stack.Count > 0 && a[stack[stack.Count - 1]] >= a[r])
        {
            int v = stack[^1];
            stack.RemoveAt(stack.Count - 1);
            boss[v] = r;
        }
        stack.Add(r);
        for (int q = 0; q < asks.Count; q++)
        {
            if (asks[q][1] != r)
            {
                continue;
            }
            @out[q] = a[Find(boss, asks[q][0])];
        }
    }
    return @out;
}
```
