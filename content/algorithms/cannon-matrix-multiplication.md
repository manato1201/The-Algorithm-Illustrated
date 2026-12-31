---
name: キャノンのアルゴリズム
category: 並行処理・並列アルゴリズム
subcategory: 並列計算パターン
complexity: O(n³ ÷ p)
summary: 行列のかけらを、横と縦に 1 つずつ回しながら掛けることで、となりとの通信だけで行列の積を求める。
---

## 概要

大きな行列は 1 台のメモリに入らない。1969 年、キャノンは、かけらを持った計算機を格子に並べ、まずずらしておいてから、A は左へ、B は上へと回せば、いつもちょうど掛け合わせるべき相手が手元に来ることを示した。メモリも通信も少なくて済む。

## 仕組み

1. i 行目の A を左へ i 回、j 列目の B を上へ j 回ずらしておく
2. 手元の A と B を掛けて足す
3. A を左へ、B を上へ 1 つ回す。これを n 回

## 特性・トレードオフ

- **通信**: いつも、となりの計算機とだけ
- **条件**: 計算機を正方形に並べる

## 実装例

`cannon([[1,2,0],[3,1,1],[0,2,1]],[[2,1,1],[0,1,3],[1,0,2]])` の結果は `[[2,3,7],[7,4,8],[1,2,8]]`(図と同じ入力)。

```python
def cannon(a: list[list[int]], b: list[list[int]]) -> list[list[int]]:
    n = len(a)
    c = [[0] * n for _ in range(n)]
    x = [[0] * n for _ in range(n)]
    y = [[0] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            x[i][j] = a[i][(j + i) % n]
            y[i][j] = b[(i + j) % n][j]
    for t in range(n):
        nx = [[0] * n for _ in range(n)]
        ny = [[0] * n for _ in range(n)]
        for i in range(n):
            for j in range(n):
                c[i][j] += x[i][j] * y[i][j]
                nx[i][j] = x[i][(j + 1) % n]
                ny[i][j] = y[(i + 1) % n][j]
        x = nx
        y = ny
    return c
```

```typescript
function cannon(a: number[][], b: number[][]): number[][] {
  const n = a.length;
  const c = Array.from({ length: n }, () => Array<number>(n).fill(0));
  let x = Array.from({ length: n }, () => Array<number>(n).fill(0));
  let y = Array.from({ length: n }, () => Array<number>(n).fill(0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      x[i][j] = a[i][(j + i) % n];
      y[i][j] = b[(i + j) % n][j];
    }
  }
  for (let t = 0; t < n; t++) {
    const nx = Array.from({ length: n }, () => Array<number>(n).fill(0));
    const ny = Array.from({ length: n }, () => Array<number>(n).fill(0));
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        c[i][j] += x[i][j] * y[i][j];
        nx[i][j] = x[i][(j + 1) % n];
        ny[i][j] = y[(i + 1) % n][j];
      }
    }
    x = nx;
    y = ny;
  }
  return c;
}
```

```cpp
#include <vector>

std::vector<std::vector<int>> cannon(const std::vector<std::vector<int>>& a, const std::vector<std::vector<int>>& b) {
    int n = (int)a.size();
    std::vector<std::vector<int>> c(n, std::vector<int>(n, 0));
    std::vector<std::vector<int>> x(n, std::vector<int>(n, 0));
    std::vector<std::vector<int>> y(n, std::vector<int>(n, 0));
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            x[i][j] = a[i][(j + i) % n];
            y[i][j] = b[(i + j) % n][j];
        }
    }
    for (int t = 0; t < n; t++) {
        std::vector<std::vector<int>> nx(n, std::vector<int>(n, 0));
        std::vector<std::vector<int>> ny(n, std::vector<int>(n, 0));
        for (int i = 0; i < n; i++) {
            for (int j = 0; j < n; j++) {
                c[i][j] += x[i][j] * y[i][j];
                nx[i][j] = x[i][(j + 1) % n];
                ny[i][j] = y[(i + 1) % n][j];
            }
        }
        x = nx;
        y = ny;
    }
    return c;
}
```

```rust
fn cannon(a: &[Vec<i32>], b: &[Vec<i32>]) -> Vec<Vec<i32>> {
    let n = a.len() as i32;
    let mut c = vec![vec![0; n as usize]; n as usize];
    let mut x = vec![vec![0; n as usize]; n as usize];
    let mut y = vec![vec![0; n as usize]; n as usize];
    for i in 0..n {
        for j in 0..n {
            x[i as usize][j as usize] = a[i as usize][((j + i) % n) as usize];
            y[i as usize][j as usize] = b[((i + j) % n) as usize][j as usize];
        }
    }
    for t in 0..n {
        let mut nx = vec![vec![0; n as usize]; n as usize];
        let mut ny = vec![vec![0; n as usize]; n as usize];
        for i in 0..n {
            for j in 0..n {
                c[i as usize][j as usize] += x[i as usize][j as usize] * y[i as usize][j as usize];
                nx[i as usize][j as usize] = x[i as usize][((j + 1) % n) as usize];
                ny[i as usize][j as usize] = y[((i + 1) % n) as usize][j as usize];
            }
        }
        x = nx.clone();
        y = ny.clone();
    }
    c
}
```

```csharp
static List<List<int>> Cannon(List<List<int>> a, List<List<int>> b)
{
    int n = a.Count;
    List<List<int>> c = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    List<List<int>> x = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    List<List<int>> y = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
    for (int i = 0; i < n; i++)
    {
        for (int j = 0; j < n; j++)
        {
            x[i][j] = a[i][(j + i) % n];
            y[i][j] = b[(i + j) % n][j];
        }
    }
    for (int t = 0; t < n; t++)
    {
        List<List<int>> nx = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
        List<List<int>> ny = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0, n).ToList()).ToList();
        for (int i = 0; i < n; i++)
        {
            for (int j = 0; j < n; j++)
            {
                c[i][j] += x[i][j] * y[i][j];
                nx[i][j] = x[i][(j + 1) % n];
                ny[i][j] = y[(i + 1) % n][j];
            }
        }
        x = nx;
        y = ny;
    }
    return c;
}
```
