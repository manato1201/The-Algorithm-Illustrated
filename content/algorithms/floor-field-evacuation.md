---
name: 避難の様子(床の値で進む)
category: シミュレーション・群知能
subcategory: 群れ行動シミュレーション
complexity: "1 歩が O(人数)"
summary: 出口までの距離を床に書いておき、人がそれぞれ小さい方のマスへ進む。出口の前で詰まる様子が、そのまま現れる。
---

## 概要

火事のとき、出口の前で人が弓形に詰まり、かえって出られなくなることがある。2001 年、ブルステッデたちは、アリの匂いの道をまねて、床の値に従うだけの単純な決まりで、詰まりや、2 つの列ができる様子を再現した。建物の出口の数や幅を決めるのに役立つ。

## 仕組み

1. 出口からの歩数を、床の全部のマスに書く
2. 出口に近い人から順に、値の小さいとなりのマスへ進む
3. 空いていなければ待つ
4. 出口に着いた人は外へ出る

## 特性・トレードオフ

- **分かること**: 出口が 1 マスだと、1 歩に 1 人しか出られない

## 実装例

`evacuate(6,9,[[0,0],[1,0],[2,0],[3,0],[4,0],[5,0],[0,1],[2,1],[4,1],[1,2],[3,2],[5,2],[0,3],[2,3]])` の結果は `20`(図と同じ入力)。

```python
def evacuate(h: int, w: int, first: list[list[int]]) -> int:
    # 出口は、右の壁の真ん中
    er = 2
    ec = w - 1
    p = [row[:] for row in first]
    t = 0
    while len(p) > 0:
        t += 1
        order = list(range(len(p)))
        used = [[0] * w for _ in range(h)]
        next_: list[list[int]] = []
        for q in p:
            used[q[0]][q[1]] = 1
        order.sort(key=lambda i: abs(p[i][0] - er) + abs(p[i][1] - ec))
        for i in order:
            r = p[i][0]
            c = p[i][1]
            d = abs(r - er) + abs(c - ec)
            if d == 0:
                used[r][c] = 0
                continue
            nr = r
            nc = c
            if c < ec and used[r][c + 1] == 0:
                nc = c + 1
            elif r < er and used[r + 1][c] == 0:
                nr = r + 1
            elif r > er and used[r - 1][c] == 0:
                nr = r - 1
            used[r][c] = 0
            used[nr][nc] = 1
            next_.append([nr, nc])
        p = next_
    return t
```

```typescript
function evacuate(h: number, w: number, first: number[][]): number {
  // 出口は、右の壁の真ん中
  const er = 2;
  const ec = w - 1;
  let p = first.map((row) => [...row]);
  let t = 0;
  while (p.length > 0) {
    t++;
    const order = Array.from({ length: p.length }, (_, i) => i);
    const used = Array.from({ length: h }, () => Array<number>(w).fill(0));
    const next: number[][] = [];
    for (const q of p) {
      used[q[0]][q[1]] = 1;
    }
    order.sort((x, y) => Math.abs(p[x][0] - er) + Math.abs(p[x][1] - ec) - (Math.abs(p[y][0] - er) + Math.abs(p[y][1] - ec)));
    for (const i of order) {
      const r = p[i][0];
      const c = p[i][1];
      const d = Math.abs(r - er) + Math.abs(c - ec);
      if (d === 0) {
        used[r][c] = 0;
        continue;
      }
      let nr = r;
      let nc = c;
      if (c < ec && used[r][c + 1] === 0) {
        nc = c + 1;
      } else if (r < er && used[r + 1][c] === 0) {
        nr = r + 1;
      } else if (r > er && used[r - 1][c] === 0) {
        nr = r - 1;
      }
      used[r][c] = 0;
      used[nr][nc] = 1;
      next.push([nr, nc]);
    }
    p = next;
  }
  return t;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

int evacuate(int h, int w, const std::vector<std::vector<int>>& first) {
    // 出口は、右の壁の真ん中
    int er = 2;
    int ec = w - 1;
    std::vector<std::vector<int>> p = first;
    int t = 0;
    while ((int)p.size() > 0) {
        t++;
        std::vector<int> order = range((int)p.size());
        std::vector<std::vector<int>> used(h, std::vector<int>(w, 0));
        std::vector<std::vector<int>> next;
        for (const std::vector<int>& q : p) {
            used[q[0]][q[1]] = 1;
        }
        std::stable_sort(order.begin(), order.end(), [&](const auto& x, const auto& y) { return std::abs(p[x][0] - er) + std::abs(p[x][1] - ec) < std::abs(p[y][0] - er) + std::abs(p[y][1] - ec); });
        for (int i : order) {
            int r = p[i][0];
            int c = p[i][1];
            int d = std::abs(r - er) + std::abs(c - ec);
            if (d == 0) {
                used[r][c] = 0;
                continue;
            }
            int nr = r;
            int nc = c;
            if (c < ec && used[r][c + 1] == 0) {
                nc = c + 1;
            } else if (r < er && used[r + 1][c] == 0) {
                nr = r + 1;
            } else if (r > er && used[r - 1][c] == 0) {
                nr = r - 1;
            }
            used[r][c] = 0;
            used[nr][nc] = 1;
            next.push_back(std::vector<int>{nr, nc});
        }
        p = next;
    }
    return t;
}
```

