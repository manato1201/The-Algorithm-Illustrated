---
name: LSM木(Log-Structured Merge-Tree)
category: データ構造
subcategory: 木構造
complexity: 書き込みは償却で対数程度(方式依存)、読み取りはrun/レベル数に比例
summary: 書き込みをメモリに溜めて整列済みrunとして書き出し、後で併合する。ランダム書き込みを順次書き込みに変えるストレージ構造。
---

## 概要

B木のようなその場更新型の索引は、ランダムな位置への小さな書き込みを大量に発生させる。LSM木は書き込みをまずメモリ上の表(memtable)に受け、満ちたら整列済みのファイル(run)として順次書き出すことで、ディスクへの書き込みを大きな順次アクセスに変換する。LevelDBやRocksDB、Cassandraなど、書き込みの多いデータベースの土台になっている。

## 仕組み

1. **書き込み**: memtable(平衡木やスキップリスト)に記録する。削除はtombstoneという削除印を書く
2. **flush**: memtableが満ちたら、整列済みのままrunとしてディスクへ書き出す
3. **読み取り**: memtable→新しいrun→古いrunの順に探し、最初に見つかった値を採用する。ブルームフィルタで「無いrun」を飛ばすのが定石
4. **コンパクション**: 複数のrunをマージソートの要領で併合し、古い値を捨てる。tombstoneで消えたキーを実際に捨ててよいのは、それより古いrunや参照中のスナップショットが残っていない場合に限る(一部だけを併合してtombstoneを捨てると、古いrunの値が復活する)

runをレベルに分けて管理し、レベルごとに容量を大きくしていく方式が一般的である。

## 特性・トレードオフ

- **書き込み**: 順次書き込み中心で高速。同じキーの更新も追記で済む
- **読み取り**: 複数のrunを探す分だけ遅くなりやすく、ブルームフィルタやキャッシュで補う
- **空間増幅**: コンパクション前は古いバージョンが残るため、一時的に容量を多く使う。コンパクション自体のI/Oも負荷になる
- **使いどころ**: ログ・時系列・キーバリューストアなど書き込み中心のワークロード

## 使うときの注意

コンパクションを怠るとrunが増え続け、読み取りが劣化する。逆に頻繁すぎると書き込み増幅が大きくなるため、レベルの容量比やトリガ条件の調整が運用の要になる。

## 実装例

値-1をtombstoneとして、2回のflushとコンパクションを行う例。併合結果は[(20, 2), (30, 1), (40, 1)]になる(このため値として-1自体は格納できない。また実装例の読み取りはrun内を線形走査する簡易版で、実用実装では二分探索やブルームフィルタを使う)。

```python
class LsmTree:
    def __init__(self):
        self.memtable = {}
        self.runs = []  # 古い順の整列済みrun

    def put(self, key, value):
        self.memtable[key] = value

    def delete(self, key):
        self.memtable[key] = -1  # tombstone

    def flush(self):
        self.runs.append(sorted(self.memtable.items()))
        self.memtable = {}

    def get(self, key):
        if key in self.memtable:
            value = self.memtable[key]
            return None if value == -1 else value
        for run in reversed(self.runs):  # 新しいrunから探す
            for k, v in run:
                if k == key:
                    return None if v == -1 else v
        return None

    def compact(self):
        merged = {}
        for run in self.runs:  # 新しいrunの値で上書き
            for k, v in run:
                merged[k] = v
        items = [(k, v) for k, v in sorted(merged.items()) if v != -1]
        self.runs = [items]
        return items
```

```typescript
class LsmTree {
  private memtable = new Map<number, number>();
  private runs: Array<Array<[number, number]>> = []; // 古い順の整列済みrun

  put(key: number, value: number): void {
    this.memtable.set(key, value);
  }

  delete(key: number): void {
    this.memtable.set(key, -1); // tombstone
  }

  flush(): void {
    const run = [...this.memtable.entries()].sort((a, b) => a[0] - b[0]);
    this.runs.push(run);
    this.memtable.clear();
  }

  get(key: number): number | null {
    if (this.memtable.has(key)) {
      const value = this.memtable.get(key) as number;
      return value === -1 ? null : value;
    }
    for (let i = this.runs.length - 1; i >= 0; i -= 1) {
      for (const [k, v] of this.runs[i]) {
        if (k === key) return v === -1 ? null : v;
      }
    }
    return null;
  }

  compact(): Array<[number, number]> {
    const merged = new Map<number, number>();
    for (const run of this.runs) {
      for (const [k, v] of run) merged.set(k, v); // 新しいrunで上書き
    }
    const items = [...merged.entries()]
      .filter(([, v]) => v !== -1)
      .sort((a, b) => a[0] - b[0]);
    this.runs = [items];
    return items;
  }
}
```

