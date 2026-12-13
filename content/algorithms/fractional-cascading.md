---
name: フラクショナルカスケーディング(Fractional Cascading)
category: 探索
subcategory: 配列探索
complexity: O(log n + k)(k個のリストへのクエリ、前処理O(n))
summary: 複数のソート済みリストに同じ値を横断的に二分探索する際、各リストで探索をやり直す無駄を「橋渡し」構造で消し、初回だけO(log n)、以降O(1)で辿れるようにする手法。
---

## 概要

「同じキーで、複数のソート済みリストそれぞれに対して二分探索したい」という場面は計算幾何やデータベースのクエリ処理で頻繁に現れる。愚直にやればk個のリストそれぞれにO(log n)の二分探索をかけてO(k log n)かかる。1986年にBernard Chazelle と Leonidas Guibasが発表したフラクショナルカスケーディングは、隣接するリスト同士を「橋渡し」する補助データを事前に埋め込んでおくことで、**最初のリストだけO(log n)で探索し、残りのリストはO(1)でほぼ直接ジャンプできる**ようにする。結果として全体の探索がO(log n + k)まで縮む。

## 仕組み

1. d個のソート済みリスト L₁, L₂, ..., L_d が与えられる(典型的にはグラフの隣接リストや幾何構造のスライスなど)
2. リストを後ろから前へ処理し、各リストに「次のリストの要素を間引いて挿入した」拡張版リスト L'ᵢ を構築する(例えば L'_{i+1} の要素を2個に1個の割合でL'ᵢに混ぜ込む)
3. 各要素に「自分がどのリストの何番目の要素に対応するか」というポインタ(ブリッジ)を張っておく
4. クエリ時は、まず最初の拡張リスト L'₁ に対してのみ通常の二分探索(O(log n))を行い、目的の値の直近の位置を見つける
5. 以降は、見つかった位置からブリッジポインタを辿るだけで次のリストの対応位置がO(1)で分かる(間引かれた要素が「道しるべ」として機能するため、局所的な線形走査で済む)
6. 全リストを辿り終えるまで4〜5を繰り返し、各リストでの該当位置(または最も近い位置)をまとめて返す

## 特性・トレードオフ

- **計算量**: k個のリスト全体へのクエリがO(log n + k)。愚直な「リストごとに二分探索」のO(k log n)と比べ、kが大きいほど効果が顕著になる。前処理(拡張リストとブリッジの構築)はO(n)(全リストの要素数の合計)
- **空間コストは定数倍**: 各リストに次のリストから間引いた要素を混ぜ込むため、全体のサイズは元のΣ|Lᵢ|の高々2倍程度に収まる
- **静的構造が前提**: 古典的なフラクショナルカスケーディングは構築後の更新(挿入・削除)を苦手とする。動的版の研究もあるが更新コストが増える
- **計算幾何での主要な用途**: 平面走査(スイープライン)アルゴリズムで「複数のスラブ(帯)それぞれに対して同じx座標の走査線と交差する図形を探す」ようなクエリを高速化する際の定番テクニック
- **使いどころ**: 計算幾何の多層探索構造(layered range tree)、グラフの隣接リスト群に対する反復的な二分探索、データベースの複数インデックスを跨いだ範囲クエリの最適化

## 実装例

```python
from bisect import bisect_left, insort

def build_cascaded(lists: list[list[int]]) -> list[list[tuple[int, int]]]:
    """各リストを (値, 次リストでの対応インデックス) のペア列に拡張する"""
    d = len(lists)
    augmented: list[list[tuple[int, int]]] = [[] for _ in range(d)]
    # 末尾のリストはそのまま(次のリストが無いので対応インデックスは -1)
    augmented[d - 1] = [(v, -1) for v in lists[d - 1]]

    for i in range(d - 2, -1, -1):
        merged = [(v, i + 1, -1) for v in lists[i]]
        # 1つ飛ばしで次のリストの要素を間引いて混入する
        for idx, (v, _) in enumerate(augmented[i + 1]):
            if idx % 2 == 0:
                merged.append((v, i + 1, idx))
        merged.sort(key=lambda t: t[0])
        augmented[i] = [(v, nxt) for v, _, nxt in merged]

    return augmented


def cascading_search(augmented: list[list[tuple[int, int]]], target: int) -> list[int]:
    """各リストにおける target 以上で最小の値のインデックスを返す"""
    result: list[int] = []
    values0 = [v for v, _ in augmented[0]]
    pos = bisect_left(values0, target)
    result.append(pos if pos < len(values0) else -1)

    cur_idx = pos
    for level in range(len(augmented) - 1):
        if cur_idx >= len(augmented[level]):
            result.append(-1)
            cur_idx = len(augmented[level + 1])
            continue
        _, bridge = augmented[level][cur_idx]
        # ブリッジ位置から局所的に前後を探索(O(1)に近い定数回の比較)
        nxt_values = [v for v, _ in augmented[level + 1]]
        start = max(0, bridge if bridge >= 0 else len(nxt_values))
        j = bisect_left(nxt_values, target, max(0, start - 2))
        result.append(j if j < len(nxt_values) else -1)
        cur_idx = j
    return result
```

