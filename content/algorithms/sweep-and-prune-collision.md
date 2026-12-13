---
name: Sweep and Prune(衝突候補検出)
category: CG・3Dレンダリング
subcategory: 可視性・最適化
complexity: O(n log n + m)(mはx区間が重なる組の数。候補組k≦m)
summary: 軸平行な箱のx区間の重なりを走査線で拾い、y区間も重なる組だけを衝突候補として残す。
---

## 概要

物理シミュレーションでは、物体同士がぶつかっているかを毎フレーム調べる必要がある。全ペアを調べるO(n^2)は物体が増えると破綻するため、まず「ぶつかっている可能性のある組」だけを安く絞るブロードフェーズが要る。

Sweep and Pruneは、その古典的な手法である。箱同士が重なるためにはx軸への射影区間が重なっていなければならない、という必要条件を走査線で効率よく拾う。フレーム間で物体が少ししか動かないことを利用すると、区間の端点列のソートをほぼO(n)で更新できるのも強みである。

## 仕組み

1. 各箱の左端(開始イベント)と右端(終了イベント)をx座標順に並べる
2. 左から走査し、開始した箱をアクティブ集合に入れ、終了した箱を外す
3. 箱が開始した瞬間、アクティブ集合にいる箱とはx区間が必ず重なっている。その相手とだけy区間(3次元ではz区間も)を比べて、重なれば候補組として記録する

x区間が重ならない組は二度と調べないため、物体が空間に散らばっているほど効く。

## 特性・トレードオフ

- **計算量**: イベントのソートがO(n log n)、走査中の比較はx区間が重なる組の数mに比例する(yも重なる候補組kはその一部)。最悪ケース(全箱がx方向に重なる)ではm=O(n^2)に戻る
- **時間方向の連続性**: 前フレームの端点列はほぼソート済みなので、挿入ソートでO(n + 移動量)で更新できる。物理エンジンが好む理由である
- **軸の選び方**: 物体の広がりが大きい軸を選ぶとアクティブ集合が小さくなる。軸ごとに分散を見て選ぶ実装もある
- **使いどころ**: 物理エンジンのブロードフェーズ、矩形の重なり列挙、区間スケジューリングの衝突検出など

## 使うときの注意

左端と右端が同じx座標に来たときの処理順で、「接しているだけ」の箱を候補に含めるかどうかが決まる。終了イベントを先に処理すれば接するだけの組は除外される。用途に合わせて決め、y区間の比較の不等号と揃えること。

## 実装例

```python
def sweep_and_prune(boxes):
    # boxes: [((min_x, min_y), (max_x, max_y)), ...]
    # 重なっている箱の組 (i, j) のリストを返す
    events = []
    for i, ((x0, _), (x1, _)) in enumerate(boxes):
        events.append((x0, 1, i))  # 開始
        events.append((x1, 0, i))  # 終了を先に処理し、接するだけの組を除く
    events.sort()
    active = set()
    pairs = []
    for _, kind, i in events:
        if kind == 1:
            (_, y0), (_, y1) = boxes[i]
            for j in active:
                (_, oy0), (_, oy1) = boxes[j]
                if y0 < oy1 and oy0 < y1:
                    pairs.append((min(i, j), max(i, j)))
            active.add(i)
        else:
            active.discard(i)
    return pairs
```

```typescript
type Box = [[number, number], [number, number]];

function sweepAndPrune(boxes: Box[]): [number, number][] {
  // 重なっている箱の組のリストを返す
  const events: { x: number; kind: number; i: number }[] = [];
  boxes.forEach(([[x0], [x1]], i) => {
    events.push({ x: x0, kind: 1, i }); // 開始
    events.push({ x: x1, kind: 0, i }); // 終了を先に処理する
  });
  events.sort((a, b) => a.x - b.x || a.kind - b.kind);
  const active = new Set<number>();
  const pairs: [number, number][] = [];
  for (const { kind, i } of events) {
    if (kind === 1) {
      const y0 = boxes[i][0][1];
      const y1 = boxes[i][1][1];
      for (const j of active) {
        const oy0 = boxes[j][0][1];
        const oy1 = boxes[j][1][1];
        if (y0 < oy1 && oy0 < y1) pairs.push([Math.min(i, j), Math.max(i, j)]);
      }
      active.add(i);
    } else {
      active.delete(i);
    }
  }
  return pairs;
}
```

