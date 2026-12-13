---
name: 正規表現照合(.と*)
category: 動的計画法
subcategory: 数列・部分列
complexity: O(mn)
summary: 任意の1文字.と直前の要素の0回以上の繰り返し*だけの正規表現照合を表で判定する。
---

## 概要

`.`(任意の1文字)と `*`(直前の要素の0回以上の繰り返し)だけからなる正規表現が文字列全体に一致するかを判定する問題。ワイルドカードの `*` と違い、こちらは「直前の要素」を繰り返すため、パターンの読み方が1文字単位ではなく要素単位になる。再帰で素朴に書くと指数時間になりうるが、部分問題の表を作れば多項式時間で判定できる。正規表現エンジンの核にある考え方を最小構成で学べる題材である。

## 仕組み

1. `dp[i][j]` を「文字列の先頭i文字がパターンの先頭j文字に一致するか」と定義する。
2. パターンのj文字目が通常の文字か `.` なら、文字列のi文字目と一致するとき `dp[i][j] = dp[i-1][j-1]`。
3. j文字目が `*` なら、直前の要素を「0回使う(`dp[i][j-2]`)」か、文字列のi文字目が直前の要素に一致するとき「1回以上使う(`dp[i-1][j]`)」のどちらか。
4. 空文字列には `x*` の並びだけが一致する。答えは `dp[m][n]`。

## 特性・トレードオフ

- **計算量**: O(mn)時間。直前の行だけ保持すればメモリは O(n)。
- **ワイルドカードとの違い**: あちらの `*` は単独で任意文字列を担うが、こちらは直前の要素と組になって初めて意味を持つ。漸化式で2文字戻る(`j-2`)のがその表れである。
- **本物の正規表現はもっと広い**: 選択やグループ、量指定子の多様さまで含めると有限オートマトンへの変換が標準的になる。ここでは最小構成に絞っている。

## 使うときの注意

パターンが `*` から始まるような不正な入力は想定していない。直前の要素が存在しない `*` を受け付ける場合は事前に検証が必要である。実装例はASCII前提で、多バイト文字では言語ごとに「1文字」の単位(C++/Rustはバイト、Pythonはコードポイント、TypeScript/C#はUTF-16単位)が異なる点にも注意。

## 実装例

```python
def is_match(s: str, p: str) -> bool:
    m, n = len(s), len(p)
    dp = [[False] * (n + 1) for _ in range(m + 1)]
    dp[0][0] = True
    for j in range(2, n + 1):
        if p[j - 1] == "*":  # x* は空文字列に一致しうる
            dp[0][j] = dp[0][j - 2]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if p[j - 1] == "*":
                # 直前の要素を0回使うか、1文字分使うか
                dp[i][j] = dp[i][j - 2]
                if p[j - 2] == "." or p[j - 2] == s[i - 1]:
                    dp[i][j] = dp[i][j] or dp[i - 1][j]
            elif p[j - 1] == "." or p[j - 1] == s[i - 1]:
                dp[i][j] = dp[i - 1][j - 1]
    return dp[m][n]
```

```typescript
function isMatch(s: string, p: string): boolean {
  const m = s.length, n = p.length;
  const dp = Array.from({ length: m + 1 }, () => new Array<boolean>(n + 1).fill(false));
  dp[0][0] = true;
  for (let j = 2; j <= n; j++) {
    if (p[j - 1] === "*") dp[0][j] = dp[0][j - 2]; // x* は空文字列に一致しうる
  }
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (p[j - 1] === "*") {
        // 直前の要素を0回使うか、1文字分使うか
        dp[i][j] = dp[i][j - 2];
        if (p[j - 2] === "." || p[j - 2] === s[i - 1]) {
          dp[i][j] = dp[i][j] || dp[i - 1][j];
        }
      } else if (p[j - 1] === "." || p[j - 1] === s[i - 1]) {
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
    for (int j = 2; j <= n; j++) {
        if (p[j - 1] == '*') dp[0][j] = dp[0][j - 2];  // x* は空文字列に一致しうる
    }
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            if (p[j - 1] == '*') {
                // 直前の要素を0回使うか、1文字分使うか
                dp[i][j] = dp[i][j - 2];
                if (p[j - 2] == '.' || p[j - 2] == s[i - 1]) {
                    dp[i][j] = dp[i][j] || dp[i - 1][j];
                }
            } else if (p[j - 1] == '.' || p[j - 1] == s[i - 1]) {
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
    for j in 2..=n {
        if pb[j - 1] == b'*' {
            dp[0][j] = dp[0][j - 2]; // x* は空文字列に一致しうる
        }
    }
    for i in 1..=m {
        for j in 1..=n {
            if pb[j - 1] == b'*' {
                // 直前の要素を0回使うか、1文字分使うか
                dp[i][j] = dp[i][j - 2]
                    || ((pb[j - 2] == b'.' || pb[j - 2] == sb[i - 1]) && dp[i - 1][j]);
            } else if pb[j - 1] == b'.' || pb[j - 1] == sb[i - 1] {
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
    for (int j = 2; j <= n; j++)
    {
        if (p[j - 1] == '*') dp[0, j] = dp[0, j - 2]; // x* は空文字列に一致しうる
    }
    for (int i = 1; i <= m; i++)
    {
        for (int j = 1; j <= n; j++)
        {
            if (p[j - 1] == '*')
            {
                // 直前の要素を0回使うか、1文字分使うか
                dp[i, j] = dp[i, j - 2];
                if (p[j - 2] == '.' || p[j - 2] == s[i - 1])
                {
                    dp[i, j] = dp[i, j] || dp[i - 1, j];
                }
            }
            else if (p[j - 1] == '.' || p[j - 1] == s[i - 1])
            {
                dp[i, j] = dp[i - 1, j - 1];
            }
        }
    }
    return dp[m, n];
}
```
