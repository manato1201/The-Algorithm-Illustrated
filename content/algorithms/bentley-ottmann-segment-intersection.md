---
name: Bentley–Ottmann法(線分交点の列挙)
category: 計算幾何
subcategory: 分割統治・走査
complexity: O((n + k) log n)(kは交点の数)
summary: 走査線上で隣り合う線分の組だけを調べることで、全交点をO((n+k) log n)で列挙する(kは交点数)。
---

## 概要

地図の道路網やCADの図面では、大量の線分同士の交点をすべて見つけたい場面がある。全ペアを調べるO(n^2)は、線分が数千本になると破綻する。

Bentley–Ottmann法は走査線アルゴリズムの代表例で、「交差する2本は、交点の直前では走査線上で隣り合っている」という観察を使う。隣同士だけを調べればよいため、計算量は線分の数と実際の交点の数に対して対数因子を除いて比例する。交点が少ない入力ほど速い、出力感度のあるアルゴリズムである。

## 仕組み

垂直な走査線を左から右へ動かし、イベントの位置でだけ状態を更新する。

1. イベントは線分の左端・右端・発見した交点の3種類。x座標順に処理する
2. アクティブ集合は、走査線と交わる線分を交点のy座標順に並べたもの
3. 線分が始まったら、上下の隣とだけ交差を調べる。終わったら、新たに隣同士になった2本を調べる
4. 交点イベントでは2本の上下順序を入れ替え、新しい隣同士を調べる。将来の交点が見つかればイベントとして追加する

実装例は一般の位置(垂直な線分なし、端点の共有なし、3本が1点で交わらない)を前提に、イベント列を毎回ソートする簡易版である。

## 特性・トレードオフ

- **計算量**: 優先度付きキューと平衡二分探索木を使えばO((n + k) log n)。実装例はイベントの再ソートと線形走査のため小規模入力向け
- **出力感度**: 交点kが少なければ速い。逆に全ペアが交差する入力ではk=O(n^2)となり、総当たりと変わらない
- **縮退ケースが難所**: 垂直な線分、端点の共有、3本以上の同時交差、重なる線分の扱いで実装が大きく複雑になる
- **使いどころ**: 地図データの交点検出、CAD、多角形の自己交差チェック、配線の交差列挙など

## 使うときの注意

実務の入力には縮退ケースが必ず含まれる。端点が一致する線分や垂直な線分を事前に分けて処理するか、座標をわずかに摂動する方針を決めてから実装すること。また交点のx座標がイベント処理済みの位置とほぼ同じ場合、浮動小数点誤差で同じ交点を二重に登録しやすい。

## 実装例

```python
def _intersection(s, t):
    (x1, y1), (x2, y2) = s
    (x3, y3), (x4, y4) = t
    denom = (x2 - x1) * (y4 - y3) - (y2 - y1) * (x4 - x3)
    if abs(denom) < 1e-12:
        return None
    u = ((x3 - x1) * (y4 - y3) - (y3 - y1) * (x4 - x3)) / denom
    v = ((x3 - x1) * (y2 - y1) - (y3 - y1) * (x2 - x1)) / denom
    if 0 < u < 1 and 0 < v < 1:
        return (x1 + u * (x2 - x1), y1 + u * (y2 - y1))
    return None


def bentley_ottmann(segments):
    # 一般の位置を前提に、全交点 (i, j, 交点) を返す
    segs = [(a, b) if a[0] < b[0] else (b, a) for a, b in segments]
    events = []
    for i, (a, b) in enumerate(segs):
        events.append((a[0], 0, i, -1))  # 左端
        events.append((b[0], 2, i, -1))  # 右端
    active = []
    found = []
    seen = set()

    def y_at(i, x):
        (x1, y1), (x2, y2) = segs[i]
        return y1 + (y2 - y1) * (x - x1) / (x2 - x1)

    def check_pair(i, j, x):
        key = (min(i, j), max(i, j))
        if i == j or key in seen:
            return
        p = _intersection(segs[i], segs[j])
        if p is not None and p[0] > x + 1e-9:
            seen.add(key)
            events.append((p[0], 1, i, j))  # 交点イベント

    def insert(i, x):
        pos = sum(1 for a in active if y_at(a, x + 1e-7) < y_at(i, x + 1e-7))
        active.insert(pos, i)
        return pos

    while events:
        events.sort(key=lambda e: (e[0], e[1]))
        x, kind, i, j = events.pop(0)
        if kind == 0:
            pos = insert(i, x)
            if pos > 0:
                check_pair(active[pos - 1], i, x)
            if pos + 1 < len(active):
                check_pair(i, active[pos + 1], x)
        elif kind == 2:
            if i not in active:
                continue
            pos = active.index(i)
            if 0 < pos < len(active) - 1:
                check_pair(active[pos - 1], active[pos + 1], x)
            active.pop(pos)
        else:
            found.append((i, j, _intersection(segs[i], segs[j])))
            for s in (i, j):
                if s in active:
                    active.remove(s)
            for s in (i, j):
                insert(s, x)
            for s in (i, j):
                pos = active.index(s)
                if pos > 0:
                    check_pair(active[pos - 1], s, x)
                if pos + 1 < len(active):
                    check_pair(s, active[pos + 1], x)
    return found
```