```typescript
type CascadedEntry = [value: number, bridge: number];

function buildCascaded(lists: number[][]): CascadedEntry[][] {
  const d = lists.length;
  const augmented: CascadedEntry[][] = new Array(d);
  augmented[d - 1] = lists[d - 1].map((v): CascadedEntry => [v, -1]);

  for (let i = d - 2; i >= 0; i--) {
    const merged: [number, number, number][] = lists[i].map((v) => [
      v,
      i + 1,
      -1,
    ]);
    augmented[i + 1].forEach(([v], idx) => {
      if (idx % 2 === 0) merged.push([v, i + 1, idx]);
    });
    merged.sort((a, b) => a[0] - b[0]);
    augmented[i] = merged.map(([v, , nxt]): CascadedEntry => [v, nxt]);
  }

  return augmented;
}

function lowerBound(values: number[], target: number, from = 0): number {
  let lo = from;
  let hi = values.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (values[mid] < target) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

function cascadingSearch(
  augmented: CascadedEntry[][],
  target: number,
): number[] {
  const result: number[] = [];
  const values0 = augmented[0].map(([v]) => v);
  let curIdx = lowerBound(values0, target);
  result.push(curIdx < values0.length ? curIdx : -1);

  for (let level = 0; level < augmented.length - 1; level++) {
    if (curIdx >= augmented[level].length) {
      result.push(-1);
      curIdx = augmented[level + 1].length;
      continue;
    }
    const [, bridge] = augmented[level][curIdx];
    const nextValues = augmented[level + 1].map(([v]) => v);
    const start = Math.max(0, bridge >= 0 ? bridge : nextValues.length);
    const j = lowerBound(nextValues, target, Math.max(0, start - 2));
    result.push(j < nextValues.length ? j : -1);
    curIdx = j;
  }
  return result;
}
```

```cpp
#include <algorithm>
#include <utility>
#include <vector>

using Cascaded = std::vector<std::vector<std::pair<int, int>>>;

Cascaded build_cascaded(const std::vector<std::vector<int>>& lists) {
    int d = (int)lists.size();
    if (d == 0) return {};
    Cascaded augmented(d);
    // 末尾のリストはそのまま(次のリストが無いので対応インデックスは -1)
    for (int v : lists[d - 1]) augmented[d - 1].push_back({v, -1});
    for (int i = d - 2; i >= 0; i--) {
        std::vector<std::pair<int, int>> merged;
        for (int v : lists[i]) merged.push_back({v, -1});
        // 1つ飛ばしで次のリストの要素を間引いて混入する
        for (int idx = 0; idx < (int)augmented[i + 1].size(); idx++)
            if (idx % 2 == 0) merged.push_back({augmented[i + 1][idx].first, idx});
        std::stable_sort(merged.begin(), merged.end(),
                         [](const auto& a, const auto& b) { return a.first < b.first; });
        augmented[i] = merged;
    }
    return augmented;
}

std::vector<int> cascading_search(const Cascaded& augmented, int target) {
    // 各リストにおける target 以上で最小の値のインデックスを返す
    std::vector<int> result;
    if (augmented.empty()) return result;
    auto lower = [&](int level, int from) {
        const auto& a = augmented[level];
        auto it = std::lower_bound(a.begin() + from, a.end(), target,
                                   [](const std::pair<int, int>& e, int t) { return e.first < t; });
        return (int)(it - a.begin());
    };
    int cur = lower(0, 0);
    result.push_back(cur < (int)augmented[0].size() ? cur : -1);
    for (int level = 0; level + 1 < (int)augmented.size(); level++) {
        if (cur >= (int)augmented[level].size()) {
            result.push_back(-1);
            cur = (int)augmented[level + 1].size();
            continue;
        }
        int bridge = augmented[level][cur].second;
        // ブリッジ位置から局所的に前後を探索(O(1)に近い定数回の比較)
        int start = std::max(0, bridge >= 0 ? bridge : (int)augmented[level + 1].size());
        int j = lower(level + 1, std::max(0, start - 2));
        result.push_back(j < (int)augmented[level + 1].size() ? j : -1);
        cur = j;
    }
    return result;
}
```

