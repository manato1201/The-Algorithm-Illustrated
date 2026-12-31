---
name: METEOR スコア
category: 自然言語処理
subcategory: 要約・訂正
complexity: O(単語の数)
summary: 翻訳とお手本の単語を対応させ、合った割合に並び順の乱れの罰を加えて採点する。
---

## 概要

BLEU は「合った語のつながり」だけを見るので、お手本の言葉がどれだけ抜けているかを直接には見ない。2005 年の METEOR は、お手本側の割合を重く見て、さらに並び順の乱れを罰することで、人の採点により近づけた。

## 仕組み

1. 翻訳とお手本の、同じ単語を 1 対 1 で対応させる
2. 合った割合を両側から求め、お手本側を 9 倍重く見て平均する
3. 続けて合うかたまりの数が多いほど、並びが乱れているとして減点する

## 特性・トレードオフ

- **本来の版**: 語形の違いや同じ意味の語も対応させる
- **計算量**: 単語の数に比例(対応づけを除く)

## 実装例

`meteor(["on","the","mat","sat","the","cat"],["the","cat","sat","on","the","mat"])` の結果は `0.9375`(図と同じ入力)。

```python
import math

def meteor(got: list[str], want: list[str]) -> float:
    at = [-1] * len(got)
    used = [False] * len(want)
    for i in range(len(got)):
        # 前の単語の続きに当たる場所を優先する
        if i > 0 and at[i - 1] >= 0:
            j = at[i - 1] + 1
            if j < len(want) and not used[j] and want[j] == got[i]:
                at[i] = j
        for j in range(len(want)):
            if at[i] < 0 and not used[j] and want[j] == got[i]:
                at[i] = j
        if at[i] >= 0:
            used[at[i]] = True
    hit = 0
    chunk = 0
    for i in range(len(got)):
        if at[i] < 0:
            continue
        hit += 1
        if i == 0 or at[i - 1] < 0 or at[i] != at[i - 1] + 1:
            chunk += 1
    if hit == 0:
        return 0
    p = hit / len(got)
    r = hit / len(want)
    mean = 10 * p * r / (r + 9 * p)
    penalty = 0.5 * math.pow(chunk / hit, 3)
    return mean * (1 - penalty)
```

```typescript
function meteor(got: string[], want: string[]): number {
  const at = Array<number>(got.length).fill(-1);
  const used = Array<boolean>(want.length).fill(false);
  for (let i = 0; i < got.length; i++) {
    // 前の単語の続きに当たる場所を優先する
    if (i > 0 && at[i - 1] >= 0) {
      const j = at[i - 1] + 1;
      if (j < want.length && !used[j] && want[j] === got[i]) {
        at[i] = j;
      }
    }
    for (let j = 0; j < want.length; j++) {
      if (at[i] < 0 && !used[j] && want[j] === got[i]) {
        at[i] = j;
      }
    }
    if (at[i] >= 0) {
      used[at[i]] = true;
    }
  }
  let hit = 0;
  let chunk = 0;
  for (let i = 0; i < got.length; i++) {
    if (at[i] < 0) {
      continue;
    }
    hit++;
    if (i === 0 || at[i - 1] < 0 || at[i] !== at[i - 1] + 1) {
      chunk++;
    }
  }
  if (hit === 0) {
    return 0;
  }
  const p = hit / got.length;
  const r = hit / want.length;
  const mean = 10 * p * r / (r + 9 * p);
  const penalty = 0.5 * Math.pow(chunk / hit, 3);
  return mean * (1 - penalty);
}
```

