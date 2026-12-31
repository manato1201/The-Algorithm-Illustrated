---
name: 分位点回帰
category: 機械学習
subcategory: 教師あり学習
complexity: 回数 × n
summary: 平均ではなく「90% の値はこの線より下」という線を引く。
---

## 概要

到着までの時間を平均で答えると、半分の日は遅刻する。知りたいのは「9 割の日は間に合う時間」の方だ。線より上のずれと下のずれに違う重さを付けて合計を最小にすると、その割合で分ける線になる。1978 年にケンカーとバセットが示した。

## 仕組み

1. 上に外れた分に q、下に外れた分に 1 − q の重さを付ける
2. 重さを付けたずれの合計が減る向きへ、線を動かす
3. 歩幅を小さくしながらくり返す

## 特性・トレードオフ

- **q = 0.5**: 中央値の線。外れた値に強い
- **使いどころ**: 需要の予測、到着時刻の幅

## 実装例

`quantile([1,2,3,4,5,6,7,8,9,10],[3,2,6,4,9,5,11,7,8,13],80,40)` の結果は `[0.8028,5.072]`(図と同じ入力)。

```python
def quantile(x: list[int], y: list[int], percent: int, rounds: int) -> list[float]:
    a = 0.0
    b = 5.0
    q = percent / 100
    for t in range(rounds):
        ga = 0.0
        gb = 0.0
        above = 0
        for i in range(len(x)):
            up = y[i] > a * x[i] + b
            if up:
                above += 1
            ga += (q if up else q - 1) * x[i]
            gb += q if up else q - 1
        step = 1 / (t + 10)
        a += step * ga / len(x)
        b += step * gb / 2
    return [a, b]
```

```typescript
function quantile(x: number[], y: number[], percent: number, rounds: number): number[] {
  let a = 0.0;
  let b = 5.0;
  const q = percent / 100;
  for (let t = 0; t < rounds; t++) {
    let ga = 0.0;
    let gb = 0.0;
    let above = 0;
    for (let i = 0; i < x.length; i++) {
      const up = y[i] > a * x[i] + b;
      if (up) {
        above++;
      }
      ga += (up ? q : q - 1) * x[i];
      gb += up ? q : q - 1;
    }
    const step = 1 / (t + 10);
    a += step * ga / x.length;
    b += step * gb / 2;
  }
  return [a, b];
}
```

```cpp
#include <vector>

std::vector<double> quantile(const std::vector<int>& x, const std::vector<int>& y, int percent, int rounds) {
    double a = 0.0;
    double b = 5.0;
    double q = percent / 100.0;
    for (int t = 0; t < rounds; t++) {
        double ga = 0.0;
        double gb = 0.0;
        int above = 0;
        for (int i = 0; i < (int)x.size(); i++) {
            bool up = y[i] > a * x[i] + b;
            if (up) {
                above++;
            }
            ga += (up ? q : q - 1) * x[i];
            gb += up ? q : q - 1;
        }
        double step = (double)1 / (t + 10);
        a += step * ga / (int)x.size();
        b += step * gb / 2;
    }
    return std::vector<double>{a, b};
}
```

```rust
fn quantile(x: &[i32], y: &[i32], percent: i32, rounds: i32) -> Vec<f64> {
    let mut a: f64 = 0.0;
    let mut b: f64 = 5.0;
    let q = percent as f64 / 100.0;
    for t in 0..rounds {
        let mut ga: f64 = 0.0;
        let mut gb: f64 = 0.0;
        let mut above: i32 = 0;
        for i in 0..x.len() as i32 {
            let up = y[i as usize] as f64 > a * x[i as usize] as f64 + b;
            if up {
                above += 1;
            }
            ga += (if up { q } else { q - 1.0 }) * x[i as usize] as f64;
            gb += if up { q } else { q - 1.0 };
        }
        let step = 1.0 / (t + 10) as f64;
        a += step * ga / (x.len() as i32) as f64;
        b += step * gb / 2.0;
    }
    vec![a, b]
}
```

```csharp
static List<double> Quantile(List<int> x, List<int> y, int percent, int rounds)
{
    double a = 0.0;
    double b = 5.0;
    double q = percent / 100.0;
    for (int t = 0; t < rounds; t++)
    {
        double ga = 0.0;
        double gb = 0.0;
        int above = 0;
        for (int i = 0; i < x.Count; i++)
        {
            bool up = y[i] > a * x[i] + b;
            if (up)
            {
                above++;
            }
            ga += (up ? q : q - 1) * x[i];
            gb += up ? q : q - 1;
        }
        double step = (double)1 / (t + 10);
        a += step * ga / x.Count;
        b += step * gb / 2;
    }
    return new List<double> { a, b };
}
```
