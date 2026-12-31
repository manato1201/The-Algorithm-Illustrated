---
name: 水滴による浸食
category: ゲーム
subcategory: 手続き型コンテンツ生成
complexity: O(水滴の数 × 歩数)
summary: 雨粒を転がし、急な所で土を削り、ゆるい所で落とすことで、谷や扇状地のある本物らしい地形を作る。
---

## 概要

重ねた波で作った山は、どこも同じようにでこぼこで、川の跡がない。1989 年、マスグレイブたちは、水が土を運ぶ様子を計算して地形を彫る方法を示した。雨粒 1 つずつを追う方法は並列に計算しやすく、ゲームの地形作りの道具の多くに入っている。

## 仕組み

1. でたらめな場所に水滴を落とす
2. 低い方へ転がし、坂の急さに応じて持てる土の量を決める
3. 持てる量より少なければ削り、多ければ落とす

## 特性・トレードオフ

- **計算量**: 水滴の数 × 1 滴の歩数
- **調整**: 削る強さと、蒸発の速さで谷の形が変わる

## 実装例

`erode([4,6,9,12,14,13,15,12,10,11,8,7,5,6,4,3,3,2,2,2],60,3)` の結果は `[8.4229,8.4229,8.5963,9.1021,10.6156,12.8401,12.8659,11.5171,10.1516,8.8603,7.5816,6.3781,5.5843,4.9039,4.36,3.9545,3.6206,3.4533,3.3843,3.3843]`(図と同じ入力)。

```python
def erode(ground: list[int], drops: int, seed: int) -> list[float]:
    h: list[float] = []
    for v in ground:
        h.append(v + 0.0)
    n = len(h)
    s = seed
    for d in range(drops):
        s = s * 16807 % 2147483647
        x = s // 64 % n
        soil = 0.0
        for t in range(n):
            to = x
            if x > 0 and h[x - 1] < h[to]:
                to = x - 1
            if x < n - 1 and h[x + 1] < h[to]:
                to = x + 1
            drop = h[x] - h[to]
            can = drop * 0.6
            if to == x or soil > can:
                give = soil if to == x else (soil - can) * 0.5
                h[x] += give
                soil -= give
            else:
                take = min((can - soil) * 0.3, drop * 0.4)
                h[x] -= take
                soil += take
            if to == x:
                break
            x = to
    return h
```

```typescript
function erode(ground: number[], drops: number, seed: number): number[] {
  const h: number[] = [];
  for (const v of ground) {
    h.push(v + 0.0);
  }
  const n = h.length;
  let s = seed;
  for (let d = 0; d < drops; d++) {
    s = (s * 16807) % 2147483647;
    let x = Math.floor(s / 64) % n;
    let soil = 0.0;
    for (let t = 0; t < n; t++) {
      let to = x;
      if (x > 0 && h[x - 1] < h[to]) {
        to = x - 1;
      }
      if (x < n - 1 && h[x + 1] < h[to]) {
        to = x + 1;
      }
      const drop = h[x] - h[to];
      const can = drop * 0.6;
      if (to === x || soil > can) {
        const give = to === x ? soil : (soil - can) * 0.5;
        h[x] += give;
        soil -= give;
      } else {
        const take = Math.min((can - soil) * 0.3, drop * 0.4);
        h[x] -= take;
        soil += take;
      }
      if (to === x) {
        break;
      }
      x = to;
    }
  }
  return h;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<double> erode(const std::vector<long long>& ground, long long drops, long long seed) {
    std::vector<double> h;
    for (long long v : ground) {
        h.push_back(v + 0.0);
    }
    long long n = (long long)h.size();
    long long s = seed;
    for (long long d = 0; d < drops; d++) {
        s = s * 16807 % 2147483647;
        long long x = s / 64 % n;
        double soil = 0.0;
        for (long long t = 0; t < n; t++) {
            long long to = x;
            if (x > 0 && h[x - 1] < h[to]) {
                to = x - 1;
            }
            if (x < n - 1 && h[x + 1] < h[to]) {
                to = x + 1;
            }
            double drop = h[x] - h[to];
            double can = drop * 0.6;
            if (to == x || soil > can) {
                double give = to == x ? soil : (soil - can) * 0.5;
                h[x] += give;
                soil -= give;
            } else {
                double take = std::min<double>((can - soil) * 0.3, drop * 0.4);
                h[x] -= take;
                soil += take;
            }
            if (to == x) {
                break;
            }
            x = to;
        }
    }
    return h;
}
```

```rust
fn erode(ground: &[i64], drops: i64, seed: i64) -> Vec<f64> {
    let mut h: Vec<f64> = vec![];
    for &v in ground {
        h.push(v as f64 + 0.0);
    }
    let n = h.len() as i64;
    let mut s = seed;
    for d in 0..drops {
        s = s * 16807 % 2147483647;
        let mut x = s / 64 % n;
        let mut soil: f64 = 0.0;
        for t in 0..n {
            let mut to = x;
            if x > 0 && h[(x - 1) as usize] < h[to as usize] {
                to = x - 1;
            }
            if x < n - 1 && h[(x + 1) as usize] < h[to as usize] {
                to = x + 1;
            }
            let drop = h[x as usize] - h[to as usize];
            let can = drop * 0.6;
            if to == x || soil > can {
                let give = if to == x { soil } else { (soil - can) * 0.5 };
                h[x as usize] += give;
                soil -= give;
            } else {
                let take = ((can - soil) * 0.3).min(drop * 0.4);
                h[x as usize] -= take;
                soil += take;
            }
            if to == x {
                break;
            }
            x = to;
        }
    }
    h
}
```

```csharp
static List<double> Erode(List<long> ground, long drops, long seed)
{
    var h = new List<double>();
    foreach (long v in ground)
    {
        h.Add(v + 0.0);
    }
    long n = h.Count;
    long s = seed;
    for (long d = 0; d < drops; d++)
    {
        s = s * 16807 % 2147483647;
        long x = s / 64 % n;
        double soil = 0.0;
        for (long t = 0; t < n; t++)
        {
            long to = x;
            if (x > 0 && h[(int)(x - 1)] < h[(int)to])
            {
                to = x - 1;
            }
            if (x < n - 1 && h[(int)(x + 1)] < h[(int)to])
            {
                to = x + 1;
            }
            double drop = h[(int)x] - h[(int)to];
            double can = drop * 0.6;
            if (to == x || soil > can)
            {
                double give = to == x ? soil : (soil - can) * 0.5;
                h[(int)x] += give;
                soil -= give;
            }
            else
            {
                double take = Math.Min((can - soil) * 0.3, drop * 0.4);
                h[(int)x] -= take;
                soil += take;
            }
            if (to == x)
            {
                break;
            }
            x = to;
        }
    }
    return h;
}
```