```cpp
#include <cmath>
#include <string>
#include <vector>

double meteor(const std::vector<std::string>& got, const std::vector<std::string>& want) {
    std::vector<int> at((int)got.size(), -1);
    std::vector<bool> used((int)want.size(), false);
    for (int i = 0; i < (int)got.size(); i++) {
        // 前の単語の続きに当たる場所を優先する
        if (i > 0 && at[i - 1] >= 0) {
            int j = at[i - 1] + 1;
            if (j < (int)want.size() && !used[j] && want[j] == got[i]) {
                at[i] = j;
            }
        }
        for (int j = 0; j < (int)want.size(); j++) {
            if (at[i] < 0 && !used[j] && want[j] == got[i]) {
                at[i] = j;
            }
        }
        if (at[i] >= 0) {
            used[at[i]] = true;
        }
    }
    int hit = 0;
    int chunk = 0;
    for (int i = 0; i < (int)got.size(); i++) {
        if (at[i] < 0) {
            continue;
        }
        hit++;
        if (i == 0 || at[i - 1] < 0 || at[i] != at[i - 1] + 1) {
            chunk++;
        }
    }
    if (hit == 0) {
        return 0.0;
    }
    double p = (double)hit / (int)got.size();
    double r = (double)hit / (int)want.size();
    double mean = 10 * p * r / (r + 9 * p);
    double penalty = 0.5 * std::pow((double)chunk / hit, 3);
    return mean * (1 - penalty);
}
```

```rust
fn meteor(got: &[String], want: &[String]) -> f64 {
    let mut at = vec![-1; (got.len() as i32) as usize];
    let mut used = vec![false; (want.len() as i32) as usize];
    for i in 0..got.len() as i32 {
        // 前の単語の続きに当たる場所を優先する
        if i > 0 && at[(i - 1) as usize] >= 0 {
            let mut j = at[(i - 1) as usize] + 1;
            if j < want.len() as i32 && !used[j as usize] && want[j as usize][..] == got[i as usize][..] {
                at[i as usize] = j;
            }
        }
        for j in 0..want.len() as i32 {
            if at[i as usize] < 0 && !used[j as usize] && want[j as usize][..] == got[i as usize][..] {
                at[i as usize] = j;
            }
        }
        if at[i as usize] >= 0 {
            used[at[i as usize] as usize] = true;
        }
    }
    let mut hit: i32 = 0;
    let mut chunk: i32 = 0;
    for i in 0..got.len() as i32 {
        if at[i as usize] < 0 {
            continue;
        }
        hit += 1;
        if i == 0 || at[(i - 1) as usize] < 0 || at[i as usize] != at[(i - 1) as usize] + 1 {
            chunk += 1;
        }
    }
    if hit == 0 {
        return 0.0;
    }
    let p = hit as f64 / (got.len() as i32) as f64;
    let r = hit as f64 / (want.len() as i32) as f64;
    let mean = 10.0 * p * r / (r + 9.0 * p);
    let penalty = 0.5 * (chunk as f64 / hit as f64).powf(3.0);
    mean * (1.0 - penalty)
}
```

```csharp
static double Meteor(List<string> got, List<string> want)
{
    List<int> at = Enumerable.Repeat(-1, got.Count).ToList();
    List<bool> used = Enumerable.Repeat(false, want.Count).ToList();
    for (int i = 0; i < got.Count; i++)
    {
        // 前の単語の続きに当たる場所を優先する
        if (i > 0 && at[i - 1] >= 0)
        {
            int j = at[i - 1] + 1;
            if (j < want.Count && !used[j] && want[j] == got[i])
            {
                at[i] = j;
            }
        }
        for (int j = 0; j < want.Count; j++)
        {
            if (at[i] < 0 && !used[j] && want[j] == got[i])
            {
                at[i] = j;
            }
        }
        if (at[i] >= 0)
        {
            used[at[i]] = true;
        }
    }
    int hit = 0;
    int chunk = 0;
    for (int i = 0; i < got.Count; i++)
    {
        if (at[i] < 0)
        {
            continue;
        }
        hit++;
        if (i == 0 || at[i - 1] < 0 || at[i] != at[i - 1] + 1)
        {
            chunk++;
        }
    }
    if (hit == 0)
    {
        return 0.0;
    }
    double p = (double)hit / got.Count;
    double r = (double)hit / want.Count;
    double mean = 10 * p * r / (r + 9 * p);
    double penalty = 0.5 * Math.Pow((double)chunk / hit, 3);
    return mean * (1 - penalty);
}
```
