---
name: 高速ウォルシュ・アダマール変換
category: 数論・暗号
subcategory: 高速演算
complexity: O(n log n)
summary: 足し算と引き算だけの変換で、番号の排他的論理和についての畳み込みを速くする。
---

## 概要

「番号の和」でまとめる畳み込みはフーリエ変換で速くなる。「番号の排他的論理和」でまとめたいときは、根の代わりに +1 と −1 だけを使う。掛け算がいらないので、とても速い。

## 仕組み

1. 長さ 2, 4, 8, … の組に分ける
2. 組の前半と後半を、和と差に置きかえる
3. 2 つの列の変換を掛け合わせ、もう一度変換して n で割る

## 特性・トレードオフ

- **計算量**: 足し引きだけで O(n log n)
- **もとに戻す**: 同じ変換をもう一度して n で割る
- **使いどころ**: 2 つの集まりから選んだ数の排他的論理和が、何通りあるか

## 実装例

`xorConvolution([1,0,2,1,0,0,1,0],[0,1,1,0,0,2,0,0])` の結果は `[2,2,2,4,1,2,2,5]`(図と同じ入力)。

```python
def wht(x: list[int]) -> None:
    half = 1
    while half < len(x):
        for s in range(0, len(x), (2 * half)):
            for i in range(s, s + half):
                u = x[i]
                v = x[i + half]
                x[i] = u + v
                x[i + half] = u - v
        half *= 2


def xor_convolution(a: list[int], b: list[int]) -> list[int]:
    x = a[:]
    y = b[:]
    n = len(a)
    wht(x)
    wht(y)
    for i in range(n):
        x[i] *= y[i]
    wht(x)
    for i in range(n):
        x[i] = x[i] // n
    return x
```

```typescript
function wht(x: number[]): void {
  for (let half = 1; half < x.length; half *= 2) {
    for (let s = 0; s < x.length; s += 2 * half) {
      for (let i = s; i < s + half; i++) {
        const u = x[i];
        const v = x[i + half];
        x[i] = u + v;
        x[i + half] = u - v;
      }
    }
  }
}

function xorConvolution(a: number[], b: number[]): number[] {
  const x = [...a];
  const y = [...b];
  const n = a.length;
  wht(x);
  wht(y);
  for (let i = 0; i < n; i++) {
    x[i] *= y[i];
  }
  wht(x);
  for (let i = 0; i < n; i++) {
    x[i] = Math.floor(x[i] / n);
  }
  return x;
}
```

```cpp
#include <vector>

void wht(std::vector<int>& x) {
    for (int half = 1; half < (int)x.size(); half *= 2) {
        for (int s = 0; s < (int)x.size(); s += 2 * half) {
            for (int i = s; i < s + half; i++) {
                int u = x[i];
                int v = x[i + half];
                x[i] = u + v;
                x[i + half] = u - v;
            }
        }
    }
}

std::vector<int> xorConvolution(const std::vector<int>& a, const std::vector<int>& b) {
    std::vector<int> x = a;
    std::vector<int> y = b;
    int n = (int)a.size();
    wht(x);
    wht(y);
    for (int i = 0; i < n; i++) {
        x[i] *= y[i];
    }
    wht(x);
    for (int i = 0; i < n; i++) {
        x[i] = x[i] / n;
    }
    return x;
}
```

```rust
fn wht(x: &mut Vec<i32>) {
    let mut half: i32 = 1;
    while half < x.len() as i32 {
        for s in (0..x.len() as i32).step_by((2 * half) as usize) {
            for i in s..s + half {
                let u = x[i as usize];
                let v = x[(i + half) as usize];
                x[i as usize] = u + v;
                x[(i + half) as usize] = u - v;
            }
        }
        half *= 2;
    }
}

fn xor_convolution(a: &[i32], b: &[i32]) -> Vec<i32> {
    let mut x = a.to_vec();
    let mut y = b.to_vec();
    let n = a.len() as i32;
    wht(&mut x);
    wht(&mut y);
    for i in 0..n {
        x[i as usize] *= y[i as usize];
    }
    wht(&mut x);
    for i in 0..n {
        x[i as usize] = x[i as usize] / n;
    }
    x
}
```

```csharp
static void Wht(List<int> x)
{
    for (int half = 1; half < x.Count; half *= 2)
    {
        for (int s = 0; s < x.Count; s += 2 * half)
        {
            for (int i = s; i < s + half; i++)
            {
                int u = x[i];
                int v = x[i + half];
                x[i] = u + v;
                x[i + half] = u - v;
            }
        }
    }
}

static List<int> XorConvolution(List<int> a, List<int> b)
{
    var x = new List<int>(a);
    var y = new List<int>(b);
    int n = a.Count;
    Wht(x);
    Wht(y);
    for (int i = 0; i < n; i++)
    {
        x[i] *= y[i];
    }
    Wht(x);
    for (int i = 0; i < n; i++)
    {
        x[i] = x[i] / n;
    }
    return x;
}
```
