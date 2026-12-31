---
name: チャンネルボコーダ
category: 音響・信号処理
subcategory: 音声合成・分析
complexity: O(帯の数) 倍
summary: 声を高さの帯に分けて大きさの動きだけを取り出し、別の音に掛けて「しゃべる楽器」を作る。
---

## 概要

1938 年、ベル研究所のダドリーは、声をそのまま送らず「帯ごとの大きさ」だけを送れば、電話線が何倍も使えると考えた。戦争中には暗号の電話にも使われた。のちに音楽家が、声の動きを楽器の音に掛けて、ロボットのような声を作るのに使い始めた。

## 仕組み

1. 声をいくつかの高さの帯に分ける
2. 帯ごとに、大きさのゆっくりした動きを取り出す
3. 楽器の音も同じ帯に分け、その大きさを掛けて足す

## 特性・トレードオフ

- **計算量**: 帯の数に比例
- **もとの目的**: 声の情報を小さくして送ること

## 実装例

`vocoder(60,[2,5,10])` の結果は `[[0,0.0499,0.1409,0.2626,0.4037,0.5526,0.698,0.8294,0.9377,1.0155,1.0577,1.062,1.0287,0.9617,0.8691,0.7648,0.6708,0.6173,0.6302,0.7086,0.4255,0.3744,0…`(図と同じ入力)。

```python
import math

def vocoder(n: int, band: list[int]) -> list[list[float]]:
    voice: list[float] = []
    out: list[list[float]] = []
    for i in range(n):
        w = 2 if i < n / 3 else 10 if i < 2 * n / 3 else 5
        voice.append(math.sin(2 * math.pi * w * i / n))
    for b in band:
        # その高さの sin と cos を掛けてならすと、大きさの動きが分かる
        level: list[float] = []
        s = 0.0
        c = 0.0
        for i in range(n):
            a = 2 * math.pi * b * i / n
            s += 0.12 * (voice[i] * math.sin(a) - s)
            c += 0.12 * (voice[i] * math.cos(a) - c)
            level.append(2 * math.hypot(s, c))
        out.append(level)
    return out
```

```typescript
function vocoder(n: number, band: number[]): number[][] {
  const voice: number[] = [];
  const out: number[][] = [];
  for (let i = 0; i < n; i++) {
    const w = i < n / 3 ? 2 : i < 2 * n / 3 ? 10 : 5;
    voice.push(Math.sin(2 * Math.PI * w * i / n));
  }
  for (const b of band) {
    // その高さの sin と cos を掛けてならすと、大きさの動きが分かる
    const level: number[] = [];
    let s = 0.0;
    let c = 0.0;
    for (let i = 0; i < n; i++) {
      const a = 2 * Math.PI * b * i / n;
      s += 0.12 * (voice[i] * Math.sin(a) - s);
      c += 0.12 * (voice[i] * Math.cos(a) - c);
      level.push(2 * Math.hypot(s, c));
    }
    out.push(level);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<std::vector<double>> vocoder(int n, const std::vector<int>& band) {
    std::vector<double> voice;
    std::vector<std::vector<double>> out;
    for (int i = 0; i < n; i++) {
        int w = i < n / 3.0 ? 2 : i < 2 * n / 3.0 ? 10 : 5;
        voice.push_back(std::sin(2 * std::numbers::pi * w * i / n));
    }
    for (int b : band) {
        // その高さの sin と cos を掛けてならすと、大きさの動きが分かる
        std::vector<double> level;
        double s = 0.0;
        double c = 0.0;
        for (int i = 0; i < n; i++) {
            double a = 2 * std::numbers::pi * b * i / n;
            s += 0.12 * (voice[i] * std::sin(a) - s);
            c += 0.12 * (voice[i] * std::cos(a) - c);
            level.push_back(2 * std::hypot(s, c));
        }
        out.push_back(level);
    }
    return out;
}
```

```rust
fn vocoder(n: i32, band: &[i32]) -> Vec<Vec<f64>> {
    let mut voice: Vec<f64> = vec![];
    let mut out: Vec<Vec<f64>> = vec![];
    for i in 0..n {
        let w = if (i as f64) < n as f64 / 3.0 { 2 } else { if (i as f64) < (2 * n) as f64 / 3.0 { 10 } else { 5 } };
        voice.push((2.0 * std::f64::consts::PI * w as f64 * i as f64 / n as f64).sin());
    }
    for &b in band {
        // その高さの sin と cos を掛けてならすと、大きさの動きが分かる
        let mut level: Vec<f64> = vec![];
        let mut s: f64 = 0.0;
        let mut c: f64 = 0.0;
        for i in 0..n {
            let a = 2.0 * std::f64::consts::PI * b as f64 * i as f64 / n as f64;
            s += 0.12 * (voice[i as usize] * a.sin() - s);
            c += 0.12 * (voice[i as usize] * a.cos() - c);
            level.push(2.0 * s.hypot(c));
        }
        out.push(level.clone());
    }
    out
}
```

```csharp
static List<List<double>> Vocoder(int n, List<int> band)
{
    var voice = new List<double>();
    var @out = new List<List<double>>();
    for (int i = 0; i < n; i++)
    {
        int w = i < n / 3.0 ? 2 : i < 2 * n / 3.0 ? 10 : 5;
        voice.Add(Math.Sin(2 * Math.PI * w * i / n));
    }
    foreach (int b in band)
    {
        // その高さの sin と cos を掛けてならすと、大きさの動きが分かる
        var level = new List<double>();
        double s = 0.0;
        double c = 0.0;
        for (int i = 0; i < n; i++)
        {
            double a = 2 * Math.PI * b * i / n;
            s += 0.12 * (voice[i] * Math.Sin(a) - s);
            c += 0.12 * (voice[i] * Math.Cos(a) - c);
            level.Add(2 * Math.Sqrt(s * s + c * c));
        }
        @out.Add(level);
    }
    return @out;
}
```
