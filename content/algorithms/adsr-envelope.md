---
name: ADSR エンベロープ
category: 音響・信号処理
subcategory: 音声合成・分析
complexity: "1 標本が O(1)"
summary: 音の大きさを「立ち上がり・下がり・保つ・消える」の 4 つに分け、鍵盤を押してから離すまでの表情を作る。
---

## 概要

同じ高さの音でも、ピアノは叩いた瞬間が大きく、オルガンはずっと同じ大きさで鳴る。1960 年代、モーグたちは音の大きさの変わり方を回路で作り、4 つの部分にまとめた形が標準になった。今もほとんどのシンセサイザーに、この 4 つのつまみがある。

## 仕組み

1. 押した瞬間から、最大まで上げる(アタック)
2. 保つ大きさまで下げる(ディケイ)
3. 離すまで同じ大きさを保ち(サスティン)、離したら 0 まで下げる(リリース)

## 特性・トレードオフ

- **計算量**: 1 標本ごとに足すか引くだけ
- **注意**: 途中で離したときは、そのときの大きさから下げ始める

## 実装例

`adsr([8,6,60,12],30,50)` の結果は `[0.125,0.25,0.375,0.5,0.625,0.75,0.875,1,0.9333,0.8667,0.8,0.7333,0.6667,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.6,0.55,0.5,…`(図と同じ入力)。

```python
def adsr(set_: list[int], off: int, n: int) -> list[float]:
    out: list[float] = []
    v = 0.0
    mode = 0
    hold = set_[2] / 100
    for t in range(n):
        if t == off:
            mode = 3
        if mode == 0:
            v += 1 / set_[0]
            if v >= 1 - 1e-9:
                v = 1.0
                mode = 1
        elif mode == 1:
            v -= (1 - hold) / set_[1]
            if v <= hold:
                v = hold
                mode = 2
        elif mode == 3:
            v = max(0.0, v - hold / set_[3])
        out.append(v)
    return out
```

```typescript
function adsr(set: number[], off: number, n: number): number[] {
  const out: number[] = [];
  let v = 0.0;
  let mode = 0;
  const hold = set[2] / 100;
  for (let t = 0; t < n; t++) {
    if (t === off) {
      mode = 3;
    }
    if (mode === 0) {
      v += 1 / set[0];
      if (v >= 1 - 1e-9) {
        v = 1.0;
        mode = 1;
      }
    } else if (mode === 1) {
      v -= (1 - hold) / set[1];
      if (v <= hold) {
        v = hold;
        mode = 2;
      }
    } else if (mode === 3) {
      v = Math.max(0.0, v - hold / set[3]);
    }
    out.push(v);
  }
  return out;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<double> adsr(const std::vector<int>& set, int off, int n) {
    std::vector<double> out;
    double v = 0.0;
    int mode = 0;
    double hold = set[2] / 100.0;
    for (int t = 0; t < n; t++) {
        if (t == off) {
            mode = 3;
        }
        if (mode == 0) {
            v += (double)1 / set[0];
            if (v >= 1 - 1e-9) {
                v = 1.0;
                mode = 1;
            }
        } else if (mode == 1) {
            v -= (1 - hold) / set[1];
            if (v <= hold) {
                v = hold;
                mode = 2;
            }
        } else if (mode == 3) {
            v = std::max(0.0, v - hold / set[3]);
        }
        out.push_back(v);
    }
    return out;
}
```

```rust
fn adsr(set: &[i32], off: i32, n: i32) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    let mut v: f64 = 0.0;
    let mut mode: i32 = 0;
    let hold = set[2] as f64 / 100.0;
    for t in 0..n {
        if t == off {
            mode = 3;
        }
        if mode == 0 {
            v += 1.0 / set[0] as f64;
            if v >= 1.0 - 1e-9 {
                v = 1.0;
                mode = 1;
            }
        } else if mode == 1 {
            v -= (1.0 - hold) / set[1] as f64;
            if v <= hold {
                v = hold;
                mode = 2;
            }
        } else if mode == 3 {
            v = 0.0_f64.max(v - hold / set[3] as f64);
        }
        out.push(v);
    }
    out
}
```

```csharp
static List<double> Adsr(List<int> set, int off, int n)
{
    var @out = new List<double>();
    double v = 0.0;
    int mode = 0;
    double hold = set[2] / 100.0;
    for (int t = 0; t < n; t++)
    {
        if (t == off)
        {
            mode = 3;
        }
        if (mode == 0)
        {
            v += (double)1 / set[0];
            if (v >= 1 - 1e-9)
            {
                v = 1.0;
                mode = 1;
            }
        }
        else if (mode == 1)
        {
            v -= (1 - hold) / set[1];
            if (v <= hold)
            {
                v = hold;
                mode = 2;
            }
        }
        else if (mode == 3)
        {
            v = Math.Max(0.0, v - hold / set[3]);
        }
        @out.Add(v);
    }
    return @out;
}
```
