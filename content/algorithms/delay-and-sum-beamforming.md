---
name: 遅延和ビームフォーミング(聞く向きを決める)
category: 音響・信号処理
subcategory: 音声合成・分析
complexity: O(マイク × サンプル)
summary: 並べたマイクの音を、少しずつ時間をずらして足す。ねらった向きの音だけが強め合い、ほかの向きは弱まる。
---

## 概要

マイクを 1 本置くと、まわりの音が全部入る。レーダーやソナーでは、並べた受信機の時間差を使って向きを知る方法が、第二次大戦のころから使われてきた。同じ考えで、机の上のスピーカーや会議のマイクも、話している人の方向へ「耳」を向けている。動く部品は 1 つもない。

## 仕組み

1. 向きごとに、マイクに音が届く時間の差を計算する
2. その差の分だけ、それぞれの音をずらす
3. 全部足して、強さを測る
4. いちばん強い向きが、音の来る方向

## 特性・トレードオフ

- **マイクを増やすと**: ねらう幅がせまくなる

## 実装例

`beamform(30,6)` の結果は `30`(図と同じ入力)。

```python
import math

def beamform(from2: int, mics: int) -> int:
    best = -90
    high = -1.0
    for deg in range(-90, 91, 10):
        power = 0.0
        for t in range(40):
            s = 0.0
            for m in range(mics):
                # マイクの間は波の半分の長さ。1 波は 10 サンプル
                late = 5 * m * math.sin(from2 * math.pi / 180)
                fix = 5 * m * math.sin(deg * math.pi / 180)
                v = math.sin(2 * math.pi * (t - late + fix) / 10)
                s += v
            power += s * s / (40 * mics * mics)
        if power > high:
            high = power
            best = deg
    return best
```

```typescript
function beamform(from2: number, mics: number): number {
  let best = -90;
  let high = -1.0;
  for (let deg = -90; deg <= 90; deg += 10) {
    let power = 0.0;
    for (let t = 0; t < 40; t++) {
      let s = 0.0;
      for (let m = 0; m < mics; m++) {
        // マイクの間は波の半分の長さ。1 波は 10 サンプル
        const late = 5 * m * Math.sin(from2 * Math.PI / 180);
        const fix = 5 * m * Math.sin(deg * Math.PI / 180);
        const v = Math.sin(2 * Math.PI * (t - late + fix) / 10);
        s += v;
      }
      power += s * s / (40 * mics * mics);
    }
    if (power > high) {
      high = power;
      best = deg;
    }
  }
  return best;
}
```

```cpp
#include <cmath>
#include <numbers>

int beamform(int from2, int mics) {
    int best = -90;
    double high = -1.0;
    for (int deg = -90; deg <= 90; deg += 10) {
        double power = 0.0;
        for (int t = 0; t < 40; t++) {
            double s = 0.0;
            for (int m = 0; m < mics; m++) {
                // マイクの間は波の半分の長さ。1 波は 10 サンプル
                double late = 5 * m * std::sin(from2 * std::numbers::pi / 180);
                double fix = 5 * m * std::sin(deg * std::numbers::pi / 180);
                double v = std::sin(2 * std::numbers::pi * (t - late + fix) / 10);
                s += v;
            }
            power += s * s / (40 * mics * mics);
        }
        if (power > high) {
            high = power;
            best = deg;
        }
    }
    return best;
}
```

```rust
fn beamform(from2: i32, mics: i32) -> i32 {
    let mut best: i32 = -90;
    let mut high: f64 = -1.0;
    for deg in (-90..=90).step_by(10) {
        let mut power: f64 = 0.0;
        for t in 0..40 {
            let mut s: f64 = 0.0;
            for m in 0..mics {
                // マイクの間は波の半分の長さ。1 波は 10 サンプル
                let late = (5 * m) as f64 * (from2 as f64 * std::f64::consts::PI / 180.0).sin();
                let fix = (5 * m) as f64 * (deg as f64 * std::f64::consts::PI / 180.0).sin();
                let v = (2.0 * std::f64::consts::PI * (t as f64 - late + fix) / 10.0).sin();
                s += v;
            }
            power += s * s / (40 * mics * mics) as f64;
        }
        if power > high {
            high = power;
            best = deg;
        }
    }
    best
}
```

```csharp
static int Beamform(int from2, int mics)
{
    int best = -90;
    double high = -1.0;
    for (int deg = -90; deg <= 90; deg += 10)
    {
        double power = 0.0;
        for (int t = 0; t < 40; t++)
        {
            double s = 0.0;
            for (int m = 0; m < mics; m++)
            {
                // マイクの間は波の半分の長さ。1 波は 10 サンプル
                double late = 5 * m * Math.Sin(from2 * Math.PI / 180);
                double fix = 5 * m * Math.Sin(deg * Math.PI / 180);
                double v = Math.Sin(2 * Math.PI * (t - late + fix) / 10);
                s += v;
            }
            power += s * s / (40 * mics * mics);
        }
        if (power > high)
        {
            high = power;
            best = deg;
        }
    }
    return best;
}
```
