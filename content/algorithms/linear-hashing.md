---
name: 線形ハッシュ(Linear Hashing)
category: データ構造
subcategory: 確率的・キャッシュ構造
complexity: 検索・挿入が平均 O(1)
summary: ディレクトリを持たず、分割ポインタの指すバケットを1つずつ分割して少しずつ育てる動的ハッシュ。
---

## 概要

拡張可能ハッシュはディレクトリを持つ分、メモリと偏りの問題を抱える。線形ハッシュはディレクトリを廃し、「分割ポインタ」が指すバケットを順番に1つずつ分割していくことで、表を少しずつ成長させる。溢れたバケット自体は一時的にオーバーフローさせておき、分割の順番が回ってきたときに解消する、という割り切りが特徴である。

## 仕組み

レベルlと分割ポインタpを持つ。バケット数は初期数の2^l + p個になる。

1. **アドレス計算**: まずハッシュを初期バケット数×2^lで割った余りを求める。それがp未満なら、すでに分割済みなので初期バケット数×2^(l+1)で割り直す
2. **挿入**: アドレスのバケットに入れる。溢れたらオーバーフローとして保持する
3. **分割**: 負荷率が閾値を超えたら、ポインタpのバケットを分割して末尾に新バケットを作り、pを1進める
4. pが一巡したらレベルを上げ、pを0に戻す

分割の順序が固定されているため、どのバケットが分割済みかはpだけで判定できる。

## 特性・トレードオフ

- **計算量**: ハッシュが一様に散る条件では検索・挿入は平均O(1)。分割は1バケット分だけなので、成長のコストが平準化される
- **メモリ**: ディレクトリが不要で、拡張可能ハッシュより省メモリ
- **弱点**: 溢れたバケットのオーバーフローが残る間、そのバケットの検索は遅くなる。負荷率の閾値調整が要る
- **使いどころ**: ファイル索引、ディレクトリを持ちたくない動的ハッシュ

## 使うときの注意

アドレス計算で「p未満なら割り直す」条件を間違えると、分割済みバケットのキーが見つからなくなる。レベルとポインタの更新順序も含め、境界条件を丁寧にテストすること。

## 実装例

初期4バケット・容量2でキー[4, 8, 12, 5, 9, 13, 6, 10, 14, 7, 11, 15]を挿入する例。負荷率(キー数/(バケット数×容量))が0.75を超えるたびに分割が進み、最終的にレベル1・8バケットになる。

```python
INITIAL_BUCKETS = 4
CAPACITY = 2


class LinearHash:
    def __init__(self):
        self.buckets = [[] for _ in range(INITIAL_BUCKETS)]
        self.level = 0
        self.split_pointer = 0
        self.total = 0

    def _address(self, key):
        a = key % (INITIAL_BUCKETS * 2 ** self.level)
        if a < self.split_pointer:
            a = key % (INITIAL_BUCKETS * 2 ** (self.level + 1))
        return a

    def contains(self, key):
        return key in self.buckets[self._address(key)]

    def insert(self, key):
        self.buckets[self._address(key)].append(key)
        self.total += 1
        if self.total / (len(self.buckets) * CAPACITY) > 0.75:
            self._split()

    def _split(self):
        # 分割ポインタの指すバケットを分割する
        self.buckets.append([])
        old = self.buckets[self.split_pointer]
        self.buckets[self.split_pointer] = []
        self.split_pointer += 1
        if self.split_pointer == INITIAL_BUCKETS * 2 ** self.level:
            self.level += 1
            self.split_pointer = 0
        for x in old:
            self.buckets[self._address(x)].append(x)
```

```typescript
const INITIAL_BUCKETS = 4;
const CAPACITY = 2;

class LinearHash {
  buckets: number[][] = Array.from({ length: INITIAL_BUCKETS }, () => []);
  level = 0;
  splitPointer = 0;
  private total = 0;

  private address(key: number): number {
    const a = key % (INITIAL_BUCKETS * 2 ** this.level);
    return a < this.splitPointer
      ? key % (INITIAL_BUCKETS * 2 ** (this.level + 1))
      : a;
  }

  contains(key: number): boolean {
    return this.buckets[this.address(key)].includes(key);
  }

  insert(key: number): void {
    this.buckets[this.address(key)].push(key);
    this.total += 1;
    if (this.total / (this.buckets.length * CAPACITY) > 0.75) {
      this.split();
    }
  }

  private split(): void {
    // 分割ポインタの指すバケットを分割する
    this.buckets.push([]);
    const old = this.buckets[this.splitPointer];
    this.buckets[this.splitPointer] = [];
    this.splitPointer += 1;
    if (this.splitPointer === INITIAL_BUCKETS * 2 ** this.level) {
      this.level += 1;
      this.splitPointer = 0;
    }
    for (const x of old) this.buckets[this.address(x)].push(x);
  }
}
```

