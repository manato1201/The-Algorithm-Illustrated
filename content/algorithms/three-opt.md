---
name: "3-opt 法"
category: 最適化・確率的手法
subcategory: 局所探索
complexity: "1 回りが O(n³)"
summary: 回り道から 3 本の道を切り、つなぎ直して短くする。2 本だけの方法では直せない、部分の引っ越しができる。
---

## 概要

1965 年、リンは、2 本の切りかえで行き止まりになった巡回路でも、3 本を同時に変えればまだ短くできることを示した。中でも「一部分を向きを変えずに別の所へ移す」形は、2 本では 1 度に作れない。のちのリン・カーニハン法の出発点になった。

## 仕組み

1. 道を 3 か所で切り、A・B・C の 3 つに分ける
2. つなぎ方を試し、いちばん短くなる物を選ぶ
3. 短くなる切り方がなくなるまでくり返す

## 特性・トレードオフ

- **手間**: 切り方が n³ 通り。大きな問題では近い町だけを試す
- **仲間**: 部分を小さくした Or-opt

## 実装例

`threeOpt([[1,4],[2,6.4],[4.4,7],[6.8,6.2],[8,4],[6.6,1.6],[4.2,1],[2,1.8],[4.4,4]],[0,5,6,3,8,4,1,2,7])` の結果は `23.8455`(図と同じ入力)。

```python
import math

def three_opt(pts: list[list[float]], start: list[int]) -> float:
    n = len(pts)
    d = [[0.0] * n for _ in range(n)]
    tour: list[int] = []
    for v in start:
        tour.append(v)
    for i in range(n):
        for j in range(n):
            d[i][j] = math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1])
    moved = True
    while moved:
        moved = False
        top = 1e-9
        bi = 0
        bj = 0
        bk = 0
        bw = 0
        for i in range(1, n - 1):
            for j in range(i + 1, n):
                for k in range(j + 1, n + 1):
                    a = tour[i - 1]
                    b = tour[i]
                    c = tour[j - 1]
                    e = tour[j]
                    g = tour[k - 1]
                    h = tour[k % n]
                    old = d[a][b] + d[c][e] + d[g][h]
                    way = [d[a][e] + d[g][b] + d[c][h], d[a][c] + d[b][g] + d[e][h], d[a][e] + d[g][c] + d[b][h], d[a][g] + d[e][b] + d[c][h]]
                    for w in range(4):
                        if old - way[w] > top:
                            top = old - way[w]
                            bi = i
                            bj = j
                            bk = k
                            bw = w
        if bi > 0:
            next_: list[int] = []
            for q in range(bi):
                next_.append(tour[q])
            # w = 0: 後ろ, 前 / 1: 前を逆, 後ろを逆 / 2: 後ろ, 前を逆 / 3: 後ろを逆, 前
            if bw == 1:
                for q in range(bj - 1, bi - 1, -1):
                    next_.append(tour[q])
                for q in range(bk - 1, bj - 1, -1):
                    next_.append(tour[q])
            else:
                for q in range(bj, bk):
                    next_.append(tour[bk - 1 - (q - bj)] if bw == 3 else tour[q])
                for q in range(bi, bj):
                    next_.append(tour[bj - 1 - (q - bi)] if bw == 2 else tour[q])
            for q in range(bk, n):
                next_.append(tour[q])
            tour = next_
            moved = True
    len_ = 0.0
    for i in range(n):
        len_ += d[tour[i]][tour[(i + 1) % n]]
    return len_
```

```typescript
function threeOpt(pts: number[][], start: number[]): number {
  const n = pts.length;
  const d = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
  let tour: number[] = [];
  for (const v of start) {
    tour.push(v);
  }
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      d[i][j] = Math.hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
    }
  }
  let moved = true;
  while (moved) {
    moved = false;
    let top = 1e-9;
    let bi = 0;
    let bj = 0;
    let bk = 0;
    let bw = 0;
    for (let i = 1; i < n - 1; i++) {
      for (let j = i + 1; j < n; j++) {
        for (let k = j + 1; k <= n; k++) {
          const a = tour[i - 1];
          const b = tour[i];
          const c = tour[j - 1];
          const e = tour[j];
          const g = tour[k - 1];
          const h = tour[k % n];
          const old = d[a][b] + d[c][e] + d[g][h];
          const way = [d[a][e] + d[g][b] + d[c][h], d[a][c] + d[b][g] + d[e][h], d[a][e] + d[g][c] + d[b][h], d[a][g] + d[e][b] + d[c][h]];
          for (let w = 0; w < 4; w++) {
            if (old - way[w] > top) {
              top = old - way[w];
              bi = i;
              bj = j;
              bk = k;
              bw = w;
            }
          }
        }
      }
    }
    if (bi > 0) {
      const next: number[] = [];
      for (let q = 0; q < bi; q++) {
        next.push(tour[q]);
      }
      // w = 0: 後ろ, 前 / 1: 前を逆, 後ろを逆 / 2: 後ろ, 前を逆 / 3: 後ろを逆, 前
      if (bw === 1) {
        for (let q = bj - 1; q >= bi; q--) {
          next.push(tour[q]);
        }
        for (let q = bk - 1; q >= bj; q--) {
          next.push(tour[q]);
        }
      } else {
        for (let q = bj; q < bk; q++) {
          next.push(bw === 3 ? tour[bk - 1 - (q - bj)] : tour[q]);
        }
        for (let q = bi; q < bj; q++) {
          next.push(bw === 2 ? tour[bj - 1 - (q - bi)] : tour[q]);
        }
      }
      for (let q = bk; q < n; q++) {
        next.push(tour[q]);
      }
      tour = next;
      moved = true;
    }
  }
  let len = 0.0;
  for (let i = 0; i < n; i++) {
    len += d[tour[i]][tour[(i + 1) % n]];
  }
  return len;
}
```