```typescript
type Pt = [number, number];
type Seg = [Pt, Pt];

function segmentIntersection(s: Seg, t: Seg): Pt | null {
  const [[x1, y1], [x2, y2]] = s;
  const [[x3, y3], [x4, y4]] = t;
  const denom = (x2 - x1) * (y4 - y3) - (y2 - y1) * (x4 - x3);
  if (Math.abs(denom) < 1e-12) return null;
  const u = ((x3 - x1) * (y4 - y3) - (y3 - y1) * (x4 - x3)) / denom;
  const v = ((x3 - x1) * (y2 - y1) - (y3 - y1) * (x2 - x1)) / denom;
  if (u > 0 && u < 1 && v > 0 && v < 1) {
    return [x1 + u * (x2 - x1), y1 + u * (y2 - y1)];
  }
  return null;
}

function bentleyOttmann(
  segments: Seg[],
): { i: number; j: number; point: Pt }[] {
  // 一般の位置を前提に、全交点を返す
  const segs: Seg[] = segments.map(([a, b]) => (a[0] < b[0] ? [a, b] : [b, a]));
  type Event = { x: number; kind: number; i: number; j: number };
  const events: Event[] = [];
  segs.forEach(([a, b], i) => {
    events.push({ x: a[0], kind: 0, i, j: -1 }); // 左端
    events.push({ x: b[0], kind: 2, i, j: -1 }); // 右端
  });
  const active: number[] = [];
  const found: { i: number; j: number; point: Pt }[] = [];
  const seen = new Set<string>();
  const yAt = (i: number, x: number) => {
    const [[x1, y1], [x2, y2]] = segs[i];
    return y1 + ((y2 - y1) * (x - x1)) / (x2 - x1);
  };
  const checkPair = (i: number, j: number, x: number) => {
    const key = `${Math.min(i, j)}|${Math.max(i, j)}`;
    if (i === j || seen.has(key)) return;
    const p = segmentIntersection(segs[i], segs[j]);
    if (p !== null && p[0] > x + 1e-9) {
      seen.add(key);
      events.push({ x: p[0], kind: 1, i, j }); // 交点イベント
    }
  };
  const insert = (i: number, x: number) => {
    const pos = active.filter((a) => yAt(a, x + 1e-7) < yAt(i, x + 1e-7)).length;
    active.splice(pos, 0, i);
    return pos;
  };
  while (events.length > 0) {
    events.sort((a, b) => a.x - b.x || a.kind - b.kind);
    const { x, kind, i, j } = events.shift()!;
    if (kind === 0) {
      const pos = insert(i, x);
      if (pos > 0) checkPair(active[pos - 1], i, x);
      if (pos + 1 < active.length) checkPair(i, active[pos + 1], x);
    } else if (kind === 2) {
      const pos = active.indexOf(i);
      if (pos < 0) continue;
      if (pos > 0 && pos + 1 < active.length) {
        checkPair(active[pos - 1], active[pos + 1], x);
      }
      active.splice(pos, 1);
    } else {
      found.push({ i, j, point: segmentIntersection(segs[i], segs[j])! });
      for (const s of [i, j]) {
        const pos = active.indexOf(s);
        if (pos >= 0) active.splice(pos, 1);
      }
      for (const s of [i, j]) insert(s, x);
      for (const s of [i, j]) {
        const pos = active.indexOf(s);
        if (pos > 0) checkPair(active[pos - 1], s, x);
        if (pos + 1 < active.length) checkPair(s, active[pos + 1], x);
      }
    }
  }
  return found;
}
```

