---
name: ダッキング(ほかの音で下げる)
category: 音響・信号処理
subcategory: 音響効果・DSP
complexity: O(サンプル数)
summary: ある音が鳴っている間だけ、別の音の大きさを自動で下げる。話し声の間は音楽が引っこみ、終わると戻る。
---

## 概要

ラジオでは、話し手がしゃべるたびに、係の人が音楽のつまみを下げていた。それを自動にしたのがこの仕組みで、店の放送や配信で使われる。1990 年代からは、太鼓に合わせて音楽全体が波打つ効果としても、踊る曲の決まり文句になった。

## 仕組み

1. きっかけの音の大きさを、なめらかに追いかける
2. 大きさがしきい値を超えたら、下げる量を決める
3. 下げるときは速く、戻すときはゆっくり
4. もとの音に、その倍率を掛ける

## 特性・トレードオフ

- **つまみ**: 下げる速さ、戻す速さ、下げる深さ
- **戻しが速すぎると**: 音がばたばたして聞こえる

## 実装例

`ducking([0,0,0,0.9,0.8,0.9,0.7,0.9,0,0,0,0,0,0,0.8,0.9,0,0,0,0,0,0,0,0],0.3,0.25)` の結果は `[1,1,1,0.58,0.412,0.3448,0.3179,0.3072,0.4804,0.6103,0.7077,0.7808,0.8356,0.8767,0.5307,0.3923,0.5442,0.6582,0.7436,0.8077,0.8558,0.8918,0.9189,0.9392]`(図と同じ入力)。

```python
def ducking(voice: list[float], low: float, limit: float) -> list[float]:
    out: list[float] = []
    gain = 1.0
    for i in range(len(voice)):
        goal = low if voice[i] > limit else 1.0
        # 下げるときは速く、戻すときはゆっくり
        if goal < gain:
            gain += (goal - gain) * 0.6
        else:
            gain += (goal - gain) * 0.25
        out.append(gain)
    return out
```

```typescript
function ducking(voice: number[], low: number, limit: number): number[] {
  const out: number[] = [];
  let gain = 1.0;
  for (let i = 0; i < voice.length; i++) {
    const goal = voice[i] > limit ? low : 1.0;
    // 下げるときは速く、戻すときはゆっくり
    if (goal < gain) {
      gain += (goal - gain) * 0.6;
    } else {
      gain += (goal - gain) * 0.25;
    }
    out.push(gain);
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<double> ducking(const std::vector<double>& voice, double low, double limit) {
    std::vector<double> out;
    double gain = 1.0;
    for (int i = 0; i < (int)voice.size(); i++) {
        double goal = voice[i] > limit ? low : 1.0;
        // 下げるときは速く、戻すときはゆっくり
        if (goal < gain) {
            gain += (goal - gain) * 0.6;
        } else {
            gain += (goal - gain) * 0.25;
        }
        out.push_back(gain);
    }
    return out;
}
```

```rust
fn ducking(voice: &[f64], low: f64, limit: f64) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    let mut gain: f64 = 1.0;
    for i in 0..voice.len() as i32 {
        let goal = if voice[i as usize] > limit { low } else { 1.0 };
        // 下げるときは速く、戻すときはゆっくり
        if goal < gain {
            gain += (goal - gain) * 0.6;
        } else {
            gain += (goal - gain) * 0.25;
        }
        out.push(gain);
    }
    out
}
```

```csharp
static List<double> Ducking(List<double> voice, double low, double limit)
{
    var @out = new List<double>();
    double gain = 1.0;
    for (int i = 0; i < voice.Count; i++)
    {
        double goal = voice[i] > limit ? low : 1.0;
        // 下げるときは速く、戻すときはゆっくり
        if (goal < gain)
        {
            gain += (goal - gain) * 0.6;
        }
        else
        {
            gain += (goal - gain) * 0.25;
        }
        @out.Add(gain);
    }
    return @out;
}
```
