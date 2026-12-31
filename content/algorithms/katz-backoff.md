---
name: カッツのバックオフ
category: 自然言語処理
subcategory: 言語モデル・分散表現
complexity: O(語彙の数)
summary: "2 語のつながりを見たことがあればそれを使い、なければ 1 語だけの出やすさに下がって考える。"
---

## 概要

長いつながりほど正確だが、見たことのない組が増える。1987 年、カッツは「長い方に証拠があればそれを使い、なければ短い方に戻る(バックオフ)」という決め方を示した。見た組の確率を少し削り、その分を見ていない組に配るので、合計は 1 のまま保たれる。

## 仕組み

1. 見た組の回数から少しだけ引いて、確率にする
2. 引いた分の合計を、残りの取り分とする
3. 見ていない組には、1 語の出やすさに比例して配る

## 特性・トレードオフ

- **計算量**: 語彙の数に比例
- **補間との違い**: 証拠があるときは、短い方を混ぜない

## 実装例

`katz([6,3,1,0,0,0],[0.2,0.1,0.1,0.3,0.2,0.1],0.5)` の結果は `[0.55,0.25,0.05,0.075,0.05,0.025]`(図と同じ入力)。

```python
def katz(pair: list[int], single: list[float], cut: float) -> list[float]:
    n = len(pair)
    out = [0.0] * n
    total = 0
    left = 1.0
    rest = 0.0
    for c in pair:
        total += c
    for i in range(n):
        if pair[i] > 0:
            out[i] = (pair[i] - cut) / total
            left -= out[i]
        else:
            rest += single[i]
    for i in range(n):
        if pair[i] > 0:
            continue
        out[i] = left * single[i] / rest
    return out
```

```typescript
function katz(pair: number[], single: number[], cut: number): number[] {
  const n = pair.length;
  const out: number[] = Array<number>(n).fill(0.0);
  let total = 0;
  let left = 1.0;
  let rest = 0.0;
  for (const c of pair) {
    total += c;
  }
  for (let i = 0; i < n; i++) {
    if (pair[i] > 0) {
      out[i] = (pair[i] - cut) / total;
      left -= out[i];
    } else {
      rest += single[i];
    }
  }
  for (let i = 0; i < n; i++) {
    if (pair[i] > 0) {
      continue;
    }
    out[i] = left * single[i] / rest;
  }
  return out;
}
```

```cpp
#include <vector>

std::vector<double> katz(const std::vector<int>& pair, const std::vector<double>& single, double cut) {
    int n = (int)pair.size();
    std::vector<double> out(n, 0.0);
    int total = 0;
    double left = 1.0;
    double rest = 0.0;
    for (int c : pair) {
        total += c;
    }
    for (int i = 0; i < n; i++) {
        if (pair[i] > 0) {
            out[i] = (pair[i] - cut) / total;
            left -= out[i];
        } else {
            rest += single[i];
        }
    }
    for (int i = 0; i < n; i++) {
        if (pair[i] > 0) {
            continue;
        }
        out[i] = left * single[i] / rest;
    }
    return out;
}
```

```rust
fn katz(pair: &[i32], single: &[f64], cut: f64) -> Vec<f64> {
    let n = pair.len() as i32;
    let mut out = vec![0.0_f64; n as usize];
    let mut total: i32 = 0;
    let mut left: f64 = 1.0;
    let mut rest: f64 = 0.0;
    for &c in pair {
        total += c;
    }
    for i in 0..n {
        if pair[i as usize] > 0 {
            out[i as usize] = (pair[i as usize] as f64 - cut) / total as f64;
            left -= out[i as usize];
        } else {
            rest += single[i as usize];
        }
    }
    for i in 0..n {
        if pair[i as usize] > 0 {
            continue;
        }
        out[i as usize] = left * single[i as usize] / rest;
    }
    out
}
```

```csharp
static List<double> Katz(List<int> pair, List<double> single, double cut)
{
    int n = pair.Count;
    List<double> @out = Enumerable.Repeat(0.0, n).ToList();
    int total = 0;
    double left = 1.0;
    double rest = 0.0;
    foreach (int c in pair)
    {
        total += c;
    }
    for (int i = 0; i < n; i++)
    {
        if (pair[i] > 0)
        {
            @out[i] = (pair[i] - cut) / total;
            left -= @out[i];
        }
        else
        {
            rest += single[i];
        }
    }
    for (int i = 0; i < n; i++)
    {
        if (pair[i] > 0)
        {
            continue;
        }
        @out[i] = left * single[i] / rest;
    }
    return @out;
}
```
