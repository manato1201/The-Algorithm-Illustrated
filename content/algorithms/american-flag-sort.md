---
name: アメリカンフラッグソート
category: ソート
subcategory: 非比較ベース
complexity: O(n×桁数)、追加メモリO(基数×桁数)(再帰スタック分を含む)
summary: MSD基数ソートを補助配列なし(in-place)で行う。バケツの境界が旗の縞のように並ぶことから名付けられた。
---

## 概要

基数ソートは通常、振り分け先の補助配列を必要とする。アメリカンフラッグソートは、上位の桁で分けるMSD方式を、補助配列なしで実行する工夫である。各バケツが占める範囲を先に数えておけば、要素同士を直接交換して正しいバケツへ送り込める。バケツの境界が縞模様のように並ぶ様子が名前の由来とされる。

## 仕組み

1. 最上位の桁について、各バケツ(0〜9)に入る個数を数える
2. 個数の累積から、各バケツの開始位置を求める。これで「どの位置がどのバケツの領地か」が決まる
3. 各バケツの領地を走査し、場違いな要素は、その要素が属するバケツの空き位置と交換する。交換で来た要素も行き先を調べ直す
4. 全バケツが自分の要素で埋まったら、各バケツの中を次の桁で再帰的に分ける

## 特性・トレードオフ

- **計算量**: O(n×桁数)で、追加メモリは1階層あたりバケツ数(基数)分、再帰の深さ(桁数)分を合わせてもO(基数×桁数)。補助配列が要る通常の基数ソートよりメモリ効率が良い
- **不安定ソート**: 交換で送り込むため、同じ値の相対順序は保たれない。安定性が要る場合は補助配列を使うMSD基数ソートを選ぶ
- **制約**: 実装例は非負整数専用。文字列にも応用でき、接頭辞が早く分かれるほど再帰が浅く済む
- **実務での立ち位置**: メモリが厳しい場面や文字列ソートの部品として知られるが、通常の用途では標準ライブラリのソートで足りることが多い

## 実装例

```python
def american_flag_sort(arr: list[int]) -> list[int]:
    # 非負整数専用。補助配列なしでMSD基数ソートを行う
    a = arr[:]
    if not a:
        return a
    divisor = 1
    while max(a) // divisor >= 10:
        divisor *= 10
    _sort(a, 0, len(a), divisor)
    return a

def _sort(a: list[int], lo: int, hi: int, divisor: int) -> None:
    if hi - lo <= 1 or divisor == 0:
        return
    counts = [0] * 10
    for i in range(lo, hi):
        counts[(a[i] // divisor) % 10] += 1
    starts = [0] * 10
    s = lo
    for b in range(10):
        starts[b] = s
        s += counts[b]
    nxt = starts[:]
    for b in range(10):
        while nxt[b] < starts[b] + counts[b]:
            d = (a[nxt[b]] // divisor) % 10
            if d == b:
                nxt[b] += 1
            else:
                a[nxt[b]], a[nxt[d]] = a[nxt[d]], a[nxt[b]]
                nxt[d] += 1
    for b in range(10):
        _sort(a, starts[b], starts[b] + counts[b], divisor // 10)
```

```typescript
function americanFlagSort(arr: number[]): number[] {
  // 非負整数専用。補助配列なしでMSD基数ソートを行う
  const a = [...arr];
  if (a.length === 0) return a;
  let divisor = 1;
  while (Math.floor(Math.max(...a) / divisor) >= 10) divisor *= 10;
  sortRange(a, 0, a.length, divisor);
  return a;
}

function sortRange(a: number[], lo: number, hi: number, divisor: number): void {
  if (hi - lo <= 1 || divisor === 0) return;
  const counts = new Array<number>(10).fill(0);
  for (let i = lo; i < hi; i++) counts[Math.floor(a[i] / divisor) % 10]++;
  const starts = new Array<number>(10).fill(0);
  let s = lo;
  for (let b = 0; b < 10; b++) {
    starts[b] = s;
    s += counts[b];
  }
  const next = [...starts];
  for (let b = 0; b < 10; b++) {
    while (next[b] < starts[b] + counts[b]) {
      const d = Math.floor(a[next[b]] / divisor) % 10;
      if (d === b) {
        next[b]++;
      } else {
        [a[next[b]], a[next[d]]] = [a[next[d]], a[next[b]]];
        next[d]++;
      }
    }
  }
  for (let b = 0; b < 10; b++) {
    sortRange(a, starts[b], starts[b] + counts[b], Math.floor(divisor / 10));
  }
}
```

