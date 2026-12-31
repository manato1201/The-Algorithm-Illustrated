---
name: ΔΣ 変調
category: 音響・信号処理
subcategory: オーディオ圧縮・符号化
complexity: "1 標本が O(1)"
summary: ずれを次へ持ち越しながら、とても速く 0 と 1 だけを出し、平均でなめらかな音を表す。
---

## 概要

1962 年、東京大学にいた猪瀬博・安田靖彦たちが発表した方法。細かい段階を正確に作るのは難しいが、0 と 1 だけなら簡単に作れる。ずれをため込んで次に回すと、間違いは耳に聞こえない高い音の方へ追いやられる。今の音の変換器の多くと、SACD がこの方法。

## 仕組み

1. 入力から、前に出した値を引いて、ためておく
2. ためた値が 0 以上なら 1、負なら −1 を出す
3. 出てきた 0 と 1 の列を平均すると、もとの音に戻る

## 特性・トレードオフ

- **長所**: 部品の正確さがほとんどいらない
- **しくみ**: 間違いを高い周波数へ押しやる(ノイズシェーピング)

## 実装例

`deltaSigma(72)` の結果は `[1,-1,1,-1,1,-1,1,1,1,-1,1,1,1,-1,1,1,1,1,1,1,-1,1,1,1,1,-1,1,1,1,-1,1,1,-1,1,-1,1,1,-1,-1,1,-1,1,-1,-1,-1,1,-1,-1,-1,1,-1,-1,-1,-1,-1,-1,1,-1,-1,-1,-…`(図と同じ入力)。

```python
import math

def delta_sigma(n: int) -> list[int]:
    out: list[int] = []
    hold = 0.0
    last = 0.0
    for i in range(n):
        x = 0.7 * math.sin(2 * math.pi * i / n)
        hold += x - last
        last = 1.0 if hold >= 0 else -1.0
        out.append(1 if hold >= 0 else -1)
    return out
```

```typescript
function deltaSigma(n: number): number[] {
  const out: number[] = [];
  let hold = 0.0;
  let last = 0.0;
  for (let i = 0; i < n; i++) {
    const x = 0.7 * Math.sin(2 * Math.PI * i / n);
    hold += x - last;
    last = hold >= 0 ? 1.0 : -1.0;
    out.push(hold >= 0 ? 1 : -1);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <numbers>
#include <vector>

std::vector<int> deltaSigma(int n) {
    std::vector<int> out;
    double hold = 0.0;
    double last = 0.0;
    for (int i = 0; i < n; i++) {
        double x = 0.7 * std::sin(2 * std::numbers::pi * i / n);
        hold += x - last;
        last = hold >= 0 ? 1.0 : -1.0;
        out.push_back(hold >= 0 ? 1 : -1);
    }
    return out;
}
```

```rust
fn delta_sigma(n: i32) -> Vec<i32> {
    let mut out: Vec<i32> = vec![];
    let mut hold: f64 = 0.0;
    let mut last: f64 = 0.0;
    for i in 0..n {
        let x = 0.7 * (2.0 * std::f64::consts::PI * i as f64 / n as f64).sin();
        hold += x - last;
        last = if hold >= 0.0 { 1.0 } else { -1.0 };
        out.push(if hold >= 0.0 { 1 } else { -1 });
    }
    out
}
```

```csharp
static List<int> DeltaSigma(int n)
{
    var @out = new List<int>();
    double hold = 0.0;
    double last = 0.0;
    for (int i = 0; i < n; i++)
    {
        double x = 0.7 * Math.Sin(2 * Math.PI * i / n);
        hold += x - last;
        last = hold >= 0 ? 1.0 : -1.0;
        @out.Add(hold >= 0 ? 1 : -1);
    }
    return @out;
}
```
