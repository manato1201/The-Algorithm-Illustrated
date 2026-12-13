---
name: 拡張可能ハッシュ(Extendible Hashing)
category: データ構造
subcategory: 確率的・キャッシュ構造
complexity: 検索はディレクトリ1回+バケット1回、挿入は平均 O(1)(条件付き)
summary: ハッシュの先頭ビットで引くディレクトリとバケットを分離し、溢れたバケットだけを分割して育てる動的ハッシュ。
---

## 概要

ファイル索引では、データが増えるたびに全体をリハッシュするのは高くつく。拡張可能ハッシュは、ハッシュ値の先頭ビットで引くディレクトリ(ポインタ配列)と、実データを入れるバケットを分離する。バケットが溢れたらそのバケットだけを分割し、必要ならディレクトリを倍に広げる。全体の再配置なしに、少しずつ成長できるのが狙いである。

## 仕組み

全体深さgはディレクトリが使うハッシュ先頭ビット数、局所深さは各バケットが区別に使うビット数である。

1. **検索**: ハッシュ先頭gビットでディレクトリを引き、指されたバケット内を探す
2. **挿入**: バケットに空きがあれば入れる。満杯ならバケットを分割し、局所深さを1増やしてキーを振り分ける。分割後も同じバケットが満杯なら、分割を繰り返す
3. 局所深さが全体深さに等しいバケットを分割するときは、先にディレクトリを倍に広げて全体深さを増やす
4. 複数のディレクトリエントリが同じバケットを指すことで、分割していない部分は共有される

ディレクトリはメモリに置き、バケットはディスクに置く、という使い分けが想定されている。

## 特性・トレードオフ

- **計算量**: 検索はディレクトリ1回+バケット内の走査(容量が定数なら平均O(1))。分割は溢れたバケットのキーだけを動かすが、ディレクトリの倍増にはディレクトリサイズに比例するコストがかかる
- **成長の滑らかさ**: 全体リハッシュが不要で、少しずつ容量を増やせる
- **弱点**: ハッシュの偏りが強いとディレクトリだけが巨大化する。ディレクトリ自体のメモリも無視できない
- **使いどころ**: ファイル索引、データベースの動的ハッシュ索引

## 使うときの注意

ハッシュ値の先頭ビットが偏っていると、分割してもキーが分かれずディレクトリが際限なく育つ。ハッシュ関数には先頭ビットまでよく混ざるものを使うこと。

## 実装例

キー[10, 25, 33, 47, 58, 71, 86, 99]をバケット容量2で挿入する例。最終的に全体深さ3、ディレクトリは[0, 0, 3, 4, 1, 1, 2, 2]になる。

```python
def mix32(key, seed):
    x = ((key ^ seed) * 2654435761) & 0xFFFFFFFF
    x ^= x >> 15
    x = (x * 2246822519) & 0xFFFFFFFF
    x ^= x >> 13
    return x


CAPACITY = 2


class ExtendibleHash:
    def __init__(self):
        self.global_depth = 1
        self.directory = [0, 1]
        self.buckets = [[], []]
        self.local_depth = [1, 1]

    def _index(self, key):
        return mix32(key, 5) >> (32 - self.global_depth)

    def contains(self, key):
        bucket = self.directory[self._index(key)]
        return key in self.buckets[bucket]

    def insert(self, key):
        while True:
            bucket = self.directory[self._index(key)]
            if len(self.buckets[bucket]) < CAPACITY:
                self.buckets[bucket].append(key)
                return
            if self.local_depth[bucket] == self.global_depth:
                # ディレクトリを倍に広げる
                self.directory = [self.directory[i // 2]
                                  for i in range(len(self.directory) * 2)]
                self.global_depth += 1
            new_bucket = len(self.buckets)
            self.buckets.append([])
            self.local_depth.append(self.local_depth[bucket] + 1)
            self.local_depth[bucket] += 1
            bit = 1 << (self.global_depth - self.local_depth[bucket])
            for i in range(len(self.directory)):
                if self.directory[i] == bucket and (i & bit):
                    self.directory[i] = new_bucket
            old = self.buckets[bucket]
            self.buckets[bucket] = []
            for x in old:
                self.buckets[self.directory[self._index(x)]].append(x)
```

