---
name: ドットプロット
category: バイオインフォマティクス
subcategory: 配列アラインメント
complexity: O(n × m)
summary: "2 つの配列を縦横に並べ、同じ文字の所に点を打ち、似た部分を斜めの線として見つける。"
---

## 概要

1970 年、ギブスとマッキンタイアは、たんぱく質の並びを比べるのに、計算する前にまず目で見る方法を考えた。似た部分は斜めの線、くり返しは平行な線、逆向きの並びは直角の線になる。今も、2 つのゲノムを比べる最初の一歩に使われる。

## 仕組み

1. 2 つの配列を、縦と横に並べる
2. 同じ文字のマスに点を打つ
3. 続けて k 個以上そろう所だけを残して、偶然の一致を消す

## 特性・トレードオフ

- **計算量**: n × m
- **読み方**: 線のずれは、文字が足されたか消えたかを表す

## 実装例

`dotPlot("GATTACAG","GCATTACG",3)` の結果は `5`(図と同じ入力)。

```python
def dot_plot(s: str, t: str, k: int) -> int:
    a = list(s)
    b = list(t)
    run = [[0] * len(b) for _ in range(len(a))]
    best = 0
    for i in range(len(a)):
        for j in range(len(b)):
            if a[i] == b[j]:
                run[i][j] = (run[i - 1][j - 1] if i > 0 and j > 0 else 0) + 1
            best = max(best, run[i][j])
    return best
```

```typescript
function dotPlot(s: string, t: string, k: number): number {
  const a = [...s];
  const b = [...t];
  const run = Array.from({ length: a.length }, () => Array<number>(b.length).fill(0));
  let best = 0;
  for (let i = 0; i < a.length; i++) {
    for (let j = 0; j < b.length; j++) {
      if (a[i] === b[j]) {
        run[i][j] = (i > 0 && j > 0 ? run[i - 1][j - 1] : 0) + 1;
      }
      best = Math.max(best, run[i][j]);
    }
  }
  return best;
}
```

```cpp
#include <algorithm>
#include <string>
#include <vector>

int dotPlot(const std::string& s, const std::string& t, int k) {
    std::vector<char> a = std::vector<char>(s.begin(), s.end());
    std::vector<char> b = std::vector<char>(t.begin(), t.end());
    std::vector<std::vector<int>> run((int)a.size(), std::vector<int>((int)b.size(), 0));
    int best = 0;
    for (int i = 0; i < (int)a.size(); i++) {
        for (int j = 0; j < (int)b.size(); j++) {
            if (a[i] == b[j]) {
                run[i][j] = (i > 0 && j > 0 ? run[i - 1][j - 1] : 0) + 1;
            }
            best = std::max(best, run[i][j]);
        }
    }
    return best;
}
```

```rust
fn dot_plot(s: &str, t: &str, k: i32) -> i32 {
    let a = s.chars().collect::<Vec<char>>();
    let b = t.chars().collect::<Vec<char>>();
    let mut run = vec![vec![0; (b.len() as i32) as usize]; (a.len() as i32) as usize];
    let mut best: i32 = 0;
    for i in 0..a.len() as i32 {
        for j in 0..b.len() as i32 {
            if a[i as usize] == b[j as usize] {
                run[i as usize][j as usize] = (if i > 0 && j > 0 { run[(i - 1) as usize][(j - 1) as usize] } else { 0 }) + 1;
            }
            best = best.max(run[i as usize][j as usize]);
        }
    }
    best
}
```

```csharp
static int DotPlot(string s, string t, int k)
{
    List<char> a = s.ToList();
    List<char> b = t.ToList();
    List<List<int>> run = Enumerable.Range(0, a.Count).Select(_ => Enumerable.Repeat(0, b.Count).ToList()).ToList();
    int best = 0;
    for (int i = 0; i < a.Count; i++)
    {
        for (int j = 0; j < b.Count; j++)
        {
            if (a[i] == b[j])
            {
                run[i][j] = (i > 0 && j > 0 ? run[i - 1][j - 1] : 0) + 1;
            }
            best = Math.Max(best, run[i][j]);
        }
    }
    return best;
}
```
