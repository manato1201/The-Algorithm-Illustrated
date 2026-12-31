---
name: ルビーの独立集合
category: グラフ
subcategory: 連結性・順序
complexity: O(log V) 回(並列)
summary: でたらめな番号を引き、隣の誰よりも小さければ選ばれる並列の独立集合。
---

## 概要

隣どうしが同時に働けない機械を、できるだけ多く選びたい。1 つずつ選ぶなら簡単だが、並列にすると隣どうしが同時に手を挙げてしまう。くじを引いて、周りでいちばん小さい人だけが選ばれるようにすれば、ぶつからない。

## 仕組み

1. 残っている点が、それぞれくじを引く
2. 残っている隣の誰よりも小さければ、選ばれる
3. 選ばれた点と、その隣を取り除く
4. 点がなくなるまで繰り返す

## 特性・トレードオフ

- **回数**: 平均で O(log V) 回。1 回ごとに、辺が半分ほど減る
- **意味**: これ以上 1 つも足せない集まり(極大)。最大とは限らない
- **応用**: 並列の色分け、クラスタの代表選び

## 実装例

`luby(9,[[0,1],[1,2],[2,3],[3,4],[4,0],[1,5],[5,6],[6,7],[7,8],[4,8]],7)` の結果は `[1,3,6,8]`(図と同じ入力)。

```python
def luby(n: int, edges: list[list[int]], seed: int) -> list[int]:
    state = [0] * n
    out: list[int] = []
    x = seed
    rest = n
    while rest > 0:
        lot = [10**9] * n
        for v in range(n):
            if state[v] == 0:
                x = x * 16807 % 2147483647
                lot[v] = x % 100
        win: list[int] = []
        for v in range(n):
            if state[v] != 0:
                continue
            small = True
            for a, b in edges:
                other = b if a == v else a if b == v else -1
                if other >= 0 and (lot[other] < lot[v] or lot[other] == lot[v] and other < v):
                    small = False
            if small:
                win.append(v)
        for v in win:
            state[v] = 1
            out.append(v)
            rest -= 1
        for a, b in edges:
            for p, q in [[a, b], [b, a]]:
                if state[p] == 1 and state[q] == 0:
                    state[q] = 2
                    rest -= 1
    return out
```

```typescript
function luby(n: number, edges: number[][], seed: number): number[] {
  const state = Array<number>(n).fill(0);
  const out: number[] = [];
  let x = seed;
  let rest = n;
  while (rest > 0) {
    const lot = Array<number>(n).fill(1e9);
    for (let v = 0; v < n; v++) {
      if (state[v] === 0) {
        x = (x * 16807) % 2147483647;
        lot[v] = x % 100;
      }
    }
    const win: number[] = [];
    for (let v = 0; v < n; v++) {
      if (state[v] !== 0) {
        continue;
      }
      let small = true;
      for (const [a, b] of edges) {
        const other = a === v ? b : b === v ? a : -1;
        if (other >= 0 && (lot[other] < lot[v] || lot[other] === lot[v] && other < v)) {
          small = false;
        }
      }
      if (small) {
        win.push(v);
      }
    }
    for (const v of win) {
      state[v] = 1;
      out.push(v);
      rest--;
    }
    for (const [a, b] of edges) {
      for (const [p, q] of [[a, b], [b, a]]) {
        if (state[p] === 1 && state[q] === 0) {
          state[q] = 2;
          rest--;
        }
      }
    }
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<long long> luby(long long n, const std::vector<std::vector<long long>>& edges, long long seed) {
    std::vector<long long> state(n, 0);
    std::vector<long long> out;
    long long x = seed;
    long long rest = n;
    while (rest > 0) {
        std::vector<long long> lot(n, 1000000000);
        for (long long v = 0; v < n; v++) {
            if (state[v] == 0) {
                x = x * 16807 % 2147483647;
                lot[v] = x % 100;
            }
        }
        std::vector<long long> win;
        for (long long v = 0; v < n; v++) {
            if (state[v] != 0) {
                continue;
            }
            bool small_ = true;
            for (const auto& item : edges) {
                long long a = item[0], b = item[1];
                long long other = a == v ? b : b == v ? a : -1;
                if (other >= 0 && (lot[other] < lot[v] || lot[other] == lot[v] && other < v)) {
                    small_ = false;
                }
            }
            if (small_) {
                win.push_back(v);
            }
        }
        for (long long v : win) {
            state[v] = 1;
            out.push_back(v);
            rest--;
        }
        for (const auto& item2 : edges) {
            long long a = item2[0], b = item2[1];
            for (const auto& item3 : std::vector<std::vector<long long>>{std::vector<long long>{a, b}, std::vector<long long>{b, a}}) {
                long long p = item3[0], q = item3[1];
                if (state[p] == 1 && state[q] == 0) {
                    state[q] = 2;
                    rest--;
                }
            }
        }
    }
    return out;
}
```

