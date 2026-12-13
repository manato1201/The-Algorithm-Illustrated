---
name: ビーズソート(重力ソート)
category: ソート
subcategory: 非比較ベース
complexity: 実装例はO(n+値の合計)(最悪O(n×最大値))、物理的には珠が同時に落ちる
summary: そろばんの珠が重力で落ちる様子そのものが整列になる。非負整数専用で、最大値に比例する手間がかかる。
---

## 概要

各要素の値の分だけ珠を串に通し、串を横に倒して重力で珠を落とすと、列ごとの珠の数が小さい順に並ぶ、という物理現象をそのままアルゴリズムにしたものである。「計算を物理に任せれば一瞬で終わるのではないか」という思考実験として知られ、重力ソートとも呼ばれる。実際に計算機で再現する場合は、段ごとに珠の数を数える形になる。

## 仕組み

1. 入力は非負整数とする。各値vは「その列に珠がv個ある」ことを表す
2. 下から1段目、2段目、…と数える。k段目には「値がk以上の列」の数だけ珠がある
3. その段の珠は右側の列から詰まっていく(重力で落ちた珠は隙間なく寄る)
4. 最大値の段まで数え終わると、各列の珠の数が昇順に並んでいる

## 特性・トレードオフ

- **計算量**: 実装例は段ごとに「その段に珠が入る列」をすべて走査するため、内側の反復回数は値の合計に等しく、最悪O(n×最大値)になる(数え上げ配列の確保もO(最大値))。段ごとの個数だけから列の高さを累積で組み立て直せばO(n+最大値)にできるが、いずれにせよ比較ソートのO(n log n)に勝てるのは値域が狭い場合だけである
- **制約**: 負の数は扱えない(下駄を履かせてずらせば可能だが、値域は広がる)。同じ値同士の区別も付かないため、付随データを持つレコードの整列には向かない
- **安定性**: 値そのものしか保持しないので、安定・不安定の区別が意味を持たない
- **実務での立ち位置**: 実用ではなく、計算モデルや並列性の教材として紹介されることが多い。段ごとの数え上げは、数え上げソート(カウンティングソート)の考え方に近い

## 使うときの注意

実装例の内側ループは珠の総数(値の合計)だけ回るため、値が大きい入力では極端に遅くなる。段ごとの個数の累積から各列の高さを直接組み立てる方法ならO(n+最大値)で済むが、いずれにせよ値域が狭い場合にしか意味がない。

## 実装例

```python
def bead_sort(arr: list[int]) -> list[int]:
    # 非負整数専用。k段目の珠の数 = 値がk以上の要素数
    if not arr:
        return []
    max_value = max(arr)
    counts = [0] * (max_value + 1)
    for v in arr:
        counts[v] += 1
    # 各段の珠が右側から詰まる様子を、列の高さとして組み立てる
    result = [0] * len(arr)
    beads_at_least = 0  # 値が現在の段以上の要素数
    for level in range(max_value, 0, -1):
        beads_at_least += counts[level]
        # この段の珠は右側 beads_at_least 列に入る
        for i in range(len(arr) - beads_at_least, len(arr)):
            result[i] += 1
    return result
```

```typescript
function beadSort(arr: number[]): number[] {
  // 非負整数専用。k段目の珠の数 = 値がk以上の要素数
  if (arr.length === 0) return [];
  const maxValue = Math.max(...arr);
  const counts = new Array<number>(maxValue + 1).fill(0);
  for (const v of arr) counts[v]++;
  const result = new Array<number>(arr.length).fill(0);
  let beadsAtLeast = 0; // 値が現在の段以上の要素数
  for (let level = maxValue; level >= 1; level--) {
    beadsAtLeast += counts[level];
    // この段の珠は右側 beadsAtLeast 列に入る
    for (let i = arr.length - beadsAtLeast; i < arr.length; i++) result[i]++;
  }
  return result;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> beadSort(const std::vector<int>& arr) {
    // 非負整数専用。k段目の珠の数 = 値がk以上の要素数
    if (arr.empty()) return {};
    int maxValue = *std::max_element(arr.begin(), arr.end());
    std::vector<int> counts(maxValue + 1, 0);
    for (int v : arr) counts[v]++;
    std::vector<int> result(arr.size(), 0);
    int beadsAtLeast = 0;  // 値が現在の段以上の要素数
    for (int level = maxValue; level >= 1; level--) {
        beadsAtLeast += counts[level];
        // この段の珠は右側 beadsAtLeast 列に入る
        for (size_t i = arr.size() - beadsAtLeast; i < arr.size(); i++) result[i]++;
    }
    return result;
}
```

```rust
fn bead_sort(arr: &[i32]) -> Vec<i32> {
    // 非負整数専用。k段目の珠の数 = 値がk以上の要素数
    if arr.is_empty() {
        return Vec::new();
    }
    let max_value = *arr.iter().max().unwrap() as usize;
    let mut counts = vec![0usize; max_value + 1];
    for &v in arr {
        counts[v as usize] += 1;
    }
    let mut result = vec![0i32; arr.len()];
    let mut beads_at_least = 0usize; // 値が現在の段以上の要素数
    for level in (1..=max_value).rev() {
        beads_at_least += counts[level];
        // この段の珠は右側 beads_at_least 列に入る
        for i in (arr.len() - beads_at_least)..arr.len() {
            result[i] += 1;
        }
    }
    result
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static int[] BeadSort(int[] arr)
{
    // 非負整数専用。k段目の珠の数 = 値がk以上の要素数
    if (arr.Length == 0) return Array.Empty<int>();
    int maxValue = arr.Max();
    var counts = new int[maxValue + 1];
    foreach (int v in arr) counts[v]++;
    var result = new int[arr.Length];
    int beadsAtLeast = 0; // 値が現在の段以上の要素数
    for (int level = maxValue; level >= 1; level--)
    {
        beadsAtLeast += counts[level];
        // この段の珠は右側 beadsAtLeast 列に入る
        for (int i = arr.Length - beadsAtLeast; i < arr.Length; i++) result[i]++;
    }
    return result;
}
```
