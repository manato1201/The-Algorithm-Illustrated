---
name: ガボールフィルタ
category: コンピュータビジョン
subcategory: エッジ・特徴検出
complexity: O(画素数 × フィルタの大きさ)
summary: 決まった向きと細かさの縞だけに反応する、波の形をしたフィルタ。
---

## 概要

布目や指紋には、向きのある細かい縞がある。波を釣りがね形で包んだフィルタを使えば、向きと細かさが合う所だけに強く反応する。目で見た情報を最初に受け取る脳の細胞も、同じような反応をすることが知られている。

## 仕組み

1. 波(コサイン)に釣りがね形を掛けて、フィルタを作る
2. 画像に重ねて、掛け算の合計を取る
3. 向きを変えたフィルタで比べ、いちばん強い向きを選ぶ

## 特性・トレードオフ

- **使いどころ**: 指紋の補正、布の傷の検査、模様の分類
- **計算量**: 向きの数だけフィルタを掛ける

## 実装例

`gabor(9,6)` の結果は `2`(図と同じ入力)。

```python
import math

def gabor(n: int, turns: int) -> int:
    half = n // 2
    img = [[0.0] * n for _ in range(n)]
    score: list[float] = []
    # 60 度の向きに並んだ縞の画像
    for y in range(n):
        for x in range(n):
            img[y][x] = math.cos(1.8 * ((x - half) * math.cos(math.pi / 3) + (y - half) * math.sin(math.pi / 3)))
    best = 0
    for k in range(turns):
        a = math.pi * k / turns
        s = 0.0
        for y in range(n):
            for x in range(n):
                u = (x - half) * math.cos(a) + (y - half) * math.sin(a)
                r = (x - half) * (x - half) + (y - half) * (y - half)
                w = math.exp(-r / 9) * math.cos(1.8 * u)
                s += w * img[y][x]
        score.append(abs(s))
        if score[k] > score[best]:
            best = k
    return best
```

```typescript
function gabor(n: number, turns: number): number {
  const half = Math.floor(n / 2);
  const img: number[][] = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
  const score: number[] = [];
  // 60 度の向きに並んだ縞の画像
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      img[y][x] = Math.cos(1.8 * ((x - half) * Math.cos(Math.PI / 3) + (y - half) * Math.sin(Math.PI / 3)));
    }
  }
  let best = 0;
  for (let k = 0; k < turns; k++) {
    const a = Math.PI * k / turns;
    let s = 0.0;
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const u = (x - half) * Math.cos(a) + (y - half) * Math.sin(a);
        const r = (x - half) * (x - half) + (y - half) * (y - half);
        const w = Math.exp(-r / 9) * Math.cos(1.8 * u);
        s += w * img[y][x];
      }
    }
    score.push(Math.abs(s));
    if (score[k] > score[best]) {
      best = k;
    }
  }
  return best;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

int gabor(int n, int turns) {
    int half = n / 2;
    std::vector<std::vector<double>> img(n, std::vector<double>(n, 0.0));
    std::vector<double> score;
    // 60 度の向きに並んだ縞の画像
    for (int y = 0; y < n; y++) {
        for (int x = 0; x < n; x++) {
            img[y][x] = std::cos(1.8 * ((x - half) * std::cos(std::numbers::pi / 3) + (y - half) * std::sin(std::numbers::pi / 3)));
        }
    }
    int best = 0;
    for (int k = 0; k < turns; k++) {
        double a = std::numbers::pi * k / turns;
        double s = 0.0;
        for (int y = 0; y < n; y++) {
            for (int x = 0; x < n; x++) {
                double u = (x - half) * std::cos(a) + (y - half) * std::sin(a);
                int r = (x - half) * (x - half) + (y - half) * (y - half);
                double w = std::exp(-r / 9.0) * std::cos(1.8 * u);
                s += w * img[y][x];
            }
        }
        score.push_back(std::abs(s));
        if (score[k] > score[best]) {
            best = k;
        }
    }
    return best;
}
```

```rust
fn gabor(n: i32, turns: i32) -> i32 {
    let half = n / 2;
    let mut img = vec![vec![0.0_f64; n as usize]; n as usize];
    let mut score: Vec<f64> = vec![];
    // 60 度の向きに並んだ縞の画像
    for y in 0..n {
        for x in 0..n {
            img[y as usize][x as usize] = (1.8 * ((x - half) as f64 * (std::f64::consts::PI / 3.0).cos() + (y - half) as f64 * (std::f64::consts::PI / 3.0).sin())).cos();
        }
    }
    let mut best: i32 = 0;
    for k in 0..turns {
        let a = std::f64::consts::PI * k as f64 / turns as f64;
        let mut s: f64 = 0.0;
        for y in 0..n {
            for x in 0..n {
                let u = (x - half) as f64 * a.cos() + (y - half) as f64 * a.sin();
                let r = (x - half) * (x - half) + (y - half) * (y - half);
                let w = (-r as f64 / 9.0).exp() * (1.8 * u).cos();
                s += w * img[y as usize][x as usize];
            }
        }
        score.push(s.abs());
        if score[k as usize] > score[best as usize] {
            best = k;
        }
    }
    best
}
```

```csharp
static int Gabor(int n, int turns)
{
    int half = n / 2;
    List<List<double>> img = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
    var score = new List<double>();
    // 60 度の向きに並んだ縞の画像
    for (int y = 0; y < n; y++)
    {
        for (int x = 0; x < n; x++)
        {
            img[y][x] = Math.Cos(1.8 * ((x - half) * Math.Cos(Math.PI / 3) + (y - half) * Math.Sin(Math.PI / 3)));
        }
    }
    int best = 0;
    for (int k = 0; k < turns; k++)
    {
        double a = Math.PI * k / turns;
        double s = 0.0;
        for (int y = 0; y < n; y++)
        {
            for (int x = 0; x < n; x++)
            {
                double u = (x - half) * Math.Cos(a) + (y - half) * Math.Sin(a);
                int r = (x - half) * (x - half) + (y - half) * (y - half);
                double w = Math.Exp(-r / 9.0) * Math.Cos(1.8 * u);
                s += w * img[y][x];
            }
        }
        score.Add(Math.Abs(s));
        if (score[k] > score[best])
        {
            best = k;
        }
    }
    return best;
}
```