```cpp
#include <cmath>
#include <vector>

double threeOpt(const std::vector<std::vector<double>>& pts, const std::vector<int>& start) {
    int n = (int)pts.size();
    std::vector<std::vector<double>> d(n, std::vector<double>(n, 0.0));
    std::vector<int> tour;
    for (int v : start) {
        tour.push_back(v);
    }
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            d[i][j] = std::hypot(pts[i][0] - pts[j][0], pts[i][1] - pts[j][1]);
        }
    }
    bool moved = true;
    while (moved) {
        moved = false;
        double top = 1e-9;
        int bi = 0;
        int bj = 0;
        int bk = 0;
        int bw = 0;
        for (int i = 1; i < n - 1; i++) {
            for (int j = i + 1; j < n; j++) {
                for (int k = j + 1; k <= n; k++) {
                    int a = tour[i - 1];
                    int b = tour[i];
                    int c = tour[j - 1];
                    int e = tour[j];
                    int g = tour[k - 1];
                    int h = tour[k % n];
                    double old = d[a][b] + d[c][e] + d[g][h];
                    std::vector<double> way = {d[a][e] + d[g][b] + d[c][h], d[a][c] + d[b][g] + d[e][h], d[a][e] + d[g][c] + d[b][h], d[a][g] + d[e][b] + d[c][h]};
                    for (int w = 0; w < 4; w++) {
                        if (old - way[w] > top) {
                            top = old - way[w];
                            bi = i;
                            bj = j;
                            bk = k;
                            bw = w;
                        }
                    }
                }
            }
        }
        if (bi > 0) {
            std::vector<int> next;
            for (int q = 0; q < bi; q++) {
                next.push_back(tour[q]);
            }
            // w = 0: 後ろ, 前 / 1: 前を逆, 後ろを逆 / 2: 後ろ, 前を逆 / 3: 後ろを逆, 前
            if (bw == 1) {
                for (int q = bj - 1; q >= bi; q--) {
                    next.push_back(tour[q]);
                }
                for (int q = bk - 1; q >= bj; q--) {
                    next.push_back(tour[q]);
                }
            } else {
                for (int q = bj; q < bk; q++) {
                    next.push_back(bw == 3 ? tour[bk - 1 - (q - bj)] : tour[q]);
                }
                for (int q = bi; q < bj; q++) {
                    next.push_back(bw == 2 ? tour[bj - 1 - (q - bi)] : tour[q]);
                }
            }
            for (int q = bk; q < n; q++) {
                next.push_back(tour[q]);
            }
            tour = next;
            moved = true;
        }
    }
    double len = 0.0;
    for (int i = 0; i < n; i++) {
        len += d[tour[i]][tour[(i + 1) % n]];
    }
    return len;
}
```

