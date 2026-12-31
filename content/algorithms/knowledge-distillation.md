---
name: 知識の蒸留
category: 機械学習
subcategory: 最適化基礎
complexity: "1 回が O(種類の数)"
summary: 大きな先生の「犬 90%、おおかみ 9%」という迷い方まで生徒にまねさせ、小さいモデルに賢さを移す。
---

## 概要

大きなモデルは賢いが、電話の中では動かせない。正解だけを教えると「犬は、車よりおおかみに似ている」という先生の知識が伝わらない。2015 年、ヒントンたちは、温度を上げて先生の答えをなだらかにし、小さな割合まで見えるようにして生徒に教える方法を広めた。

## 仕組み

1. 先生の点数を温度 T で割り、なだらかな割合にする
2. 生徒の点数も、同じ温度で割合にする
3. 割合の差の分だけ、生徒の点数を直す
4. 使うときは、温度を 1 に戻す

## 特性・トレードオフ

- **長所**: 正解だけより、少ないデータでよく学べる
- **目安**: 温度は 2〜20 ほど。高いほど細かな似方が伝わる

## 実装例

`distill([9,6,1,0],4,16,6)` の結果は `[0.5816,0.2727,0.0798,0.0659]`(図と同じ入力)。

```python
import math

def soft(z: list[float], temp: float) -> list[float]:
    out: list[float] = []
    total = 0.0
    for v in z:
        out.append(math.exp(v / temp))
        total += math.exp(v / temp)
    for i in range(len(out)):
        out[i] /= total
    return out


def distill(teacher: list[float], temp: float, steps: int, rate: float) -> list[float]:
    z = [0.0] * len(teacher)
    goal = soft(teacher, temp)
    for t in range(1, steps + 1):
        now = soft(z, temp)
        gap = 0.0
        for i in range(len(z)):
            gap += goal[i] * math.log(goal[i] / now[i])
            z[i] += rate * (goal[i] - now[i])
    return soft(z, temp)
```

```typescript
function soft(z: number[], temp: number): number[] {
  const out: number[] = [];
  let total = 0.0;
  for (const v of z) {
    out.push(Math.exp(v / temp));
    total += Math.exp(v / temp);
  }
  for (let i = 0; i < out.length; i++) {
    out[i] /= total;
  }
  return out;
}

function distill(teacher: number[], temp: number, steps: number, rate: number): number[] {
  const z = Array<number>(teacher.length).fill(0.0);
  const goal = soft(teacher, temp);
  for (let t = 1; t <= steps; t++) {
    const now = soft(z, temp);
    let gap = 0.0;
    for (let i = 0; i < z.length; i++) {
      gap += goal[i] * Math.log(goal[i] / now[i]);
      z[i] += rate * (goal[i] - now[i]);
    }
  }
  return soft(z, temp);
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> soft(const std::vector<double>& z, double temp) {
    std::vector<double> out;
    double total = 0.0;
    for (double v : z) {
        out.push_back(std::exp(v / temp));
        total += std::exp(v / temp);
    }
    for (int i = 0; i < (int)out.size(); i++) {
        out[i] /= total;
    }
    return out;
}

std::vector<double> distill(const std::vector<double>& teacher, double temp, int steps, double rate) {
    std::vector<double> z((int)teacher.size(), 0.0);
    std::vector<double> goal = soft(teacher, temp);
    for (int t = 1; t <= steps; t++) {
        std::vector<double> now = soft(z, temp);
        double gap = 0.0;
        for (int i = 0; i < (int)z.size(); i++) {
            gap += goal[i] * std::log(goal[i] / now[i]);
            z[i] += rate * (goal[i] - now[i]);
        }
    }
    return soft(z, temp);
}
```

```rust
fn soft(z: &[f64], temp: f64) -> Vec<f64> {
    let mut out: Vec<f64> = vec![];
    let mut total: f64 = 0.0;
    for &v in z {
        out.push((v / temp).exp());
        total += (v / temp).exp();
    }
    for i in 0..out.len() as i32 {
        out[i as usize] /= total;
    }
    out
}

fn distill(teacher: &[f64], temp: f64, steps: i32, rate: f64) -> Vec<f64> {
    let mut z = vec![0.0_f64; (teacher.len() as i32) as usize];
    let goal = soft(teacher, temp);
    for t in 1..=steps {
        let now = soft(&z, temp);
        let mut gap: f64 = 0.0;
        for i in 0..z.len() as i32 {
            gap += goal[i as usize] * (goal[i as usize] / now[i as usize]).ln();
            z[i as usize] += rate * (goal[i as usize] - now[i as usize]);
        }
    }
    soft(&z, temp)
}
```

```csharp
static List<double> Soft(List<double> z, double temp)
{
    var @out = new List<double>();
    double total = 0.0;
    foreach (double v in z)
    {
        @out.Add(Math.Exp(v / temp));
        total += Math.Exp(v / temp);
    }
    for (int i = 0; i < @out.Count; i++)
    {
        @out[i] /= total;
    }
    return @out;
}

static List<double> Distill(List<double> teacher, double temp, int steps, double rate)
{
    List<double> z = Enumerable.Repeat(0.0, teacher.Count).ToList();
    List<double> goal = Soft(teacher, temp);
    for (int t = 1; t <= steps; t++)
    {
        List<double> now = Soft(z, temp);
        double gap = 0.0;
        for (int i = 0; i < z.Count; i++)
        {
            gap += goal[i] * Math.Log(goal[i] / now[i]);
            z[i] += rate * (goal[i] - now[i]);
        }
    }
    return Soft(z, temp);
}
```
