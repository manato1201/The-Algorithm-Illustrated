---
name: 異なる部分列の数
category: 動的計画法
subcategory: 数列・部分列
complexity: O(mn)
summary: 文字列sの部分列としてtが現れる方法の総数を、位置の選び方の違いまで数える。
---

## 概要

文字列sからいくつかの文字を削除してtを作る方法が何通りあるかを数える問題。「rabbbit」から「rabbit」を作る方法は、3つ並んだbのうちどれを残すかで3通りある。同じ文字列でも「どの位置を選んだか」で区別する数え方であり、最長共通部分列と似た表の上で、最大化ではなく加算を行う点が異なる。

## 仕組み

1. `dp[i][j]` を「sの先頭i文字からtの先頭j文字を作る方法の数」と定義する。
2. 空のtは常に1通り(`dp[i][0]=1`)、空のsから空でないtは作れない(`dp[0][j]=0`)。
3. sのi文字目とtのj文字目が等しければ、その文字を「使う(`dp[i-1][j-1]`)」か「使わない(`dp[i-1][j]`)」かの両方を数える。
4. 等しくなければ使わない場合だけが残り、`dp[i][j] = dp[i-1][j]`。答えは `dp[m][n]`。

## 特性・トレードオフ

- **計算量**: O(mn)時間。1行分に圧縮する場合は、右から左へ更新すれば `dp[i-1][j-1]` の古い値を保てる。
- **数の爆発**: 方法の数は指数的に増えうるため、長い文字列では64ビット整数でも溢れることがある。
- **LCSとの関係**: 表の形は最長共通部分列と同じだが、こちらは「一致したら足す」数え上げである。

## 使うときの注意

初期化の非対称性(`dp[i][0]=1` と `dp[0][j]=0`)を取り違えると、答えが0や過大な値になる。

## 実装例

```python
def num_distinct(s: str, t: str) -> int:
    m, n = len(s), len(t)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        dp[i][0] = 1  # 空のtは1通り
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            dp[i][j] = dp[i - 1][j]  # s[i-1]を使わない
            if s[i - 1] == t[j - 1]:
                dp[i][j] += dp[i - 1][j - 1]  # s[i-1]を使う
    return dp[m][n]
```

```typescript
function numDistinct(s: string, t: string): number {
  const m = s.length, n = t.length;
  const dp = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = 1; // 空のtは1通り
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = dp[i - 1][j]; // s[i-1]を使わない
      if (s[i - 1] === t[j - 1]) dp[i][j] += dp[i - 1][j - 1]; // s[i-1]を使う
    }
  }
  return dp[m][n];
}
```

```cpp
#include <string>
#include <vector>

long long numDistinct(const std::string& s, const std::string& t) {
    int m = static_cast<int>(s.size());
    int n = static_cast<int>(t.size());
    std::vector<std::vector<long long>> dp(m + 1,
                                           std::vector<long long>(n + 1, 0));
    for (int i = 0; i <= m; i++) dp[i][0] = 1;  // 空のtは1通り
    for (int i = 1; i <= m; i++) {
        for (int j = 1; j <= n; j++) {
            dp[i][j] = dp[i - 1][j];  // s[i-1]を使わない
            if (s[i - 1] == t[j - 1]) dp[i][j] += dp[i - 1][j - 1];  // 使う
        }
    }
    return dp[m][n];
}
```

```rust
fn num_distinct(s: &str, t: &str) -> i64 {
    let (sb, tb) = (s.as_bytes(), t.as_bytes());
    let (m, n) = (sb.len(), tb.len());
    let mut dp = vec![vec![0i64; n + 1]; m + 1];
    for i in 0..=m {
        dp[i][0] = 1; // 空のtは1通り
    }
    for i in 1..=m {
        for j in 1..=n {
            dp[i][j] = dp[i - 1][j]; // s[i-1]を使わない
            if sb[i - 1] == tb[j - 1] {
                dp[i][j] += dp[i - 1][j - 1]; // s[i-1]を使う
            }
        }
    }
    dp[m][n]
}
```

```csharp
static long NumDistinct(string s, string t)
{
    int m = s.Length, n = t.Length;
    var dp = new long[m + 1, n + 1];
    for (int i = 0; i <= m; i++) dp[i, 0] = 1; // 空のtは1通り
    for (int i = 1; i <= m; i++)
    {
        for (int j = 1; j <= n; j++)
        {
            dp[i, j] = dp[i - 1, j]; // s[i-1]を使わない
            if (s[i - 1] == t[j - 1]) dp[i, j] += dp[i - 1, j - 1]; // 使う
        }
    }
    return dp[m, n];
}
```
