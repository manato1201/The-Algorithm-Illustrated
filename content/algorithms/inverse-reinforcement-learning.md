---
name: 逆強化学習(得を推し量る)
category: 強化学習
subcategory: モデルベース・探索
complexity: "1 回が O(計画の計算)"
summary: 人の動きが「いちばんよい動き」になるような得の重みを探し、何を大切にしているかを読み取る。
---

## 概要

まねるだけでは、道が変わると役に立たない。「なぜそう動いたか」が分かれば、知らない場所でも同じ考えで動ける。2000 年、ンとラッセルが問題として示し、2004 年には、手本との特徴の差で重みを直す方法が作られた。運転の好みを学ぶ研究などに使われている。

## 仕組み

1. いまの重みで、最もよい道を計算する
2. 手本の道と、通ったマスの種類の数を比べる
3. 手本が多く通った種類の重みを上げ、少ない種類を下げる

## 特性・トレードオフ

- **終わり**: 計算した道が、手本と同じになったとき
- **注意**: 同じ動きを説明できる得は、いくつもある

## 実装例

`inverseReward(["..g.",".rg.","..r.","...."],[[0,0],[1,0],[2,0],[3,0],[3,1],[3,2],[3,3]],8)` の結果は `[2,3,3]`(図と同じ入力)。

```python
def inverse_reward(rows: list[str], demo: list[list[int]], rounds: int) -> list[int]:
    map: list[list[int]] = []
    cost = [2, 1, 1]
    for r in rows:
        line: list[int] = []
        for c in r:
            line.append(1 if c == "g" else 2 if c == "r" else 0)
        map.append(line)
    n = len(map)
    want = [0] * 3
    for y, x in demo:
        want[map[y][x]] += 1
    for t in range(rounds):
        # 右と下だけに進む、いちばん費用の小さい道
        best = [[0] * n for _ in range(n)]
        for y in range(n - 1, -1, -1):
            for x in range(n - 1, -1, -1):
                v = 10**9
                if y + 1 < n:
                    v = min(v, best[y + 1][x])
                if x + 1 < n:
                    v = min(v, best[y][x + 1])
                best[y][x] = cost[map[y][x]] + (0 if v == 10**9 else v)
        y = 0
        x = 0
        got = [0] * 3
        path = [[0, 0]]
        got[map[0][0]] += 1
        while y + x < 2 * n - 2:
            if x == n - 1 or y < n - 1 and best[y + 1][x] < best[y][x + 1]:
                y += 1
            else:
                x += 1
            got[map[y][x]] += 1
            path.append([y, x])
        if got[0] == want[0] and got[1] == want[1]:
            break
        for k in range(3):
            if got[k] > want[k]:
                cost[k] += 1
    return cost
```

```typescript
function inverseReward(rows: string[], demo: number[][], rounds: number): number[] {
  const map: number[][] = [];
  const cost = [2, 1, 1];
  for (const r of rows) {
    const line: number[] = [];
    for (const c of r) {
      line.push(c === "g" ? 1 : c === "r" ? 2 : 0);
    }
    map.push(line);
  }
  const n = map.length;
  const want = Array<number>(3).fill(0);
  for (const [y, x] of demo) {
    want[map[y][x]]++;
  }
  for (let t = 0; t < rounds; t++) {
    // 右と下だけに進む、いちばん費用の小さい道
    const best = Array.from({ length: n }, () => Array<number>(n).fill(0));
    for (let y = n - 1; y >= 0; y--) {
      for (let x = n - 1; x >= 0; x--) {
        let v = 1e9;
        if (y + 1 < n) {
          v = Math.min(v, best[y + 1][x]);
        }
        if (x + 1 < n) {
          v = Math.min(v, best[y][x + 1]);
        }
        best[y][x] = cost[map[y][x]] + (v === 1e9 ? 0 : v);
      }
    }
    let y = 0;
    let x = 0;
    const got = Array<number>(3).fill(0);
    const path: number[][] = [[0, 0]];
    got[map[0][0]]++;
    while (y + x < 2 * n - 2) {
      if (x === n - 1 || y < n - 1 && best[y + 1][x] < best[y][x + 1]) {
        y++;
      } else {
        x++;
      }
      got[map[y][x]]++;
      path.push([y, x]);
    }
    if (got[0] === want[0] && got[1] === want[1]) {
      break;
    }
    for (let k = 0; k < 3; k++) {
      if (got[k] > want[k]) {
        cost[k]++;
      }
    }
  }
  return cost;
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

std::vector<int> inverseReward(const std::vector<std::string>& rows, const std::vector<std::vector<int>>& demo, int rounds) {
    std::vector<std::vector<int>> map;
    std::vector<int> cost = {2, 1, 1};
    for (const std::string& r : rows) {
        std::vector<int> line;
        for (char c : r) {
            line.push_back(c == 'g' ? 1 : c == 'r' ? 2 : 0);
        }
        map.push_back(line);
    }
    int n = (int)map.size();
    std::vector<int> want(3, 0);
    for (const auto& item : demo) {
        int y = item[0], x = item[1];
        want[map[y][x]]++;
    }
    for (int t = 0; t < rounds; t++) {
        // 右と下だけに進む、いちばん費用の小さい道
        std::vector<std::vector<int>> best(n, std::vector<int>(n, 0));
        for (int y = n - 1; y >= 0; y--) {
            for (int x = n - 1; x >= 0; x--) {
                int v = 1000000000;
                if (y + 1 < n) {
                    v = std::min(v, best[y + 1][x]);
                }
                if (x + 1 < n) {
                    v = std::min(v, best[y][x + 1]);
                }
                best[y][x] = cost[map[y][x]] + (v == 1000000000 ? 0 : v);
            }
        }
        int y = 0;
        int x = 0;
        std::vector<int> got(3, 0);
        std::vector<std::vector<int>> path = {std::vector<int>{0, 0}};
        got[map[0][0]]++;
        while (y + x < 2 * n - 2) {
            if (x == n - 1 || y < n - 1 && best[y + 1][x] < best[y][x + 1]) {
                y++;
            } else {
                x++;
            }
            got[map[y][x]]++;
            path.push_back(std::vector<int>{y, x});
        }
        if (got[0] == want[0] && got[1] == want[1]) {
            break;
        }
        for (int k = 0; k < 3; k++) {
            if (got[k] > want[k]) {
                cost[k]++;
            }
        }
    }
    return cost;
}
```

