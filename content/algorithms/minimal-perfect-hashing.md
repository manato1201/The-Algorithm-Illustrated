---
name: 完全ハッシュ(FKS方式)
category: データ構造
subcategory: 確率的・キャッシュ構造
complexity: 検索が最悪 O(1)、構築は期待 O(n)
summary: 静的なキー集合を衝突なしで配列に写す2段ハッシュ(FKS方式)。検索は2回のハッシュで1スロットだけ見ればよい。スロット数はキー数より多く、「最小」ではない。
---

## 概要

辞書の単語表やコンパイラのキーワード表のように、キー集合が固定されている場面では、衝突を一切起こさないハッシュ関数を事前に構築できる。FKS方式は2段構成で、第1段でキーをバケットに分け、第2段ではバケットごとに「キー数の2乗」のスロットを確保して衝突のないシードを探す。2乗の確保により、ランダムなシードで衝突が起きない確率が高くなり、全体のスロット数は期待O(n)に収まる。

## 仕組み

1. **第1段**: ハッシュでキーをm個のバケットへ振り分ける。全体のスロット数を期待O(n)に収めるには、mをキー数nと同程度(Theta(n))に取る必要がある
2. **第2段**: バケットごとにキー数kに対してk²スロットを確保し、衝突が起きないシードが見つかるまで試す
3. **検索**: 第1段でバケットを決め、そのバケットのシードでスロット位置を計算する。見るのは1スロットだけ

「最小完全ハッシュ」はスロット数がちょうどキー数nであることを指し、FKS方式はそれを満たさない(FKSは完全ハッシュであり、期待O(n)スロットを使う)。定数倍を詰めて最小に近づける改良方式も知られている。キー集合に無いキーを引くと無関係なスロットを指すため、キー自体の照合は別途必要になる。

## 特性・トレードオフ

- **検索**: 最悪でもO(1)で、衝突による再探査がない。読み取り専用データに最適
- **メモリ**: 期待O(n)スロット。ただしFKSの定数倍は小さくなく、実用ではより詰めた方式が使われる
- **弱点**: 静的構造で、キーの追加・削除のたびに再構築が要る。構築はシード探索を含むため時間がかかる
- **使いどころ**: キーワード表、静的な辞書・ルーティング表、完全ハッシュが必要な索引

## 使うときの注意

存在しないキーを検索しても何らかのスロットが返るため、スロットにキー自体(または指紋)を保存して照合しないと誤判定になる。

## 実装例

キー[10, 25, 33, 47, 58, 71, 86, 99]を4バケットのFKS方式で配置する例。合計18スロットで衝突は0件になる(バケット数4はこの例専用の固定値で、キー数が増える場合はバケット数もキー数に比例させる)。

```python
def mix32(key, seed):
    x = ((key ^ seed) * 2654435761) & 0xFFFFFFFF
    x ^= x >> 15
    x = (x * 2246822519) & 0xFFFFFFFF
    x ^= x >> 13
    return x


BUCKETS = 4


class MinimalPerfectHash:
    def __init__(self, keys):
        buckets = [[] for _ in range(BUCKETS)]
        for key in keys:
            buckets[mix32(key, 3) % BUCKETS].append(key)
        self.offsets = []
        self.seeds = []
        self.sizes = []
        self.slots = []
        for bucket in buckets:
            size = max(1, len(bucket) ** 2)
            seed = 1
            while True:
                positions = [mix32(k, 100 + seed) % size for k in bucket]
                if len(set(positions)) == len(bucket):
                    break
                seed += 1
            self.offsets.append(len(self.slots))
            self.seeds.append(seed)
            self.sizes.append(size)
            segment = [-1] * size
            for key in bucket:
                segment[mix32(key, 100 + seed) % size] = key
            self.slots.extend(segment)

    def slot_of(self, key):
        bucket = mix32(key, 3) % BUCKETS
        return (self.offsets[bucket]
                + mix32(key, 100 + self.seeds[bucket]) % self.sizes[bucket])
```