```cpp
#include <algorithm>
#include <map>
#include <optional>
#include <utility>
#include <vector>

class LsmTree {
    std::map<int, int> memtable;
    // 古い順の整列済みrun
    std::vector<std::vector<std::pair<int, int>>> runs;

public:
    void put(int key, int value) { memtable[key] = value; }

    void erase(int key) { memtable[key] = -1; }  // tombstone

    void flush() {
        runs.emplace_back(memtable.begin(), memtable.end());
        memtable.clear();
    }

    std::optional<int> get(int key) const {
        auto it = memtable.find(key);
        if (it != memtable.end()) {
            if (it->second == -1) return std::nullopt;
            return it->second;
        }
        for (int i = (int)runs.size() - 1; i >= 0; --i) {
            for (auto [k, v] : runs[i]) {
                if (k == key) {
                    if (v == -1) return std::nullopt;
                    return v;
                }
            }
        }
        return std::nullopt;
    }

    std::vector<std::pair<int, int>> compact() {
        std::map<int, int> merged;
        for (const auto& run : runs)
            for (auto [k, v] : run) merged[k] = v;  // 新しいrunで上書き
        std::vector<std::pair<int, int>> items;
        for (auto [k, v] : merged)
            if (v != -1) items.emplace_back(k, v);
        runs = {items};
        return items;
    }
};
```

```rust
use std::collections::BTreeMap;

struct LsmTree {
    memtable: BTreeMap<i32, i32>,
    runs: Vec<Vec<(i32, i32)>>, // 古い順の整列済みrun
}

impl LsmTree {
    fn new() -> Self {
        LsmTree { memtable: BTreeMap::new(), runs: Vec::new() }
    }

    fn put(&mut self, key: i32, value: i32) {
        self.memtable.insert(key, value);
    }

    fn delete(&mut self, key: i32) {
        self.memtable.insert(key, -1); // tombstone
    }

    fn flush(&mut self) {
        let run: Vec<(i32, i32)> =
            self.memtable.iter().map(|(&k, &v)| (k, v)).collect();
        self.runs.push(run);
        self.memtable.clear();
    }

    fn get(&self, key: i32) -> Option<i32> {
        if let Some(&v) = self.memtable.get(&key) {
            return if v == -1 { None } else { Some(v) };
        }
        for run in self.runs.iter().rev() {
            for &(k, v) in run {
                if k == key {
                    return if v == -1 { None } else { Some(v) };
                }
            }
        }
        None
    }

    fn compact(&mut self) -> Vec<(i32, i32)> {
        let mut merged = BTreeMap::new();
        for run in &self.runs {
            for &(k, v) in run {
                merged.insert(k, v); // 新しいrunで上書き
            }
        }
        let items: Vec<(i32, i32)> =
            merged.into_iter().filter(|&(_, v)| v != -1).collect();
        self.runs = vec![items.clone()];
        items
    }
}
```

```csharp
using System.Collections.Generic;

class LsmTree
{
    private readonly SortedDictionary<int, int> memtable =
        new SortedDictionary<int, int>();
    // 古い順の整列済みrun
    private List<List<KeyValuePair<int, int>>> runs =
        new List<List<KeyValuePair<int, int>>>();

    public void Put(int key, int value) { memtable[key] = value; }

    public void Delete(int key) { memtable[key] = -1; } // tombstone

    public void Flush()
    {
        runs.Add(new List<KeyValuePair<int, int>>(memtable));
        memtable.Clear();
    }

    public int? Get(int key)
    {
        if (memtable.TryGetValue(key, out int value))
            return value == -1 ? (int?)null : value;
        for (int i = runs.Count - 1; i >= 0; i--)
        {
            foreach (var pair in runs[i])
            {
                if (pair.Key == key)
                    return pair.Value == -1 ? (int?)null : pair.Value;
            }
        }
        return null;
    }

    public List<KeyValuePair<int, int>> Compact()
    {
        var merged = new SortedDictionary<int, int>();
        foreach (var run in runs)
            foreach (var pair in run)
                merged[pair.Key] = pair.Value; // 新しいrunで上書き
        var items = new List<KeyValuePair<int, int>>();
        foreach (var pair in merged)
            if (pair.Value != -1) items.Add(pair);
        runs = new List<List<KeyValuePair<int, int>>> { items };
        return items;
    }
}
```