```cpp
#include <algorithm>
#include <vector>

constexpr int INITIAL_BUCKETS = 4;
constexpr int CAPACITY = 2;

class LinearHash {
    int total = 0;

    int address(int key) const {
        int a = key % (INITIAL_BUCKETS * (1 << level));
        if (a < splitPointer)
            a = key % (INITIAL_BUCKETS * (1 << (level + 1)));
        return a;
    }

    void split() {
        // 分割ポインタの指すバケットを分割する
        buckets.emplace_back();
        std::vector<int> old = buckets[splitPointer];
        buckets[splitPointer].clear();
        splitPointer += 1;
        if (splitPointer == INITIAL_BUCKETS * (1 << level)) {
            level += 1;
            splitPointer = 0;
        }
        for (int x : old) buckets[address(x)].push_back(x);
    }

public:
    std::vector<std::vector<int>> buckets;
    int level = 0;
    int splitPointer = 0;

    LinearHash() : buckets(INITIAL_BUCKETS) {}

    bool contains(int key) const {
        const auto& b = buckets[address(key)];
        return std::find(b.begin(), b.end(), key) != b.end();
    }

    void insert(int key) {
        buckets[address(key)].push_back(key);
        total += 1;
        if ((double)total / ((int)buckets.size() * CAPACITY) > 0.75)
            split();
    }
};
```

```rust
const INITIAL_BUCKETS: usize = 4;
const CAPACITY: usize = 2;

struct LinearHash {
    buckets: Vec<Vec<i32>>,
    level: u32,
    split_pointer: usize,
    total: usize,
}

impl LinearHash {
    fn new() -> Self {
        LinearHash {
            buckets: vec![Vec::new(); INITIAL_BUCKETS],
            level: 0,
            split_pointer: 0,
            total: 0,
        }
    }

    fn address(&self, key: i32) -> usize {
        let a = (key as usize) % (INITIAL_BUCKETS << self.level);
        if a < self.split_pointer {
            (key as usize) % (INITIAL_BUCKETS << (self.level + 1))
        } else {
            a
        }
    }

    fn contains(&self, key: i32) -> bool {
        self.buckets[self.address(key)].contains(&key)
    }

    fn insert(&mut self, key: i32) {
        let at = self.address(key);
        self.buckets[at].push(key);
        self.total += 1;
        if self.total as f64 / (self.buckets.len() * CAPACITY) as f64 > 0.75 {
            self.split();
        }
    }

    fn split(&mut self) {
        // 分割ポインタの指すバケットを分割する
        self.buckets.push(Vec::new());
        let old = std::mem::take(&mut self.buckets[self.split_pointer]);
        self.split_pointer += 1;
        if self.split_pointer == (INITIAL_BUCKETS << self.level) {
            self.level += 1;
            self.split_pointer = 0;
        }
        for x in old {
            let at = self.address(x);
            self.buckets[at].push(x);
        }
    }
}
```

```csharp
using System.Collections.Generic;

class LinearHash
{
    const int InitialBuckets = 4;
    const int Capacity = 2;
    public List<List<int>> Buckets = new List<List<int>>();
    public int Level = 0;
    public int SplitPointer = 0;
    private int total = 0;

    public LinearHash()
    {
        for (int i = 0; i < InitialBuckets; i++)
            Buckets.Add(new List<int>());
    }

    private int Address(int key)
    {
        int a = key % (InitialBuckets << Level);
        if (a < SplitPointer)
            a = key % (InitialBuckets << (Level + 1));
        return a;
    }

    public bool Contains(int key)
    {
        return Buckets[Address(key)].Contains(key);
    }

    public void Insert(int key)
    {
        Buckets[Address(key)].Add(key);
        total++;
        if ((double)total / (Buckets.Count * Capacity) > 0.75)
            Split();
    }

    private void Split()
    {
        // 分割ポインタの指すバケットを分割する
        Buckets.Add(new List<int>());
        List<int> old = Buckets[SplitPointer];
        Buckets[SplitPointer] = new List<int>();
        SplitPointer++;
        if (SplitPointer == (InitialBuckets << Level))
        {
            Level++;
            SplitPointer = 0;
        }
        foreach (int x in old)
            Buckets[Address(x)].Add(x);
    }
}
```
