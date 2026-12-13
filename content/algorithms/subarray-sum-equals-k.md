---
name: 和がKになる部分配列の数
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n)時間、O(n)追加メモリ
summary: 連続部分配列の和がKになる個数を、累積和とハッシュ表で数える。負の値があっても使える。
---

## 概要

連続部分配列のうち、和がちょうどKになるものの個数を数える問題である。全区間を列挙するとO(n²)かかる。区間の和は累積和の差で表せるため、「現在の累積和からKを引いた値が過去に何回現れたか」をハッシュ表で数えればO(n)で済む。負の値があると窓の伸縮では数えられないため、この方法が定番になる。

## 仕組み

1. 累積和 prefix を考える。区間 [l, r) の和は prefix[r] - prefix[l]
2. 右端 r を左から順に進め、現在の累積和を cur とする
3. 和がKになるには prefix[l] = cur - K であればよい。その値が過去に現れた回数をハッシュ表で引いて、答えに加える
4. 現在の cur をハッシュ表に記録してから次へ進む。最初に「累積和0が1回」あるものとして初期化すると、先頭から始まる区間も数えられる

## 特性・トレードオフ

- **計算量**: ハッシュ表の操作が平均O(1)である前提でO(n)時間、ハッシュ表にO(n)メモリ。個数は最大でO(n²)になるため、固定幅整数の言語では累積和と答えの桁あふれに注意する
- **順序の注意**: 「数えてから記録する」順序を守ること。先に記録すると、長さ0の空区間まで数えてしまう場合がある
- **変種**: 「和がKになる最長の部分配列」では、累積和の初出位置を記録する形に変える。「和がKの倍数」では剰余をキーにする
- **よくある誤解**: 全要素が正なら尺取り法(2ポインタ)でも数えられるが、負の値があると窓を伸ばす・縮めるの単調性が崩れるため使えない

## 実装例

```python
def subarray_sum_equals_k(arr: list[int], k: int) -> int:
    counts = {0: 1}  # 累積和の値 -> 出現回数
    cur = 0
    total = 0
    for v in arr:
        cur += v
        # prefix[l] = cur - k となる左端の個数を加える
        total += counts.get(cur - k, 0)
        counts[cur] = counts.get(cur, 0) + 1
    return total
```

```typescript
function subarraySumEqualsK(arr: number[], k: number): number {
  const counts = new Map<number, number>([[0, 1]]); // 累積和の値 -> 出現回数
  let cur = 0;
  let total = 0;
  for (const v of arr) {
    cur += v;
    // prefix[l] = cur - k となる左端の個数を加える
    total += counts.get(cur - k) ?? 0;
    counts.set(cur, (counts.get(cur) ?? 0) + 1);
  }
  return total;
}
```

```cpp
#include <unordered_map>
#include <vector>

int subarraySumEqualsK(const std::vector<int>& arr, int k) {
    std::unordered_map<int, int> counts;  // 累積和の値 -> 出現回数
    counts[0] = 1;
    int cur = 0;
    int total = 0;
    for (int v : arr) {
        cur += v;
        // prefix[l] = cur - k となる左端の個数を加える
        auto it = counts.find(cur - k);
        if (it != counts.end()) total += it->second;
        counts[cur]++;
    }
    return total;
}
```

```rust
use std::collections::HashMap;

fn subarray_sum_equals_k(arr: &[i32], k: i32) -> i32 {
    let mut counts: HashMap<i32, i32> = HashMap::new(); // 累積和の値 -> 出現回数
    counts.insert(0, 1);
    let mut cur = 0;
    let mut total = 0;
    for &v in arr {
        cur += v;
        // prefix[l] = cur - k となる左端の個数を加える
        total += counts.get(&(cur - k)).copied().unwrap_or(0);
        *counts.entry(cur).or_insert(0) += 1;
    }
    total
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static int SubarraySumEqualsK(int[] arr, int k)
{
    var counts = new Dictionary<int, int> { [0] = 1 }; // 累積和の値 -> 出現回数
    int cur = 0;
    int total = 0;
    foreach (int v in arr)
    {
        cur += v;
        // prefix[l] = cur - k となる左端の個数を加える
        if (counts.TryGetValue(cur - k, out int hit)) total += hit;
        counts[cur] = counts.GetValueOrDefault(cur) + 1;
    }
    return total;
}
```
