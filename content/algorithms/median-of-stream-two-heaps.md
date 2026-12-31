---
name: ストリームの中央値(2ヒープ)
category: データ構造
subcategory: 木構造
complexity: 追加O(log n)、中央値の取得O(1)
summary: 下半分を最大ヒープ、上半分を最小ヒープに分け、流れてくる値の中央値を常に即答できるようにする。
---

## 概要

値が1つずつ流れてくるたびに、その時点の中央値を答えたい場面がある。毎回並べ直すと1回あたりO(n log n)かかる。データを下半分と上半分に分け、下半分の最大値と上半分の最小値だけをすぐ取り出せるようにしておけば、中央値はその境目から読める。最大ヒープと最小ヒープを向かい合わせに使うのが定番の構成である。

## 仕組み

1. 下半分を最大ヒープ low、上半分を最小ヒープ high に保持する。low の要素はすべて high の要素以下、という不変条件を保つ
2. 新しい値は、low の最大値以下なら low へ、そうでなければ high へ入れる
3. 大きさの差が1を超えたら、多い方の頂点を反対側へ移して釣り合わせる(low が1個多い状態まで許す)
4. 中央値は、個数が奇数なら low の頂点、偶数なら low と high の頂点の平均

## 特性・トレードオフ

- **計算量**: 追加はヒープ操作でO(log n)、中央値の取得は頂点を読むだけなのでO(1)。メモリは全要素分O(n)
- **不変条件が核**: 「low の全要素 ≦ high の全要素」と「大きさの差は1以内」の2つを保つことで、境目が常に中央に来る
- **削除への弱さ**: 任意の要素の削除はヒープが苦手なため、スライディングウィンドウの中央値には遅延削除などの工夫が要る
- **近似との使い分け**: メモリを定数にしたい場合は、分位点推定の近似手法(P²アルゴリズムなど)を使う選択肢もある。なお実装例は空の状態で中央値を聞くことを想定していない(言語によりエラーやNaNになる)(Rust版だけ整数i64専用で、他言語は浮動小数点)

## 実装例

```python
import heapq

class MedianFinder:
    def __init__(self) -> None:
        self.low: list[float] = []   # 最大ヒープ(符号を反転して保持)
        self.high: list[float] = []  # 最小ヒープ

    def add_num(self, num: float) -> None:
        if not self.low or num <= -self.low[0]:
            heapq.heappush(self.low, -num)
        else:
            heapq.heappush(self.high, num)
        # 大きさの差を1以内に保つ(lowが1個多いまで許す)
        if len(self.low) > len(self.high) + 1:
            heapq.heappush(self.high, -heapq.heappop(self.low))
        elif len(self.high) > len(self.low):
            heapq.heappush(self.low, -heapq.heappop(self.high))

    def find_median(self) -> float:
        if len(self.low) > len(self.high):
            return -self.low[0]
        return (-self.low[0] + self.high[0]) / 2
```

```typescript
// 最小ヒープ/最大ヒープを兼ねる単純なヒープ実装
class Heap {
  private items: number[] = [];
  private isMax: boolean;

  constructor(isMax: boolean) {
    this.isMax = isMax;
  }

  get size(): number {
    return this.items.length;
  }

  peek(): number {
    return this.items[0];
  }

  private better(a: number, b: number): boolean {
    return this.isMax ? a > b : a < b;
  }

  push(value: number): void {
    this.items.push(value);
    let i = this.items.length - 1;
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (!this.better(this.items[i], this.items[parent])) break;
      [this.items[i], this.items[parent]] = [this.items[parent], this.items[i]];
      i = parent;
    }
  }

  pop(): number {
    const top = this.items[0];
    const last = this.items.pop() as number;
    if (this.items.length > 0) {
      this.items[0] = last;
      let i = 0;
      for (;;) {
        let best = i;
        for (const child of [2 * i + 1, 2 * i + 2]) {
          if (
            child < this.items.length &&
            this.better(this.items[child], this.items[best])
          ) {
            best = child;
          }
        }
        if (best === i) break;
        [this.items[i], this.items[best]] = [this.items[best], this.items[i]];
        i = best;
      }
    }
    return top;
  }
}

class MedianFinder {
  private low = new Heap(true); // 下半分(最大ヒープ)
  private high = new Heap(false); // 上半分(最小ヒープ)

  addNum(num: number): void {
    if (this.low.size === 0 || num <= this.low.peek()) this.low.push(num);
    else this.high.push(num);
    // 大きさの差を1以内に保つ(lowが1個多いまで許す)
    if (this.low.size > this.high.size + 1) this.high.push(this.low.pop());
    else if (this.high.size > this.low.size) this.low.push(this.high.pop());
  }

  findMedian(): number {
    if (this.low.size > this.high.size) return this.low.peek();
    return (this.low.peek() + this.high.peek()) / 2;
  }
}
```

