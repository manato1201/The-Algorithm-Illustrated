---
name: 永続セグメント木(Persistent Segment Tree)
category: ゲーム/競技プログラミング
subcategory: 競技プログラミング典型
complexity: O(log n)(1回の更新・クエリあたり)、O(log n)の追加メモリ/更新
summary: 更新のたびに変更されたパスだけ新しいノードを作ることで、過去の全バージョンを参照可能な形で残しながらO(log n)の更新・クエリを維持するセグメント木の拡張。
---

## 概要

[セグメント木](/algorithms/segment-tree)は区間クエリと更新をO(log n)で処理できる強力な構造だが、通常の実装では「更新」は既存のノードを上書きしてしまうため、過去のある時点での状態を後から参照することはできない。永続セグメント木(Persistent Segment Tree、"Functional Segment Tree"とも呼ばれる)は、更新のたびに**ルートから葉までの経路上のノードだけを新しく作り、それ以外のノードは古いバージョンとそのまま共有する**ことで、過去の全てのバージョンを同時に、しかも追加コストO(log n)のメモリだけで保持できるようにする拡張である。木構造全体を毎回コピーすればO(n)のメモリと時間がかかってしまうが、「変更されるのは根から対象の葉までのO(log n)個のノードだけで、残りの子孫はまるごと共有できる」という観察により、更新のたびに必要なのはO(log n)個の新規ノードのみで済む。競技プログラミングでは「区間`[l, r]`内でk番目に小さい値を求める」といった、通常の[セグメント木](/algorithms/segment-tree)や[Fenwick木](/algorithms/fenwick-tree)だけでは扱いにくいクエリを、累積構築されたバージョン群の差分を使って解く典型テクニックとして頻出する。

## 仕組み

永続セグメント木は、配列ベースで木を表現する通常の[セグメント木](/algorithms/segment-tree)とは異なり、**各ノードが左右の子への参照(ポインタ)を持つ動的な二分木**として実装する。

1. **初期バージョンの構築**: 全要素が0(または初期値)のセグメント木を、通常の再帰的な構築でO(n)個のノードを使って作る。これがバージョン0のルートになる
2. **更新(新バージョンの作成)**: バージョン`v`に対して位置`i`の値を変更した新バージョン`v+1`を作りたいとき、ルートから葉`i`までの経路をたどりながら**新しいノードを都度複製**していく。具体的には、あるノードの子のうち更新対象を含む側だけ再帰的に新しいノードを作り、更新対象を含まない側は**古いバージョンの子ノードをそのまま参照として使い回す**。これにより新しく作られるノードは根から葉までのO(log n)個だけで済み、木の大部分(更新に関係しない部分木)は前のバージョンと物理的に共有される
3. **各バージョンのルートを配列などに記録**しておく。バージョン`v`のルートから通常の[セグメント木](/algorithms/segment-tree)と同じ手順で区間クエリをたどれば、そのバージョン時点での状態に対するクエリにO(log n)で答えられる
4. **区間k番目クエリへの応用**: 値の出現有無を数えるセグメント木(各位置は値の頻度)を、配列の先頭から1要素ずつ追加しながら永続化して構築すると、バージョン`i`は「先頭`i`要素の値の頻度分布」を表す。区間`[l, r]`のk番目に小さい値を知りたければ、バージョン`r`とバージョン`l-1`の対応するノードの値の**差**(頻度の差)を見ながら、値の小さい側から二分探索的に木をたどることで、区間内の値の分布を実際に配列化せずにO(log n)で求められる

## 特性・トレードオフ