```typescript
function mix32(key: number, seed: number): number {
  let x = Math.imul(key ^ seed, 2654435761) >>> 0;
  x = (x ^ (x >>> 15)) >>> 0;
  x = Math.imul(x, 2246822519) >>> 0;
  return (x ^ (x >>> 13)) >>> 0;
}

const CAPACITY = 2;

class ExtendibleHash {
  globalDepth = 1;
  directory = [0, 1];
  buckets: number[][] = [[], []];
  private localDepth = [1, 1];

  private index(key: number): number {
    return mix32(key, 5) >>> (32 - this.globalDepth);
  }

  contains(key: number): boolean {
    const bucket = this.directory[this.index(key)];
    return this.buckets[bucket].includes(key);
  }

  insert(key: number): void {
    for (;;) {
      const bucket = this.directory[this.index(key)];
      if (this.buckets[bucket].length < CAPACITY) {
        this.buckets[bucket].push(key);
        return;
      }
      if (this.localDepth[bucket] === this.globalDepth) {
        // ディレクトリを倍に広げる
        this.directory = Array.from(
          { length: this.directory.length * 2 },
          (_, i) => this.directory[i >> 1],
        );
        this.globalDepth += 1;
      }
      const newBucket = this.buckets.length;
      this.buckets.push([]);
      this.localDepth.push(this.localDepth[bucket] + 1);
      this.localDepth[bucket] += 1;
      const bit = 1 << (this.globalDepth - this.localDepth[bucket]);
      for (let i = 0; i < this.directory.length; i += 1) {
        if (this.directory[i] === bucket && (i & bit) !== 0) {
          this.directory[i] = newBucket;
        }
      }
      const old = this.buckets[bucket];
      this.buckets[bucket] = [];
      for (const x of old) {
        this.buckets[this.directory[this.index(x)]].push(x);
      }
    }
  }
}
```

```cpp
#include <cstdint>

uint32_t mix32(int key, int seed) {
    uint32_t x = static_cast<uint32_t>(key ^ seed) * 2654435761u;
    x ^= x >> 15;
    x *= 2246822519u;
    x ^= x >> 13;
    return x;
}

#include <algorithm>
#include <vector>

constexpr int CAPACITY = 2;

class ExtendibleHash {
    std::vector<int> localDepth{1, 1};

    int index(int key) const {
        return static_cast<int>(mix32(key, 5) >> (32 - globalDepth));
    }

public:
    int globalDepth = 1;
    std::vector<int> directory{0, 1};
    std::vector<std::vector<int>> buckets{{}, {}};

    bool contains(int key) const {
        int bucket = directory[index(key)];
        const auto& b = buckets[bucket];
        return std::find(b.begin(), b.end(), key) != b.end();
    }

    void insert(int key) {
        while (true) {
            int bucket = directory[index(key)];
            if ((int)buckets[bucket].size() < CAPACITY) {
                buckets[bucket].push_back(key);
                return;
            }
            if (localDepth[bucket] == globalDepth) {
                // ディレクトリを倍に広げる
                std::vector<int> next(directory.size() * 2);
                for (size_t i = 0; i < next.size(); ++i)
                    next[i] = directory[i / 2];
                directory = next;
                globalDepth += 1;
            }
            int newBucket = (int)buckets.size();
            buckets.emplace_back();
            localDepth.push_back(localDepth[bucket] + 1);
            localDepth[bucket] += 1;
            int bit = 1 << (globalDepth - localDepth[bucket]);
            for (size_t i = 0; i < directory.size(); ++i) {
                if (directory[i] == bucket && (i & bit))
                    directory[i] = newBucket;
            }
            std::vector<int> old = buckets[bucket];
            buckets[bucket].clear();
            for (int x : old) buckets[directory[index(x)]].push_back(x);
        }
    }
};
```

