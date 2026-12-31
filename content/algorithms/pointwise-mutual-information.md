---
name: 自己相互情報量(PMI)
category: 自然言語処理
subcategory: 言語モデル・分散表現
complexity: O(語の組の数)
summary: "2 つの言葉が、偶然より何倍も一緒に出るかを測り、結びつきの強い組を見つける。"
---

## 概要

「の」はどんな言葉とも一緒に出るが、それは「の」が多いだけ。偶然に一緒になるはずの回数で割れば、本当の結びつきが見える。1990 年、チャーチとハンクスが言葉の組に使って広まり、のちに Word2Vec もほぼ同じ量を学んでいることが示された。

## 仕組み

1. 言葉ごとの回数と、一緒に出た回数を数える
2. 偶然なら何回一緒に出るはずかを計算する
3. 実際との比の対数を取る(+ なら結びつきが強い)

## 特性・トレードオフ

- **弱点**: 回数の少ない組の値が大きくなりすぎる
- **対策**: 負の値を 0 にした PPMI や、回数の下限を使う

## 実装例

`pmi([[2,30,2],[40,25,5],[1,45,50]])` の結果は `[[-1.8699,0.8194,-2.2765],[1.4102,-0.4854,-1.9964],[-4.3674,-0.0931,0.8699]]`(図と同じ入力)。

```python
import math

def pmi(both: list[list[int]]) -> list[list[float]]:
    h = len(both)
    w = len(both[0])
    row = [0] * h
    col = [0] * w
    out = [[0.0] * w for _ in range(h)]
    total = 0
    for i in range(h):
        for j in range(w):
            row[i] += both[i][j]
            col[j] += both[i][j]
            total += both[i][j]
    for i in range(h):
        for j in range(w):
            by = row[i] * col[j] / total
            out[i][j] = math.log2(both[i][j] / by)
    return out
```

```typescript
function pmi(both: number[][]): number[][] {
  const h = both.length;
  const w = both[0].length;
  const row = Array<number>(h).fill(0);
  const col = Array<number>(w).fill(0);
  const out = Array.from({ length: h }, () => Array<number>(w).fill(0.0));
  let total = 0;
  for (let i = 0; i < h; i++) {
    for (let j = 0; j < w; j++) {
      row[i] += both[i][j];
      col[j] += both[i][j];
      total += both[i][j];
    }
  }
  for (let i = 0; i < h; i++) {
    for (let j = 0; j < w; j++) {
      const by = row[i] * col[j] / total;
      out[i][j] = Math.log2(both[i][j] / by);
    }
  }
  return out;
}
```

```cpp
#include <cmath>
#include <vector>

std::vector<std::vector<double>> pmi(const std::vector<std::vector<int>>& both) {
    int h = (int)both.size();
    int w = (int)both[0].size();
    std::vector<int> row(h, 0);
    std::vector<int> col(w, 0);
    std::vector<std::vector<double>> out(h, std::vector<double>(w, 0.0));
    int total = 0;
    for (int i = 0; i < h; i++) {
        for (int j = 0; j < w; j++) {
            row[i] += both[i][j];
            col[j] += both[i][j];
            total += both[i][j];
        }
    }
    for (int i = 0; i < h; i++) {
        for (int j = 0; j < w; j++) {
            double by = (double)(row[i] * col[j]) / total;
            out[i][j] = std::log2(both[i][j] / by);
        }
    }
    return out;
}
```

```rust
fn pmi(both: &[Vec<i32>]) -> Vec<Vec<f64>> {
    let h = both.len() as i32;
    let w = both[0].len() as i32;
    let mut row = vec![0; h as usize];
    let mut col = vec![0; w as usize];
    let mut out = vec![vec![0.0_f64; w as usize]; h as usize];
    let mut total: i32 = 0;
    for i in 0..h {
        for j in 0..w {
            row[i as usize] += both[i as usize][j as usize];
            col[j as usize] += both[i as usize][j as usize];
            total += both[i as usize][j as usize];
        }
    }
    for i in 0..h {
        for j in 0..w {
            let by = (row[i as usize] * col[j as usize]) as f64 / total as f64;
            out[i as usize][j as usize] = (both[i as usize][j as usize] as f64 / by).log2();
        }
    }
    out
}
```

```csharp
static List<List<double>> Pmi(List<List<int>> both)
{
    int h = both.Count;
    int w = both[0].Count;
    List<int> row = Enumerable.Repeat(0, h).ToList();
    List<int> col = Enumerable.Repeat(0, w).ToList();
    List<List<double>> @out = Enumerable.Range(0, h).Select(_ => Enumerable.Repeat(0.0, w).ToList()).ToList();
    int total = 0;
    for (int i = 0; i < h; i++)
    {
        for (int j = 0; j < w; j++)
        {
            row[i] += both[i][j];
            col[j] += both[i][j];
            total += both[i][j];
        }
    }
    for (int i = 0; i < h; i++)
    {
        for (int j = 0; j < w; j++)
        {
            double by = (double)(row[i] * col[j]) / total;
            @out[i][j] = Math.Log2(both[i][j] / by);
        }
    }
    return @out;
}
```
