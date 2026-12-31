---
name: ゲシュタルトパターンマッチング
category: 文字列
subcategory: パターンマッチング
complexity: O(n²) 〜 O(n³)
summary: 最も長い共通部分を見つけ、その左右でも同じことを繰り返して似ている度合いを出す。
---

## 概要

人は 2 つの文を見比べるとき、大きく同じ部分をまず見つけ、残りを左右に分けて比べる。1983 年のこの方法は、その見方をそのまま手順にした。Python の difflib の類似度は、これをもとにしている。

## 仕組み

1. 2 つの文字列に共通する、最も長い続いた部分を見つける
2. その左どうし、右どうしで同じことを繰り返す
3. 見つかった文字の数の 2 倍 ÷ 長さの合計が、似ている度合い

## 特性・トレードオフ

- **計算量**: ふつうは O(n²)
- **注意**: 入れる順番を変えると、答えが変わることがある
- **編集距離との違い**: まとまった一致を大切にする

## 実装例

`similarity("WIKIMEDIA","WIKIMANIA")` の結果は `0.7778`(図と同じ入力)。

```python
def common(a: str, b: str, a0: int, a1: int, b0: int, b1: int) -> int:
    if a0 == a1 or b0 == b1:
        return 0
    best = 0
    x = 0
    y = 0
    for i in range(a0, a1):
        for j in range(b0, b1):
            k = 0
            while i + k < a1 and j + k < b1 and a[i + k] == b[j + k]:
                k += 1
            if k > best:
                best = k
                x = i
                y = j
    if best == 0:
        return 0
    return best + common(a, b, a0, x, b0, y) + common(a, b, x + best, a1, y + best, b1)


def similarity(a: str, b: str) -> float:
    same = common(a, b, 0, len(a), 0, len(b))
    out = 2 * same / (len(a) + len(b))
    return out
```

```typescript
function common(a: string, b: string, a0: number, a1: number, b0: number, b1: number): number {
  if (a0 === a1 || b0 === b1) {
    return 0;
  }
  let best = 0;
  let x = 0;
  let y = 0;
  for (let i = a0; i < a1; i++) {
    for (let j = b0; j < b1; j++) {
      let k = 0;
      while (i + k < a1 && j + k < b1 && a[i + k] === b[j + k]) {
        k++;
      }
      if (k > best) {
        best = k;
        x = i;
        y = j;
      }
    }
  }
  if (best === 0) {
    return 0;
  }
  return best + common(a, b, a0, x, b0, y) + common(a, b, x + best, a1, y + best, b1);
}

function similarity(a: string, b: string): number {
  const same = common(a, b, 0, a.length, 0, b.length);
  const out = 2 * same / (a.length + b.length);
  return out;
}
```

```cpp
#include <string>

int common(const std::string& a, const std::string& b, int a0, int a1, int b0, int b1) {
    if (a0 == a1 || b0 == b1) {
        return 0;
    }
    int best = 0;
    int x = 0;
    int y = 0;
    for (int i = a0; i < a1; i++) {
        for (int j = b0; j < b1; j++) {
            int k = 0;
            while (i + k < a1 && j + k < b1 && a[i + k] == b[j + k]) {
                k++;
            }
            if (k > best) {
                best = k;
                x = i;
                y = j;
            }
        }
    }
    if (best == 0) {
        return 0;
    }
    return best + common(a, b, a0, x, b0, y) + common(a, b, x + best, a1, y + best, b1);
}

double similarity(const std::string& a, const std::string& b) {
    int same = common(a, b, 0, (int)a.size(), 0, (int)b.size());
    double out = (double)(2 * same) / ((int)a.size() + (int)b.size());
    return out;
}
```

```rust
fn common(a: &str, b: &str, a0: i32, a1: i32, b0: i32, b1: i32) -> i32 {
    if a0 == a1 || b0 == b1 {
        return 0;
    }
    let mut best: i32 = 0;
    let mut x: i32 = 0;
    let mut y: i32 = 0;
    for i in a0..a1 {
        for j in b0..b1 {
            let mut k: i32 = 0;
            while i + k < a1 && j + k < b1 && a.as_bytes()[(i + k) as usize] as char == b.as_bytes()[(j + k) as usize] as char {
                k += 1;
            }
            if k > best {
                best = k;
                x = i;
                y = j;
            }
        }
    }
    if best == 0 {
        return 0;
    }
    best + common(a, b, a0, x, b0, y) + common(a, b, x + best, a1, y + best, b1)
}

fn similarity(a: &str, b: &str) -> f64 {
    let same = common(a, b, 0, a.len() as i32, 0, b.len() as i32);
    let out = (2 * same) as f64 / (a.len() as i32 + b.len() as i32) as f64;
    out
}
```

```csharp
static int Common(string a, string b, int a0, int a1, int b0, int b1)
{
    if (a0 == a1 || b0 == b1)
    {
        return 0;
    }
    int best = 0;
    int x = 0;
    int y = 0;
    for (int i = a0; i < a1; i++)
    {
        for (int j = b0; j < b1; j++)
        {
            int k = 0;
            while (i + k < a1 && j + k < b1 && a[i + k] == b[j + k])
            {
                k++;
            }
            if (k > best)
            {
                best = k;
                x = i;
                y = j;
            }
        }
    }
    if (best == 0)
    {
        return 0;
    }
    return best + Common(a, b, a0, x, b0, y) + Common(a, b, x + best, a1, y + best, b1);
}

static double Similarity(string a, string b)
{
    int same = Common(a, b, 0, a.Length, 0, b.Length);
    double @out = (double)(2 * same) / (a.Length + b.Length);
    return @out;
}
```
