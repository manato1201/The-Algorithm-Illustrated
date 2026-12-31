---
name: 足の置き直し(自動の歩行)
category: CG・3Dレンダリング
subcategory: アニメーション
complexity: "1 コマが O(足の数)"
summary: 体が進んで足が離れすぎたら、行き先の少し前へ弧を描いて置き直し、動きを作らずに歩かせる。
---

## 概要

足の多い生き物の歩きを、手で作るのは大変で、地面の形にも合わせられない。「足は地面に止まっている。遠くなったら動かす」という決まりだけで、どんな速さでも、どんな地面でも歩き出す。向かい合う足が同時に浮かないようにすると、本物のように見える。

## 仕組み

1. 足は、地面の同じ場所に止めておく
2. 体から決まった距離より離れたら、前の方へ置き直す
3. 置き直す間は、弧を描いて持ち上げる

## 特性・トレードオフ

- **決まり**: となりの足が浮いている間は動かさない
- **仕上げ**: 足先の場所から、2 本の骨の計算で関節を決める

## 実装例

`walker(48,0.18,1.3)` の結果は `7`(図と同じ入力)。

```python
def walker(steps: int, speed: float, reach: float) -> int:
    foot = [-0.6, 0.6]
    from_ = [0.0, 0.0]
    to = [0.0, 0.0]
    up = [0.0, 0.0]
    x = 0.0
    count = 0
    for t in range(steps):
        x += speed
        for k in range(2):
            if up[k] > 0:
                up[k] += 0.25
                u = min(1.0, up[k])
                foot[k] = from_[k] + (to[k] - from_[k]) * u
                if up[k] >= 1:
                    up[k] = 0
            elif x - foot[k] > reach and up[1 - k] == 0:
                up[k] = 0.01
                from_[k] = foot[k]
                to[k] = x + reach * 0.8
                count += 1
    return count
```

```typescript
function walker(steps: number, speed: number, reach: number): number {
  const foot = [-0.6, 0.6];
  const from = [0.0, 0.0];
  const to = [0.0, 0.0];
  const up = [0.0, 0.0];
  let x = 0.0;
  let count = 0;
  for (let t = 0; t < steps; t++) {
    x += speed;
    for (let k = 0; k < 2; k++) {
      if (up[k] > 0) {
        up[k] += 0.25;
        const u = Math.min(1.0, up[k]);
        foot[k] = from[k] + (to[k] - from[k]) * u;
        if (up[k] >= 1) {
          up[k] = 0;
        }
      } else if (x - foot[k] > reach && up[1 - k] === 0) {
        up[k] = 0.01;
        from[k] = foot[k];
        to[k] = x + reach * 0.8;
        count++;
      }
    }
  }
  return count;
}
```

```cpp
#include <algorithm>
#include <vector>

int walker(int steps, double speed, double reach) {
    std::vector<double> foot = {-0.6, 0.6};
    std::vector<double> from = {0.0, 0.0};
    std::vector<double> to = {0.0, 0.0};
    std::vector<double> up = {0.0, 0.0};
    double x = 0.0;
    int count = 0;
    for (int t = 0; t < steps; t++) {
        x += speed;
        for (int k = 0; k < 2; k++) {
            if (up[k] > 0) {
                up[k] += 0.25;
                double u = std::min(1.0, up[k]);
                foot[k] = from[k] + (to[k] - from[k]) * u;
                if (up[k] >= 1) {
                    up[k] = 0.0;
                }
            } else if (x - foot[k] > reach && up[1 - k] == 0) {
                up[k] = 0.01;
                from[k] = foot[k];
                to[k] = x + reach * 0.8;
                count++;
            }
        }
    }
    return count;
}
```

```rust
fn walker(steps: i32, speed: f64, reach: f64) -> i32 {
    let mut foot = vec![-0.6, 0.6];
    let mut from = vec![0.0, 0.0];
    let mut to = vec![0.0, 0.0];
    let mut up = vec![0.0, 0.0];
    let mut x: f64 = 0.0;
    let mut count: i32 = 0;
    for t in 0..steps {
        x += speed;
        for k in 0..2 {
            if up[k as usize] > 0.0 {
                up[k as usize] += 0.25;
                let u = 1.0_f64.min(up[k as usize]);
                foot[k as usize] = from[k as usize] + (to[k as usize] - from[k as usize]) * u;
                if up[k as usize] >= 1.0 {
                    up[k as usize] = 0.0;
                }
            } else if x - foot[k as usize] > reach && up[(1 - k) as usize] == 0.0 {
                up[k as usize] = 0.01;
                from[k as usize] = foot[k as usize];
                to[k as usize] = x + reach * 0.8;
                count += 1;
            }
        }
    }
    count
}
```

```csharp
static int Walker(int steps, double speed, double reach)
{
    var foot = new List<double> { -0.6, 0.6 };
    var from = new List<double> { 0.0, 0.0 };
    var to = new List<double> { 0.0, 0.0 };
    var up = new List<double> { 0.0, 0.0 };
    double x = 0.0;
    int count = 0;
    for (int t = 0; t < steps; t++)
    {
        x += speed;
        for (int k = 0; k < 2; k++)
        {
            if (up[k] > 0)
            {
                up[k] += 0.25;
                double u = Math.Min(1.0, up[k]);
                foot[k] = from[k] + (to[k] - from[k]) * u;
                if (up[k] >= 1)
                {
                    up[k] = 0.0;
                }
            }
            else if (x - foot[k] > reach && up[1 - k] == 0)
            {
                up[k] = 0.01;
                from[k] = foot[k];
                to[k] = x + reach * 0.8;
                count++;
            }
        }
    }
    return count;
}
```