- **計算量とメモリ**: 更新・クエリともにO(log n)を維持しつつ、m回の更新に対して総メモリはO(n + m log n)。バージョンごとに木を丸ごとコピーするO(n・m)と比べて大幅に効率的
- **不変性(immutability)ゆえの安全性**: 一度作られたバージョンのノードは二度と書き換えられないため、複数のバージョンを同時に、しかも並行して安全に参照できる。関数型プログラミングにおける永続データ構造(persistent data structure)の考え方をそのまま体現している
- **区間k番目クエリの定番解法**: 「区間`[l, r]`内でk番目に小さい値を求めよ」という問題は、[Wavelet木](/algorithms/wavelet-tree)や平方分割でも解けるが、永続セグメント木は座標圧縮と組み合わせることで実装量を抑えつつO((n+q) log n)で解ける典型手法として広く使われる
- **[セグメント木](/algorithms/segment-tree)との違い**: 通常のセグメント木が「今の状態」だけを保持するのに対し、永続セグメント木は「全ての過去の状態」を同時に保持する。木上のパスに対する累積クエリ(木を根からの深さ順に永続化して構築し、任意の頂点から根までの区間k番目を求めるなど)にも応用が広がる
- **使いどころ**: 区間内k番目クエリ、バージョン管理が必要なデータ構造(エディタのUndo/Redo、Gitのようなスナップショット管理の縮小版)、[小から大へのマージ](/algorithms/small-to-large-merging)や[重心分解](/algorithms/centroid-decomposition)と組み合わせた木上のクエリ処理

## 実装例

配列の座標圧縮された値の頻度を永続化して保持し、区間`[l, r]`内でk番目に小さい値を求める例。

```python
from bisect import bisect_left
from typing import List, Optional


class PersistentSegmentTree:
    def __init__(self, size: int) -> None:
        self.size = size
        # 各ノード: (left_child_index, right_child_index, count)
        self.left: List[int] = [0]
        self.right: List[int] = [0]
        self.count: List[int] = [0]
        self.roots: List[int] = [self._build(0, size - 1)]

    def _new_node(self, left: int, right: int, count: int) -> int:
        self.left.append(left)
        self.right.append(right)
        self.count.append(count)
        return len(self.count) - 1

    def _build(self, lo: int, hi: int) -> int:
        if lo == hi:
            return self._new_node(0, 0, 0)
        mid = (lo + hi) // 2
        l = self._build(lo, mid)
        r = self._build(mid + 1, hi)
        return self._new_node(l, r, 0)

    def _update(self, prev: int, lo: int, hi: int, pos: int) -> int:
        if lo == hi:
            return self._new_node(0, 0, self.count[prev] + 1)
        mid = (lo + hi) // 2
        if pos <= mid:
            new_left = self._update(self.left[prev], lo, mid, pos)
            new_right = self.right[prev]
        else:
            new_left = self.left[prev]
            new_right = self._update(self.right[prev], mid + 1, hi, pos)
        return self._new_node(new_left, new_right, self.count[new_left] + self.count[new_right])

    def add_version(self, pos: int) -> None:
        """直前のバージョンに要素posを1個追加した新バージョンを作る"""
        new_root = self._update(self.roots[-1], 0, self.size - 1, pos)
        self.roots.append(new_root)

    def kth_smallest(self, ver_l: int, ver_r: int, lo: int, hi: int, k: int) -> int:
        """バージョンver_lとver_r-1の差分(区間[l, r)相当)でk番目(0-indexed)に小さい圧縮値を返す"""
        node_l, node_r = self.roots[ver_l], self.roots[ver_r]
        while lo < hi:
            mid = (lo + hi) // 2
            left_count = self.count[self.left[node_r]] - self.count[self.left[node_l]]
            if k < left_count:
                node_l, node_r = self.left[node_l], self.left[node_r]
                hi = mid
            else:
                k -= left_count
                node_l, node_r = self.right[node_l], self.right[node_r]
                lo = mid + 1
        return lo


def range_kth_smallest(a: List[int], queries: List[tuple]) -> List[int]:
    """queries: (l, r, k) 0-indexed半開区間[l, r)でk番目(0-indexed)に小さい値"""
    sorted_vals = sorted(set(a))
    compress = {v: i for i, v in enumerate(sorted_vals)}

    pst = PersistentSegmentTree(len(sorted_vals))
    for v in a:
        pst.add_version(compress[v])

    answers = []
    for l, r, k in queries:
        idx = pst.kth_smallest(l, r, 0, len(sorted_vals) - 1, k)
        answers.append(sorted_vals[idx])
    return answers
```