```rust
fn luby(n: i64, edges: &[Vec<i64>], seed: i64) -> Vec<i64> {
    let mut state = vec![0; n as usize];
    let mut out: Vec<i64> = vec![];
    let mut x = seed;
    let mut rest = n;
    while rest > 0 {
        let mut lot = vec![1_000_000_000; n as usize];
        for v in 0..n {
            if state[v as usize] == 0 {
                x = x * 16807 % 2147483647;
                lot[v as usize] = x % 100;
            }
        }
        let mut win: Vec<i64> = vec![];
        for v in 0..n {
            if state[v as usize] != 0 {
                continue;
            }
            let mut small = true;
            for item in edges {
                let (a, b) = (item[0], item[1]);
                let other = if a == v { b } else { if b == v { a } else { -1 } };
                if other >= 0 && (lot[other as usize] < lot[v as usize] || lot[other as usize] == lot[v as usize] && other < v) {
                    small = false;
                }
            }
            if small {
                win.push(v);
            }
        }
        for &v in &win {
            state[v as usize] = 1;
            out.push(v);
            rest -= 1;
        }
        for item in edges {
            let (a, b) = (item[0], item[1]);
            for item in vec![vec![a, b], vec![b, a]] {
                let (p, q) = (item[0], item[1]);
                if state[p as usize] == 1 && state[q as usize] == 0 {
                    state[q as usize] = 2;
                    rest -= 1;
                }
            }
        }
    }
    out
}
```

```csharp
static List<long> Luby(long n, List<List<long>> edges, long seed)
{
    List<long> state = Enumerable.Repeat((long)0, (int)n).ToList();
    var @out = new List<long>();
    long x = seed;
    long rest = n;
    while (rest > 0)
    {
        List<long> lot = Enumerable.Repeat((long)1_000_000_000, (int)n).ToList();
        for (long v = 0; v < n; v++)
        {
            if (state[(int)v] == 0)
            {
                x = x * 16807 % 2147483647;
                lot[(int)v] = x % 100;
            }
        }
        var win = new List<long>();
        for (long v = 0; v < n; v++)
        {
            if (state[(int)v] != 0)
            {
                continue;
            }
            bool small = true;
            foreach (var item in edges)
            {
                long a = item[0], b = item[1];
                long other = a == v ? b : b == v ? a : -1;
                if (other >= 0 && (lot[(int)other] < lot[(int)v] || lot[(int)other] == lot[(int)v] && other < v))
                {
                    small = false;
                }
            }
            if (small)
            {
                win.Add(v);
            }
        }
        foreach (long v in win)
        {
            state[(int)v] = 1;
            @out.Add(v);
            rest--;
        }
        foreach (var item2 in edges)
        {
            long a = item2[0], b = item2[1];
            foreach (var item3 in new List<List<long>> { new List<long> { a, b }, new List<long> { b, a } }) {
                long p = item3[0], q = item3[1];
                if (state[(int)p] == 1 && state[(int)q] == 0)
                {
                    state[(int)q] = 2;
                    rest--;
                }
            }
        }
    }
    return @out;
}
```
