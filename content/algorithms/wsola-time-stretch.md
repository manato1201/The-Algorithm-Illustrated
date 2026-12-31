---
name: WSOLA(波形を合わせた時間伸縮)
category: 音響・信号処理
subcategory: 音声合成・分析
complexity: O(n × 探す幅)
summary: 短く切った波を、いちばん形の合う所を探しながら重ね直し、高さを変えずに速さだけを変える。
---

## 概要

録音を速く再生すると、声が高くなってしまう。短く切って重ねる間隔を変えれば高さは変わらないが、山と谷がぶつかると音がにごる。1993 年、フェルヘルストたちは「前のかけらの続きに最も似た場所」を少しだけ探してから重ねることで、きれいにつないだ。

## 仕組み

1. 元の波から、進み方を変えて次のかけらの場所を決める
2. その前後で、直前のかけらの続きに最も似た場所を探す
3. 山形の重みを掛けて、重ねて足す

## 特性・トレードオフ

- **計算量**: 標本の数 × 探す幅
- **使いどころ**: 動画の倍速再生、語学の練習

## 実装例

`wsola(140,16,2)` の結果は `[0,0.5406,0.9096,0.9898,0.7557,0.2817,-0.2817,-0.7557,-0.9898,-0.9096,-0.5406,0,0.5406,0.9096,0.9898,0.7557,0.2817,-0.341,-0.8143,-0.9598,-0.7251,-0.2…`(図と同じ入力)。

```python
import math

def wsola(n: int, size: int, speed: int) -> list[float]:
    x: list[float] = []
    half = size // 2
    for i in range(n):
        x.append(math.sin(2 * math.pi * i / 11))
    out: list[float] = []
    for i in range(half):
        out.append(x[i])
    last = half
    # last は、直前のかけらの「続き」が始まる場所
    k = 1
    while k * half * speed + size + 4 < n:
        near = k * half * speed
        best = near
        low = 1e9
        for s in range(near - 4, near + 4 + 1):
            e = 0.0
            for i in range(half):
                e += (x[last + i] - x[s + i]) * (x[last + i] - x[s + i])
            if e < low - 1e-12:
                low = e
                best = s
        for i in range(half):
            w = i / half
            out.append(x[last + i] * (1 - w) + x[best + i] * w)
        last = best + half
        k += 1
    return out
```

```typescript
function wsola(n: number, size: number, speed: number): number[] {
  const x: number[] = [];
  const half = Math.floor(size / 2);
  for (let i = 0; i < n; i++) {
    x.push(Math.sin(2 * Math.PI * i / 11));
  }
  const out: number[] = [];
  for (let i = 0; i < half; i++) {
    out.push(x[i]);
  }
  let last = half;
  // last は、直前のかけらの「続き」が始まる場所
  for (let k = 1; k * half * speed + size + 4 < n; k++) {
    const near = k * half * speed;
    let best = near;
    let low = 1e9;
    for (let s = near - 4; s <= near + 4; s++) {
      let e = 0.0;
      for (let i = 0; i < half; i++) {
        e += (x[last + i] - x[s + i]) * (x[last + i] - x[s + i]);
      }
      if (e < low - 1e-12) {
        low = e;
        best = s;
      }
    }
    for (let i = 0; i < half; i++) {
      const w = i / half;
      out.push(x[last + i] * (1 - w) + x[best + i] * w);
    }
    last = best + half;
  }
  return out;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<double> wsola(int n, int size, int speed) {
    std::vector<double> x;
    int half = size / 2;
    for (int i = 0; i < n; i++) {
        x.push_back(std::sin(2 * std::numbers::pi * i / 11));
    }
    std::vector<double> out;
    for (int i = 0; i < half; i++) {
        out.push_back(x[i]);
    }
    int last = half;
    // last は、直前のかけらの「続き」が始まる場所
    for (int k = 1; k * half * speed + size + 4 < n; k++) {
        int near_ = k * half * speed;
        int best = near_;
        double low = 1e9;
        for (int s = near_ - 4; s <= near_ + 4; s++) {
            double e = 0.0;
            for (int i = 0; i < half; i++) {
                e += (x[last + i] - x[s + i]) * (x[last + i] - x[s + i]);
            }
            if (e < low - 1e-12) {
                low = e;
                best = s;
            }
        }
        for (int i = 0; i < half; i++) {
            double w = (double)i / half;
            out.push_back(x[last + i] * (1 - w) + x[best + i] * w);
        }
        last = best + half;
    }
    return out;
}
```

```rust
fn wsola(n: i32, size: i32, speed: i32) -> Vec<f64> {
    let mut x: Vec<f64> = vec![];
    let half = size / 2;
    for i in 0..n {
        x.push((2.0 * std::f64::consts::PI * i as f64 / 11.0).sin());
    }
    let mut out: Vec<f64> = vec![];
    for i in 0..half {
        out.push(x[i as usize]);
    }
    let mut last = half;
    // last は、直前のかけらの「続き」が始まる場所
    let mut k: i32 = 1;
    while k * half * speed + size + 4 < n {
        let near = k * half * speed;
        let mut best = near;
        let mut low: f64 = 1e9;
        for s in near - 4..=near + 4 {
            let mut e: f64 = 0.0;
            for i in 0..half {
                e += (x[(last + i) as usize] - x[(s + i) as usize]) * (x[(last + i) as usize] - x[(s + i) as usize]);
            }
            if e < low - 1e-12 {
                low = e;
                best = s;
            }
        }
        for i in 0..half {
            let w = i as f64 / half as f64;
            out.push(x[(last + i) as usize] * (1.0 - w) + x[(best + i) as usize] * w);
        }
        last = best + half;
        k += 1;
    }
    out
}
```

```csharp
static List<double> Wsola(int n, int size, int speed)
{
    var x = new List<double>();
    int half = size / 2;
    for (int i = 0; i < n; i++)
    {
        x.Add(Math.Sin(2 * Math.PI * i / 11));
    }
    var @out = new List<double>();
    for (int i = 0; i < half; i++)
    {
        @out.Add(x[i]);
    }
    int last = half;
    // last は、直前のかけらの「続き」が始まる場所
    for (int k = 1; k * half * speed + size + 4 < n; k++)
    {
        int near = k * half * speed;
        int best = near;
        double low = 1e9;
        for (int s = near - 4; s <= near + 4; s++)
        {
            double e = 0.0;
            for (int i = 0; i < half; i++)
            {
                e += (x[last + i] - x[s + i]) * (x[last + i] - x[s + i]);
            }
            if (e < low - 1e-12)
            {
                low = e;
                best = s;
            }
        }
        for (int i = 0; i < half; i++)
        {
            double w = (double)i / half;
            @out.Add(x[last + i] * (1 - w) + x[best + i] * w);
        }
        last = best + half;
    }
    return @out;
}
```
