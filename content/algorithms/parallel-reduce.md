---
name: 並列リデュース(Parallel Reduce)
category: 並行処理・並列アルゴリズム
subcategory: 並列計算パターン
complexity: O(n/p + log p)(n=要素数、p=プロセッサ数。結合律を満たす演算の場合)
summary: 結合律を満たす二項演算(加算・最大値など)であれば、要素を各プロセッサへ分割して局所的に集約し、その部分結果どうしを木構造に統合していくことで、逐次O(n)の畳み込みをO(n/p + log p)へ高速化できる並列計算パターン。
---

## 概要

合計・最大値・論理積のような「結合律を満たす二項演算」による畳み込み(リデュース)は、演算の順序を自由に入れ替えられるという性質から、並列化が非常に自然に行える。並列リデュースは、要素の集合を複数のプロセッサに分割し、各プロセッサが担当分をローカルに逐次リデュースした後、得られた部分結果どうしを木構造(トーナメント方式)で段階的に統合していく。この2段階構造(ローカル集約+木構造統合)により、逐次だとO(n)かかる処理をO(n/p + log p)まで短縮できる。[parallel-prefix-sum](/algorithms/parallel-prefix-sum)が「途中経過の累積結果すべて」を保持するのに対し、並列リデュースは「最終結果1つだけ」を求める点が異なり、その分だけ単純で高速である。

## 仕組み

1. n個の要素をp個のプロセッサに(できるだけ均等に)分割する
2. 各プロセッサは自分が担当する区間を逐次的にリデュース(畳み込み)し、1つの部分結果を得る(このステップがO(n/p))
3. p個の部分結果を、木構造(トーナメント)で段階的にペアごとに統合していく——1段階ごとに統合が必要な要素数が半分になるため、この統合フェーズはO(log p)段階で完了する
4. 最終的に1つの結果に統合されたら、それが全体のリデュース結果である
5. 演算が結合律を満たしてさえいれば(可換律は不要)、どの順序でペアを組んでも結果は変わらない

## 特性・トレードオフ

- **計算量**: `O(n/p + log p)`(ローカル集約がn/p、木構造統合がlog p段階)。逐次のO(n)に対し、pが十分大きければ大幅な高速化が得られる
- **適用条件**: 演算が結合律(`(a op b) op c = a op (b op c)`)を満たすことが必須である。可換律(順序を入れ替えられる)は必須ではないが、満たしていれば分割方法の自由度が上がる
- **[フォーク・ジョインモデル](/algorithms/fork-join-model)との関係**: 木構造での統合はフォーク・ジョインモデルの再帰的な分割・統合構造そのものであり、並列リデュースはフォーク・ジョインパターンの典型的な応用例の1つと見なせる
- **[parallel-prefix-sum](/algorithms/parallel-prefix-sum)との違い**: プレフィックスサムは各位置までの累積結果すべてを必要とするため2フェーズ(アップスイープ・ダウンスイープ)が必要だが、最終結果だけでよいリデュースは木構造の統合(アップスイープに相当する部分)だけで完結する、より単純な問題である
- **使いどころ**: [MapReduce](/algorithms/mapreduce)のreduceフェーズの局所的な実装、GPUプログラミングにおけるウォープ内リダクション、大規模データの集約統計(合計・最大値・平均)の並列計算

## 実装例

```python
from concurrent.futures import ThreadPoolExecutor
import operator
from functools import reduce


def parallel_reduce(data: list[int], op=operator.add, num_workers: int = 4) -> int:
    if not data:
        raise ValueError("空のリストはリデュースできない")
    chunk_size = max(1, len(data) // num_workers)
    chunks = [data[i : i + chunk_size] for i in range(0, len(data), chunk_size)]

    with ThreadPoolExecutor(max_workers=num_workers) as executor:
        # 1段階目: 各プロセッサがローカルにチャンクを逐次リデュース
        partials = list(executor.map(lambda c: reduce(op, c), chunks))

    # 2段階目: 部分結果を木構造(トーナメント)で段階的に統合
    while len(partials) > 1:
        next_level = []
        for i in range(0, len(partials), 2):
            if i + 1 < len(partials):
                next_level.append(op(partials[i], partials[i + 1]))
            else:
                next_level.append(partials[i])
        partials = next_level
    return partials[0]
```

```typescript
type BinaryOp<T> = (a: T, b: T) => T;

async function parallelReduce<T>(data: T[], op: BinaryOp<T>, numWorkers = 4): Promise<T> {
  if (data.length === 0) throw new Error("空の配列はリデュースできない");
  const chunkSize = Math.max(1, Math.ceil(data.length / numWorkers));
  const chunks: T[][] = [];
  for (let i = 0; i < data.length; i += chunkSize) {
    chunks.push(data.slice(i, i + chunkSize));
  }

  // 1段階目: 各チャンクを「並列に」ローカルリデュース(Promise.allで模擬)
  let partials = await Promise.all(chunks.map((chunk) => Promise.resolve(chunk.reduce(op))));

  // 2段階目: 部分結果を木構造(トーナメント)で段階的に統合
  while (partials.length > 1) {
    const nextLevel: T[] = [];
    for (let i = 0; i < partials.length; i += 2) {
      nextLevel.push(i + 1 < partials.length ? op(partials[i], partials[i + 1]) : partials[i]);
    }
    partials = nextLevel;
  }
  return partials[0];
}
```

