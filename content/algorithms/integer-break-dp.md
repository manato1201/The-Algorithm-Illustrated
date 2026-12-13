---
name: 整数分割の最大積
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n²)
summary: 整数を2つ以上の正整数の和に分け、積が最大になる分け方の積を求める。
---

## 概要

整数nをいくつかの正整数の和に分解し、その積を最大化する問題。10なら3+3+4で積36が最大になる。「大きく割るか細かく割るか」の直感だけでは最適性は保証できず、部分問題「小さい整数の最大積」が再利用できることに気づくのが要点で、DPの入門題としてよく使われる。なお数学的には3を多く使うのが最適という閉じた形の答えも知られているが、DPはその証明なしに確実に答えを出す。

## 仕組み

1. `dp[i]` を「iを2つ以上に分けたときの最大積」と定義する。`dp[1]=1` は補助的な値として置く。
2. iの最初の切り分けをjと残りi-jに分け、残りは「そのまま使う(i-j)」か「さらに分ける(dp[i-j])」の大きい方を選ぶ。
3. `dp[i] = max over j of j・max(i-j, dp[i-j])` を小さいiから順に計算する。
4. `dp[n]` が答えになる。

## 特性・トレードオフ

- **計算量**: O(n²)時間、O(n)メモリ。閉形式(3を中心に使う)なら O(1) だが、DPは分割の条件が変わっても(部品数の制限など)応用が効く。
- **2は割らない、4は2+2と等しい**: 5以上の数は割った方が得になるため、n≧4では最適解の部品は2と3(および2+2と等価な4)に限られる(n=2,3では1が現れる)。10=3+3+4のように4が現れる最適解もある。
- **復元**: 積だけでなく分け方自体が必要なら、選んだjを記録する配列を併せ持つ。

## 使うときの注意

`dp[1]` や「分けずにそのまま使う」選択肢の扱いを間違えると、n自体を答えに含めてしまう。nは必ず2つ以上に分ける条件である。

## 実装例

```python
def integer_break(n: int) -> int:
    dp = [0] * (n + 1)
    dp[1] = 1
    for i in range(2, n + 1):
        for j in range(1, i):
            # 残りはそのまま使うか、さらに分けるか
            dp[i] = max(dp[i], j * max(i - j, dp[i - j]))
    return dp[n]
```

```typescript
function integerBreak(n: number): number {
  const dp = new Array<number>(n + 1).fill(0);
  dp[1] = 1;
  for (let i = 2; i <= n; i++) {
    for (let j = 1; j < i; j++) {
      // 残りはそのまま使うか、さらに分けるか
      dp[i] = Math.max(dp[i], j * Math.max(i - j, dp[i - j]));
    }
  }
  return dp[n];
}
```

```cpp
#include <vector>
#include <algorithm>

int integerBreak(int n) {
    std::vector<int> dp(n + 1, 0);
    dp[1] = 1;
    for (int i = 2; i <= n; i++) {
        for (int j = 1; j < i; j++) {
            // 残りはそのまま使うか、さらに分けるか
            dp[i] = std::max(dp[i], j * std::max(i - j, dp[i - j]));
        }
    }
    return dp[n];
}
```

```rust
fn integer_break(n: usize) -> i32 {
    let mut dp = vec![0i32; n + 1];
    dp[1] = 1;
    for i in 2..=n {
        for j in 1..i {
            // 残りはそのまま使うか、さらに分けるか
            let cand = j as i32 * (i - j).max(dp[i - j] as usize) as i32;
            dp[i] = dp[i].max(cand);
        }
    }
    dp[n]
}
```

```csharp
static int IntegerBreak(int n)
{
    var dp = new int[n + 1];
    dp[1] = 1;
    for (int i = 2; i <= n; i++)
    {
        for (int j = 1; j < i; j++)
        {
            // 残りはそのまま使うか、さらに分けるか
            dp[i] = Math.Max(dp[i], j * Math.Max(i - j, dp[i - j]));
        }
    }
    return dp[n];
}
```