```typescript
function mix32(key: number, seed: number): number {
  let x = Math.imul(key ^ seed, 2654435761) >>> 0;
  x = (x ^ (x >>> 15)) >>> 0;
  x = Math.imul(x, 2246822519) >>> 0;
  return (x ^ (x >>> 13)) >>> 0;
}

const BUCKETS = 4;

class MinimalPerfectHash {
  slots: number[] = [];
  private offsets: number[] = [];
  private seeds: number[] = [];
  private sizes: number[] = [];

  constructor(keys: number[]) {
    const buckets: number[][] = Array.from({ length: BUCKETS }, () => []);
    for (const key of keys) buckets[mix32(key, 3) % BUCKETS].push(key);
    for (const bucket of buckets) {
      const size = Math.max(1, bucket.length * bucket.length);
      let seed = 1;
      for (;;) {
        const positions = bucket.map((k) => mix32(k, 100 + seed) % size);
        if (new Set(positions).size === bucket.length) break;
        seed += 1;
      }
      this.offsets.push(this.slots.length);
      this.seeds.push(seed);
      this.sizes.push(size);
      const segment = new Array<number>(size).fill(-1);
      for (const key of bucket) segment[mix32(key, 100 + seed) % size] = key;
      this.slots.push(...segment);
    }
  }

  slotOf(key: number): number {
    const bucket = mix32(key, 3) % BUCKETS;
    return (
      this.offsets[bucket] +
      (mix32(key, 100 + this.seeds[bucket]) % this.sizes[bucket])
    );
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
#include <set>
#include <vector>

constexpr int BUCKETS = 4;

class MinimalPerfectHash {
    std::vector<int> offsets;
    std::vector<int> seeds;
    std::vector<int> sizes;

public:
    std::vector<int> slots;

    explicit MinimalPerfectHash(const std::vector<int>& keys) {
        std::vector<std::vector<int>> buckets(BUCKETS);
        for (int key : keys) buckets[mix32(key, 3) % BUCKETS].push_back(key);
        for (const auto& bucket : buckets) {
            int size = std::max(1, (int)bucket.size() * (int)bucket.size());
            int seed = 1;
            while (true) {
                std::set<int> positions;
                for (int k : bucket)
                    positions.insert((int)(mix32(k, 100 + seed) % size));
                if ((int)positions.size() == (int)bucket.size()) break;
                ++seed;
            }
            offsets.push_back((int)slots.size());
            seeds.push_back(seed);
            sizes.push_back(size);
            std::vector<int> segment(size, -1);
            for (int key : bucket)
                segment[mix32(key, 100 + seed) % size] = key;
            slots.insert(slots.end(), segment.begin(), segment.end());
        }
    }

    int slotOf(int key) const {
        int bucket = (int)(mix32(key, 3) % BUCKETS);
        return offsets[bucket] +
               (int)(mix32(key, 100 + seeds[bucket]) % sizes[bucket]);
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

use std::collections::HashSet;

const BUCKETS: usize = 4;

struct MinimalPerfectHash {
    slots: Vec<i32>,
    offsets: Vec<usize>,
    seeds: Vec<i32>,
    sizes: Vec<usize>,
}

impl MinimalPerfectHash {
    fn new(keys: &[i32]) -> Self {
        let mut buckets: Vec<Vec<i32>> = vec![Vec::new(); BUCKETS];
        for &key in keys {
            buckets[(mix32(key, 3) as usize) % BUCKETS].push(key);
        }
        let mut mph = MinimalPerfectHash {
            slots: Vec::new(),
            offsets: Vec::new(),
            seeds: Vec::new(),
            sizes: Vec::new(),
        };
        for bucket in &buckets {
            let size = (bucket.len() * bucket.len()).max(1);
            let mut seed = 1;
            loop {
                let positions: HashSet<usize> = bucket
                    .iter()
                    .map(|&k| (mix32(k, 100 + seed) as usize) % size)
                    .collect();
                if positions.len() == bucket.len() {
                    break;
                }
                seed += 1;
            }
            mph.offsets.push(mph.slots.len());
            mph.seeds.push(seed);
            mph.sizes.push(size);
            let mut segment = vec![-1; size];
            for &key in bucket {
                segment[(mix32(key, 100 + seed) as usize) % size] = key;
            }
            mph.slots.extend(segment);
        }
        mph
    }

    fn slot_of(&self, key: i32) -> usize {
        let bucket = (mix32(key, 3) as usize) % BUCKETS;
        self.offsets[bucket]
            + (mix32(key, 100 + self.seeds[bucket]) as usize) % self.sizes[bucket]
    }
}
```

```csharp
using System;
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

class MinimalPerfectHash
{
    const int BucketCount = 4;
    public List<int> Slots = new List<int>();
    private readonly List<int> offsets = new List<int>();
    private readonly List<int> seeds = new List<int>();
    private readonly List<int> sizes = new List<int>();

    public MinimalPerfectHash(int[] keys)
    {
        var buckets = new List<int>[BucketCount];
        for (int i = 0; i < BucketCount; i++) buckets[i] = new List<int>();
        foreach (int key in keys)
            buckets[(int)(Mix.Mix32(key, 3) % BucketCount)].Add(key);
        foreach (var bucket in buckets)
        {
            int size = Math.Max(1, bucket.Count * bucket.Count);
            int seed = 1;
            while (true)
            {
                var positions = new HashSet<int>();
                foreach (int k in bucket)
                    positions.Add((int)(Mix.Mix32(k, 100 + seed) % size));
                if (positions.Count == bucket.Count) break;
                seed++;
            }
            offsets.Add(Slots.Count);
            seeds.Add(seed);
            sizes.Add(size);
            var segment = new int[size];
            for (int i = 0; i < size; i++) segment[i] = -1;
            foreach (int key in bucket)
                segment[(int)(Mix.Mix32(key, 100 + seed) % size)] = key;
            Slots.AddRange(segment);
        }
    }

    public int SlotOf(int key)
    {
        int bucket = (int)(Mix.Mix32(key, 3) % BucketCount);
        return offsets[bucket]
            + (int)(Mix.Mix32(key, 100 + seeds[bucket]) % sizes[bucket]);
    }
}
```