```cpp
#include <algorithm>
#include <future>
#include <stdexcept>
#include <vector>

// 結合律を満たす二項演算 op で data を並列に畳み込む
template <typename T, typename Op>
T parallel_reduce(const std::vector<T>& data, Op op, int num_workers = 4) {
    if (data.empty()) throw std::invalid_argument("空のリストはリデュースできない");
    std::size_t chunk_size =
        std::max<std::size_t>(1, data.size() / static_cast<std::size_t>(num_workers));

    // 1段階目: 各プロセッサがローカルにチャンクを逐次リデュース
    std::vector<std::future<T>> futures;
    for (std::size_t i = 0; i < data.size(); i += chunk_size) {
        std::size_t end = std::min(data.size(), i + chunk_size);
        futures.push_back(std::async(std::launch::async, [&data, &op, i, end] {
            T acc = data[i];
            for (std::size_t j = i + 1; j < end; ++j) acc = op(acc, data[j]);
            return acc;
        }));
    }
    std::vector<T> partials;
    for (auto& f : futures) partials.push_back(f.get());  // チャンクの順序を保つ

    // 2段階目: 部分結果を木構造(トーナメント)で段階的に統合
    while (partials.size() > 1) {
        std::vector<T> next_level;
        for (std::size_t i = 0; i < partials.size(); i += 2) {
            if (i + 1 < partials.size())
                next_level.push_back(op(partials[i], partials[i + 1]));
            else
                next_level.push_back(partials[i]);
        }
        partials = next_level;
    }
    return partials[0];
}
```

```rust
// 結合律を満たす二項演算 op で data を並列に畳み込む
fn parallel_reduce<T, F>(data: &[T], op: F, num_workers: usize) -> T
where
    T: Clone + Send + Sync,
    F: Fn(T, T) -> T + Sync,
{
    assert!(!data.is_empty(), "空のリストはリデュースできない");
    let chunk_size = std::cmp::max(1, data.len() / num_workers);
    let chunks: Vec<&[T]> = data.chunks(chunk_size).collect();

    // 1段階目: 各プロセッサがローカルにチャンクを逐次リデュース
    let mut partials: Vec<T> = std::thread::scope(|scope| {
        let handles: Vec<_> = chunks
            .iter()
            .map(|chunk| {
                let op = &op;
                scope.spawn(move || {
                    let mut acc = chunk[0].clone();
                    for item in &chunk[1..] {
                        acc = op(acc, item.clone());
                    }
                    acc
                })
            })
            .collect();
        // チャンクの順序を保って集める
        handles.into_iter().map(|h| h.join().unwrap()).collect()
    });

    // 2段階目: 部分結果を木構造(トーナメント)で段階的に統合
    while partials.len() > 1 {
        let mut next_level = Vec::new();
        let mut i = 0;
        while i < partials.len() {
            if i + 1 < partials.len() {
                next_level.push(op(partials[i].clone(), partials[i + 1].clone()));
            } else {
                next_level.push(partials[i].clone());
            }
            i += 2;
        }
        partials = next_level;
    }
    partials.into_iter().next().unwrap()
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

// 結合律を満たす二項演算 op で data を並列に畳み込む
static T ParallelReduce<T>(IList<T> data, Func<T, T, T> op, int numWorkers = 4)
{
    if (data.Count == 0) throw new ArgumentException("空のリストはリデュースできない");
    int chunkSize = Math.Max(1, data.Count / numWorkers);
    var chunks = new List<(int start, int end)>();
    for (int i = 0; i < data.Count; i += chunkSize)
        chunks.Add((i, Math.Min(data.Count, i + chunkSize)));

    // 1段階目: 各プロセッサがローカルにチャンクを逐次リデュース
    var tasks = new Task<T>[chunks.Count];
    for (int c = 0; c < chunks.Count; c++)
    {
        var (start, end) = chunks[c];
        tasks[c] = Task.Run(() =>
        {
            T acc = data[start];
            for (int j = start + 1; j < end; j++) acc = op(acc, data[j]);
            return acc;
        });
    }
    var partials = new List<T>(Task.WhenAll(tasks).Result); // チャンクの順序を保つ

    // 2段階目: 部分結果を木構造(トーナメント)で段階的に統合
    while (partials.Count > 1)
    {
        var nextLevel = new List<T>();
        for (int i = 0; i < partials.Count; i += 2)
            nextLevel.Add(i + 1 < partials.Count ? op(partials[i], partials[i + 1]) : partials[i]);
        partials = nextLevel;
    }
    return partials[0];
}
```