```cpp
#include <algorithm>
#include <cmath>
#include <optional>
#include <set>
#include <tuple>
#include <utility>
#include <vector>

using Pt = std::pair<double, double>;
using Seg = std::pair<Pt, Pt>;

static std::optional<Pt> segmentIntersection(const Seg& s, const Seg& t) {
    auto [x1, y1] = s.first;
    auto [x2, y2] = s.second;
    auto [x3, y3] = t.first;
    auto [x4, y4] = t.second;
    double denom = (x2 - x1) * (y4 - y3) - (y2 - y1) * (x4 - x3);
    if (std::abs(denom) < 1e-12) return std::nullopt;
    double u = ((x3 - x1) * (y4 - y3) - (y3 - y1) * (x4 - x3)) / denom;
    double v = ((x3 - x1) * (y2 - y1) - (y3 - y1) * (x2 - x1)) / denom;
    if (0 < u && u < 1 && 0 < v && v < 1)
        return Pt{x1 + u * (x2 - x1), y1 + u * (y2 - y1)};
    return std::nullopt;
}

// 一般の位置を前提に、全交点 (i, j, 交点) を返す
std::vector<std::tuple<int, int, Pt>> bentleyOttmann(
    const std::vector<Seg>& segments) {
    std::vector<Seg> segs;
    for (auto [a, b] : segments) segs.push_back(a.first < b.first ? Seg{a, b} : Seg{b, a});
    struct Event {
        double x;
        int kind;  // 0=左端, 1=交点, 2=右端
        int i, j;
    };
    std::vector<Event> events;
    for (int i = 0; i < static_cast<int>(segs.size()); i++) {
        events.push_back({segs[i].first.first, 0, i, -1});
        events.push_back({segs[i].second.first, 2, i, -1});
    }
    std::vector<int> active;
    std::vector<std::tuple<int, int, Pt>> found;
    std::set<std::pair<int, int>> seen;
    auto yAt = [&](int i, double x) {
        auto [x1, y1] = segs[i].first;
        auto [x2, y2] = segs[i].second;
        return y1 + (y2 - y1) * (x - x1) / (x2 - x1);
    };
    auto checkPair = [&](int i, int j, double x) {
        auto key = std::minmax(i, j);
        if (i == j || seen.count(key)) return;
        auto p = segmentIntersection(segs[i], segs[j]);
        if (p && p->first > x + 1e-9) {
            seen.insert(key);
            events.push_back({p->first, 1, i, j});
        }
    };
    auto insertActive = [&](int i, double x) {
        int pos = 0;
        for (int a : active)
            if (yAt(a, x + 1e-7) < yAt(i, x + 1e-7)) pos++;
        active.insert(active.begin() + pos, i);
        return pos;
    };
    auto indexOf = [&](int i) {
        return static_cast<int>(
            std::find(active.begin(), active.end(), i) - active.begin());
    };
    while (!events.empty()) {
        std::sort(events.begin(), events.end(), [](const Event& a, const Event& b) {
            return a.x != b.x ? a.x < b.x : a.kind < b.kind;
        });
        Event ev = events.front();
        events.erase(events.begin());
        if (ev.kind == 0) {
            int pos = insertActive(ev.i, ev.x);
            if (pos > 0) checkPair(active[pos - 1], ev.i, ev.x);
            if (pos + 1 < static_cast<int>(active.size()))
                checkPair(ev.i, active[pos + 1], ev.x);
        } else if (ev.kind == 2) {
            int pos = indexOf(ev.i);
            if (pos >= static_cast<int>(active.size())) continue;
            if (pos > 0 && pos + 1 < static_cast<int>(active.size()))
                checkPair(active[pos - 1], active[pos + 1], ev.x);
            active.erase(active.begin() + pos);
        } else {
            found.push_back(
                {ev.i, ev.j, *segmentIntersection(segs[ev.i], segs[ev.j])});
            for (int s : {ev.i, ev.j}) {
                int pos = indexOf(s);
                if (pos < static_cast<int>(active.size()))
                    active.erase(active.begin() + pos);
            }
            for (int s : {ev.i, ev.j}) insertActive(s, ev.x);
            for (int s : {ev.i, ev.j}) {
                int pos = indexOf(s);
                if (pos > 0) checkPair(active[pos - 1], s, ev.x);
                if (pos + 1 < static_cast<int>(active.size()))
                    checkPair(s, active[pos + 1], ev.x);
            }
        }
    }
    return found;
}
```