```cpp
#include <algorithm>
#include <set>
#include <utility>
#include <vector>

struct Box {
    double minX, minY, maxX, maxY;
};

// 重なっている箱の組のリストを返す
std::vector<std::pair<int, int>> sweepAndPrune(const std::vector<Box>& boxes) {
    struct Event {
        double x;
        int kind;  // 0=終了, 1=開始(終了を先に処理する)
        int i;
    };
    std::vector<Event> events;
    for (int i = 0; i < static_cast<int>(boxes.size()); i++) {
        events.push_back({boxes[i].minX, 1, i});
        events.push_back({boxes[i].maxX, 0, i});
    }
    std::sort(events.begin(), events.end(), [](const Event& a, const Event& b) {
        return a.x != b.x ? a.x < b.x : a.kind < b.kind;
    });
    std::set<int> active;
    std::vector<std::pair<int, int>> pairs;
    for (auto ev : events) {
        if (ev.kind == 1) {
            for (int j : active) {
                if (boxes[ev.i].minY < boxes[j].maxY &&
                    boxes[j].minY < boxes[ev.i].maxY) {
                    pairs.push_back({std::min(ev.i, j), std::max(ev.i, j)});
                }
            }
            active.insert(ev.i);
        } else {
            active.erase(ev.i);
        }
    }
    return pairs;
}
```

```rust
struct Box2 {
    min_x: f64,
    min_y: f64,
    max_x: f64,
    max_y: f64,
}

// 重なっている箱の組のリストを返す
fn sweep_and_prune(boxes: &[Box2]) -> Vec<(usize, usize)> {
    // kind: 0=終了, 1=開始(終了を先に処理する)
    let mut events: Vec<(f64, u8, usize)> = Vec::new();
    for (i, b) in boxes.iter().enumerate() {
        events.push((b.min_x, 1, i));
        events.push((b.max_x, 0, i));
    }
    events.sort_by(|a, b| a.0.partial_cmp(&b.0).unwrap().then(a.1.cmp(&b.1)));
    let mut active: Vec<usize> = Vec::new();
    let mut pairs = Vec::new();
    for (_, kind, i) in events {
        if kind == 1 {
            for &j in &active {
                if boxes[i].min_y < boxes[j].max_y && boxes[j].min_y < boxes[i].max_y {
                    pairs.push((i.min(j), i.max(j)));
                }
            }
            active.push(i);
        } else {
            active.retain(|&j| j != i);
        }
    }
    pairs
}
```

```csharp
record Box(double MinX, double MinY, double MaxX, double MaxY);

// 重なっている箱の組のリストを返す
static List<(int, int)> SweepAndPrune(List<Box> boxes)
{
    // kind: 0=終了, 1=開始(終了を先に処理する)
    var events = new List<(double x, int kind, int i)>();
    for (int i = 0; i < boxes.Count; i++)
    {
        events.Add((boxes[i].MinX, 1, i));
        events.Add((boxes[i].MaxX, 0, i));
    }
    events.Sort((a, b) => a.x != b.x ? a.x.CompareTo(b.x) : a.kind.CompareTo(b.kind));
    var active = new HashSet<int>();
    var pairs = new List<(int, int)>();
    foreach (var (_, kind, i) in events)
    {
        if (kind == 1)
        {
            foreach (int j in active)
            {
                if (boxes[i].MinY < boxes[j].MaxY && boxes[j].MinY < boxes[i].MaxY)
                    pairs.Add((Math.Min(i, j), Math.Max(i, j)));
            }
            active.Add(i);
        }
        else
        {
            active.Remove(i);
        }
    }
    return pairs;
}
```