```typescript
class PersistentSegmentTree {
  private left: number[] = [0];
  private right: number[] = [0];
  private count: number[] = [0];
  roots: number[] = [];

  constructor(private size: number) {
    this.roots.push(this.build(0, size - 1));
  }

  private newNode(left: number, right: number, count: number): number {
    this.left.push(left);
    this.right.push(right);
    this.count.push(count);
    return this.count.length - 1;
  }

  private build(lo: number, hi: number): number {
    if (lo === hi) return this.newNode(0, 0, 0);
    const mid = Math.floor((lo + hi) / 2);
    const l = this.build(lo, mid);
    const r = this.build(mid + 1, hi);
    return this.newNode(l, r, 0);
  }

  private update(prev: number, lo: number, hi: number, pos: number): number {
    if (lo === hi) return this.newNode(0, 0, this.count[prev] + 1);
    const mid = Math.floor((lo + hi) / 2);
    let newLeft: number, newRight: number;
    if (pos <= mid) {
      newLeft = this.update(this.left[prev], lo, mid, pos);
      newRight = this.right[prev];
    } else {
      newLeft = this.left[prev];
      newRight = this.update(this.right[prev], mid + 1, hi, pos);
    }
    return this.newNode(newLeft, newRight, this.count[newLeft] + this.count[newRight]);
  }

  addVersion(pos: number): void {
    const newRoot = this.update(this.roots[this.roots.length - 1], 0, this.size - 1, pos);
    this.roots.push(newRoot);
  }

  kthSmallest(verL: number, verR: number, k: number): number {
    let nodeL = this.roots[verL];
    let nodeR = this.roots[verR];
    let lo = 0;
    let hi = this.size - 1;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      const leftCount = this.count[this.left[nodeR]] - this.count[this.left[nodeL]];
      if (k < leftCount) {
        nodeL = this.left[nodeL];
        nodeR = this.left[nodeR];
        hi = mid;
      } else {
        k -= leftCount;
        nodeL = this.right[nodeL];
        nodeR = this.right[nodeR];
        lo = mid + 1;
      }
    }
    return lo;
  }
}

function rangeKthSmallest(
  a: number[],
  queries: [number, number, number][],
): number[] {
  const sortedVals = Array.from(new Set(a)).sort((x, y) => x - y);
  const compress = new Map(sortedVals.map((v, i) => [v, i]));

  const pst = new PersistentSegmentTree(sortedVals.length);
  for (const v of a) {
    pst.addVersion(compress.get(v)!);
  }

  return queries.map(([l, r, k]) => {
    const idx = pst.kthSmallest(l, r, k);
    return sortedVals[idx];
  });
}
```

```cpp
#include <algorithm>
#include <tuple>
#include <unordered_map>
#include <vector>

class PersistentSegmentTree {
public:
    explicit PersistentSegmentTree(int size) : size_(size), left_{0}, right_{0}, count_{0} {
        roots_.push_back(build(0, size - 1));
    }

    // 直前のバージョンに要素posを1個追加した新バージョンを作る
    void addVersion(int pos) {
        roots_.push_back(update(roots_.back(), 0, size_ - 1, pos));
    }

    // バージョンverLとverRの差分でk番目(0-indexed)に小さい圧縮値を返す
    int kthSmallest(int verL, int verR, int lo, int hi, int k) const {
        int nodeL = roots_[verL], nodeR = roots_[verR];
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            int leftCount = count_[left_[nodeR]] - count_[left_[nodeL]];
            if (k < leftCount) {
                nodeL = left_[nodeL];
                nodeR = left_[nodeR];
                hi = mid;
            } else {
                k -= leftCount;
                nodeL = right_[nodeL];
                nodeR = right_[nodeR];
                lo = mid + 1;
            }
        }
        return lo;
    }

private:
    int newNode(int left, int right, int count) {
        left_.push_back(left);
        right_.push_back(right);
        count_.push_back(count);
        return static_cast<int>(count_.size()) - 1;
    }

    int build(int lo, int hi) {
        if (lo == hi) return newNode(0, 0, 0);
        int mid = (lo + hi) / 2;
        int l = build(lo, mid);
        int r = build(mid + 1, hi);
        return newNode(l, r, 0);
    }

    int update(int prev, int lo, int hi, int pos) {
        if (lo == hi) return newNode(0, 0, count_[prev] + 1);
        int mid = (lo + hi) / 2;
        int newLeft, newRight;
        if (pos <= mid) {
            newLeft = update(left_[prev], lo, mid, pos);
            newRight = right_[prev];
        } else {
            newLeft = left_[prev];
            newRight = update(right_[prev], mid + 1, hi, pos);
        }
        return newNode(newLeft, newRight, count_[newLeft] + count_[newRight]);
    }

    int size_;
    // 各ノード: 左の子・右の子のインデックスと、その区間の個数
    std::vector<int> left_, right_, count_, roots_;
};

// queries: (l, r, k) 0-indexed半開区間[l, r)でk番目(0-indexed)に小さい値
std::vector<int> rangeKthSmallest(
    const std::vector<int>& a,
    const std::vector<std::tuple<int, int, int>>& queries) {
    std::vector<int> sortedVals = a;
    std::sort(sortedVals.begin(), sortedVals.end());
    sortedVals.erase(std::unique(sortedVals.begin(), sortedVals.end()), sortedVals.end());
    std::unordered_map<int, int> compress;
    for (int i = 0; i < static_cast<int>(sortedVals.size()); i++) compress[sortedVals[i]] = i;

    PersistentSegmentTree pst(static_cast<int>(sortedVals.size()));
    for (int v : a) pst.addVersion(compress[v]);

    std::vector<int> answers;
    for (auto [l, r, k] : queries) {
        int idx = pst.kthSmallest(l, r, 0, static_cast<int>(sortedVals.size()) - 1, k);
        answers.push_back(sortedVals[idx]);
    }
    return answers;
}
```