```rust
type Pt = (f64, f64);
type Seg = (Pt, Pt);

fn segment_intersection(s: Seg, t: Seg) -> Option<Pt> {
    let ((x1, y1), (x2, y2)) = s;
    let ((x3, y3), (x4, y4)) = t;
    let denom = (x2 - x1) * (y4 - y3) - (y2 - y1) * (x4 - x3);
    if denom.abs() < 1e-12 {
        return None;
    }
    let u = ((x3 - x1) * (y4 - y3) - (y3 - y1) * (x4 - x3)) / denom;
    let v = ((x3 - x1) * (y2 - y1) - (y3 - y1) * (x2 - x1)) / denom;
    if u > 0.0 && u < 1.0 && v > 0.0 && v < 1.0 {
        Some((x1 + u * (x2 - x1), y1 + u * (y2 - y1)))
    } else {
        None
    }
}

// 一般の位置を前提に、全交点 (i, j, 交点) を返す
fn bentley_ottmann(segments: &[Seg]) -> Vec<(usize, usize, Pt)> {
    let segs: Vec<Seg> = segments
        .iter()
        .map(|&(a, b)| if a.0 < b.0 { (a, b) } else { (b, a) })
        .collect();
    // kind: 0=左端, 1=交点, 2=右端
    let mut events: Vec<(f64, u8, usize, usize)> = Vec::new();
    for (i, &(a, b)) in segs.iter().enumerate() {
        events.push((a.0, 0, i, usize::MAX));
        events.push((b.0, 2, i, usize::MAX));
    }
    let y_at = |i: usize, x: f64| {
        let ((x1, y1), (x2, y2)) = segs[i];
        y1 + (y2 - y1) * (x - x1) / (x2 - x1)
    };
    let mut active: Vec<usize> = Vec::new();
    let mut found = Vec::new();
    let mut seen = std::collections::HashSet::new();
    while !events.is_empty() {
        events.sort_by(|a, b| a.0.partial_cmp(&b.0).unwrap().then(a.1.cmp(&b.1)));
        let (x, kind, i, j) = events.remove(0);
        let mut check_pair = |a: usize, b: usize, events: &mut Vec<(f64, u8, usize, usize)>| {
            let key = (a.min(b), a.max(b));
            if a == b || seen.contains(&key) {
                return;
            }
            if let Some(p) = segment_intersection(segs[a], segs[b]) {
                if p.0 > x + 1e-9 {
                    seen.insert(key);
                    events.push((p.0, 1, a, b));
                }
            }
        };
        if kind == 0 {
            let pos = active.iter().filter(|&&a| y_at(a, x + 1e-7) < y_at(i, x + 1e-7)).count();
            active.insert(pos, i);
            if pos > 0 {
                let a = active[pos - 1];
                check_pair(a, i, &mut events);
            }
            if pos + 1 < active.len() {
                let b = active[pos + 1];
                check_pair(i, b, &mut events);
            }
        } else if kind == 2 {
            if let Some(pos) = active.iter().position(|&a| a == i) {
                if pos > 0 && pos + 1 < active.len() {
                    let (a, b) = (active[pos - 1], active[pos + 1]);
                    check_pair(a, b, &mut events);
                }
                active.remove(pos);
            }
        } else {
            found.push((i, j, segment_intersection(segs[i], segs[j]).unwrap()));
            for s in [i, j] {
                if let Some(pos) = active.iter().position(|&a| a == s) {
                    active.remove(pos);
                }
            }
            for s in [i, j] {
                let pos = active.iter().filter(|&&a| y_at(a, x + 1e-7) < y_at(s, x + 1e-7)).count();
                active.insert(pos, s);
            }
            for s in [i, j] {
                let pos = active.iter().position(|&a| a == s).unwrap();
                if pos > 0 {
                    let a = active[pos - 1];
                    check_pair(a, s, &mut events);
                }
                if pos + 1 < active.len() {
                    let b = active[pos + 1];
                    check_pair(s, b, &mut events);
                }
            }
        }
    }
    found
}
```

