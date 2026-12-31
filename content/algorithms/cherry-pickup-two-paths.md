---
name: さくらんぼ拾い(行きと帰り)
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n³)
summary: 角から角まで行って戻る間に拾える数の最大を、「2 人が同時に行く」と読みかえて、1 回の表で求める。
---

## 概要

行きで欲張っていちばん多い道を選ぶと、帰りに拾う物がなくなり、合計では損をすることがある。帰り道を逆向きにすれば、2 人が同時に出発して、別々の道で角まで行くのと同じだ。2 人の歩数は同じなので、覚える数は、歩数とそれぞれの行だけでよい。

## 仕組み

1. 帰りを、もう 1 人の行きと読みかえる
2. 歩数 t で、2 人の行 a と b だけを覚える(列は t − 行 で決まる)
3. 同じマスにいるときは、1 回だけ数える
4. 前の 4 通りの来方から、最大を取る

## 特性・トレードオフ

- **欲張りがだめな理由**: 1 人ずつ決めると、もう 1 人の分を減らす
- **広げると**: 3 人でも、覚える行を 1 つ増やすだけ

## 実装例

`cherries([[1,1,0,2],[0,3,1,0],[2,0,1,1],[1,0,2,1]])` の結果は `14`(図と同じ入力)。

```python
def cherries(a: list[list[int]]) -> int:
    n = len(a)
    old = [[-1] * n for _ in range(n)]
    old[0][0] = a[0][0]
    for t in range(1, 2 * n - 2 + 1):
        now = [[-1] * n for _ in range(n)]
        for i in range(n):
            for j in range(n):
                if t - i < 0 or t - i >= n or t - j < 0 or t - j >= n:
                    continue
                best = -1
                for di in range(2):
                    for dj in range(2):
                        if i - di < 0 or j - dj < 0:
                            continue
                        if old[i - di][j - dj] > best:
                            best = old[i - di][j - dj]
                if best < 0:
                    continue
                now[i][j] = best + a[i][t - i]
                if i != j:
                    now[i][j] += a[j][t - j]
        old = now
    return old[n - 1][n - 1]
```

```typescript
function cherries(a: number[][]): number {
  const n = a.length;
  let old = Array.from({ length: n }, () => Array<number>(n).fill(-1));
  old[0][0] = a[0][0];
  for (let t = 1; t <= 2 * n - 2; t++) {
    const now = Array.from({ length: n }, () => Array<number>(n).fill(-1));
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (t - i < 0 || t - i >= n || t - j < 0 || t - j >= n) {
          continue;
        }
        let best = -1;
        for (let di = 0; di < 2; di++) {
          for (let dj = 0; dj < 2; dj++) {
            if (i - di < 0 || j - dj < 0) {
              continue;
            }
            if (old[i - di][j - dj] > best) {
              best = old[i - di][j - dj];
            }
          }
        }
        if (best < 0) {
          continue;
        }
        now[i][j] = best + a[i][t - i];
        if (i !== j) {
          now[i][j] += a[j][t - j];
        }
      }
    }
    old = now;
  }
  return old[n - 1][n - 1];
}
```

```cpp
#include <vector>

int cherries(const std::vector<std::vector<int>>& a) {
    int n = (int)a.size();
    std::vector<std::vector<int>> old(n, std::vector<int>(n, -1));
    old[0][0] = a[0][0];
    for (int t = 1; t <= 2 * n - 2; t++) {
        std::vector<std::vector<int>> now(n, std::vector<int>(n, -1));
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                if (t - i < 0 || t - i >= n || t - j < 0 || t - j >= n) {
                    continue;
                }
                int best = -1;
                for (int di = 0; di < 2; di++) {
                    for (int dj = 0; dj < 2; dj++) {
                        if (i - di < 0 || j - dj < 0) {
                            continue;
                        }
                        if (old[i - di][j - dj] > best) {
                            best = old[i - di][j - dj];
                        }
                    }
                }
                if (best < 0) {
                    continue;
                }
                now[i][j] = best + a[i][t - i];
                if (i != j) {
                    now[i][j] += a[j][t - j];
                }
            }
        }
        old = now;
    }
    return old[n - 1][n - 1];
}
```

```rust
fn cherries(a: &[Vec<i32>]) -> i32 {
    let n = a.len() as i32;
    let mut old = vec![vec![-1; n as usize]; n as usize];
    old[0][0] = a[0][0];
    for t in 1..=2 * n - 2 {
        let mut now = vec![vec![-1; n as usize]; n as usize];
        for i in 0..n {
            for j in 0..n {
                if t - i < 0 || t - i >= n || t - j < 0 || t - j >= n {
                    continue;
                }
                let mut best: i32 = -1;
                for di in 0..2 {
                    for dj in 0..2 {
                        if i - di < 0 || j - dj < 0 {
                            continue;
                        }
                        if old[(i - di) as usize][(j - dj) as usize] > best {
                            best = old[(i - di) as usize][(j - dj) as usize];
                        }
                    }
                }
                if best < 0 {
                    continue;
                }
                now[i as usize][j as usize] = best + a[i as usize][(t - i) as usize];
                if i != j {
                    now[i as usize][j as usize] += a[j as usize][(t - j) as usize];
                }
            }
        }
        old = now.clone();
    }
    old[(n - 1) as usize][(n - 1) as usize]
}
```

```csharp
static int Cherries(List<List<int>> a)
{
    int n = a.Count;
    List<List<int>> old = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(-1, n).ToList()).ToList();
    old[0][0] = a[0][0];
    for (int t = 1; t <= 2 * n - 2; t++)
    {
        List<List<int>> now = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(-1, n).ToList()).ToList();
        for (int i = 0; i < n; i++)
        {
            for (int j = 0; j < n; j++)
            {
                if (t - i < 0 || t - i >= n || t - j < 0 || t - j >= n)
                {
                    continue;
                }
                int best = -1;
                for (int di = 0; di < 2; di++)
                {
                    for (int dj = 0; dj < 2; dj++)
                    {
                        if (i - di < 0 || j - dj < 0)
                        {
                            continue;
                        }
                        if (old[i - di][j - dj] > best)
                        {
                            best = old[i - di][j - dj];
                        }
                    }
                }
                if (best < 0)
                {
                    continue;
                }
                now[i][j] = best + a[i][t - i];
                if (i != j)
                {
                    now[i][j] += a[j][t - j];
                }
            }
        }
        old = now;
    }
    return old[n - 1][n - 1];
}
```
