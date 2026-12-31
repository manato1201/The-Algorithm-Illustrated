---
name: 適応的なスーパーサンプリング
category: CG・3Dレンダリング
subcategory: 可視性・最適化
complexity: O(画素数 + 境目 × 点数)
summary: まず 1 点ずつ調べ、となりと色が大きく違う画素だけを細かく調べ直して、縁だけをなめらかにする。
---

## 概要

全部の画素を 16 点ずつ調べれば縁はきれいになるが、16 倍の時間がかかる。しかし、ぎざぎざが見えるのは物の境目だけ。1980 年、ウィッテッドは、色の違う所だけを細かく分けて光線を飛ばす方法を使った。少ない手間で、ほとんど同じ見た目になる。

## 仕組み

1. 1 画素に 1 点だけ調べる
2. 上下左右の色が大きく違う画素に印を付ける
3. 印の画素だけ、4 × 4 点を調べて平均する

## 特性・トレードオフ

- **計算量**: 境目の画素だけが重くなる
- **弱点**: 1 点で見落とした細い線は、見つからない

## 実装例

`adaptive(12,4)` の結果は `976`(図と同じ入力)。

```python
def adaptive(n: int, k: int) -> int:
    img = [[0.0] * n for _ in range(n)]
    samples = 0
    # 円の中が 1、外が 0
    for y in range(n):
        for x in range(n):
            dx = x + 0.5 - 5.9
            dy = y + 0.5 - 6.1
            img[y][x] = 1 if dx * dx + dy * dy < 20 else 0
            samples += 1
    edge: list[list[int]] = []
    for y in range(n):
        for x in range(n):
            diff = False
            for dy, dx in [[0, 1], [1, 0], [0, -1], [-1, 0]]:
                a = y + dy
                b = x + dx
                if a >= 0 and b >= 0 and a < n and b < n and abs(img[a][b] - img[y][x]) > 0.5:
                    diff = True
            if diff:
                edge.append([y, x])
    for i in range(len(edge)):
        y, x = edge[i]
        hit = 0
        for a in range(k):
            for b in range(k):
                dx = x + (b + 0.5) / k - 5.9
                dy = y + (a + 0.5) / k - 6.1
                if dx * dx + dy * dy < 20:
                    hit += 1
                samples += 1
        img[y][x] = hit / (k * k)
    return samples
```

```typescript
function adaptive(n: number, k: number): number {
  const img = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
  let samples = 0;
  // 円の中が 1、外が 0
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const dx = x + 0.5 - 5.9;
      const dy = y + 0.5 - 6.1;
      img[y][x] = dx * dx + dy * dy < 20 ? 1 : 0;
      samples++;
    }
  }
  const edge: number[][] = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let diff = false;
      for (const [dy, dx] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) {
        const a = y + dy;
        const b = x + dx;
        if (a >= 0 && b >= 0 && a < n && b < n && Math.abs(img[a][b] - img[y][x]) > 0.5) {
          diff = true;
        }
      }
      if (diff) {
        edge.push([y, x]);
      }
    }
  }
  for (let i = 0; i < edge.length; i++) {
    const [y, x] = edge[i];
    let hit = 0;
    for (let a = 0; a < k; a++) {
      for (let b = 0; b < k; b++) {
        const dx = x + (b + 0.5) / k - 5.9;
        const dy = y + (a + 0.5) / k - 6.1;
        if (dx * dx + dy * dy < 20) {
          hit++;
        }
        samples++;
      }
    }
    img[y][x] = hit / (k * k);
  }
  return samples;
}
```

```cpp
#include <cmath>
#include <vector>

int adaptive(int n, int k) {
    std::vector<std::vector<double>> img(n, std::vector<double>(n, 0.0));
    int samples = 0;
    // 円の中が 1、外が 0
    for (int y = 0; y < n; y++) {
        for (int x = 0; x < n; x++) {
            double dx = x + 0.5 - 5.9;
            double dy = y + 0.5 - 6.1;
            img[y][x] = dx * dx + dy * dy < 20 ? 1.0 : 0.0;
            samples++;
        }
    }
    std::vector<std::vector<int>> edge;
    for (int y = 0; y < n; y++) {
        for (int x = 0; x < n; x++) {
            bool diff = false;
            for (const auto& item : std::vector<std::vector<int>>{std::vector<int>{0, 1}, std::vector<int>{1, 0}, std::vector<int>{0, -1}, std::vector<int>{-1, 0}}) {
                int dy = item[0], dx = item[1];
                int a = y + dy;
                int b = x + dx;
                if (a >= 0 && b >= 0 && a < n && b < n && std::abs(img[a][b] - img[y][x]) > 0.5) {
                    diff = true;
                }
            }
            if (diff) {
                edge.push_back(std::vector<int>{y, x});
            }
        }
    }
    for (int i = 0; i < (int)edge.size(); i++) {
        std::vector<int> item2 = edge[i];
        int y = item2[0], x = item2[1];
        int hit = 0;
        for (int a = 0; a < k; a++) {
            for (int b = 0; b < k; b++) {
                double dx = x + (b + 0.5) / k - 5.9;
                double dy = y + (a + 0.5) / k - 6.1;
                if (dx * dx + dy * dy < 20) {
                    hit++;
                }
                samples++;
            }
        }
        img[y][x] = (double)hit / (k * k);
    }
    return samples;
}
```