```rust
fn mix32(key: i32, seed: i32) -> u32 {
    let mut x = (key ^ seed) as u32;
    x = x.wrapping_mul(2654435761);
    x ^= x >> 15;
    x = x.wrapping_mul(2246822519);
    x ^= x >> 13;
    x
}

const CAPACITY: usize = 2;

struct ExtendibleHash {
    global_depth: u32,
    directory: Vec<usize>,
    buckets: Vec<Vec<i32>>,
    local_depth: Vec<u32>,
}

impl ExtendibleHash {
    fn new() -> Self {
        ExtendibleHash {
            global_depth: 1,
            directory: vec![0, 1],
            buckets: vec![Vec::new(), Vec::new()],
            local_depth: vec![1, 1],
        }
    }

    fn index(&self, key: i32) -> usize {
        (mix32(key, 5) >> (32 - self.global_depth)) as usize
    }

    fn contains(&self, key: i32) -> bool {
        let bucket = self.directory[self.index(key)];
        self.buckets[bucket].contains(&key)
    }

    fn insert(&mut self, key: i32) {
        loop {
            let bucket = self.directory[self.index(key)];
            if self.buckets[bucket].len() < CAPACITY {
                self.buckets[bucket].push(key);
                return;
            }
            if self.local_depth[bucket] == self.global_depth {
                // ディレクトリを倍に広げる
                let old = self.directory.clone();
                self.directory =
                    (0..old.len() * 2).map(|i| old[i / 2]).collect();
                self.global_depth += 1;
            }
            let new_bucket = self.buckets.len();
            self.buckets.push(Vec::new());
            self.local_depth.push(self.local_depth[bucket] + 1);
            self.local_depth[bucket] += 1;
            let bit = 1usize << (self.global_depth - self.local_depth[bucket]);
            for i in 0..self.directory.len() {
                if self.directory[i] == bucket && (i & bit) != 0 {
                    self.directory[i] = new_bucket;
                }
            }
            let old = std::mem::take(&mut self.buckets[bucket]);
            for x in old {
                let target = self.directory[self.index(x)];
                self.buckets[target].push(x);
            }
        }
    }
}
```

```csharp
using System.Collections.Generic;


static class Mix
{
    public static uint Mix32(int key, int seed)
    {
        uint x = (uint)(key ^ seed) * 2654435761u;
        x ^= x >> 15;
        x *= 2246822519u;
        x ^= x >> 13;
        return x;
    }
}

class ExtendibleHash
{
    const int Capacity = 2;
    public int GlobalDepth = 1;
    public List<int> Directory = new List<int> { 0, 1 };
    public List<List<int>> Buckets =
        new List<List<int>> { new List<int>(), new List<int>() };
    private readonly List<int> localDepth = new List<int> { 1, 1 };

    private int Index(int key)
    {
        return (int)(Mix.Mix32(key, 5) >> (32 - GlobalDepth));
    }

    public bool Contains(int key)
    {
        int bucket = Directory[Index(key)];
        return Buckets[bucket].Contains(key);
    }

    public void Insert(int key)
    {
        while (true)
        {
            int bucket = Directory[Index(key)];
            if (Buckets[bucket].Count < Capacity)
            {
                Buckets[bucket].Add(key);
                return;
            }
            if (localDepth[bucket] == GlobalDepth)
            {
                // ディレクトリを倍に広げる
                var next = new List<int>();
                for (int i = 0; i < Directory.Count * 2; i++)
                    next.Add(Directory[i / 2]);
                Directory = next;
                GlobalDepth++;
            }
            int newBucket = Buckets.Count;
            Buckets.Add(new List<int>());
            localDepth.Add(localDepth[bucket] + 1);
            localDepth[bucket]++;
            int bit = 1 << (GlobalDepth - localDepth[bucket]);
            for (int i = 0; i < Directory.Count; i++)
            {
                if (Directory[i] == bucket && (i & bit) != 0)
                    Directory[i] = newBucket;
            }
            List<int> old = Buckets[bucket];
            Buckets[bucket] = new List<int>();
            foreach (int x in old)
                Buckets[Directory[Index(x)]].Add(x);
        }
    }
}
```