```rust
fn three_opt(pts: &[Vec<f64>], start: &[i32]) -> f64 {
    let n = pts.len() as i32;
    let mut d = vec![vec![0.0_f64; n as usize]; n as usize];
    let mut tour: Vec<i32> = vec![];
    for &v in start {
        tour.push(v);
    }
    for i in 0..n {
        for j in 0..n {
            d[i as usize][j as usize] = (pts[i as usize][0] - pts[j as usize][0]).hypot(pts[i as usize][1] - pts[j as usize][1]);
        }
    }
    let mut moved = true;
    while moved {
        moved = false;
        let mut top: f64 = 1e-9;
        let mut bi: i32 = 0;
        let mut bj: i32 = 0;
        let mut bk: i32 = 0;
        let mut bw: i32 = 0;
        for i in 1..n - 1 {
            for j in i + 1..n {
                for k in j + 1..=n {
                    let a = tour[(i - 1) as usize];
                    let b = tour[i as usize];
                    let c = tour[(j - 1) as usize];
                    let e = tour[j as usize];
                    let g = tour[(k - 1) as usize];
                    let h = tour[(k % n) as usize];
                    let old = d[a as usize][b as usize] + d[c as usize][e as usize] + d[g as usize][h as usize];
                    let way = vec![d[a as usize][e as usize] + d[g as usize][b as usize] + d[c as usize][h as usize], d[a as usize][c as usize] + d[b as usize][g as usize] + d[e as usize][h as usize], d[a as usize][e as usize] + d[g as usize][c as usize] + d[b as usize][h as usize], d[a as usize][g as usize] + d[e as usize][b as usize] + d[c as usize][h as usize]];
                    for w in 0..4 {
                        if old - way[w as usize] > top {
                            top = old - way[w as usize];
                            bi = i;
                            bj = j;
                            bk = k;
                            bw = w;
                        }
                    }
                }
            }
        }
        if bi > 0 {
            let mut next: Vec<i32> = vec![];
            for q in 0..bi {
                next.push(tour[q as usize]);
            }
            // w = 0: 後ろ, 前 / 1: 前を逆, 後ろを逆 / 2: 後ろ, 前を逆 / 3: 後ろを逆, 前
            if bw == 1 {
                for q in (bi..=bj - 1).rev() {
                    next.push(tour[q as usize]);
                }
                for q in (bj..=bk - 1).rev() {
                    next.push(tour[q as usize]);
                }
            } else {
                for q in bj..bk {
                    next.push(if bw == 3 { tour[(bk - 1 - (q - bj)) as usize] } else { tour[q as usize] });
                }
                for q in bi..bj {
                    next.push(if bw == 2 { tour[(bj - 1 - (q - bi)) as usize] } else { tour[q as usize] });
                }
            }
            for q in bk..n {
                next.push(tour[q as usize]);
            }
            tour = next.clone();
            moved = true;
        }
    }
    let mut len: f64 = 0.0;
    for i in 0..n {
        len += d[tour[i as usize] as usize][tour[((i + 1) % n) as usize] as usize];
    }
    len
}
```

```csharp
static double ThreeOpt(List<List<double>> pts, List<int> start)
{
    int n = pts.Count;
    List<List<double>> d = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
    var tour = new List<int>();
    foreach (int v in start)
    {
        tour.Add(v);
    }
    for (int i = 0; i < n; i++)
    {
        for (int j = 0; j < n; j++)
        {
            d[i][j] = Math.Sqrt((pts[i][0] - pts[j][0]) * (pts[i][0] - pts[j][0]) + (pts[i][1] - pts[j][1]) * (pts[i][1] - pts[j][1]));
        }
    }
    bool moved = true;
    while (moved)
    {
        moved = false;
        double top = 1e-9;
        int bi = 0;
        int bj = 0;
        int bk = 0;
        int bw = 0;
        for (int i = 1; i < n - 1; i++)
        {
            for (int j = i + 1; j < n; j++)
            {
                for (int k = j + 1; k <= n; k++)
                {
                    int a = tour[i - 1];
                    int b = tour[i];
                    int c = tour[j - 1];
                    int e = tour[j];
                    int g = tour[k - 1];
                    int h = tour[k % n];
                    double old = d[a][b] + d[c][e] + d[g][h];
                    var way = new List<double> { d[a][e] + d[g][b] + d[c][h], d[a][c] + d[b][g] + d[e][h], d[a][e] + d[g][c] + d[b][h], d[a][g] + d[e][b] + d[c][h] };
                    for (int w = 0; w < 4; w++)
                    {
                        if (old - way[w] > top)
                        {
                            top = old - way[w];
                            bi = i;
                            bj = j;
                            bk = k;
                            bw = w;
                        }
                    }
                }
            }
        }
        if (bi > 0)
        {
            var next = new List<int>();
            for (int q = 0; q < bi; q++)
            {
                next.Add(tour[q]);
            }
            // w = 0: 後ろ, 前 / 1: 前を逆, 後ろを逆 / 2: 後ろ, 前を逆 / 3: 後ろを逆, 前
            if (bw == 1)
            {
                for (int q = bj - 1; q >= bi; q--)
                {
                    next.Add(tour[q]);
                }
                for (int q = bk - 1; q >= bj; q--)
                {
                    next.Add(tour[q]);
                }
            }
            else
            {
                for (int q = bj; q < bk; q++)
                {
                    next.Add(bw == 3 ? tour[bk - 1 - (q - bj)] : tour[q]);
                }
                for (int q = bi; q < bj; q++)
                {
                    next.Add(bw == 2 ? tour[bj - 1 - (q - bi)] : tour[q]);
                }
            }
            for (int q = bk; q < n; q++)
            {
                next.Add(tour[q]);
            }
            tour = next;
            moved = true;
        }
    }
    double len = 0.0;
    for (int i = 0; i < n; i++)
    {
        len += d[tour[i]][tour[(i + 1) % n]];
    }
    return len;
}
```