```rust
fn evacuate(h: i32, w: i32, first: &[Vec<i32>]) -> i32 {
    // 出口は、右の壁の真ん中
    let er = 2;
    let ec = w - 1;
    let mut p = first.to_vec();
    let mut t: i32 = 0;
    while p.len() as i32 > 0 {
        t += 1;
        let mut order = (0..p.len() as i32).collect::<Vec<i32>>();
        let mut used = vec![vec![0; w as usize]; h as usize];
        let mut next: Vec<Vec<i32>> = vec![];
        for q in &p {
            used[q[0] as usize][q[1] as usize] = 1;
        }
        order.sort_by_key(|&i| (p[i as usize][0] - er).abs() + (p[i as usize][1] - ec).abs());
        for &i in &order {
            let r = p[i as usize][0];
            let c = p[i as usize][1];
            let d = (r - er).abs() + (c - ec).abs();
            if d == 0 {
                used[r as usize][c as usize] = 0;
                continue;
            }
            let mut nr = r;
            let mut nc = c;
            if c < ec && used[r as usize][(c + 1) as usize] == 0 {
                nc = c + 1;
            } else if r < er && used[(r + 1) as usize][c as usize] == 0 {
                nr = r + 1;
            } else if r > er && used[(r - 1) as usize][c as usize] == 0 {
                nr = r - 1;
            }
            used[r as usize][c as usize] = 0;
            used[nr as usize][nc as usize] = 1;
            next.push(vec![nr, nc]);
        }
        p = next.clone();
    }
    t
}
```

```csharp
static int Evacuate(int h, int w, List<List<int>> first)
{
    // 出口は、右の壁の真ん中
    int er = 2;
    int ec = w - 1;
    List<List<int>> p = first.Select(row => new List<int>(row)).ToList();
    int t = 0;
    while (p.Count > 0)
    {
        t++;
        List<int> order = Enumerable.Range(0, p.Count).ToList();
        List<List<int>> used = Enumerable.Range(0, h).Select(_ => Enumerable.Repeat(0, w).ToList()).ToList();
        var next = new List<List<int>>();
        foreach (List<int> q in p)
        {
            used[q[0]][q[1]] = 1;
        }
        order = order.OrderBy(i => Math.Abs(p[i][0] - er) + Math.Abs(p[i][1] - ec)).ToList();
        foreach (int i in order)
        {
            int r = p[i][0];
            int c = p[i][1];
            int d = Math.Abs(r - er) + Math.Abs(c - ec);
            if (d == 0)
            {
                used[r][c] = 0;
                continue;
            }
            int nr = r;
            int nc = c;
            if (c < ec && used[r][c + 1] == 0)
            {
                nc = c + 1;
            }
            else if (r < er && used[r + 1][c] == 0)
            {
                nr = r + 1;
            }
            else if (r > er && used[r - 1][c] == 0)
            {
                nr = r - 1;
            }
            used[r][c] = 0;
            used[nr][nc] = 1;
            next.Add(new List<int> { nr, nc });
        }
        p = next;
    }
    return t;
}
```
