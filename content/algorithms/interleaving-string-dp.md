---
name: インターリービング文字列
category: 動的計画法
subcategory: 数列・部分列
complexity: O(mn)
summary: 2つの文字列の文字の順序を保ったまま混ぜて、3つ目の文字列を作れるかを判定する。
---

## 概要

文字列s1とs2の文字を、各自の内部の順序を保ったまま取り出してs3が作れるかを判定する問題。同じ文字が両方にあると、どちらの文字列から取ったかで分岐し、素朴な再帰は指数時間になりうる。「s1の先頭i文字とs2の先頭j文字でs3の先頭i+j文字が作れるか」という部分問題の表が、分岐の重複を吸収する。2つの流れをマージできるかの判定として、並行処理のトレース照合などにも通じる考え方である。

## 仕組み

1. まず長さの条件 `len(s1)+len(s2) == len(s3)` を確認する。合わなければ即座に偽。
2. `dp[i][j]` を「s1の先頭i文字とs2の先頭j文字で、s3の先頭i+j文字が作れるか」と定義する。
3. s3のi+j文字目がs1のi文字目と等しく `dp[i-1][j]` が真なら、s1から取ったとして真になる。s2についても同様。
4. 答えは `dp[m][n]`。表の各セルは上と左のどちらかから真が伝播する形になる。

## 特性・トレードオフ

- **計算量**: O(mn)時間。1行分に圧縮すればメモリは O(n)。
- **文字の多重集合が合っても十分ではない**: 各文字の個数が一致しても、順序の制約で作れない場合がある。表による判定が必要な理由である。
- **復元のしやすさ**: 真のセルを逆に辿れば、どちらの文字列から取ったかの割り当てが復元できる。

## 使うときの注意

インデックスの対応(s3ではi+j-1番目を見る)を1つずらすと全体が崩れる。部分問題の定義を先に固定してから式を書くこと。

## 実装例

```python
def is_interleave(s1: str, s2: str, s3: str) -> bool:
    m, n = len(s1), len(s2)
    if m + n != len(s3):
        return False
    dp = [[False] * (n + 1) for _ in range(m + 1)]
    dp[0][0] = True
    for i in range(m + 1):
        for j in range(n + 1):
            if i > 0 and s1[i - 1] == s3[i + j - 1]:
                dp[i][j] = dp[i][j] or dp[i - 1][j]
            if j > 0 and s2[j - 1] == s3[i + j - 1]:
                dp[i][j] = dp[i][j] or dp[i][j - 1]
    return dp[m][n]
```

```typescript
function isInterleave(s1: string, s2: string, s3: string): boolean {
  const m = s1.length, n = s2.length;
  if (m + n !== s3.length) return false;
  const dp = Array.from({ length: m + 1 }, () => new Array<boolean>(n + 1).fill(false));
  dp[0][0] = true;
  for (let i = 0; i <= m; i++) {
    for (let j = 0; j <= n; j++) {
      if (i > 0 && s1[i - 1] === s3[i + j - 1]) dp[i][j] = dp[i][j] || dp[i - 1][j];
      if (j > 0 && s2[j - 1] === s3[i + j - 1]) dp[i][j] = dp[i][j] || dp[i][j - 1];
    }
  }
  return dp[m][n];
}
```

```cpp
#include <string>
#include <vector>

bool isInterleave(const std::string& s1, const std::string& s2,
                  const std::string& s3) {
    int m = static_cast<int>(s1.size());
    int n = static_cast<int>(s2.size());
    if (m + n != static_cast<int>(s3.size())) return false;
    std::vector<std::vector<bool>> dp(m + 1, std::vector<bool>(n + 1, false));
    dp[0][0] = true;
    for (int i = 0; i <= m; i++) {
        for (int j = 0; j <= n; j++) {
            if (i > 0 && s1[i - 1] == s3[i + j - 1]) dp[i][j] = dp[i][j] || dp[i - 1][j];
            if (j > 0 && s2[j - 1] == s3[i + j - 1]) dp[i][j] = dp[i][j] || dp[i][j - 1];
        }
    }
    return dp[m][n];
}
```

```rust
fn is_interleave(s1: &str, s2: &str, s3: &str) -> bool {
    let (a, b, c) = (s1.as_bytes(), s2.as_bytes(), s3.as_bytes());
    let (m, n) = (a.len(), b.len());
    if m + n != c.len() {
        return false;
    }
    let mut dp = vec![vec![false; n + 1]; m + 1];
    dp[0][0] = true;
    for i in 0..=m {
        for j in 0..=n {
            if i > 0 && a[i - 1] == c[i + j - 1] {
                dp[i][j] = dp[i][j] || dp[i - 1][j];
            }
            if j > 0 && b[j - 1] == c[i + j - 1] {
                dp[i][j] = dp[i][j] || dp[i][j - 1];
            }
        }
    }
    dp[m][n]
}
```

```csharp
static bool IsInterleave(string s1, string s2, string s3)
{
    int m = s1.Length, n = s2.Length;
    if (m + n != s3.Length) return false;
    var dp = new bool[m + 1, n + 1];
    dp[0, 0] = true;
    for (int i = 0; i <= m; i++)
    {
        for (int j = 0; j <= n; j++)
        {
            if (i > 0 && s1[i - 1] == s3[i + j - 1]) dp[i, j] = dp[i, j] || dp[i - 1, j];
            if (j > 0 && s2[j - 1] == s3[i + j - 1]) dp[i, j] = dp[i, j] || dp[i, j - 1];
        }
    }
    return dp[m, n];
}
```
