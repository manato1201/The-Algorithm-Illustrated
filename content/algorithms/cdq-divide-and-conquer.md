---
name: CDQ 分割統治
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n log² n)
summary: 時刻の順の出来事を半分に分け、「前半が後半に与える影響」だけを、並べ替えながらまとめて数える。
---

## 概要

「x も y も時刻も自分より小さいものの個数」のような 3 つの条件は、木を何重にも重ねると複雑になる。中国の競技者、陳丹琦が 2008 年に広めたこの方法は、時刻で半分に切り、前半から後半への影響だけを数える。1 つの条件が自然に消えて、2 つの条件の問題になる。

## 仕組み

1. 出来事を前半と後半に分け、それぞれの中を先に解く
2. 前半の点が、後半の点に与える影響を数える
3. x の順にたどりながら、y の数を表に足して数える

## 特性・トレードオフ

- **計算量**: 表をフェニック木にすると O(n log² n)
- **条件**: 質問を先に全部もらえること

## 実装例

`countDominated([[2,3],[5,1],[4,6],[6,4],[1,5],[7,7],[3,2]])` の結果は `[0,0,1,2,0,5,0]`(図と同じ入力)。

```python
def solve(p: list[list[int]], l: int, r: int, out: list[int]) -> None:
    if r - l < 2:
        return
    m = (l + r) // 2
    solve(p, l, m, out)
    solve(p, m, r, out)
    a = list(range(r - l))
    for i in range(len(a)):
        a[i] += l
    a.sort(key=lambda i: p[i][0])
    row = [0] * 10
    for i in a:
        if i < m:
            row[p[i][1]] += 1
        else:
            for y in range(p[i][1]):
                out[i] += row[y]


def count_dominated(p: list[list[int]]) -> list[int]:
    out = [0] * len(p)
    solve(p, 0, len(p), out)
    return out
```

```typescript
function solve(p: number[][], l: number, r: number, out: number[]): void {
  if (r - l < 2) {
    return;
  }
  const m = Math.floor((l + r) / 2);
  solve(p, l, m, out);
  solve(p, m, r, out);
  const a = Array.from({ length: r - l }, (_, i) => i);
  for (let i = 0; i < a.length; i++) {
    a[i] += l;
  }
  a.sort((x, y) => p[x][0] - p[y][0]);
  const row = Array<number>(10).fill(0);
  for (const i of a) {
    if (i < m) {
      row[p[i][1]]++;
    } else {
      for (let y = 0; y < p[i][1]; y++) {
        out[i] += row[y];
      }
    }
  }
}

function countDominated(p: number[][]): number[] {
  const out = Array<number>(p.length).fill(0);
  solve(p, 0, p.length, out);
  return out;
}
```

```cpp
#include <algorithm>
#include <numeric>
#include <vector>

// 0, 1, …, n-1
std::vector<int> range(int n) {
    std::vector<int> v(n);
    std::iota(v.begin(), v.end(), 0);
    return v;
}

void solve(const std::vector<std::vector<int>>& p, int l, int r, std::vector<int>& out) {
    if (r - l < 2) {
        return;
    }
    int m = (l + r) / 2;
    solve(p, l, m, out);
    solve(p, m, r, out);
    std::vector<int> a = range(r - l);
    for (int i = 0; i < (int)a.size(); i++) {
        a[i] += l;
    }
    std::stable_sort(a.begin(), a.end(), [&](const auto& x, const auto& y) { return p[x][0] < p[y][0]; });
    std::vector<int> row(10, 0);
    for (int i : a) {
        if (i < m) {
            row[p[i][1]]++;
        } else {
            for (int y = 0; y < p[i][1]; y++) {
                out[i] += row[y];
            }
        }
    }
}

std::vector<int> countDominated(const std::vector<std::vector<int>>& p) {
    std::vector<int> out((int)p.size(), 0);
    solve(p, 0, (int)p.size(), out);
    return out;
}
```

```rust
fn solve(p: &[Vec<i32>], l: i32, r: i32, out: &mut Vec<i32>) {
    if r - l < 2 {
        return;
    }
    let m = (l + r) / 2;
    solve(p, l, m, out);
    solve(p, m, r, out);
    let mut a = (0..(r - l)).collect::<Vec<i32>>();
    for i in 0..a.len() as i32 {
        a[i as usize] += l;
    }
    a.sort_by_key(|&i| p[i as usize][0]);
    let mut row = vec![0; 10];
    for &i in &a {
        if i < m {
            row[p[i as usize][1] as usize] += 1;
        } else {
            for y in 0..p[i as usize][1] {
                out[i as usize] += row[y as usize];
            }
        }
    }
}

fn count_dominated(p: &[Vec<i32>]) -> Vec<i32> {
    let mut out = vec![0; (p.len() as i32) as usize];
    solve(p, 0, p.len() as i32, &mut out);
    out
}
```

```csharp
static void Solve(List<List<int>> p, int l, int r, List<int> @out)
{
    if (r - l < 2)
    {
        return;
    }
    int m = (l + r) / 2;
    Solve(p, l, m, @out);
    Solve(p, m, r, @out);
    List<int> a = Enumerable.Range(0, r - l).ToList();
    for (int i = 0; i < a.Count; i++)
    {
        a[i] += l;
    }
    a = a.OrderBy(i => p[i][0]).ToList();
    List<int> row = Enumerable.Repeat(0, 10).ToList();
    foreach (int i in a)
    {
        if (i < m)
        {
            row[p[i][1]]++;
        }
        else
        {
            for (int y = 0; y < p[i][1]; y++)
            {
                @out[i] += row[y];
            }
        }
    }
}

static List<int> CountDominated(List<List<int>> p)
{
    List<int> @out = Enumerable.Repeat(0, p.Count).ToList();
    Solve(p, 0, p.Count, @out);
    return @out;
}
```
