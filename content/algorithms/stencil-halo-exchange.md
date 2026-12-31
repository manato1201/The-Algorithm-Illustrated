---
name: ステンシル計算と縁の交換
category: 並行処理・並列アルゴリズム
subcategory: 並列計算パターン
complexity: "1 段が O(n ÷ 台数)"
summary: マスを分けて受け持ち、となりの端の値だけを毎回送り合いながら、同時に計算を進める。
---

## 概要

天気や熱の計算では、どのマスも、となりのマスの値から次の値を決める。場所を区切って何台もの計算機に分けると、区切りの所だけ、となりの計算機の値がいる。端の 1 列だけを写しておけば、ほとんどの計算が通信なしで進む。大規模な計算の基本の形。

## 仕組み

1. マスを、台数で等しく分ける
2. となりの計算機と、端の値(縁)を送り合う
3. それぞれが同時に、自分の受け持ちを計算する。くり返す

## 特性・トレードオフ

- **通信の量**: 受け持ちの大きさではなく、縁の長さで決まる
- **こつ**: 縁を何列も写しておけば、通信の回数を減らせる

## 実装例

`stencil([0,0,80,0,0,0,0,0,0,40,0,0],3,5)` の結果は `[12.8906,17.1875,19.7656,16.4063,9.4141,3.9063,2.5391,4.7656,8.2031,9.8828,8.5938,6.4453]`(図と同じ入力)。

```python
def stencil(heat: list[int], machines: int, steps: int) -> list[float]:
    n = len(heat)
    size = n // machines
    a: list[float] = []
    for h in heat:
        a.append(h + 0.0)
    for t in range(steps):
        next_ = a[:]
        for m in range(machines):
            for k in range(size):
                i = m * size + k
                l = a[i - 1] if i > 0 else a[i]
                r = a[i + 1] if i < n - 1 else a[i]
                next_[i] = a[i] + 0.25 * (l - 2 * a[i] + r)
        a = next_
    return a
```

```typescript
function stencil(heat: number[], machines: number, steps: number): number[] {
  const n = heat.length;
  const size = Math.floor(n / machines);
  let a: number[] = [];
  for (const h of heat) {
    a.push(h + 0.0);
  }
  for (let t = 0; t < steps; t++) {
    const next = [...a];
    for (let m = 0; m < machines; m++) {
      for (let k = 0; k < size; k++) {
        const i = m * size + k;
        const l = i > 0 ? a[i - 1] : a[i];
        const r = i < n - 1 ? a[i + 1] : a[i];
        next[i] = a[i] + 0.25 * (l - 2 * a[i] + r);
      }
    }
    a = next;
  }
  return a;
}
```

```cpp
#include <vector>

std::vector<double> stencil(const std::vector<int>& heat, int machines, int steps) {
    int n = (int)heat.size();
    int size = n / machines;
    std::vector<double> a;
    for (int h : heat) {
        a.push_back(h + 0.0);
    }
    for (int t = 0; t < steps; t++) {
        std::vector<double> next = a;
        for (int m = 0; m < machines; m++) {
            for (int k = 0; k < size; k++) {
                int i = m * size + k;
                double l = i > 0 ? a[i - 1] : a[i];
                double r = i < n - 1 ? a[i + 1] : a[i];
                next[i] = a[i] + 0.25 * (l - 2 * a[i] + r);
            }
        }
        a = next;
    }
    return a;
}
```

```rust
fn stencil(heat: &[i32], machines: i32, steps: i32) -> Vec<f64> {
    let n = heat.len() as i32;
    let size = n / machines;
    let mut a: Vec<f64> = vec![];
    for &h in heat {
        a.push(h as f64 + 0.0);
    }
    for t in 0..steps {
        let mut next = a.clone();
        for m in 0..machines {
            for k in 0..size {
                let i = m * size + k;
                let l = if i > 0 { a[(i - 1) as usize] } else { a[i as usize] };
                let r = if i < n - 1 { a[(i + 1) as usize] } else { a[i as usize] };
                next[i as usize] = a[i as usize] + 0.25 * (l - 2.0 * a[i as usize] + r);
            }
        }
        a = next.clone();
    }
    a
}
```

```csharp
static List<double> Stencil(List<int> heat, int machines, int steps)
{
    int n = heat.Count;
    int size = n / machines;
    var a = new List<double>();
    foreach (int h in heat)
    {
        a.Add(h + 0.0);
    }
    for (int t = 0; t < steps; t++)
    {
        var next = new List<double>(a);
        for (int m = 0; m < machines; m++)
        {
            for (int k = 0; k < size; k++)
            {
                int i = m * size + k;
                double l = i > 0 ? a[i - 1] : a[i];
                double r = i < n - 1 ? a[i + 1] : a[i];
                next[i] = a[i] + 0.25 * (l - 2 * a[i] + r);
            }
        }
        a = next;
    }
    return a;
}
```
