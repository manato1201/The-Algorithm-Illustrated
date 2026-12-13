---
name: 区間のマージ
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(n log n)(並べ替えが支配的)
summary: 重なる区間同士を1つにつなげる。開始位置で並べ替えれば、1回の走査で済む。
---

## 概要

会議の時間帯や予約の区間など、重なり合う区間を1つにまとめたい場面は多い。素朴に全ペアの重なりを調べるとO(n²)かかるが、開始位置で並べ替えておけば、「いま作っている区間」と次に来る区間だけを比べれば十分になり、走査は1回で済む。スケジューリング系の問題の基本部品である。

## 仕組み

1. 区間を開始位置の昇順に並べ替える
2. 先頭の区間を「作成中の区間」とする
3. 次の区間の開始が作成中の区間の終端以下なら重なっているので、終端を大きい方へ伸ばす
4. 重なっていなければ、作成中の区間を確定して、次の区間を新しい作成中区間にする。並べ替え済みなので、確定した区間と重なる区間はもう来ない
5. 最後の作成中区間を確定して終わる

## 特性・トレードオフ

- **計算量**: 並べ替えが支配的でO(n log n)、走査自体はO(n)
- **境界の扱い**: [1,3] と [3,5] を「重なる」とみなすかどうかは問題の定義次第。実装例は端点で接する場合もマージする(開始 ≦ 終端 で判定)
- **変種**: 区間への挿入、重なりの個数、会議室の最小数(開始順に走査し終端の最小ヒープで管理する)など、区間系の問題は並べ替えのキー選択が要点になる。終端順の貪欲法は「重ならない区間を最大個数選ぶ」問題の方である
- **注意**: 入力の区間が [開始, 終端] の順で与えられること、開始 ≦ 終端であることを前提にしている

## 実装例

```python
def merge_intervals(intervals: list[list[int]]) -> list[list[int]]:
    if not intervals:
        return []
    ordered = sorted(intervals, key=lambda x: x[0])
    merged = [ordered[0][:]]
    for start, end in ordered[1:]:
        if start <= merged[-1][1]:
            # 重なっているので終端を伸ばす
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged
```

```typescript
function mergeIntervals(intervals: [number, number][]): [number, number][] {
  if (intervals.length === 0) return [];
  const ordered = [...intervals].sort((a, b) => a[0] - b[0]);
  const merged: [number, number][] = [[...ordered[0]]];
  for (let i = 1; i < ordered.length; i++) {
    const [start, end] = ordered[i];
    const last = merged[merged.length - 1];
    if (start <= last[1]) {
      // 重なっているので終端を伸ばす
      last[1] = Math.max(last[1], end);
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
}
```

```cpp
#include <algorithm>
#include <utility>
#include <vector>

std::vector<std::pair<int, int>> mergeIntervals(
    std::vector<std::pair<int, int>> intervals) {
    if (intervals.empty()) return {};
    std::sort(intervals.begin(), intervals.end());
    std::vector<std::pair<int, int>> merged = {intervals[0]};
    for (size_t i = 1; i < intervals.size(); i++) {
        auto [start, end] = intervals[i];
        if (start <= merged.back().second) {
            // 重なっているので終端を伸ばす
            merged.back().second = std::max(merged.back().second, end);
        } else {
            merged.push_back(intervals[i]);
        }
    }
    return merged;
}
```

```rust
fn merge_intervals(intervals: &[(i32, i32)]) -> Vec<(i32, i32)> {
    if intervals.is_empty() {
        return Vec::new();
    }
    let mut ordered = intervals.to_vec();
    ordered.sort();
    let mut merged: Vec<(i32, i32)> = vec![ordered[0]];
    for &(start, end) in &ordered[1..] {
        let last = merged.last_mut().unwrap();
        if start <= last.1 {
            // 重なっているので終端を伸ばす
            last.1 = last.1.max(end);
        } else {
            merged.push((start, end));
        }
    }
    merged
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static List<(int, int)> MergeIntervals(List<(int, int)> intervals)
{
    if (intervals.Count == 0) return new List<(int, int)>();
    var ordered = intervals.OrderBy(x => x.Item1).ToList();
    var merged = new List<(int, int)> { ordered[0] };
    for (int i = 1; i < ordered.Count; i++)
    {
        var (start, end) = ordered[i];
        var last = merged[merged.Count - 1];
        if (start <= last.Item2)
        {
            // 重なっているので終端を伸ばす
            merged[merged.Count - 1] = (last.Item1, Math.Max(last.Item2, end));
        }
        else
        {
            merged.Add(ordered[i]);
        }
    }
    return merged;
}
```
