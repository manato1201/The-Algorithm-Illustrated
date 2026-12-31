---
name: ミップマップ
category: CG・3Dレンダリング
subcategory: 可視性・最適化
complexity: "1 点が O(1)"
summary: 半分ずつ縮めた絵を前もって用意し、画面での縮み具合に合う大きさのものを使って、遠くのちらつきを消す。
---

## 概要

遠くの床の市松模様は、1 画素に何十ものマスが入り、どれか 1 つの色を拾うと、動くたびにちらつく。毎回全部を平均するのは遅い。1983 年、ウィリアムズは、縮めた絵を前もって作っておく方法を示した。足す分の大きさは、もとの 3 分の 1 だけで済む。

## 仕組み

1. 2 × 2 画素の平均で、半分の大きさの絵を作る。1 画素まで続ける
2. 1 画素が、もとの絵の何画素分にあたるかを求める
3. その log₂ の段の絵から色を取る

## 特性・トレードオフ

- **余分な記憶**: 1/4 + 1/16 + … = 1/3
- **なめらかに**: となり合う 2 つの段を混ぜる(三線形補間)

## 実装例

`mipmap(8,[1,2,4,8])` の結果は `[0,1,2,3]`(図と同じ入力)。

```python
def mipmap(n: int, scale: list[int]) -> list[int]:
    img = [[0.0] * n for _ in range(n)]
    level = 0
    for y in range(n):
        for x in range(n):
            img[y][x] = 100 if (y + x) % 2 == 0 else 20 if y < 4 else 0
    while len(img) > 1:
        m = len(img) // 2
        half = [[0.0] * m for _ in range(m)]
        for y in range(m):
            for x in range(m):
                half[y][x] = (img[2 * y][2 * x] + img[2 * y + 1][2 * x] + img[2 * y][2 * x + 1] + img[2 * y + 1][2 * x + 1]) / 4
        img = half
        level += 1
    out: list[int] = []
    for s in scale:
        k = 0
        while 1 << k + 1 <= s and k < level:
            k += 1
        out.append(k)
    return out
```

```typescript
function mipmap(n: number, scale: number[]): number[] {
  let img = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
  let level = 0;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      img[y][x] = (y + x) % 2 === 0 ? 100 : y < 4 ? 20 : 0;
    }
  }
  while (img.length > 1) {
    const m = Math.floor(img.length / 2);
    const half = Array.from({ length: m }, () => Array<number>(m).fill(0.0));
    for (let y = 0; y < m; y++) {
      for (let x = 0; x < m; x++) {
        half[y][x] = (img[2 * y][2 * x] + img[2 * y + 1][2 * x] + img[2 * y][2 * x + 1] + img[2 * y + 1][2 * x + 1]) / 4;
      }
    }
    img = half;
    level++;
  }
  const out: number[] = [];
  for (const s of scale) {
    let k = 0;
    while (1 << k + 1 <= s && k < level) {
      k++;
    }
    out.push(k);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<int> mipmap(int n, const std::vector<int>& scale) {
    std::vector<std::vector<double>> img(n, std::vector<double>(n, 0.0));
    int level = 0;
    for (int y = 0; y < n; y++) {
        for (int x = 0; x < n; x++) {
            img[y][x] = (y + x) % 2 == 0 ? 100.0 : y < 4 ? 20.0 : 0.0;
        }
    }
    while ((int)img.size() > 1) {
        int m = (int)img.size() / 2;
        std::vector<std::vector<double>> half(m, std::vector<double>(m, 0.0));
        for (int y = 0; y < m; y++) {
            for (int x = 0; x < m; x++) {
                half[y][x] = (img[2 * y][2 * x] + img[2 * y + 1][2 * x] + img[2 * y][2 * x + 1] + img[2 * y + 1][2 * x + 1]) / 4;
            }
        }
        img = half;
        level++;
    }
    std::vector<int> out;
    for (int s : scale) {
        int k = 0;
        while (1 << k + 1 <= s && k < level) {
            k++;
        }
        out.push_back(k);
    }
    return out;
}
```

```rust
fn mipmap(n: i32, scale: &[i32]) -> Vec<i32> {
    let mut img = vec![vec![0.0_f64; n as usize]; n as usize];
    let mut level: i32 = 0;
    for y in 0..n {
        for x in 0..n {
            img[y as usize][x as usize] = if (y + x) % 2 == 0 { 100.0 } else { if y < 4 { 20.0 } else { 0.0 } };
        }
    }
    while img.len() as i32 > 1 {
        let m = img.len() as i32 / 2;
        let mut half = vec![vec![0.0_f64; m as usize]; m as usize];
        for y in 0..m {
            for x in 0..m {
                half[y as usize][x as usize] = (img[(2 * y) as usize][(2 * x) as usize] + img[(2 * y + 1) as usize][(2 * x) as usize] + img[(2 * y) as usize][(2 * x + 1) as usize] + img[(2 * y + 1) as usize][(2 * x + 1) as usize]) / 4.0;
            }
        }
        img = half.clone();
        level += 1;
    }
    let mut out: Vec<i32> = vec![];
    for &s in scale {
        let mut k: i32 = 0;
        while 1 << k + 1 <= s && k < level {
            k += 1;
        }
        out.push(k);
    }
    out
}
```

```csharp
static List<int> Mipmap(int n, List<int> scale)
{
    List<List<double>> img = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
    int level = 0;
    for (int y = 0; y < n; y++)
    {
        for (int x = 0; x < n; x++)
        {
            img[y][x] = (y + x) % 2 == 0 ? 100.0 : y < 4 ? 20.0 : 0.0;
        }
    }
    while (img.Count > 1)
    {
        int m = img.Count / 2;
        List<List<double>> half = Enumerable.Range(0, m).Select(_ => Enumerable.Repeat(0.0, m).ToList()).ToList();
        for (int y = 0; y < m; y++)
        {
            for (int x = 0; x < m; x++)
            {
                half[y][x] = (img[2 * y][2 * x] + img[2 * y + 1][2 * x] + img[2 * y][2 * x + 1] + img[2 * y + 1][2 * x + 1]) / 4;
            }
        }
        img = half;
        level++;
    }
    var @out = new List<int>();
    foreach (int s in scale)
    {
        int k = 0;
        while (1 << k + 1 <= s && k < level)
        {
            k++;
        }
        @out.Add(k);
    }
    return @out;
}
```