```cpp
#include <algorithm>
#include <utility>
#include <vector>

void americanFlagRange(std::vector<int>& a, int lo, int hi, int divisor) {
    if (hi - lo <= 1 || divisor == 0) return;
    int counts[10] = {0};
    for (int i = lo; i < hi; i++) counts[(a[i] / divisor) % 10]++;
    int starts[10];
    int s = lo;
    for (int b = 0; b < 10; b++) {
        starts[b] = s;
        s += counts[b];
    }
    int next[10];
    for (int b = 0; b < 10; b++) next[b] = starts[b];
    for (int b = 0; b < 10; b++) {
        while (next[b] < starts[b] + counts[b]) {
            int d = (a[next[b]] / divisor) % 10;
            if (d == b) {
                next[b]++;
            } else {
                std::swap(a[next[b]], a[next[d]]);
                next[d]++;
            }
        }
    }
    for (int b = 0; b < 10; b++) {
        americanFlagRange(a, starts[b], starts[b] + counts[b], divisor / 10);
    }
}

std::vector<int> americanFlagSort(std::vector<int> arr) {
    // 非負整数専用。補助配列なしでMSD基数ソートを行う
    if (arr.empty()) return arr;
    int divisor = 1;
    int maxValue = *std::max_element(arr.begin(), arr.end());
    while (maxValue / divisor >= 10) divisor *= 10;
    americanFlagRange(arr, 0, static_cast<int>(arr.size()), divisor);
    return arr;
}
```

```rust
fn american_flag_range(a: &mut [i32], lo: usize, hi: usize, divisor: i32) {
    if hi - lo <= 1 || divisor == 0 {
        return;
    }
    let mut counts = [0usize; 10];
    for i in lo..hi {
        counts[((a[i] / divisor) % 10) as usize] += 1;
    }
    let mut starts = [0usize; 10];
    let mut s = lo;
    for b in 0..10 {
        starts[b] = s;
        s += counts[b];
    }
    let mut next = starts;
    for b in 0..10 {
        while next[b] < starts[b] + counts[b] {
            let d = ((a[next[b]] / divisor) % 10) as usize;
            if d == b {
                next[b] += 1;
            } else {
                a.swap(next[b], next[d]);
                next[d] += 1;
            }
        }
    }
    for b in 0..10 {
        american_flag_range(a, starts[b], starts[b] + counts[b], divisor / 10);
    }
}

fn american_flag_sort(arr: &[i32]) -> Vec<i32> {
    // 非負整数専用。補助配列なしでMSD基数ソートを行う
    let mut result = arr.to_vec();
    if result.is_empty() {
        return result;
    }
    let max_value = *result.iter().max().unwrap();
    let mut divisor = 1;
    while max_value / divisor >= 10 {
        divisor *= 10;
    }
    let n = result.len();
    american_flag_range(&mut result, 0, n, divisor);
    result
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static void AmericanFlagRange(int[] a, int lo, int hi, int divisor)
{
    if (hi - lo <= 1 || divisor == 0) return;
    var counts = new int[10];
    for (int i = lo; i < hi; i++) counts[a[i] / divisor % 10]++;
    var starts = new int[10];
    int s = lo;
    for (int b = 0; b < 10; b++)
    {
        starts[b] = s;
        s += counts[b];
    }
    var next = (int[])starts.Clone();
    for (int b = 0; b < 10; b++)
    {
        while (next[b] < starts[b] + counts[b])
        {
            int d = a[next[b]] / divisor % 10;
            if (d == b)
            {
                next[b]++;
            }
            else
            {
                (a[next[b]], a[next[d]]) = (a[next[d]], a[next[b]]);
                next[d]++;
            }
        }
    }
    for (int b = 0; b < 10; b++)
    {
        AmericanFlagRange(a, starts[b], starts[b] + counts[b], divisor / 10);
    }
}

static int[] AmericanFlagSort(int[] arr)
{
    // 非負整数専用。補助配列なしでMSD基数ソートを行う
    var result = (int[])arr.Clone();
    if (result.Length == 0) return result;
    int divisor = 1;
    int maxValue = result.Max();
    while (maxValue / divisor >= 10) divisor *= 10;
    AmericanFlagRange(result, 0, result.Length, divisor);
    return result;
}
```
