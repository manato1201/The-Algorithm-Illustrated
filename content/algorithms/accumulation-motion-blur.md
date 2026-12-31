---
name: 重ねて作る動きのぶれ
category: CG・3Dレンダリング
subcategory: アニメーション
complexity: O(重ねる回数)
summary: シャッターが開いている間の時刻を細かく分けて何枚も描き、平均して、動く物の自然なぶれを作る。
---

## 概要

映画の 1 コマは、シャッターが開いている間に動いた物がぶれて写っている。1 瞬だけを描いた絵を並べると、かくかくして見える。1990 年、アキュムレーションバッファという、絵を足し合わせる場所が発表されて、何枚も重ねる方法が実用になった。いまも、正確なぶれの手本に使われている。

## 仕組み

1. シャッターの開いている時間を、等しく分ける
2. それぞれの時刻の位置で描く
3. 全部を足して、枚数で割る
4. 速い物ほど、薄く長く伸びる

## 特性・トレードオフ

- **枚数が少ないと**: 重なった絵がはっきり見えてしまう
- **速い方法**: 画素ごとの速さの向きに、ぼかす

## 実装例

`motionBlur(2,11,4,8)` の結果は `[0,0,0.125,0.25,0.375,0.5,0.375,0.375,0.375,0.375,0.5,0.375,0.25,0.125,0,0,0,0]`(図と同じ入力)。

```python
import math

def motion_blur(start: float, end: float, wide: int, shots: int) -> list[float]:
    n = 18
    out = [0.0] * n
    for k in range(shots):
        x = math.floor(start + (end - start) * (k + 0.5) / shots)
        for i in range(wide):
            out[x + i] += 1 / shots
    return out
```

```typescript
function motionBlur(start: number, end: number, wide: number, shots: number): number[] {
  const n = 18;
  const out = Array<number>(n).fill(0.0);
  for (let k = 0; k < shots; k++) {
    const x = Math.floor(start + (end - start) * (k + 0.5) / shots);
    for (let i = 0; i < wide; i++) {
      out[x + i] += 1 / shots;
    }
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> motionBlur(double start, double end, int wide, int shots) {
    int n = 18;
    std::vector<double> out(n, 0.0);
    for (int k = 0; k < shots; k++) {
        int x = (int)std::floor(start + (end - start) * (k + 0.5) / shots);
        for (int i = 0; i < wide; i++) {
            out[x + i] += (double)1 / shots;
        }
    }
    return out;
}
```

```rust
fn motion_blur(start: f64, end: f64, wide: i32, shots: i32) -> Vec<f64> {
    let n = 18;
    let mut out = vec![0.0_f64; n as usize];
    for k in 0..shots {
        let x = (start + (end - start) * (k as f64 + 0.5) / shots as f64).floor() as i32;
        for i in 0..wide {
            out[(x + i) as usize] += 1.0 / shots as f64;
        }
    }
    out
}
```

```csharp
static List<double> MotionBlur(double start, double end, int wide, int shots)
{
    int n = 18;
    List<double> @out = Enumerable.Repeat(0.0, n).ToList();
    for (int k = 0; k < shots; k++)
    {
        int x = (int)Math.Floor(start + (end - start) * (k + 0.5) / shots);
        for (int i = 0; i < wide; i++)
        {
            @out[x + i] += (double)1 / shots;
        }
    }
    return @out;
}
```
