---
name: ハウスホルダー変換
category: 数値計算
subcategory: 線形代数計算
complexity: O(n²)
summary: 鏡に映すように向きを変え、ベクトルの 2 つ目より下を一度に 0 にする。
---

## 概要

グラム・シュミットの方法は、誤差がたまると直角が崩れてしまう。1958 年にハウスホルダーは、「ちょうどよい鏡」を置けば、どんなベクトルも 1 本の軸の上に映せることを使った。鏡に映しても長さが変わらないので、誤差が増えない。

## 仕組み

1. ベクトルと、同じ長さの軸の上のベクトルとの真ん中に、鏡を置く
2. 鏡に映すと、1 つ目だけに値が残り、あとは 0 になる
3. これを列ごとにくり返すと、QR 分解になる

## 特性・トレードオフ

- **計算量**: 1 回の鏡が O(n²)
- **安定**: 映しても長さが変わらない

## 実装例

`householder([[4,1,2],[3,5,1],[0,2,3]])` の結果は `[[-5,-3.8,-2.2],[0,-3.9446,-1.1763],[0,0,2.7886]]`(図と同じ入力)。

```python
import math

def householder(a: list[list[int]]) -> list[list[float]]:
    n = len(a)
    m = [[0.0] * n for _ in range(n)]
    for i in range(n):
        for j in range(n):
            m[i][j] = a[i][j] + 0.0
    for k in range(n - 1):
        v = [0.0] * n
        len_ = 0.0
        for i in range(k, n):
            len_ += m[i][k] * m[i][k]
        len_ = math.sqrt(len_)
        for i in range(k, n):
            v[i] = m[i][k]
        v[k] += len_ if m[k][k] >= 0 else -len_
        vv = 0.0
        for q in v:
            vv += q * q
        for j in range(k, n):
            dot = 0.0
            for i in range(k, n):
                dot += v[i] * m[i][j]
            for i in range(k, n):
                m[i][j] -= 2 * dot * v[i] / vv
    return m
```

```typescript
function householder(a: number[][]): number[][] {
  const n = a.length;
  const m: number[][] = Array.from({ length: n }, () => Array<number>(n).fill(0.0));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      m[i][j] = a[i][j] + 0.0;
    }
  }
  for (let k = 0; k < n - 1; k++) {
    const v: number[] = Array<number>(n).fill(0.0);
    let len = 0.0;
    for (let i = k; i < n; i++) {
      len += m[i][k] * m[i][k];
    }
    len = Math.sqrt(len);
    for (let i = k; i < n; i++) {
      v[i] = m[i][k];
    }
    v[k] += m[k][k] >= 0 ? len : -len;
    let vv = 0.0;
    for (const q of v) {
      vv += q * q;
    }
    for (let j = k; j < n; j++) {
      let dot = 0.0;
      for (let i = k; i < n; i++) {
        dot += v[i] * m[i][j];
      }
      for (let i = k; i < n; i++) {
        m[i][j] -= 2 * dot * v[i] / vv;
      }
    }
  }
  return m;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<std::vector<double>> householder(const std::vector<std::vector<int>>& a) {
    int n = (int)a.size();
    std::vector<std::vector<double>> m(n, std::vector<double>(n, 0.0));
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < n; j++) {
            m[i][j] = a[i][j] + 0.0;
        }
    }
    for (int k = 0; k < n - 1; k++) {
        std::vector<double> v(n, 0.0);
        double len = 0.0;
        for (int i = k; i < n; i++) {
            len += m[i][k] * m[i][k];
        }
        len = std::sqrt(len);
        for (int i = k; i < n; i++) {
            v[i] = m[i][k];
        }
        v[k] += m[k][k] >= 0 ? len : -len;
        double vv = 0.0;
        for (double q : v) {
            vv += q * q;
        }
        for (int j = k; j < n; j++) {
            double dot = 0.0;
            for (int i = k; i < n; i++) {
                dot += v[i] * m[i][j];
            }
            for (int i = k; i < n; i++) {
                m[i][j] -= 2 * dot * v[i] / vv;
            }
        }
    }
    return m;
}
```

```rust
fn householder(a: &[Vec<i32>]) -> Vec<Vec<f64>> {
    let n = a.len() as i32;
    let mut m = vec![vec![0.0_f64; n as usize]; n as usize];
    for i in 0..n {
        for j in 0..n {
            m[i as usize][j as usize] = a[i as usize][j as usize] as f64 + 0.0;
        }
    }
    for k in 0..n - 1 {
        let mut v = vec![0.0_f64; n as usize];
        let mut len: f64 = 0.0;
        for i in k..n {
            len += m[i as usize][k as usize] * m[i as usize][k as usize];
        }
        len = len.sqrt();
        for i in k..n {
            v[i as usize] = m[i as usize][k as usize];
        }
        v[k as usize] += if m[k as usize][k as usize] >= 0.0 { len } else { -len };
        let mut vv: f64 = 0.0;
        for &q in &v {
            vv += q * q;
        }
        for j in k..n {
            let mut dot: f64 = 0.0;
            for i in k..n {
                dot += v[i as usize] * m[i as usize][j as usize];
            }
            for i in k..n {
                m[i as usize][j as usize] -= 2.0 * dot * v[i as usize] / vv;
            }
        }
    }
    m
}
```

```csharp
static List<List<double>> Householder(List<List<int>> a)
{
    int n = a.Count;
    List<List<double>> m = Enumerable.Range(0, n).Select(_ => Enumerable.Repeat(0.0, n).ToList()).ToList();
    for (int i = 0; i < n; i++)
    {
        for (int j = 0; j < n; j++)
        {
            m[i][j] = a[i][j] + 0.0;
        }
    }
    for (int k = 0; k < n - 1; k++)
    {
        List<double> v = Enumerable.Repeat(0.0, n).ToList();
        double len = 0.0;
        for (int i = k; i < n; i++)
        {
            len += m[i][k] * m[i][k];
        }
        len = Math.Sqrt(len);
        for (int i = k; i < n; i++)
        {
            v[i] = m[i][k];
        }
        v[k] += m[k][k] >= 0 ? len : -len;
        double vv = 0.0;
        foreach (double q in v)
        {
            vv += q * q;
        }
        for (int j = k; j < n; j++)
        {
            double dot = 0.0;
            for (int i = k; i < n; i++)
            {
                dot += v[i] * m[i][j];
            }
            for (int i = k; i < n; i++)
            {
                m[i][j] -= 2 * dot * v[i] / vv;
            }
        }
    }
    return m;
}
```