```rust
use std::collections::HashMap;

struct PersistentSegmentTree {
    size: usize,
    // 各ノード: 左の子・右の子のインデックスと、その区間の個数
    left: Vec<usize>,
    right: Vec<usize>,
    count: Vec<usize>,
    roots: Vec<usize>,
}

impl PersistentSegmentTree {
    fn new(size: usize) -> Self {
        let mut pst = PersistentSegmentTree {
            size,
            left: vec![0],
            right: vec![0],
            count: vec![0],
            roots: Vec::new(),
        };
        let root = pst.build(0, size - 1);
        pst.roots.push(root);
        pst
    }

    fn new_node(&mut self, left: usize, right: usize, count: usize) -> usize {
        self.left.push(left);
        self.right.push(right);
        self.count.push(count);
        self.count.len() - 1
    }

    fn build(&mut self, lo: usize, hi: usize) -> usize {
        if lo == hi {
            return self.new_node(0, 0, 0);
        }
        let mid = (lo + hi) / 2;
        let l = self.build(lo, mid);
        let r = self.build(mid + 1, hi);
        self.new_node(l, r, 0)
    }

    fn update(&mut self, prev: usize, lo: usize, hi: usize, pos: usize) -> usize {
        if lo == hi {
            return self.new_node(0, 0, self.count[prev] + 1);
        }
        let mid = (lo + hi) / 2;
        let (new_left, new_right) = if pos <= mid {
            (self.update(self.left[prev], lo, mid, pos), self.right[prev])
        } else {
            (self.left[prev], self.update(self.right[prev], mid + 1, hi, pos))
        };
        let count = self.count[new_left] + self.count[new_right];
        self.new_node(new_left, new_right, count)
    }

    // 直前のバージョンに要素posを1個追加した新バージョンを作る
    fn add_version(&mut self, pos: usize) {
        let prev = *self.roots.last().unwrap();
        let root = self.update(prev, 0, self.size - 1, pos);
        self.roots.push(root);
    }

    // バージョンver_lとver_rの差分でk番目(0-indexed)に小さい圧縮値を返す
    fn kth_smallest(&self, ver_l: usize, ver_r: usize, mut lo: usize, mut hi: usize, mut k: usize) -> usize {
        let (mut node_l, mut node_r) = (self.roots[ver_l], self.roots[ver_r]);
        while lo < hi {
            let mid = (lo + hi) / 2;
            let left_count = self.count[self.left[node_r]] - self.count[self.left[node_l]];
            if k < left_count {
                node_l = self.left[node_l];
                node_r = self.left[node_r];
                hi = mid;
            } else {
                k -= left_count;
                node_l = self.right[node_l];
                node_r = self.right[node_r];
                lo = mid + 1;
            }
        }
        lo
    }
}

// queries: (l, r, k) 0-indexed半開区間[l, r)でk番目(0-indexed)に小さい値
fn range_kth_smallest(a: &[i32], queries: &[(usize, usize, usize)]) -> Vec<i32> {
    let mut sorted_vals: Vec<i32> = a.to_vec();
    sorted_vals.sort_unstable();
    sorted_vals.dedup();
    let compress: HashMap<i32, usize> =
        sorted_vals.iter().enumerate().map(|(i, &v)| (v, i)).collect();

    let mut pst = PersistentSegmentTree::new(sorted_vals.len());
    for v in a {
        pst.add_version(compress[v]);
    }
    queries
        .iter()
        .map(|&(l, r, k)| sorted_vals[pst.kth_smallest(l, r, 0, sorted_vals.len() - 1, k)])
        .collect()
}
```

