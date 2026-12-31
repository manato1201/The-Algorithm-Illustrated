---
name: ガウシアン差分
category: コンピュータビジョン
subcategory: エッジ・特徴検出
complexity: O(画素数 × ぼかしの幅)
summary: 少しぼかした画像から、もっとぼかした画像を引き、ある大きさの模様だけを取り出す。
---

## 概要

ぼかすと細かい模様が消える。ぼかし方の違う 2 枚を引けば、「片方では消え、片方には残った」大きさの模様だけが取り出せる。目の網膜の細胞も、これに近い反応をする。計算が軽いので、SIFT などの特徴検出で使われる。

## 仕組み

1. 弱くぼかした列と、強くぼかした列を作る
2. 前者から後者を引く
3. 山や谷の場所を、特徴のある場所とみなす

## 特性・トレードオフ

- **計算量**: ぼかし 2 回と引き算
- **使いどころ**: 特徴点を探す、線画のような絵を作る

## 実装例

`dog([2,2,2,2,9,2,2,2,2,2,8,8,8,8,8,8,8,2,2,2])` の結果は `[-0.1227,-0.3595,-0.6931,0.1433,1.7402,0.1494,-0.7242,-0.6316,-0.9639,-0.7612,0.7466,0.8886,0.3465,0.1569,0.3452,0.8781,0.6984,-0.8811,-1.0937,-0.5351]`(図と同じ入力)。

```python
import math

def blur(a: list[int], s: float) -> list[float]:
    n = len(a)
    out: list[float] = []
    for i in range(n):
        total = 0.0
        weight = 0.0
        for j in range(n):
            w = math.exp(-((i - j) * (i - j)) / (2 * s * s))
            total += w * a[j]
            weight += w
        out.append(total / weight)
    return out


def dog(a: list[int]) -> list[float]:
    u = blur(a, 0.8)
    v = blur(a, 1.6)
    out: list[float] = []
    for i in range(len(a)):
        out.append(u[i] - v[i])
    return out
```

```typescript
function blur(a: number[], s: number): number[] {
  const n = a.length;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    let total = 0.0;
    let weight = 0.0;
    for (let j = 0; j < n; j++) {
      const w = Math.exp(-((i - j) * (i - j)) / (2 * s * s));
      total += w * a[j];
      weight += w;
    }
    out.push(total / weight);
  }
  return out;
}

function dog(a: number[]): number[] {
  const u = blur(a, 0.8);
  const v = blur(a, 1.6);
  const out: number[] = [];
  for (let i = 0; i < a.length; i++) {
    out.push(u[i] - v[i]);
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<double> blur(const std::vector<int>& a, double s) {
    int n = (int)a.size();
    std::vector<double> out;
    for (int i = 0; i < n; i++) {
        double total = 0.0;
        double weight = 0.0;
        for (int j = 0; j < n; j++) {
            double w = std::exp(-((i - j) * (i - j)) / (2 * s * s));
            total += w * a[j];
            weight += w;
        }
        out.push_back(total / weight);
    }
    return out;
}

std::vector<double> dog(const std::vector<int>& a) {
    std::vector<double> u = blur(a, 0.8);
    std::vector<double> v = blur(a, 1.6);
    std::vector<double> out;
    for (int i = 0; i < (int)a.size(); i++) {
        out.push_back(u[i] - v[i]);
    }
    return out;
}
```

```rust
fn blur(a: &[i32], s: f64) -> Vec<f64> {
    let n = a.len() as i32;
    let mut out: Vec<f64> = vec![];
    for i in 0..n {
        let mut total: f64 = 0.0;
        let mut weight: f64 = 0.0;
        for j in 0..n {
            let w = (-((i - j) * (i - j)) as f64 / (2.0 * s * s)).exp();
            total += w * a[j as usize] as f64;
            weight += w;
        }
        out.push(total / weight);
    }
    out
}

fn dog(a: &[i32]) -> Vec<f64> {
    let u = blur(a, 0.8);
    let v = blur(a, 1.6);
    let mut out: Vec<f64> = vec![];
    for i in 0..a.len() as i32 {
        out.push(u[i as usize] - v[i as usize]);
    }
    out
}
```

```csharp
static List<double> Blur(List<int> a, double s)
{
    int n = a.Count;
    var @out = new List<double>();
    for (int i = 0; i < n; i++)
    {
        double total = 0.0;
        double weight = 0.0;
        for (int j = 0; j < n; j++)
        {
            double w = Math.Exp(-((i - j) * (i - j)) / (2 * s * s));
            total += w * a[j];
            weight += w;
        }
        @out.Add(total / weight);
    }
    return @out;
}

static List<double> Dog(List<int> a)
{
    List<double> u = Blur(a, 0.8);
    List<double> v = Blur(a, 1.6);
    var @out = new List<double>();
    for (int i = 0; i < a.Count; i++)
    {
        @out.Add(u[i] - v[i]);
    }
    return @out;
}
```
