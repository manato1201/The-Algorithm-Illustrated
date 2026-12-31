---
name: タイルコーディング
category: 強化学習
subcategory: 価値ベース手法
complexity: "1 回が O(タイルの枚数)"
summary: 少しずつずらした粗いマス目を何枚も重ね、それぞれで 1 マスだけを使って、細かい値を少ない計算で表す。
---

## 概要

1 枚の細かいマス目では、となりのマスのことが学べない。粗いマス目では、細かい違いが分からない。1975 年、アルバスが小脳の仕組みをまねて作ったこの方法は、ずらした粗い表を重ねる。使うマスはいつも「枚数」だけなので、計算の速さは細かさに左右されない。

## 仕組み

1. マス目を何枚か、少しずつずらして置く
2. 場所が入るマスを、1 枚につき 1 つ選ぶ
3. 選んだマスの重みの合計が予想。ずれを枚数で割って戻す

## 特性・トレードオフ

- **計算量**: 足し算が枚数の分だけ
- **効果**: となりの場所とは、いくつかのマスを共有する

## 実装例

`tileCoding(4,6,160,7)` の結果は `0.0657`(図と同じ入力)。

```python
import math

def tile_coding(sheets: int, tiles: int, steps: int, seed: int) -> float:
    w = [[0.0] * (tiles + 1) for _ in range(sheets)]
    s = seed
    err = 0.0
    for t in range(steps):
        s = s * 16807 % 2147483647
        x = s / 2147483648
        goal = 0.2 if x < 0.35 else 0.9 if x < 0.7 else 0.5
        guess = 0.0
        for k in range(sheets):
            guess += w[k][math.floor(x * tiles + k / sheets)]
        for k in range(sheets):
            w[k][math.floor(x * tiles + k / sheets)] += 0.5 * (goal - guess) / sheets
    for i in range(50):
        x = i / 50
        goal = 0.2 if x < 0.35 else 0.9 if x < 0.7 else 0.5
        guess = 0.0
        for k in range(sheets):
            guess += w[k][math.floor(x * tiles + k / sheets)]
        err += abs(goal - guess) / 50
    return err
```

```typescript
function tileCoding(sheets: number, tiles: number, steps: number, seed: number): number {
  const w = Array.from({ length: sheets }, () => Array<number>(tiles + 1).fill(0.0));
  let s = seed;
  let err = 0.0;
  for (let t = 0; t < steps; t++) {
    s = (s * 16807) % 2147483647;
    const x = s / 2147483648;
    const goal = x < 0.35 ? 0.2 : x < 0.7 ? 0.9 : 0.5;
    let guess = 0.0;
    for (let k = 0; k < sheets; k++) {
      guess += w[k][Math.floor(x * tiles + k / sheets)];
    }
    for (let k = 0; k < sheets; k++) {
      w[k][Math.floor(x * tiles + k / sheets)] += 0.5 * (goal - guess) / sheets;
    }
  }
  for (let i = 0; i < 50; i++) {
    const x = i / 50;
    const goal = x < 0.35 ? 0.2 : x < 0.7 ? 0.9 : 0.5;
    let guess = 0.0;
    for (let k = 0; k < sheets; k++) {
      guess += w[k][Math.floor(x * tiles + k / sheets)];
    }
    err += Math.abs(goal - guess) / 50;
  }
  return err;
}
```

```cpp
#include <cmath>
#include <vector>

double tileCoding(long long sheets, long long tiles, long long steps, long long seed) {
    std::vector<std::vector<double>> w(sheets, std::vector<double>(tiles + 1, 0.0));
    long long s = seed;
    double err = 0.0;
    for (long long t = 0; t < steps; t++) {
        s = s * 16807 % 2147483647;
        double x = s / 2147483648.0;
        double goal = x < 0.35 ? 0.2 : x < 0.7 ? 0.9 : 0.5;
        double guess = 0.0;
        for (long long k = 0; k < sheets; k++) {
            guess += w[k][(long long)std::floor(x * tiles + (double)k / sheets)];
        }
        for (long long k = 0; k < sheets; k++) {
            w[k][(long long)std::floor(x * tiles + (double)k / sheets)] += 0.5 * (goal - guess) / sheets;
        }
    }
    for (long long i = 0; i < 50; i++) {
        double x = i / 50.0;
        double goal = x < 0.35 ? 0.2 : x < 0.7 ? 0.9 : 0.5;
        double guess = 0.0;
        for (long long k = 0; k < sheets; k++) {
            guess += w[k][(long long)std::floor(x * tiles + (double)k / sheets)];
        }
        err += std::abs(goal - guess) / 50;
    }
    return err;
}
```

```rust
fn tile_coding(sheets: i64, tiles: i64, steps: i64, seed: i64) -> f64 {
    let mut w = vec![vec![0.0_f64; (tiles + 1) as usize]; sheets as usize];
    let mut s = seed;
    let mut err: f64 = 0.0;
    for t in 0..steps {
        s = s * 16807 % 2147483647;
        let x = s as f64 / 2147483648.0;
        let goal = if x < 0.35 { 0.2 } else { if x < 0.7 { 0.9 } else { 0.5 } };
        let mut guess: f64 = 0.0;
        for k in 0..sheets {
            guess += w[k as usize][((x * tiles as f64 + k as f64 / sheets as f64).floor() as i64) as usize];
        }
        for k in 0..sheets {
            w[k as usize][((x * tiles as f64 + k as f64 / sheets as f64).floor() as i64) as usize] += 0.5 * (goal - guess) / sheets as f64;
        }
    }
    for i in 0..50 {
        let x = i as f64 / 50.0;
        let goal = if x < 0.35 { 0.2 } else { if x < 0.7 { 0.9 } else { 0.5 } };
        let mut guess: f64 = 0.0;
        for k in 0..sheets {
            guess += w[k as usize][((x * tiles as f64 + k as f64 / sheets as f64).floor() as i64) as usize];
        }
        err += (goal - guess).abs() / 50.0;
    }
    err
}
```

```csharp
static double TileCoding(long sheets, long tiles, long steps, long seed)
{
    List<List<double>> w = Enumerable.Range(0, (int)sheets).Select(_ => Enumerable.Repeat(0.0, (int)(tiles + 1)).ToList()).ToList();
    long s = seed;
    double err = 0.0;
    for (long t = 0; t < steps; t++)
    {
        s = s * 16807 % 2147483647;
        double x = s / 2147483648.0;
        double goal = x < 0.35 ? 0.2 : x < 0.7 ? 0.9 : 0.5;
        double guess = 0.0;
        for (long k = 0; k < sheets; k++)
        {
            guess += w[(int)k][(int)((long)Math.Floor(x * tiles + (double)k / sheets))];
        }
        for (long k = 0; k < sheets; k++)
        {
            w[(int)k][(int)((long)Math.Floor(x * tiles + (double)k / sheets))] += 0.5 * (goal - guess) / sheets;
        }
    }
    for (long i = 0; i < 50; i++)
    {
        double x = i / 50.0;
        double goal = x < 0.35 ? 0.2 : x < 0.7 ? 0.9 : 0.5;
        double guess = 0.0;
        for (long k = 0; k < sheets; k++)
        {
            guess += w[(int)k][(int)((long)Math.Floor(x * tiles + (double)k / sheets))];
        }
        err += Math.Abs(goal - guess) / 50;
    }
    return err;
}
```
