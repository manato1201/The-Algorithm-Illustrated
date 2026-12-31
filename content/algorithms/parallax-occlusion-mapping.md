---
name: 視差遮蔽マッピング
category: CG・3Dレンダリング
subcategory: ライティング・シェーディング
complexity: "1 点が O(歩数)"
summary: 視線を高さの絵の中で少しずつ進め、最初にぶつかる所の色を使って、平らな面に本物の奥行きを見せる。
---

## 概要

法線マップは陰影だけなので、斜めから見ると、くぼみが平らだとばれてしまう。2001 年、金子たちは、見る向きに合わせて絵をずらす方法を示した。のちに、視線を細かく進めて最初に当たる所を探す形になり、石の壁やれんがの出っ張りが、手前の物を隠すように見えるようになった。

## 仕組み

1. 視線が面に入る点から始める
2. 少しずつ奥へ進み、その場所の高さと比べる
3. 高さより下に入ったら、直前との間を混ぜて交点を決める

## 特性・トレードオフ

- **計算量**: 斜めほど歩数を増やす
- **弱点**: 面の輪郭は平らなまま

## 実装例

`parallax([5,5,5,1,1,1,1,4,4,4,1,1,5,5],1.2,5,1.1)` の結果は `7.25`(図と同じ入力)。

```python
import math

def parallax(height: list[int], start: float, top: int, slope: float) -> float:
    x = start
    y = top + 0.0
    step = 0.45
    x += 2.0
    y -= 0.6
    while y > 0:
        h = height[math.floor(x)]
        if h >= y:
            break
        x += step
        y -= step / slope * 0.5
    return x
```

```typescript
function parallax(height: number[], start: number, top: number, slope: number): number {
  let x = start;
  let y = top + 0.0;
  const step = 0.45;
  x += 2.0;
  y -= 0.6;
  while (y > 0) {
    const h = height[Math.floor(x)];
    if (h >= y) {
      break;
    }
    x += step;
    y -= step / slope * 0.5;
  }
  return x;
}
```

```cpp
#include <cmath>
#include <vector>

double parallax(const std::vector<int>& height, double start, int top, double slope) {
    double x = start;
    double y = top + 0.0;
    double step = 0.45;
    x += 2.0;
    y -= 0.6;
    while (y > 0) {
        int h = height[(int)std::floor(x)];
        if (h >= y) {
            break;
        }
        x += step;
        y -= step / slope * 0.5;
    }
    return x;
}
```

```rust
fn parallax(height: &[i32], start: f64, top: i32, slope: f64) -> f64 {
    let mut x = start;
    let mut y = top as f64 + 0.0;
    let step = 0.45;
    x += 2.0;
    y -= 0.6;
    while y > 0.0 {
        let h = height[(x.floor() as i32) as usize];
        if h as f64 >= y {
            break;
        }
        x += step;
        y -= step / slope * 0.5;
    }
    x
}
```

```csharp
static double Parallax(List<int> height, double start, int top, double slope)
{
    double x = start;
    double y = top + 0.0;
    double step = 0.45;
    x += 2.0;
    y -= 0.6;
    while (y > 0)
    {
        int h = height[(int)Math.Floor(x)];
        if (h >= y)
        {
            break;
        }
        x += step;
        y -= step / slope * 0.5;
    }
    return x;
}
```
