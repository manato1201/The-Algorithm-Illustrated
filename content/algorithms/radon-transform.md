---
name: ラドン変換
category: コンピュータビジョン
subcategory: 画像変換
complexity: O(画素数 × 角度の数)
summary: 画像をいろいろな角度から「影」にして並べる。CT スキャンの計算の土台。
---

## 概要

1917 年、ラドンは「あらゆる向きの影が分かれば、もとの形を復元できる」ことを数学として示した。半世紀後、コーマックとハウンズフィールドが、X 線で体のまわりから撮った影から断面を作る CT を実現し、1979 年にノーベル賞を受けた。

## 仕組み

1. 画像を、ある角度の線に沿って足し合わせる(影を作る)
2. 角度を少しずつ変えて、影を並べる(サイノグラム)
3. 逆に、影を引き伸ばして重ねると、もとの形が戻る

## 特性・トレードオフ

- **計算量**: 画素数 × 角度の数
- **特徴**: 1 つの点は、並べた影の中で波の形になる

## 実装例

`radon([[0,0,0,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,5,0],[0,0,0,0,0,0,0],[0,0,3,0,0,0,0],[0,0,0,0,0,0,0],[0,0,0,0,0,0,0]],12)` の結果は `[[0,0,3,0,0,5,0],[0,0,3,0,0,5,0],[0,0,0,3,5,0,0],[0,0,0,3,5,0,0],[0,0,0,8,0,0,0],[0,0,0,5,3,0,0],[0,0,5,0,3,0,0],[0,0,5,0,3,0,0],[0,5,0,0,3,0,0],[0,5,…`(図と同じ入力)。

```python
import math

def radon(img: list[list[int]], turns: int) -> list[list[int]]:
    n = len(img)
    half = n // 2
    out: list[list[int]] = []
    for k in range(turns):
        a = math.pi * k / turns
        row = [0] * n
        for y in range(n):
            for x in range(n):
                t = math.floor((x - half) * math.cos(a) + (y - half) * math.sin(a) + 0.5) + half
                if t >= 0 and t < n:
                    row[t] += img[y][x]
        out.append(row)
    return out
```

```typescript
function radon(img: number[][], turns: number): number[][] {
  const n = img.length;
  const half = Math.floor(n / 2);
  const out: number[][] = [];
  for (let k = 0; k < turns; k++) {
    const a = Math.PI * k / turns;
    const row = Array<number>(n).fill(0);
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const t = Math.floor((x - half) * Math.cos(a) + (y - half) * Math.sin(a) + 0.5) + half;
        if (t >= 0 && t < n) {
          row[t] += img[y][x];
        }
      }
    }
    out.push(row);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<std::vector<int>> radon(const std::vector<std::vector<int>>& img, int turns) {
    int n = (int)img.size();
    int half = n / 2;
    std::vector<std::vector<int>> out;
    for (int k = 0; k < turns; k++) {
        double a = std::numbers::pi * k / turns;
        std::vector<int> row(n, 0);
        for (int y = 0; y < n; y++) {
            for (int x = 0; x < n; x++) {
                int t = (int)std::floor((x - half) * std::cos(a) + (y - half) * std::sin(a) + 0.5) + half;
                if (t >= 0 && t < n) {
                    row[t] += img[y][x];
                }
            }
        }
        out.push_back(row);
    }
    return out;
}
```

```rust
fn radon(img: &[Vec<i32>], turns: i32) -> Vec<Vec<i32>> {
    let n = img.len() as i32;
    let half = n / 2;
    let mut out: Vec<Vec<i32>> = vec![];
    for k in 0..turns {
        let a = std::f64::consts::PI * k as f64 / turns as f64;
        let mut row = vec![0; n as usize];
        for y in 0..n {
            for x in 0..n {
                let t = ((x - half) as f64 * a.cos() + (y - half) as f64 * a.sin() + 0.5).floor() as i32 + half;
                if t >= 0 && t < n {
                    row[t as usize] += img[y as usize][x as usize];
                }
            }
        }
        out.push(row.clone());
    }
    out
}
```

```csharp
static List<List<int>> Radon(List<List<int>> img, int turns)
{
    int n = img.Count;
    int half = n / 2;
    var @out = new List<List<int>>();
    for (int k = 0; k < turns; k++)
    {
        double a = Math.PI * k / turns;
        List<int> row = Enumerable.Repeat(0, n).ToList();
        for (int y = 0; y < n; y++)
        {
            for (int x = 0; x < n; x++)
            {
                int t = (int)Math.Floor((x - half) * Math.Cos(a) + (y - half) * Math.Sin(a) + 0.5) + half;
                if (t >= 0 && t < n)
                {
                    row[t] += img[y][x];
                }
            }
        }
        @out.Add(row);
    }
    return @out;
}
```