```rust
fn adaptive(n: i32, k: i32) -> i32 {
    let mut img = vec![vec![0.0_f64; n as usize]; n as usize];
    let mut samples: i32 = 0;
    // 円の中が 1、外が 0
    for y in 0..n {
        for x in 0..n {
            let dx = x as f64 + 0.5 - 5.9;
            let dy = y as f64 + 0.5 - 6.1;
            img[y as usize][x as usize] = if dx * dx + dy * dy < 20.0 { 1.0 } else { 0.0 };
            samples += 1;
        }
    }
    let mut edge: Vec<Vec<i32>> = vec![];
    for y in 0..n {
        for x in 0..n {
            let mut diff = false;
            for item in vec![vec![0, 1], vec![1, 0], vec![0, -1], vec![-1, 0]] {
                let (dy, dx) = (item[0], item[1]);
                let mut a = y + dy;
                let mut b = x + dx;
                if a >= 0 && b >= 0 && a < n && b < n && (img[a as usize][b as usize] - img[y as usize][x as usize]).abs() > 0.5 {
                    diff = true;
                }
            }
            if diff {
                edge.push(vec![y, x]);
            }
        }
    }
    for i in 0..edge.len() as i32 {
        let (mut y, mut x) = (edge[i as usize][0], edge[i as usize][1]);
        let mut hit: i32 = 0;
        for a in 0..k {
            for b in 0..k {
                let dx = x as f64 + (b as f64 + 0.5) / k as f64 - 5.9;
                let dy = y as f64 + (a as f64 + 0.5) / k as f64 - 6.1;
                if dx * dx + dy * dy < 20.0 {
                    hit += 1;
                }
                samples += 1;
            }
        }
        img[y as usize][x as usize] = hit as f64 / (k * k) as f64;
    }
    samples
}
```

```csharp
static int Adaptive(int n, int k)
{
    List<List<double>> img = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
    int samples = 0;
    // 円の中が 1、外が 0
    for (int y = 0; y < n; y++)
    {
        for (int x = 0; x < n; x++)
        {
            double dx = x + 0.5 - 5.9;
            double dy = y + 0.5 - 6.1;
            img[y][x] = dx * dx + dy * dy < 20 ? 1.0 : 0.0;
            samples++;
        }
    }
    var edge = new List<List<int>>();
    for (int y = 0; y < n; y++)
    {
        for (int x = 0; x < n; x++)
        {
            bool diff = false;
            foreach (var item in new List<List<int>> { new List<int> { 0, 1 }, new List<int> { 1, 0 }, new List<int> { 0, -1 }, new List<int> { -1, 0 } }) {
                int dy = item[0], dx = item[1];
                int a = y + dy;
                int b = x + dx;
                if (a >= 0 && b >= 0 && a < n && b < n && Math.Abs(img[a][b] - img[y][x]) > 0.5)
                {
                    diff = true;
                }
            }
            if (diff)
            {
                edge.Add(new List<int> { y, x });
            }
        }
    }
    for (int i = 0; i < edge.Count; i++)
    {
        var item2 = edge[i];
        int y = item2[0], x = item2[1];
        int hit = 0;
        for (int a = 0; a < k; a++)
        {
            for (int b = 0; b < k; b++)
            {
                double dx = x + (b + 0.5) / k - 5.9;
                double dy = y + (a + 0.5) / k - 6.1;
                if (dx * dx + dy * dy < 20)
                {
                    hit++;
                }
                samples++;
            }
        }
        img[y][x] = (double)hit / (k * k);
    }
    return samples;
}
```
