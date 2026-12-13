---
name: 削除して稼ぐ問題
category: 動的計画法
subcategory: 数列・部分列
complexity: O(n + M)
summary: 数xを選ぶとx-1とx+1が消える条件で、得点の合計を最大化する問題を家荒らしに帰着させる。
---

## 概要

数列から数xを選ぶとxの分だけ得点が入り、代わりにx-1とx+1の要素がすべて消える。得点の合計を最大にする問題である。同じ数はまとめて取るのが常に得なので、「値vを取ることで得られる合計点」を値ごとに集計すれば、隣り合う値を両方は取れない家荒らし問題そのものになる。問題の形を既知の形へ帰着させる訓練として好まれる題材である。

## 仕組み

1. 値vごとに `points[v] = v × (vの個数)` を集計する。同じ値は全部取るか全部取らないかのどちらかでよい。
2. 値vを取るとv-1とv+1は取れないため、pointsの列に対する家荒らし問題になる。
3. `dp[v] = max(dp[v-1], dp[v-2] + points[v])` をvの小さい順に計算する。
4. 存在しない値のpointsは0として扱い、答えは最大値までの計算結果になる。

## 特性・トレードオフ

- **計算量**: O(n + M)時間(n=要素数、M=最大値)。値の範囲が疎らな場合は、存在する値だけを整列して隣接判定を行う方法もあり、その場合は整列の O(n log n) が支配的になる。
- **帰着の要点**: 「同じ数はまとめて取るのが最適」という観察が、要素単位の問題を値単位の問題へ変換する。
- **メモリ**: 集計配列 O(M) が必要。直前2値だけならDP自体は O(1)。

## 使うときの注意

値が0や負を含む変種では集計配列の添字がずれる。ここでは正の整数を前提とする。

## 実装例

```python
def delete_and_earn(nums: list[int]) -> int:
    max_v = max(nums)
    points = [0] * (max_v + 1)
    for x in nums:
        points[x] += x  # 同じ値はまとめて取る
    prev2 = 0
    prev1 = 0
    for v in range(max_v + 1):
        # 値vを取らないか、取って隣を諦めるか(家荒らしと同じ)
        prev2, prev1 = prev1, max(prev1, prev2 + points[v])
    return prev1
```

```typescript
function deleteAndEarn(nums: number[]): number {
  const maxV = Math.max(...nums);
  const points = new Array<number>(maxV + 1).fill(0);
  for (const x of nums) points[x] += x; // 同じ値はまとめて取る
  let prev2 = 0, prev1 = 0;
  for (let v = 0; v <= maxV; v++) {
    // 値vを取らないか、取って隣を諦めるか(家荒らしと同じ)
    [prev2, prev1] = [prev1, Math.max(prev1, prev2 + points[v])];
  }
  return prev1;
}
```

```cpp
#include <vector>
#include <algorithm>

int deleteAndEarn(const std::vector<int>& nums) {
    int maxV = *std::max_element(nums.begin(), nums.end());
    std::vector<int> points(maxV + 1, 0);
    for (int x : nums) points[x] += x;  // 同じ値はまとめて取る
    int prev2 = 0, prev1 = 0;
    for (int v = 0; v <= maxV; v++) {
        // 値vを取らないか、取って隣を諦めるか(家荒らしと同じ)
        int cur = std::max(prev1, prev2 + points[v]);
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}
```

```rust
fn delete_and_earn(nums: &[i32]) -> i32 {
    let max_v = *nums.iter().max().unwrap() as usize;
    let mut points = vec![0i32; max_v + 1];
    for &x in nums {
        points[x as usize] += x; // 同じ値はまとめて取る
    }
    let (mut prev2, mut prev1) = (0, 0);
    for v in 0..=max_v {
        // 値vを取らないか、取って隣を諦めるか(家荒らしと同じ)
        let cur = prev1.max(prev2 + points[v]);
        prev2 = prev1;
        prev1 = cur;
    }
    prev1
}
```

```csharp
static int DeleteAndEarn(int[] nums)
{
    int maxV = 0;
    foreach (int x in nums) maxV = Math.Max(maxV, x);
    var points = new int[maxV + 1];
    foreach (int x in nums) points[x] += x; // 同じ値はまとめて取る
    int prev2 = 0, prev1 = 0;
    for (int v = 0; v <= maxV; v++)
    {
        // 値vを取らないか、取って隣を諦めるか(家荒らしと同じ)
        int cur = Math.Max(prev1, prev2 + points[v]);
        prev2 = prev1;
        prev1 = cur;
    }
    return prev1;
}
```
