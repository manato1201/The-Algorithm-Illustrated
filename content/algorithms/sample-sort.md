---
name: サンプルソート
category: ソート
subcategory: 比較ベース
complexity: 平均O(n log n)(バケツ内ソート込み)、並列化で高速化可能
summary: 標本から分割値を決めてバケツに分け、バケツごとに並べる。並列ソートの基本形として知られる。
---

## 概要

大きなデータを複数のプロセッサで並列に並べたいとき、値の範囲で担当を分けられれば、各担当は独立に作業できる。問題は、値の分布が分からないと担当ごとの量が偏ることである。サンプルソートは、まず一部を標本として抜き出して分布を推定し、バケツの大きさが揃うような分割値(スプリッタ)を決めることで、この偏りを抑える。

## 仕組み

1. 入力から標本を抜き出して並べ替え、その分位点から分割値を決める(実装例では等間隔に抜き、標本はおよそバケツ数の2倍。ただし等間隔抽出は入力に周期性があると偏るため、通常はランダム抽出が使われる)
2. 全要素を、分割値で区切られた値の範囲ごとのバケツへ振り分ける
3. 各バケツの内部を通常のソートで並べる。並列環境ではバケツごとに別プロセッサへ任せる
4. バケツを順に連結する。バケツ同士は値の範囲が重ならないので、これで全体が整列している

## 特性・トレードオフ

- **計算量**: バケツが均等に分かれれば、全体はO(n log n)で、並列化によりバケツ内ソートの分だけ短縮できる
- **偏りのリスク**: 標本が分布を代表していないと、1つのバケツに集中して並列化の効果が消える。標本を多めに取る(オーバーサンプリング)ほど偏りは減るが、標本自体のソートが重くなる
- **安定性**: 振り分けとバケツ内ソートの両方が安定なら全体も安定になる。実装例の振り分けは安定だが、バケツ内は各言語の標準ソート任せで、安定なのはPython・TypeScript・Rustの版だけ(C++のstd::sortとC#のList.Sortは不安定)
- **実務での立ち位置**: 分散処理やGPUソートなど、並列・分散環境でのソートの基本形として使われる

## 実装例

```python
def sample_sort(arr: list[int], num_buckets: int = 4) -> list[int]:
    n = len(arr)
    if n <= 1:
        return arr[:]
    # 標本を等間隔に抜き、その分位点から分割値を決める
    step = max(1, n // (num_buckets * 2))
    sample = sorted(arr[::step])
    splitters = [
        sample[b * len(sample) // num_buckets] for b in range(1, num_buckets)
    ]
    buckets: list[list[int]] = [[] for _ in range(num_buckets)]
    for v in arr:
        b = 0
        while b < len(splitters) and v > splitters[b]:
            b += 1
        buckets[b].append(v)
    result: list[int] = []
    for bucket in buckets:
        result.extend(sorted(bucket))
    return result
```

```typescript
function sampleSort(arr: number[], numBuckets = 4): number[] {
  const n = arr.length;
  if (n <= 1) return [...arr];
  // 標本を等間隔に抜き、その分位点から分割値を決める
  const step = Math.max(1, Math.floor(n / (numBuckets * 2)));
  const sample: number[] = [];
  for (let i = 0; i < n; i += step) sample.push(arr[i]);
  sample.sort((x, y) => x - y);
  const splitters: number[] = [];
  for (let b = 1; b < numBuckets; b++) {
    splitters.push(sample[Math.floor((b * sample.length) / numBuckets)]);
  }
  const buckets: number[][] = Array.from({ length: numBuckets }, () => []);
  for (const v of arr) {
    let b = 0;
    while (b < splitters.length && v > splitters[b]) b++;
    buckets[b].push(v);
  }
  const result: number[] = [];
  for (const bucket of buckets) {
    bucket.sort((x, y) => x - y);
    result.push(...bucket);
  }
  return result;
}
```

```cpp
#include <algorithm>
#include <vector>

std::vector<int> sampleSort(const std::vector<int>& arr, int numBuckets = 4) {
    int n = static_cast<int>(arr.size());
    if (n <= 1) return arr;
    // 標本を等間隔に抜き、その分位点から分割値を決める
    int step = std::max(1, n / (numBuckets * 2));
    std::vector<int> sample;
    for (int i = 0; i < n; i += step) sample.push_back(arr[i]);
    std::sort(sample.begin(), sample.end());
    std::vector<int> splitters;
    for (int b = 1; b < numBuckets; b++) {
        splitters.push_back(sample[b * static_cast<int>(sample.size()) / numBuckets]);
    }
    std::vector<std::vector<int>> buckets(numBuckets);
    for (int v : arr) {
        int b = 0;
        while (b < static_cast<int>(splitters.size()) && v > splitters[b]) b++;
        buckets[b].push_back(v);
    }
    std::vector<int> result;
    for (auto& bucket : buckets) {
        std::sort(bucket.begin(), bucket.end());
        result.insert(result.end(), bucket.begin(), bucket.end());
    }
    return result;
}
```

```rust
fn sample_sort(arr: &[i32], num_buckets: usize) -> Vec<i32> {
    let n = arr.len();
    if n <= 1 {
        return arr.to_vec();
    }
    // 標本を等間隔に抜き、その分位点から分割値を決める
    let step = (n / (num_buckets * 2)).max(1);
    let mut sample: Vec<i32> = (0..n).step_by(step).map(|i| arr[i]).collect();
    sample.sort();
    let splitters: Vec<i32> = (1..num_buckets)
        .map(|b| sample[b * sample.len() / num_buckets])
        .collect();
    let mut buckets: Vec<Vec<i32>> = vec![Vec::new(); num_buckets];
    for &v in arr {
        let mut b = 0;
        while b < splitters.len() && v > splitters[b] {
            b += 1;
        }
        buckets[b].push(v);
    }
    let mut result = Vec::new();
    for bucket in &mut buckets {
        bucket.sort();
        result.extend_from_slice(bucket);
    }
    result
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static int[] SampleSort(int[] arr, int numBuckets = 4)
{
    int n = arr.Length;
    if (n <= 1) return (int[])arr.Clone();
    // 標本を等間隔に抜き、その分位点から分割値を決める
    int step = Math.Max(1, n / (numBuckets * 2));
    var sample = new List<int>();
    for (int i = 0; i < n; i += step) sample.Add(arr[i]);
    sample.Sort();
    var splitters = new List<int>();
    for (int b = 1; b < numBuckets; b++)
    {
        splitters.Add(sample[b * sample.Count / numBuckets]);
    }
    var buckets = new List<int>[numBuckets];
    for (int b = 0; b < numBuckets; b++) buckets[b] = new List<int>();
    foreach (int v in arr)
    {
        int b = 0;
        while (b < splitters.Count && v > splitters[b]) b++;
        buckets[b].Add(v);
    }
    var result = new List<int>();
    foreach (var bucket in buckets)
    {
        bucket.Sort();
        result.AddRange(bucket);
    }
    return result.ToArray();
}
```
