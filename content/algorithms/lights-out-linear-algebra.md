---
name: ライツアウト(全部消すパズル)
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(マスの数³)
summary: 押すと自分と上下左右が裏返る明かりを全部消す。「2 回押すと元に戻る」ことから、0 と 1 だけの連立方程式として解く。
---

## 概要

1995 年に売り出されて人気になった遊び。どの順に押しても結果は同じで、同じ所を 2 回押すと元に戻る。だから、押すか押さないかの 0 と 1 を決めるだけの問題になり、足し算を XOR に替えた、ふつうの連立方程式の解き方がそのまま使える。

## 仕組み

1. マスごとに「自分と、となりを押した数の和 = 明かり」の式を立てる
2. 足し算を XOR にして、掃き出し法を行う
3. 答えが 1 の所を押す

## 特性・トレードオフ

- **解けない形**: 5 × 5 では、4 分の 1 の並びしか消せない

## 実装例

`lightsOut([[1,0,1],[0,1,1],[1,1,0]])` の結果は `[[0,0],[0,1],[0,2],[1,0],[1,1],[1,2],[2,0],[2,1]]`(図と同じ入力)。

```python
def lights_out(on: list[list[int]]) -> list[list[int]]:
    n = len(on)
    m = n * n
    eq: list[list[int]] = []
    for i in range(m):
        row = [0] * (m + 1)
        for j in range(m):
            if abs(i // n - j // n) + abs(i % n - j % n) <= 1:
                row[j] = 1
        row[m] = on[i // n][i % n]
        eq.append(row)
    for c in range(m):
        p = c
        while eq[p][c] == 0:
            p += 1
        for k in range(m + 1):
            t = eq[c][k]
            eq[c][k] = eq[p][k]
            eq[p][k] = t
        for i in range(m):
            if i == c or eq[i][c] == 0:
                continue
            for k in range(m + 1):
                eq[i][k] ^= eq[c][k]
    out: list[list[int]] = []
    for i in range(m):
        if eq[i][m] == 1:
            out.append([i // n, i % n])
    return out
```

```typescript
function lightsOut(on: number[][]): number[][] {
  const n = on.length;
  const m = n * n;
  const eq: number[][] = [];
  for (let i = 0; i < m; i++) {
    const row = Array<number>(m + 1).fill(0);
    for (let j = 0; j < m; j++) {
      if (Math.abs(Math.floor(i / n) - Math.floor(j / n)) + Math.abs(i % n - j % n) <= 1) {
        row[j] = 1;
      }
    }
    row[m] = on[Math.floor(i / n)][i % n];
    eq.push(row);
  }
  for (let c = 0; c < m; c++) {
    let p = c;
    while (eq[p][c] === 0) {
      p++;
    }
    for (let k = 0; k <= m; k++) {
      const t = eq[c][k];
      eq[c][k] = eq[p][k];
      eq[p][k] = t;
    }
    for (let i = 0; i < m; i++) {
      if (i === c || eq[i][c] === 0) {
        continue;
      }
      for (let k = 0; k <= m; k++) {
        eq[i][k] ^= eq[c][k];
      }
    }
  }
  const out: number[][] = [];
  for (let i = 0; i < m; i++) {
    if (eq[i][m] === 1) {
      out.push([Math.floor(i / n), i % n]);
    }
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<std::vector<int>> lightsOut(const std::vector<std::vector<int>>& on) {
    int n = (int)on.size();
    int m = n * n;
    std::vector<std::vector<int>> eq;
    for (int i = 0; i < m; i++) {
        std::vector<int> row(m + 1, 0);
        for (int j = 0; j < m; j++) {
            if (std::abs(i / n - j / n) + std::abs(i % n - j % n) <= 1) {
                row[j] = 1;
            }
        }
        row[m] = on[i / n][i % n];
        eq.push_back(row);
    }
    for (int c = 0; c < m; c++) {
        int p = c;
        while (eq[p][c] == 0) {
            p++;
        }
        for (int k = 0; k <= m; k++) {
            int t = eq[c][k];
            eq[c][k] = eq[p][k];
            eq[p][k] = t;
        }
        for (int i = 0; i < m; i++) {
            if (i == c || eq[i][c] == 0) {
                continue;
            }
            for (int k = 0; k <= m; k++) {
                eq[i][k] ^= eq[c][k];
            }
        }
    }
    std::vector<std::vector<int>> out;
    for (int i = 0; i < m; i++) {
        if (eq[i][m] == 1) {
            out.push_back(std::vector<int>{i / n, i % n});
        }
    }
    return out;
}
```

```rust
fn lights_out(on: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let n = on.len() as i32;
    let m = n * n;
    let mut eq: Vec<Vec<i32>> = vec![];
    for i in 0..m {
        let mut row = vec![0; (m + 1) as usize];
        for j in 0..m {
            if (i / n - j / n).abs() + (i % n - j % n).abs() <= 1 {
                row[j as usize] = 1;
            }
        }
        row[m as usize] = on[(i / n) as usize][(i % n) as usize];
        eq.push(row.clone());
    }
    for c in 0..m {
        let mut p = c;
        while eq[p as usize][c as usize] == 0 {
            p += 1;
        }
        for k in 0..=m {
            let t = eq[c as usize][k as usize];
            eq[c as usize][k as usize] = eq[p as usize][k as usize];
            eq[p as usize][k as usize] = t;
        }
        for i in 0..m {
            if i == c || eq[i as usize][c as usize] == 0 {
                continue;
            }
            for k in 0..=m {
                eq[i as usize][k as usize] ^= eq[c as usize][k as usize];
            }
        }
    }
    let mut out: Vec<Vec<i32>> = vec![];
    for i in 0..m {
        if eq[i as usize][m as usize] == 1 {
            out.push(vec![i / n, i % n]);
        }
    }
    out
}
```

```csharp
static List<List<int>> LightsOut(List<List<int>> on)
{
    int n = on.Count;
    int m = n * n;
    var eq = new List<List<int>>();
    for (int i = 0; i < m; i++)
    {
        List<int> row = Enumerable.Repeat(0, m + 1).ToList();
        for (int j = 0; j < m; j++)
        {
            if (Math.Abs(i / n - j / n) + Math.Abs(i % n - j % n) <= 1)
            {
                row[j] = 1;
            }
        }
        row[m] = on[i / n][i % n];
        eq.Add(row);
    }
    for (int c = 0; c < m; c++)
    {
        int p = c;
        while (eq[p][c] == 0)
        {
            p++;
        }
        for (int k = 0; k <= m; k++)
        {
            int t = eq[c][k];
            eq[c][k] = eq[p][k];
            eq[p][k] = t;
        }
        for (int i = 0; i < m; i++)
        {
            if (i == c || eq[i][c] == 0)
            {
                continue;
            }
            for (int k = 0; k <= m; k++)
            {
                eq[i][k] ^= eq[c][k];
            }
        }
    }
    var @out = new List<List<int>>();
    for (int i = 0; i < m; i++)
    {
        if (eq[i][m] == 1)
        {
            @out.Add(new List<int> { i / n, i % n });
        }
    }
    return @out;
}
```
