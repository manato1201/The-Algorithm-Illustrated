---
name: "0 と 1 の在庫"
category: 動的計画法
subcategory: ナップサック・組合せ最適化
complexity: O(文字列の数 × m × n)
summary: "0 を m 個、1 を n 個まで使って、作れる 0・1 の文字列の数を最大にする。"
---

## 概要

文字の在庫が 2 種類あるナップサック。品物の「重さ」が (0 の数, 1 の数) の組で、価値はどれも 1。見かけは文字列の問題でも、数えてしまえばナップサックだと気づけるかがすべて。

## 仕組み

1. それぞれの文字列の、0 と 1 の数を数える
2. 表[i][j] を、0 を i 個・1 を j 個まで使って作れる最大の数とする
3. 文字列ごとに、大きい方から「作った場合」と比べる

## 特性・トレードオフ

- **計算量**: 文字列の数 × m × n
- **考え方**: 品物の中身ではなく、使う資源の量だけを見る
- **仲間**: 2 次元の費用のナップサック

## 実装例

`mostWords(["10","0001","111001","1","0"],4,3)` の結果は `3`(図と同じ入力)。

```python
def most_words(words: list[str], m: int, n: int) -> int:
    best = [[0] * (n + 1) for _ in range(m + 1)]
    for w in words:
        zero = 0
        for c in w:
            if c == "0":
                zero += 1
        one = len(w) - zero
        for i in range(m, zero - 1, -1):
            for j in range(n, one - 1, -1):
                if best[i - zero][j - one] + 1 > best[i][j]:
                    best[i][j] = best[i - zero][j - one] + 1
    return best[m][n]
```

```typescript
function mostWords(words: string[], m: number, n: number): number {
  const best = Array.from({ length: m + 1 }, () => Array<number>(n + 1).fill(0));
  for (const w of words) {
    let zero = 0;
    for (const c of w) {
      if (c === "0") {
        zero++;
      }
    }
    const one = w.length - zero;
    for (let i = m; i >= zero; i--) {
      for (let j = n; j >= one; j--) {
        if (best[i - zero][j - one] + 1 > best[i][j]) {
          best[i][j] = best[i - zero][j - one] + 1;
        }
      }
    }
  }
  return best[m][n];
}
```

```cpp
#include <string>
#include <vector>

int mostWords(const std::vector<std::string>& words, int m, int n) {
    std::vector<std::vector<int>> best(m + 1, std::vector<int>(n + 1, 0));
    for (const std::string& w : words) {
        int zero = 0;
        for (char c : w) {
            if (c == '0') {
                zero++;
            }
        }
        int one = (int)w.size() - zero;
        for (int i = m; i >= zero; i--) {
            for (int j = n; j >= one; j--) {
                if (best[i - zero][j - one] + 1 > best[i][j]) {
                    best[i][j] = best[i - zero][j - one] + 1;
                }
            }
        }
    }
    return best[m][n];
}
```

```rust
fn most_words(words: &[String], m: i32, n: i32) -> i32 {
    let mut best = vec![vec![0; (n + 1) as usize]; (m + 1) as usize];
    for w in words {
        let mut zero: i32 = 0;
        for c in w.chars() {
            if c == '0' {
                zero += 1;
            }
        }
        let one = w.len() as i32 - zero;
        for i in (zero..=m).rev() {
            for j in (one..=n).rev() {
                if best[(i - zero) as usize][(j - one) as usize] + 1 > best[i as usize][j as usize] {
                    best[i as usize][j as usize] = best[(i - zero) as usize][(j - one) as usize] + 1;
                }
            }
        }
    }
    best[m as usize][n as usize]
}
```

```csharp
static int MostWords(List<string> words, int m, int n)
{
    List<List<int>> best = Enumerable.Range(0, m + 1).Select(_ => Enumerable.Repeat(0, n + 1).ToList()).ToList();
    foreach (string w in words)
    {
        int zero = 0;
        foreach (char c in w)
        {
            if (c == '0')
            {
                zero++;
            }
        }
        int one = w.Length - zero;
        for (int i = m; i >= zero; i--)
        {
            for (int j = n; j >= one; j--)
            {
                if (best[i - zero][j - one] + 1 > best[i][j])
                {
                    best[i][j] = best[i - zero][j - one] + 1;
                }
            }
        }
    }
    return best[m][n];
}
```
