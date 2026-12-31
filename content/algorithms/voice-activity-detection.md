---
name: 音声区間検出
category: 音響・信号処理
subcategory: 音声合成・分析
complexity: O(n)
summary: 短い区間ごとの大きさと、波が 0 をまたぐ回数を調べ、話している部分だけを取り出す。
---

## 概要

録音の半分以上は、だれも話していない時間だ。1975 年、ラビナーとサンバーは、大きさだけでなく「0 をまたぐ回数」も見ることで、「さ」の始まりのような小さくて高い音も落とさずに見つけた。通話のむだな通信を省くしくみや、音声入力の始まりと終わりの判定に使われる。

## 仕組み

1. 波を短い区間に分ける
2. 区間ごとに、大きさの平均と 0 をまたぐ回数を求める
3. 大きい、または、またぐ回数が多く小さすぎない区間を「話している」とする

## 特性・トレードオフ

- **計算量**: 標本を 1 回見るだけ
- **弱点**: 騒がしい所では間違えやすい。今は学習した模型を使う

## 実装例

`voiceActivity(64,8)` の結果は `[0,1,1,1,1,0,0,0]`(図と同じ入力)。

```python
import math

def voice_activity(n: int, size: int) -> list[int]:
    x: list[float] = []
    out: list[int] = []
    for i in range(n):
        v = 0.03 * math.sin(i * 0.9)
        if i >= 8 and i < 16:
            v = 0.18 * math.sin(i * 2.8)
        if i >= 16 and i < 40:
            v = 0.9 * math.sin(i * 0.7)
        x.append(v)
    k = 0
    while k * size < n:
        level = 0.0
        cross = 0
        for i in range(k * size, (k + 1) * size):
            level += abs(x[i]) / size
            if i > k * size and x[i] * x[i - 1] < 0:
                cross += 1
        talk = level > 0.2 or level > 0.05 and cross >= 5
        out.append(1 if talk else 0)
        k += 1
    return out
```

```typescript
function voiceActivity(n: number, size: number): number[] {
  const x: number[] = [];
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    let v = 0.03 * Math.sin(i * 0.9);
    if (i >= 8 && i < 16) {
      v = 0.18 * Math.sin(i * 2.8);
    }
    if (i >= 16 && i < 40) {
      v = 0.9 * Math.sin(i * 0.7);
    }
    x.push(v);
  }
  for (let k = 0; k * size < n; k++) {
    let level = 0.0;
    let cross = 0;
    for (let i = k * size; i < (k + 1) * size; i++) {
      level += Math.abs(x[i]) / size;
      if (i > k * size && x[i] * x[i - 1] < 0) {
        cross++;
      }
    }
    const talk = level > 0.2 || level > 0.05 && cross >= 5;
    out.push(talk ? 1 : 0);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<int> voiceActivity(int n, int size) {
    std::vector<double> x;
    std::vector<int> out;
    for (int i = 0; i < n; i++) {
        double v = 0.03 * std::sin(i * 0.9);
        if (i >= 8 && i < 16) {
            v = 0.18 * std::sin(i * 2.8);
        }
        if (i >= 16 && i < 40) {
            v = 0.9 * std::sin(i * 0.7);
        }
        x.push_back(v);
    }
    for (int k = 0; k * size < n; k++) {
        double level = 0.0;
        int cross = 0;
        for (int i = k * size; i < (k + 1) * size; i++) {
            level += std::abs(x[i]) / size;
            if (i > k * size && x[i] * x[i - 1] < 0) {
                cross++;
            }
        }
        bool talk = level > 0.2 || level > 0.05 && cross >= 5;
        out.push_back(talk ? 1 : 0);
    }
    return out;
}
```

```rust
fn voice_activity(n: i32, size: i32) -> Vec<i32> {
    let mut x: Vec<f64> = vec![];
    let mut out: Vec<i32> = vec![];
    for i in 0..n {
        let mut v = 0.03 * (i as f64 * 0.9).sin();
        if i >= 8 && i < 16 {
            v = 0.18 * (i as f64 * 2.8).sin();
        }
        if i >= 16 && i < 40 {
            v = 0.9 * (i as f64 * 0.7).sin();
        }
        x.push(v);
    }
    let mut k: i32 = 0;
    while k * size < n {
        let mut level: f64 = 0.0;
        let mut cross: i32 = 0;
        for i in k * size..(k + 1) * size {
            level += x[i as usize].abs() / size as f64;
            if i > k * size && x[i as usize] * x[(i - 1) as usize] < 0.0 {
                cross += 1;
            }
        }
        let talk = level > 0.2 || level > 0.05 && cross >= 5;
        out.push(if talk { 1 } else { 0 });
        k += 1;
    }
    out
}
```

```csharp
static List<int> VoiceActivity(int n, int size)
{
    var x = new List<double>();
    var @out = new List<int>();
    for (int i = 0; i < n; i++)
    {
        double v = 0.03 * Math.Sin(i * 0.9);
        if (i >= 8 && i < 16)
        {
            v = 0.18 * Math.Sin(i * 2.8);
        }
        if (i >= 16 && i < 40)
        {
            v = 0.9 * Math.Sin(i * 0.7);
        }
        x.Add(v);
    }
    for (int k = 0; k * size < n; k++)
    {
        double level = 0.0;
        int cross = 0;
        for (int i = k * size; i < (k + 1) * size; i++)
        {
            level += Math.Abs(x[i]) / size;
            if (i > k * size && x[i] * x[i - 1] < 0)
            {
                cross++;
            }
        }
        bool talk = level > 0.2 || level > 0.05 && cross >= 5;
        @out.Add(talk ? 1 : 0);
    }
    return @out;
}
```