```cpp
#include <queue>
#include <vector>
#include <functional>

class MedianFinder {
    std::priority_queue<double> low;  // 下半分(最大ヒープ)
    std::priority_queue<double, std::vector<double>, std::greater<double>> high;

public:
    void addNum(double num) {
        if (low.empty() || num <= low.top()) {
            low.push(num);
        } else {
            high.push(num);
        }
        // 大きさの差を1以内に保つ(lowが1個多いまで許す)
        if (low.size() > high.size() + 1) {
            high.push(low.top());
            low.pop();
        } else if (high.size() > low.size()) {
            low.push(high.top());
            high.pop();
        }
    }

    double findMedian() const {
        if (low.size() > high.size()) return low.top();
        return (low.top() + high.top()) / 2;
    }
};
```

```rust
use std::cmp::Reverse;
use std::collections::BinaryHeap;

struct MedianFinder {
    low: BinaryHeap<i64>,            // 下半分(最大ヒープ)
    high: BinaryHeap<Reverse<i64>>,  // 上半分(最小ヒープ)
}

impl MedianFinder {
    fn new() -> Self {
        MedianFinder {
            low: BinaryHeap::new(),
            high: BinaryHeap::new(),
        }
    }

    fn add_num(&mut self, num: i64) {
        if self.low.peek().map_or(true, |&top| num <= top) {
            self.low.push(num);
        } else {
            self.high.push(Reverse(num));
        }
        // 大きさの差を1以内に保つ(lowが1個多いまで許す)
        if self.low.len() > self.high.len() + 1 {
            let top = self.low.pop().unwrap();
            self.high.push(Reverse(top));
        } else if self.high.len() > self.low.len() {
            let Reverse(top) = self.high.pop().unwrap();
            self.low.push(top);
        }
    }

    fn find_median(&self) -> f64 {
        let low_top = *self.low.peek().unwrap() as f64;
        if self.low.len() > self.high.len() {
            low_top
        } else {
            let high_top = self.high.peek().unwrap().0 as f64;
            (low_top + high_top) / 2.0
        }
    }
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

class MedianFinder
{
    // 下半分(最大ヒープ: 優先度を負にして代用)と上半分(最小ヒープ)
    private readonly PriorityQueue<double, double> low = new();
    private readonly PriorityQueue<double, double> high = new();

    public void AddNum(double num)
    {
        if (low.Count == 0 || num <= low.Peek()) low.Enqueue(num, -num);
        else high.Enqueue(num, num);
        // 大きさの差を1以内に保つ(lowが1個多いまで許す)
        if (low.Count > high.Count + 1)
        {
            double top = low.Dequeue();
            high.Enqueue(top, top);
        }
        else if (high.Count > low.Count)
        {
            double top = high.Dequeue();
            low.Enqueue(top, -top);
        }
    }

    public double FindMedian()
    {
        if (low.Count > high.Count) return low.Peek();
        return (low.Peek() + high.Peek()) / 2;
    }
}
```