```csharp
using System.Collections.Generic;

class PersistentSegmentTree
{
    private readonly int _size;
    // 各ノード: 左の子・右の子のインデックスと、その区間の個数
    private readonly List<int> _left = new() { 0 };
    private readonly List<int> _right = new() { 0 };
    private readonly List<int> _count = new() { 0 };
    private readonly List<int> _roots = new();

    public PersistentSegmentTree(int size)
    {
        _size = size;
        _roots.Add(Build(0, size - 1));
    }

    private int NewNode(int left, int right, int count)
    {
        _left.Add(left);
        _right.Add(right);
        _count.Add(count);
        return _count.Count - 1;
    }

    private int Build(int lo, int hi)
    {
        if (lo == hi) return NewNode(0, 0, 0);
        int mid = (lo + hi) / 2;
        int l = Build(lo, mid);
        int r = Build(mid + 1, hi);
        return NewNode(l, r, 0);
    }

    private int Update(int prev, int lo, int hi, int pos)
    {
        if (lo == hi) return NewNode(0, 0, _count[prev] + 1);
        int mid = (lo + hi) / 2;
        int newLeft, newRight;
        if (pos <= mid)
        {
            newLeft = Update(_left[prev], lo, mid, pos);
            newRight = _right[prev];
        }
        else
        {
            newLeft = _left[prev];
            newRight = Update(_right[prev], mid + 1, hi, pos);
        }
        return NewNode(newLeft, newRight, _count[newLeft] + _count[newRight]);
    }

    // 直前のバージョンに要素posを1個追加した新バージョンを作る
    public void AddVersion(int pos)
    {
        _roots.Add(Update(_roots[^1], 0, _size - 1, pos));
    }

    // バージョンverLとverRの差分でk番目(0-indexed)に小さい圧縮値を返す
    public int KthSmallest(int verL, int verR, int lo, int hi, int k)
    {
        int nodeL = _roots[verL], nodeR = _roots[verR];
        while (lo < hi)
        {
            int mid = (lo + hi) / 2;
            int leftCount = _count[_left[nodeR]] - _count[_left[nodeL]];
            if (k < leftCount)
            {
                nodeL = _left[nodeL];
                nodeR = _left[nodeR];
                hi = mid;
            }
            else
            {
                k -= leftCount;
                nodeL = _right[nodeL];
                nodeR = _right[nodeR];
                lo = mid + 1;
            }
        }
        return lo;
    }
}

// queries: (l, r, k) 0-indexed半開区間[l, r)でk番目(0-indexed)に小さい値
static List<int> RangeKthSmallest(List<int> a, List<(int l, int r, int k)> queries)
{
    var sortedVals = new List<int>(new HashSet<int>(a));
    sortedVals.Sort();
    var compress = new Dictionary<int, int>();
    for (int i = 0; i < sortedVals.Count; i++) compress[sortedVals[i]] = i;

    var pst = new PersistentSegmentTree(sortedVals.Count);
    foreach (int v in a) pst.AddVersion(compress[v]);

    var answers = new List<int>();
    foreach (var (l, r, k) in queries)
    {
        int idx = pst.KthSmallest(l, r, 0, sortedVals.Count - 1, k);
        answers.Add(sortedVals[idx]);
    }
    return answers;
}
```