```rust
fn build_cascaded(lists: &[Vec<i32>]) -> Vec<Vec<(i32, i32)>> {
    // 各リストを (値, 次リストでの対応インデックス) のペア列に拡張する
    let d = lists.len();
    if d == 0 { return Vec::new(); }
    let mut augmented: Vec<Vec<(i32, i32)>> = vec![Vec::new(); d];
    // 末尾のリストはそのまま(次のリストが無いので対応インデックスは -1)
    augmented[d - 1] = lists[d - 1].iter().map(|&v| (v, -1)).collect();
    for i in (0..d - 1).rev() {
        let mut merged: Vec<(i32, i32)> = lists[i].iter().map(|&v| (v, -1)).collect();
        // 1つ飛ばしで次のリストの要素を間引いて混入する
        for (idx, &(v, _)) in augmented[i + 1].iter().enumerate() {
            if idx % 2 == 0 { merged.push((v, idx as i32)); }
        }
        merged.sort_by_key(|e| e.0); // 安定ソート(Python版と同じ順序)
        augmented[i] = merged;
    }
    augmented
}

fn cascading_search(augmented: &[Vec<(i32, i32)>], target: i32) -> Vec<i32> {
    // 各リストにおける target 以上で最小の値のインデックスを返す
    let mut result = Vec::new();
    if augmented.is_empty() { return result; }
    let lower = |level: usize, from: usize| {
        from + augmented[level][from..].partition_point(|e| e.0 < target)
    };
    let mut cur = lower(0, 0);
    result.push(if cur < augmented[0].len() { cur as i32 } else { -1 });
    for level in 0..augmented.len() - 1 {
        if cur >= augmented[level].len() {
            result.push(-1);
            cur = augmented[level + 1].len();
            continue;
        }
        let bridge = augmented[level][cur].1;
        // ブリッジ位置から局所的に前後を探索(O(1)に近い定数回の比較)
        let start = if bridge >= 0 { bridge as usize } else { augmented[level + 1].len() };
        let j = lower(level + 1, start.saturating_sub(2));
        result.push(if j < augmented[level + 1].len() { j as i32 } else { -1 });
        cur = j;
    }
    result
}
```

```csharp
using System;
using System.Collections.Generic;

static List<List<(int, int)>> BuildCascaded(List<List<int>> lists)
{
    // 各リストを (値, 次リストでの対応インデックス) のペア列に拡張する
    int d = lists.Count;
    var augmented = new List<List<(int, int)>>();
    if (d == 0) return augmented;
    for (int i = 0; i < d; i++) augmented.Add(new List<(int, int)>());
    // 末尾のリストはそのまま(次のリストが無いので対応インデックスは -1)
    foreach (int v in lists[d - 1]) augmented[d - 1].Add((v, -1));
    for (int i = d - 2; i >= 0; i--)
    {
        var merged = new List<(int, int)>();
        foreach (int v in lists[i]) merged.Add((v, -1));
        // 1つ飛ばしで次のリストの要素を間引いて混入する
        for (int idx = 0; idx < augmented[i + 1].Count; idx++)
            if (idx % 2 == 0) merged.Add((augmented[i + 1][idx].Item1, idx));
        // 安定ソートにするため元の順序を第2キーにする(Python版と同じ順序)
        var order = new List<int>();
        for (int k = 0; k < merged.Count; k++) order.Add(k);
        order.Sort((x, y) => merged[x].Item1 != merged[y].Item1
            ? merged[x].Item1.CompareTo(merged[y].Item1) : x.CompareTo(y));
        foreach (int k in order) augmented[i].Add(merged[k]);
    }
    return augmented;
}

static List<int> CascadingSearch(List<List<(int, int)>> augmented, int target)
{
    // 各リストにおける target 以上で最小の値のインデックスを返す
    var result = new List<int>();
    if (augmented.Count == 0) return result;
    int Lower(int level, int from)
    {
        int lo = from, hi = augmented[level].Count;
        while (lo < hi)
        {
            int mid = (lo + hi) / 2;
            if (augmented[level][mid].Item1 < target) lo = mid + 1; else hi = mid;
        }
        return lo;
    }
    int cur = Lower(0, 0);
    result.Add(cur < augmented[0].Count ? cur : -1);
    for (int level = 0; level + 1 < augmented.Count; level++)
    {
        if (cur >= augmented[level].Count)
        {
            result.Add(-1);
            cur = augmented[level + 1].Count;
            continue;
        }
        int bridge = augmented[level][cur].Item2;
        // ブリッジ位置から局所的に前後を探索(O(1)に近い定数回の比較)
        int start = Math.Max(0, bridge >= 0 ? bridge : augmented[level + 1].Count);
        int j = Lower(level + 1, Math.Max(0, start - 2));
        result.Add(j < augmented[level + 1].Count ? j : -1);
        cur = j;
    }
    return result;
}
```
