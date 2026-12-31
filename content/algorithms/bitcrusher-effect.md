---
name: ビットクラッシャー(わざと荒くする)
category: 音響・信号処理
subcategory: 音響効果・DSP
complexity: O(サンプル数)
summary: 音の高さの段を減らし、同じ値をしばらく保って、昔のゲーム機のような荒い音をわざと作る。
---

## 概要

1980 年代のゲーム機やサンプラーは、記憶の量が少なく、少ない段と粗い間隔で音を記録していた。その独特のざらついた響きが好まれ、いまでは高音質の音をわざわざ荒くする効果として、曲作りに使われている。デジタルの音の「段」と「間隔」が何をするかが、耳で分かる見本でもある。

## 仕組み

1. 何個かに 1 回だけ、新しい値を読む
2. その値を、決めた段のいちばん近い所に丸める
3. 次に読むまで、同じ値を出し続ける

## 特性・トレードオフ

- **段を減らすと**: ざらざらした雑音が増える
- **間隔を広げると**: もとになかった高さの音が混ざる

## 実装例

`bitcrush(32,3,4)` の結果は `[0,0,0,1,1,1,0.75,0.75,0.75,-0.25,-0.25,-0.25,-1,-1,-1,-0.25,-0.25,-0.25,0.75,0.75,0.75,1,1,1,0,0,0,-1,-1,-1,-0.75,-0.75]`(図と同じ入力)。

```python
import math

def bitcrush(n: int, hold: int, levels: int) -> list[float]:
    out: list[float] = []
    now = 0.0
    for i in range(n):
        x = math.sin(2 * math.pi * i / 16) * 0.95
        if i % hold == 0:
            now = math.floor(x * levels + 0.5) / levels
        out.append(now)
    return out
```

```typescript
function bitcrush(n: number, hold: number, levels: number): number[] {
  const out: number[] = [];
  let now = 0.0;
  for (let i = 0; i < n; i++) {
    const x = Math.sin(2 * Math.PI * i / 16) * 0.95;
    if (i % hold === 0) {
      now = Math.round(x * levels) / levels;
    }
    out.push(now);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<double> bitcrush(int n, int hold, int levels) {
    std::vector<double> out;
    double now = 0.0;
    for (int i = 0; i < n; i++) {
        double x = std::sin(2 * std::numbers::pi * i / 16) * 0.95;
        if (i % hold == 0) {
            now = (double)((int)std::floor(x * levels + 0.5)) / levels;
        }
        out.push_back(now);
    }
    return out;
}
```

```rust
fn bitcrush(n: i32, hold: i32, levels: i32) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    let mut now: f64 = 0.0;
    for i in 0..n {
        let x = (2.0 * std::f64::consts::PI * i as f64 / 16.0).sin() * 0.95;
        if i % hold == 0 {
            now = ((x * levels as f64 + 0.5).floor() as i32) as f64 / levels as f64;
        }
        out.push(now);
    }
    out
}
```

```csharp
static List<double> Bitcrush(int n, int hold, int levels)
{
    var @out = new List<double>();
    double now = 0.0;
    for (int i = 0; i < n; i++)
    {
        double x = Math.Sin(2 * Math.PI * i / 16) * 0.95;
        if (i % hold == 0)
        {
            now = (double)((int)Math.Floor(x * levels + 0.5)) / levels;
        }
        @out.Add(now);
    }
    return @out;
}
```
