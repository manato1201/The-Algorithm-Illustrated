---
name: MSD基数ソート
category: ソート
subcategory: 非比較ベース
complexity: O(n×桁数)、追加メモリO(n)
summary: 最上位の桁から数えて振り分け、バケツごとに再帰する基数ソート。途中で確定した要素は残りの桁を見ずに済む。
---

## 概要

基数ソートには、下位の桁から全体を繰り返し並べ直すLSD方式と、上位の桁から分けてバケツごとに再帰するMSD(Most Significant Digit)方式がある。MSD方式は、辞書式に並べる文字列ソートの発想そのもので、最初の文字で分かれてしまえば残りの文字を見る必要がない。接頭辞の短い段階で決着がつくデータほど速くなる。

## 仕組み

1. 最上位の桁について各バケツの個数を数え、補助配列への書き込み位置を求める
2. 要素を順に補助配列へ散らす(安定に散らすため、同じ桁の要素の順序は保たれる)
3. 補助配列を元の位置へ戻す。この時点で最上位の桁の順序は確定している
4. 各バケツの中だけを、次の桁で再帰的に分ける。要素が1個のバケツはそこで確定する

## 特性・トレードオフ

- **計算量**: 最悪O(n×桁数)だが、バケツが細分化されて1個になれば残りの桁を省略できるため、実データではそれより速いことが多い
- **安定ソート**: 補助配列へ安定に散らすため、同じ値の順序は保たれる
- **追加メモリ**: 補助配列O(n)が必要(再帰スタック分は別)。メモリを節約したい場合はin-place版のアメリカンフラッグソートがある
- **向き不向き**: 文字列や固定長キーの整列に向く。値の桁数がばらつく整数では、桁数を揃える前処理(最大値の確認)が必要になる

## 実装例

```python
def msd_radix_sort(arr: list[int]) -> list[int]:
    # 非負整数専用。最上位の桁から分けて再帰する
    a = arr[:]
    if not a:
        return a
    divisor = 1
    while max(a) // divisor >= 10:
        divisor *= 10
    aux = [0] * len(a)
    _sort(a, aux, 0, len(a), divisor)
    return a

def _sort(a: list[int], aux: list[int], lo: int, hi: int, divisor: int) -> None:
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
    for i in range(lo, hi):  # 補助配列へ安定に散らす
        d = (a[i] // divisor) % 10
        aux[nxt[d]] = a[i]
        nxt[d] += 1
    for i in range(lo, hi):
        a[i] = aux[i]
    for b in range(10):
        _sort(a, aux, starts[b], starts[b] + counts[b], divisor // 10)
```

```typescript
function msdRadixSort(arr: number[]): number[] {
  // 非負整数専用。最上位の桁から分けて再帰する
  const a = [...arr];
  if (a.length === 0) return a;
  let divisor = 1;
  while (Math.floor(Math.max(...a) / divisor) >= 10) divisor *= 10;
  const aux = new Array<number>(a.length).fill(0);
  sortRange(a, aux, 0, a.length, divisor);
  return a;
}

function sortRange(
  a: number[],
  aux: number[],
  lo: number,
  hi: number,
  divisor: number,
): void {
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
  for (let i = lo; i < hi; i++) {
    // 補助配列へ安定に散らす
    const d = Math.floor(a[i] / divisor) % 10;
    aux[next[d]++] = a[i];
  }
  for (let i = lo; i < hi; i++) a[i] = aux[i];
  for (let b = 0; b < 10; b++) {
    sortRange(a, aux, starts[b], starts[b] + counts[b], Math.floor(divisor / 10));
  }
}
```

```cpp
#include <algorithm>
#include <vector>

void msdRange(std::vector<int>& a, std::vector<int>& aux, int lo, int hi, int divisor) {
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
    for (int i = lo; i < hi; i++) {  // 補助配列へ安定に散らす
        int d = (a[i] / divisor) % 10;
        aux[next[d]++] = a[i];
    }
    for (int i = lo; i < hi; i++) a[i] = aux[i];
    for (int b = 0; b < 10; b++) {
        msdRange(a, aux, starts[b], starts[b] + counts[b], divisor / 10);
    }
}

std::vector<int> msdRadixSort(std::vector<int> arr) {
    // 非負整数専用。最上位の桁から分けて再帰する
    if (arr.empty()) return arr;
    int divisor = 1;
    int maxValue = *std::max_element(arr.begin(), arr.end());
    while (maxValue / divisor >= 10) divisor *= 10;
    std::vector<int> aux(arr.size());
    msdRange(arr, aux, 0, static_cast<int>(arr.size()), divisor);
    return arr;
}
```

```rust
fn msd_range(a: &mut [i32], aux: &mut [i32], lo: usize, hi: usize, divisor: i32) {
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
    for i in lo..hi {
        // 補助配列へ安定に散らす
        let d = ((a[i] / divisor) % 10) as usize;
        aux[next[d]] = a[i];
        next[d] += 1;
    }
    for i in lo..hi {
        a[i] = aux[i];
    }
    for b in 0..10 {
        msd_range(a, aux, starts[b], starts[b] + counts[b], divisor / 10);
    }
}

fn msd_radix_sort(arr: &[i32]) -> Vec<i32> {
    // 非負整数専用。最上位の桁から分けて再帰する
    let mut result = arr.to_vec();
    if result.is_empty() {
        return result;
    }
    let max_value = *result.iter().max().unwrap();
    let mut divisor = 1;
    while max_value / divisor >= 10 {
        divisor *= 10;
    }
    let mut aux = vec![0; result.len()];
    let n = result.len();
    msd_range(&mut result, &mut aux, 0, n, divisor);
    result
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static void MsdRange(int[] a, int[] aux, int lo, int hi, int divisor)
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
    for (int i = lo; i < hi; i++) // 補助配列へ安定に散らす
    {
        int d = a[i] / divisor % 10;
        aux[next[d]++] = a[i];
    }
    for (int i = lo; i < hi; i++) a[i] = aux[i];
    for (int b = 0; b < 10; b++)
    {
        MsdRange(a, aux, starts[b], starts[b] + counts[b], divisor / 10);
    }
}

static int[] MsdRadixSort(int[] arr)
{
    // 非負整数専用。最上位の桁から分けて再帰する
    var result = (int[])arr.Clone();
    if (result.Length == 0) return result;
    int divisor = 1;
    int maxValue = result.Max();
    while (maxValue / divisor >= 10) divisor *= 10;
    var aux = new int[result.Length];
    MsdRange(result, aux, 0, result.Length, divisor);
    return result;
}
```