```rust
fn inverse_reward(rows: &[String], demo: &[Vec<i32>], rounds: i32) -> Vec<i32> {
    let mut map: Vec<Vec<i32>> = vec![];
    let mut cost = vec![2, 1, 1];
    for r in rows {
        let mut line: Vec<i32> = vec![];
        for c in r.chars() {
            line.push(if c == 'g' { 1 } else { if c == 'r' { 2 } else { 0 } });
        }
        map.push(line.clone());
    }
    let n = map.len() as i32;
    let mut want = vec![0; 3];
    for item in demo {
        let (y, x) = (item[0], item[1]);
        want[map[y as usize][x as usize] as usize] += 1;
    }
    for t in 0..rounds {
        // 右と下だけに進む、いちばん費用の小さい道
        let mut best = vec![vec![0; n as usize]; n as usize];
        for y in (0..=n - 1).rev() {
            for x in (0..=n - 1).rev() {
                let mut v = 1_000_000_000;
                if y + 1 < n {
                    v = v.min(best[(y + 1) as usize][x as usize]);
                }
                if x + 1 < n {
                    v = v.min(best[y as usize][(x + 1) as usize]);
                }
                best[y as usize][x as usize] = cost[map[y as usize][x as usize] as usize] + (if v == 1_000_000_000 { 0 } else { v });
            }
        }
        let mut y: i32 = 0;
        let mut x: i32 = 0;
        let mut got = vec![0; 3];
        let mut path = vec![vec![0, 0]];
        got[map[0][0] as usize] += 1;
        while y + x < 2 * n - 2 {
            if x == n - 1 || y < n - 1 && best[(y + 1) as usize][x as usize] < best[y as usize][(x + 1) as usize] {
                y += 1;
            } else {
                x += 1;
            }
            got[map[y as usize][x as usize] as usize] += 1;
            path.push(vec![y, x]);
        }
        if got[0] == want[0] && got[1] == want[1] {
            break;
        }
        for k in 0..3 {
            if got[k as usize] > want[k as usize] {
                cost[k as usize] += 1;
            }
        }
    }
    cost
}
```

```csharp
static List<int> InverseReward(List<string> rows, List<List<int>> demo, int rounds)
{
    var map = new List<List<int>>();
    var cost = new List<int> { 2, 1, 1 };
    foreach (string r in rows)
    {
        var line = new List<int>();
        foreach (char c in r)
        {
            line.Add(c == 'g' ? 1 : c == 'r' ? 2 : 0);
        }
        map.Add(line);
    }
    int n = map.Count;
    List<int> want = Enumerable.Repeat(0, 3).ToList();
    foreach (var item in demo)
    {
        int y = item[0], x = item[1];
        want[map[y][x]]++;
    }
    for (int t = 0; t < rounds; t++)
    {
        // 右と下だけに進む、いちばん費用の小さい道
        List<List<int>> best = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
        for (int y2 = n - 1; y2 >= 0; y2--)
        {
            for (int x2 = n - 1; x2 >= 0; x2--)
            {
                int v = 1_000_000_000;
                if (y2 + 1 < n)
                {
                    v = Math.Min(v, best[y2 + 1][x2]);
                }
                if (x2 + 1 < n)
                {
                    v = Math.Min(v, best[y2][x2 + 1]);
                }
                best[y2][x2] = cost[map[y2][x2]] + (v == 1_000_000_000 ? 0 : v);
            }
        }
        int y = 0;
        int x = 0;
        List<int> got = Enumerable.Repeat(0, 3).ToList();
        var path = new List<List<int>> { new List<int> { 0, 0 } };
        got[map[0][0]]++;
        while (y + x < 2 * n - 2)
        {
            if (x == n - 1 || y < n - 1 && best[y + 1][x] < best[y][x + 1])
            {
                y++;
            }
            else
            {
                x++;
            }
            got[map[y][x]]++;
            path.Add(new List<int> { y, x });
        }
        if (got[0] == want[0] && got[1] == want[1])
        {
            break;
        }
        for (int k = 0; k < 3; k++)
        {
            if (got[k] > want[k])
            {
                cost[k]++;
            }
        }
    }
    return cost;
}
```