```csharp
using Pt = (double x, double y);
using Seg = ((double x, double y) a, (double x, double y) b);

static Pt? SegmentIntersection(Seg s, Seg t)
{
    var (x1, y1) = s.a;
    var (x2, y2) = s.b;
    var (x3, y3) = t.a;
    var (x4, y4) = t.b;
    double denom = (x2 - x1) * (y4 - y3) - (y2 - y1) * (x4 - x3);
    if (Math.Abs(denom) < 1e-12) return null;
    double u = ((x3 - x1) * (y4 - y3) - (y3 - y1) * (x4 - x3)) / denom;
    double v = ((x3 - x1) * (y2 - y1) - (y3 - y1) * (x2 - x1)) / denom;
    if (u > 0 && u < 1 && v > 0 && v < 1)
        return (x1 + u * (x2 - x1), y1 + u * (y2 - y1));
    return null;
}

// 一般の位置を前提に、全交点 (i, j, 交点) を返す
static List<(int i, int j, Pt point)> BentleyOttmann(List<Seg> segments)
{
    var segs = segments.Select(s => s.a.x < s.b.x ? s : (a: s.b, b: s.a)).ToList();
    // kind: 0=左端, 1=交点, 2=右端
    var events = new List<(double x, int kind, int i, int j)>();
    for (int i = 0; i < segs.Count; i++)
    {
        events.Add((segs[i].a.x, 0, i, -1));
        events.Add((segs[i].b.x, 2, i, -1));
    }
    var active = new List<int>();
    var found = new List<(int, int, Pt)>();
    var seen = new HashSet<(int, int)>();
    double YAt(int i, double x)
    {
        var (x1, y1) = segs[i].a;
        var (x2, y2) = segs[i].b;
        return y1 + (y2 - y1) * (x - x1) / (x2 - x1);
    }
    void CheckPair(int i, int j, double x)
    {
        var key = (Math.Min(i, j), Math.Max(i, j));
        if (i == j || seen.Contains(key)) return;
        var p = SegmentIntersection(segs[i], segs[j]);
        if (p is not null && p.Value.x > x + 1e-9)
        {
            seen.Add(key);
            events.Add((p.Value.x, 1, i, j));
        }
    }
    int Insert(int i, double x)
    {
        int pos = active.Count(a => YAt(a, x + 1e-7) < YAt(i, x + 1e-7));
        active.Insert(pos, i);
        return pos;
    }
    while (events.Count > 0)
    {
        events.Sort((a, b) => a.x != b.x ? a.x.CompareTo(b.x) : a.kind.CompareTo(b.kind));
        var (x, kind, i, j) = events[0];
        events.RemoveAt(0);
        if (kind == 0)
        {
            int pos = Insert(i, x);
            if (pos > 0) CheckPair(active[pos - 1], i, x);
            if (pos + 1 < active.Count) CheckPair(i, active[pos + 1], x);
        }
        else if (kind == 2)
        {
            int pos = active.IndexOf(i);
            if (pos < 0) continue;
            if (pos > 0 && pos + 1 < active.Count)
                CheckPair(active[pos - 1], active[pos + 1], x);
            active.RemoveAt(pos);
        }
        else
        {
            found.Add((i, j, SegmentIntersection(segs[i], segs[j])!.Value));
            foreach (int s in new[] { i, j }) active.Remove(s);
            foreach (int s in new[] { i, j }) Insert(s, x);
            foreach (int s in new[] { i, j })
            {
                int pos = active.IndexOf(s);
                if (pos > 0) CheckPair(active[pos - 1], s, x);
                if (pos + 1 < active.Count) CheckPair(s, active[pos + 1], x);
            }
        }
    }
    return found;
}
```
