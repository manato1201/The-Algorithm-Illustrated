---
name: ジュークス・カンター距離
category: バイオインフォマティクス
subcategory: 系統樹・クラスタリング
complexity: O(n)
summary: 配列の違いの割合から、見えない重ね書きの変化を補正して、本当の進化の距離を見積もる。
---

## 概要

2 つの DNA を比べて 30% が違っていても、変化が 30% 起きたとは限らない。同じ場所が 2 度変わると、違いは 1 つにしか見えないからだ。1969 年、ジュークスとカンターは、どの文字へも同じ割合で変わると考え、隠れた変化を補う式を作った。

## 仕組み

1. 同じ場所どうしを比べ、違う割合 p を求める
2. d = −3/4 × log(1 − 4p/3) で補正する
3. d は「1 か所あたりの変化の回数」

## 特性・トレードオフ

- **限界**: p が 3/4 に近づくと、でたらめな並びと見分けがつかない
- **発展**: 変わりやすさの違いを入れた木村の 2 変数モデル

## 実装例

`jukesCantor("GATTACAGATTACAGCATCA","GACTACAGTTTACGGCATCT")` の結果は `0.2326`(図と同じ入力)。

```python
import math

def jukes_cantor(s: str, t: str) -> float:
    a = list(s)
    b = list(t)
    diff = 0
    for i in range(len(a)):
        if a[i] != b[i]:
            diff += 1
    p = diff / len(a)
    d = -0.75 * math.log(1 - 4 * p / 3)
    return d
```

```typescript
function jukesCantor(s: string, t: string): number {
  const a = [...s];
  const b = [...t];
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      diff++;
    }
  }
  const p = diff / a.length;
  const d = -0.75 * Math.log(1 - 4 * p / 3);
  return d;
}
```

```cpp
#include <cmath>
#include <string>
#include <vector>

double jukesCantor(const std::string& s, const std::string& t) {
    std::vector<char> a = std::vector<char>(s.begin(), s.end());
    std::vector<char> b = std::vector<char>(t.begin(), t.end());
    int diff = 0;
    for (int i = 0; i < (int)a.size(); i++) {
        if (a[i] != b[i]) {
            diff++;
        }
    }
    double p = (double)diff / (int)a.size();
    double d = -0.75 * std::log(1 - 4 * p / 3);
    return d;
}
```

```rust
fn jukes_cantor(s: &str, t: &str) -> f64 {
    let a = s.chars().collect::<Vec<char>>();
    let b = t.chars().collect::<Vec<char>>();
    let mut diff: i32 = 0;
    for i in 0..a.len() as i32 {
        if a[i as usize] != b[i as usize] {
            diff += 1;
        }
    }
    let p = diff as f64 / (a.len() as i32) as f64;
    let d = -0.75 * (1.0 - 4.0 * p / 3.0).ln();
    d
}
```

```csharp
static double JukesCantor(string s, string t)
{
    List<char> a = s.ToList();
    List<char> b = t.ToList();
    int diff = 0;
    for (int i = 0; i < a.Count; i++)
    {
        if (a[i] != b[i])
        {
            diff++;
        }
    }
    double p = (double)diff / a.Count;
    double d = -0.75 * Math.Log(1 - 4 * p / 3);
    return d;
}
```
