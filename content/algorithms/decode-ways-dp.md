---
name: デコード方法の数
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n)
summary: 数字列を1〜26の文字コードとして読み分ける方法の総数を数える。
---

## 概要

A=1、B=2、…、Z=26という対応で符号化された数字列は、区切り方によって複数の読み方がありうる。「226」は2-2-6、22-6、2-26の3通り読める。先頭の0や27以上の2桁など、読めない区切りを正しく除外しながら数える必要があり、フィボナッチ数列に似た漸化式が「読めるかどうか」の条件で変形される好例である。

## 仕組み

1. `dp[i]` を「先頭i文字の読み方の数」とし、`dp[0]=1`(空文字列は1通り)と置く。
2. 最後の1文字が1〜9なら、それを1文字として読む方法が `dp[i-1]` 通り加わる。
3. 最後の2文字が10〜26なら、それを1文字として読む方法が `dp[i-2]` 通り加わる。
4. `dp[n]` が答えになる。0で始まる区切りはどちらの条件にも入らないため自然に除外される。

## 特性・トレードオフ

- **計算量**: O(n)時間。直前2つだけ保持すればメモリは O(1)。
- **0の扱いが要点**: 「10」「20」は読めるが単独の「0」や「30」は読めない。条件を10〜26の範囲判定に集約すると間違いにくい。
- **条件が変わると漸化式も変わる**: 対応表に記号が増える亜種では、区切りの長さごとに条件を足す形で拡張できる。

## 使うときの注意

`dp[0]=1` は「空の読み方が1通り」という数え上げの約束で、これを0にすると全体が0になってしまう。

## 実装例

```python
def num_decodings(s: str) -> int:
    n = len(s)
    dp = [0] * (n + 1)
    dp[0] = 1
    for i in range(1, n + 1):
        if s[i - 1] != "0":  # 1桁として読める
            dp[i] += dp[i - 1]
        if i >= 2 and 10 <= int(s[i - 2:i]) <= 26:  # 2桁として読める
            dp[i] += dp[i - 2]
    return dp[n]
```

```typescript
function numDecodings(s: string): number {
  const n = s.length;
  const dp = new Array<number>(n + 1).fill(0);
  dp[0] = 1;
  for (let i = 1; i <= n; i++) {
    if (s[i - 1] !== "0") dp[i] += dp[i - 1]; // 1桁として読める
    if (i >= 2) {
      const two = Number(s.slice(i - 2, i));
      if (two >= 10 && two <= 26) dp[i] += dp[i - 2]; // 2桁として読める
    }
  }
  return dp[n];
}
```

```cpp
#include <string>
#include <vector>

int numDecodings(const std::string& s) {
    int n = static_cast<int>(s.size());
    std::vector<int> dp(n + 1, 0);
    dp[0] = 1;
    for (int i = 1; i <= n; i++) {
        if (s[i - 1] != '0') dp[i] += dp[i - 1];  // 1桁として読める
        if (i >= 2) {
            int two = (s[i - 2] - '0') * 10 + (s[i - 1] - '0');
            if (two >= 10 && two <= 26) dp[i] += dp[i - 2];  // 2桁として読める
        }
    }
    return dp[n];
}
```

```rust
fn num_decodings(s: &str) -> i32 {
    let b = s.as_bytes();
    let n = b.len();
    let mut dp = vec![0i32; n + 1];
    dp[0] = 1;
    for i in 1..=n {
        if b[i - 1] != b'0' {
            dp[i] += dp[i - 1]; // 1桁として読める
        }
        if i >= 2 {
            let two = (b[i - 2] - b'0') as i32 * 10 + (b[i - 1] - b'0') as i32;
            if (10..=26).contains(&two) {
                dp[i] += dp[i - 2]; // 2桁として読める
            }
        }
    }
    dp[n]
}
```

```csharp
static int NumDecodings(string s)
{
    int n = s.Length;
    var dp = new int[n + 1];
    dp[0] = 1;
    for (int i = 1; i <= n; i++)
    {
        if (s[i - 1] != '0') dp[i] += dp[i - 1]; // 1桁として読める
        if (i >= 2)
        {
            int two = (s[i - 2] - '0') * 10 + (s[i - 1] - '0');
            if (two >= 10 && two <= 26) dp[i] += dp[i - 2]; // 2桁として読める
        }
    }
    return dp[n];
}
```
