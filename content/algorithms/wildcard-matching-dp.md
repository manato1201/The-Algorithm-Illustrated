---
name: ワイルドカード照合
category: 動的計画法
subcategory: 数列・部分列
complexity: O(mn)
summary: 任意の1文字に一致する?と任意の文字列に一致する*を含むパターン照合を表で判定する。
---

## 概要

ファイル名のグロブ照合で使われる `?`(任意の1文字)と `*`(任意の長さの文字列、空でもよい)を含むパターンが、文字列全体に一致するかを判定する問題。`*` が何文字分を担うかは組み合わせが多く、素朴な再帰は指数時間になりうる。「文字列の先頭i文字とパターンの先頭j文字が一致するか」という部分問題の表を作れば、多項式時間で確実に判定できる。

## 仕組み

1. `dp[i][j]` を「文字列の先頭i文字がパターンの先頭j文字に一致するか」と定義する。
2. パターンのj文字目が `?` か文字列のi文字目と等しければ、`dp[i][j] = dp[i-1][j-1]`。
3. `*` の場合は「空文字列として使う(`dp[i][j-1]`)」か「文字列の1文字を担わせる(`dp[i-1][j]`)」のどちらかで一致すればよい。
4. 空文字列に対する初期化では、先頭に並ぶ `*` だけが空に一致する。答えは `dp[m][n]`。

## 特性・トレードオフ

- **計算量**: O(mn)時間(m=文字列長、n=パターン長)。直前の行だけ保持すればメモリは O(n)。
- **貪欲+後戻りでも解ける**: `*` の位置を覚えて後戻りする二ポインタ法は O(mn) 最悪・追加メモリ O(1) だが、正しさの見通しはDPの方がよい。
- **部分一致への拡張**: 全体一致ではなく部分文字列の検索にしたい場合は、初期化と答えの取り方を変える必要がある。

## 使うときの注意

`*` は空文字列にも一致する点が初期化の要で、パターン先頭の `*` の連続を正しく処理しないと空文字列の判定を誤る。実装例はASCII前提で、多バイト文字では言語ごとに「1文字」の単位(C++/Rustはバイト、Pythonはコードポイント、TypeScript/C#はUTF-16単位)が異なる点にも注意。

## 実装例

```python
def is_match(s: str, p: str) -> bool:
    m, n = len(s), len(p)
    dp = [[False] * (n + 1) for _ in range(m + 1)]
    dp[0][0] = True
    for j in range(1, n + 1):
        if p[j - 1] == "*":  # 先頭の*は空文字列に一致
            dp[0][j] = dp[0][j - 1]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if p[j - 1] == "*":
                # 空として使うか、1文字担わせるか
                dp[i][j] = dp[i][j - 1] or dp[i - 1][j]
            elif p[j - 1] == "?" or p[j - 1] == s[i - 1]:
                dp[i][j] = dp[i - 1][j - 1]
    return dp[m][n]
```

```typescript
function isMatch(s: string, p: string): boolean {
  const m = s.length, n = p.length;
  const dp = Array.from({ length: m + 1 }, () => new Array<boolean>(n + 1).fill(false));
  dp[0][0] = true;
  for (let j = 1; j <= n; j++) {
    if (p[j - 1] === "*") dp[0][j] = dp[0][j - 1]; // 先頭の*は空文字列に一致
  }
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (p[j - 1] === "*") {
        // 空として使うか、1文字担わせるか
        dp[i][j] = dp[i][j - 1] || dp[i - 1][j];
      } else if (p[j - 1] === "?" || p[j - 1] === s[i - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      }
    }
  }
  return dp[m][n];
}
```

```cpp
#include <string>
#include <vector>

bool isMatch(const std::string& s, const std::string& p) {
    int m = static_cast<int>(s.size());
    int n = static_cast<int>(p.size());
    std::vector<std::vector<bool>> dp(m + 1, std::vector<bool>(n + 1, false));
    dp[0][0] = true;
    for (int j = 1; j <= n; j++) {
        if (p[j - 1] == '*') dp[0][j] = dp[0][j - 1];  // 先頭の*は空文字列に一致
    }
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (p[j - 1] == '*') {
                // 空として使うか、1文字担わせるか
                dp[i][j] = dp[i][j - 1] || dp[i - 1][j];
            } else if (p[j - 1] == '?' || p[j - 1] == s[i - 1]) {
                dp[i][j] = dp[i - 1][j - 1];
            }
        }
    }
    return dp[m][n];
}
```

```rust
fn is_match(s: &str, p: &str) -> bool {
    let (sb, pb) = (s.as_bytes(), p.as_bytes());
    let (m, n) = (sb.len(), pb.len());
    let mut dp = vec![vec![false; n + 1]; m + 1];
    dp[0][0] = true;
    for j in 1..=n {
        if pb[j - 1] == b'*' {
            dp[0][j] = dp[0][j - 1]; // 先頭の*は空文字列に一致
        }
    }
    for i in 1..=m {
        for j in 1..=n {
            if pb[j - 1] == b'*' {
                // 空として使うか、1文字担わせるか
                dp[i][j] = dp[i][j - 1] || dp[i - 1][j];
            } else if pb[j - 1] == b'?' || pb[j - 1] == sb[i - 1] {
                dp[i][j] = dp[i - 1][j - 1];
            }
        }
    }
    dp[m][n]
}
```

```csharp
static bool IsMatch(string s, string p)
{
    int m = s.Length, n = p.Length;
    var dp = new bool[m + 1, n + 1];
    dp[0, 0] = true;
    for (int j = 1; j <= n; j++)
    {
        if (p[j - 1] == '*') dp[0, j] = dp[0, j - 1]; // 先頭の*は空文字列に一致
    }
    for (int i = 1; i <= m; i++)
    {
        for (int j = 1; j <= n; j++)
        {
            if (p[j - 1] == '*')
            {
                // 空として使うか、1文字担わせるか
                dp[i, j] = dp[i, j - 1] || dp[i - 1, j];
            }
            else if (p[j - 1] == '?' || p[j - 1] == s[i - 1])
            {
                dp[i, j] = dp[i - 1, j - 1];
            }
        }
    }
    return dp[m, n];
}
```
