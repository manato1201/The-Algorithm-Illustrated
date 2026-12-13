---
name: 線形探査法によるハッシュ探索(Linear Probing)
category: 探索
subcategory: 配列探索
complexity: O(1)(平均)、O(n)(最悪)
summary: ハッシュ値の位置が埋まっていたら次のスロットへ1つずつずらして探す、最も単純なオープンアドレス法のハッシュ探索。
---

## 概要

ハッシュテーブルでキーの衝突が起きたとき、別のリストを吊るして対処する「チェイン法」とは別に、**テーブル自体の中で空きスロットを探す**というアプローチがある。線形探査法はその中で最も単純な方式で、ハッシュ関数が指したスロットが既に使われていたら、隣のスロットを順番に(1つずつずらして)確認していく。追加のポインタやリストを一切必要とせず配列だけで完結するため、メモリ局所性が高く、CPUキャッシュとの相性が良いことから、実用上は理論計算量以上の性能が出ることがある。

## 仕組み

1. キーをハッシュ関数にかけ、テーブル内の初期位置(スロット)を求める
2. **挿入時**: そのスロットが空いていればキーを格納する。既に別のキーで埋まっていれば、次のスロット(末尾まで来たら先頭に戻る)を確認し、空きが見つかるまで繰り返す
3. **探索時**: 初期位置から順にスロットを確認する。目的のキーが見つかれば成功。**空のスロットに到達したら「そのキーは存在しない」と判定して探索を打ち切る**(空スロットより先には絶対に無いという性質を利用する)
4. **削除時の注意**: 単純にスロットを空にすると、それより後ろにあるはずのキーが「空スロットで探索が打ち切られる」ことで見つからなくなる。そのため削除済みスロットには「削除済みマーカー(トゥームストーン)」を置き、探索時はマーカーを飛ばして続行し、挿入時はマーカーの位置を再利用する
5. テーブルの使用率(ロードファクター)が一定(通常0.7前後)を超えたら、より大きなテーブルへ全要素を再ハッシュする

## 特性・トレードオフ

- **計算量**: ロードファクターが低ければ平均O(1)。ただしロードファクターが1に近づくと「クラスタリング」(埋まったスロットが連なり、次の空きを探すための走査が長くなる現象)が急激に悪化し、最悪O(n)になる
- **メモリ局所性が高い**: チェイン法がポインタを辿るためキャッシュミスを起こしやすいのに対し、線形探査は隣接するメモリを順に見るだけなのでCPUキャッシュに乗りやすく、実測性能で有利になることが多い
- **クラスタリングが弱点**: 連続して埋まったスロットの塊(クラスタ)ができると、そのクラスタに衝突するキーが増えるほどクラスタがさらに伸びるという悪循環(プライマリクラスタリング)が起きる。これを緩和する改良として二次探査法やダブルハッシュ法がある
- **削除の実装が煩雑**: トゥームストーンの管理を誤ると探索が正しく打ち切られず性能が劣化する。頻繁な削除が伴う用途ではチェイン法やカッコウハッシュ法の方が扱いやすい場合がある
- **使いどころ**: ロードファクターを低く保てるキャッシュや辞書実装、CPythonのdict実装のような言語処理系の内部データ構造、追加専用に近いキー集合の高速メンバーシップ判定

## 実装例

```python
class LinearProbingTable:
    _EMPTY = object()
    _DELETED = object()

    def __init__(self, capacity: int = 16) -> None:
        self.capacity = capacity
        self.size = 0
        self.slots: list[object] = [self._EMPTY] * capacity
        self.keys: list[int | None] = [None] * capacity

    def _hash(self, key: int) -> int:
        return hash(key) % self.capacity

    def _resize(self) -> None:
        old_keys = [(self.keys[i], self.slots[i]) for i in range(self.capacity)]
        self.capacity *= 2
        self.slots = [self._EMPTY] * self.capacity
        self.keys = [None] * self.capacity
        self.size = 0
        for key, slot in old_keys:
            if slot not in (self._EMPTY, self._DELETED):
                self.insert(key, slot)

    def insert(self, key: int, value: object) -> None:
        if self.size / self.capacity > 0.7:
            self._resize()
        idx = self._hash(key)
        first_deleted = -1
        while self.slots[idx] is not self._EMPTY:
            if self.slots[idx] is self._DELETED and first_deleted == -1:
                first_deleted = idx
            elif self.keys[idx] == key and self.slots[idx] is not self._DELETED:
                self.slots[idx] = value
                return
            idx = (idx + 1) % self.capacity
        target = first_deleted if first_deleted != -1 else idx
        self.keys[target] = key
        self.slots[target] = value
        self.size += 1

    def search(self, key: int) -> object | None:
        idx = self._hash(key)
        start = idx
        while self.slots[idx] is not self._EMPTY:
            if self.slots[idx] is not self._DELETED and self.keys[idx] == key:
                return self.slots[idx]
            idx = (idx + 1) % self.capacity
            if idx == start:
                break
        return None

    def delete(self, key: int) -> bool:
        idx = self._hash(key)
        start = idx
        while self.slots[idx] is not self._EMPTY:
            if self.slots[idx] is not self._DELETED and self.keys[idx] == key:
                self.slots[idx] = self._DELETED
                self.size -= 1
                return True
            idx = (idx + 1) % self.capacity
            if idx == start:
                break
        return False
```

```typescript
const EMPTY = Symbol("empty");
const DELETED = Symbol("deleted");

class LinearProbingTable {
  private capacity: number;
  private size = 0;
  private slots: (unknown | typeof EMPTY | typeof DELETED)[];
  private keys: (number | null)[];

  constructor(capacity = 16) {
    this.capacity = capacity;
    this.slots = new Array(capacity).fill(EMPTY);
    this.keys = new Array(capacity).fill(null);
  }

  private hash(key: number): number {
    // 簡易な整数ハッシュ(実運用ではより良い分散関数を使うこと)
    return Math.abs(key * 2654435761) % this.capacity;
  }

  private resize(): void {
    const old = this.keys.map((k, i) => [k, this.slots[i]] as const);
    this.capacity *= 2;
    this.slots = new Array(this.capacity).fill(EMPTY);
    this.keys = new Array(this.capacity).fill(null);
    this.size = 0;
    for (const [key, slot] of old) {
      if (key !== null && slot !== EMPTY && slot !== DELETED)
        this.insert(key, slot);
    }
  }

  insert(key: number, value: unknown): void {
    if (this.size / this.capacity > 0.7) this.resize();
    let idx = this.hash(key);
    let firstDeleted = -1;
    while (this.slots[idx] !== EMPTY) {
      if (this.slots[idx] === DELETED && firstDeleted === -1) {
        firstDeleted = idx;
      } else if (this.slots[idx] !== DELETED && this.keys[idx] === key) {
        this.slots[idx] = value;
        return;
      }
      idx = (idx + 1) % this.capacity;
    }
    const target = firstDeleted !== -1 ? firstDeleted : idx;
    this.keys[target] = key;
    this.slots[target] = value;
    this.size++;
  }

  search(key: number): unknown | undefined {
    let idx = this.hash(key);
    const start = idx;
    while (this.slots[idx] !== EMPTY) {
      if (this.slots[idx] !== DELETED && this.keys[idx] === key)
        return this.slots[idx];
      idx = (idx + 1) % this.capacity;
      if (idx === start) break;
    }
    return undefined;
  }

  delete(key: number): boolean {
    let idx = this.hash(key);
    const start = idx;
    while (this.slots[idx] !== EMPTY) {
      if (this.slots[idx] !== DELETED && this.keys[idx] === key) {
        this.slots[idx] = DELETED;
        this.size--;
        return true;
      }
      idx = (idx + 1) % this.capacity;
      if (idx === start) break;
    }
    return false;
  }
}
```

```cpp
#include <optional>
#include <utility>
#include <vector>

// 線形探査法のハッシュ表。キーはint、値は任意の型
template <typename V>
class LinearProbingTable {
public:
    explicit LinearProbingTable(int capacity = 16)
        : capacity_(capacity), slots_(capacity), keys_(capacity) {}

    void insert(int key, const V& value) {
        if (static_cast<double>(size_) / capacity_ > 0.7) resize();
        int idx = hash(key);
        int firstDeleted = -1;
        while (slots_[idx].state != State::Empty) {
            if (slots_[idx].state == State::Deleted && firstDeleted == -1) {
                firstDeleted = idx;
            } else if (slots_[idx].state != State::Deleted && keys_[idx] == key) {
                slots_[idx].value = value;  // 既存キーは上書き
                return;
            }
            idx = (idx + 1) % capacity_;
        }
        int target = firstDeleted != -1 ? firstDeleted : idx;
        keys_[target] = key;
        slots_[target] = {State::Occupied, value};
        ++size_;
    }

    std::optional<V> search(int key) const {
        int idx = hash(key);
        int start = idx;
        while (slots_[idx].state != State::Empty) {
            if (slots_[idx].state != State::Deleted && keys_[idx] == key)
                return slots_[idx].value;
            idx = (idx + 1) % capacity_;
            if (idx == start) break;
        }
        return std::nullopt;
    }

    bool erase(int key) {
        int idx = hash(key);
        int start = idx;
        while (slots_[idx].state != State::Empty) {
            if (slots_[idx].state != State::Deleted && keys_[idx] == key) {
                slots_[idx].state = State::Deleted;  // 墓標を残す
                --size_;
                return true;
            }
            idx = (idx + 1) % capacity_;
            if (idx == start) break;
        }
        return false;
    }

    int size() const { return size_; }

private:
    enum class State { Empty, Occupied, Deleted };
    struct Slot {
        State state = State::Empty;
        V value{};
    };

    int hash(int key) const {
        int h = key % capacity_;
        return h < 0 ? h + capacity_ : h;
    }

    void resize() {
        auto oldSlots = std::move(slots_);
        auto oldKeys = std::move(keys_);
        int oldCapacity = capacity_;
        capacity_ *= 2;
        slots_.assign(capacity_, Slot{});
        keys_.assign(capacity_, 0);
        size_ = 0;
        for (int i = 0; i < oldCapacity; ++i) {
            if (oldSlots[i].state == State::Occupied)
                insert(oldKeys[i], oldSlots[i].value);
        }
    }

    int capacity_;
    int size_ = 0;
    std::vector<Slot> slots_;
    std::vector<int> keys_;
};
```

```rust
// 線形探査法のハッシュ表。キーはi64、値は任意の型
#[derive(Clone)]
enum Slot<V> {
    Empty,
    Occupied(V),
    Deleted, // 墓標
}

pub struct LinearProbingTable<V> {
    capacity: usize,
    size: usize,
    slots: Vec<Slot<V>>,
    keys: Vec<i64>,
}

impl<V: Clone> LinearProbingTable<V> {
    pub fn new(capacity: usize) -> Self {
        LinearProbingTable {
            capacity,
            size: 0,
            slots: vec![Slot::Empty; capacity],
            keys: vec![0; capacity],
        }
    }

    fn hash(&self, key: i64) -> usize {
        key.rem_euclid(self.capacity as i64) as usize
    }

    fn resize(&mut self) {
        let old_slots = std::mem::replace(&mut self.slots, Vec::new());
        let old_keys = std::mem::take(&mut self.keys);
        self.capacity *= 2;
        self.slots = vec![Slot::Empty; self.capacity];
        self.keys = vec![0; self.capacity];
        self.size = 0;
        for (i, slot) in old_slots.into_iter().enumerate() {
            if let Slot::Occupied(value) = slot {
                self.insert(old_keys[i], value);
            }
        }
    }

    pub fn insert(&mut self, key: i64, value: V) {
        if self.size as f64 / self.capacity as f64 > 0.7 {
            self.resize();
        }
        let mut idx = self.hash(key);
        let mut first_deleted: Option<usize> = None;
        while !matches!(self.slots[idx], Slot::Empty) {
            match self.slots[idx] {
                Slot::Deleted if first_deleted.is_none() => first_deleted = Some(idx),
                Slot::Occupied(_) if self.keys[idx] == key => {
                    self.slots[idx] = Slot::Occupied(value); // 既存キーは上書き
                    return;
                }
                _ => {}
            }
            idx = (idx + 1) % self.capacity;
        }
        let target = first_deleted.unwrap_or(idx);
        self.keys[target] = key;
        self.slots[target] = Slot::Occupied(value);
        self.size += 1;
    }

    pub fn search(&self, key: i64) -> Option<V> {
        let mut idx = self.hash(key);
        let start = idx;
        while !matches!(self.slots[idx], Slot::Empty) {
            if let Slot::Occupied(value) = &self.slots[idx] {
                if self.keys[idx] == key {
                    return Some(value.clone());
                }
            }
            idx = (idx + 1) % self.capacity;
            if idx == start {
                break;
            }
        }
        None
    }

    pub fn delete(&mut self, key: i64) -> bool {
        let mut idx = self.hash(key);
        let start = idx;
        while !matches!(self.slots[idx], Slot::Empty) {
            if matches!(self.slots[idx], Slot::Occupied(_)) && self.keys[idx] == key {
                self.slots[idx] = Slot::Deleted; // 墓標を残す
                self.size -= 1;
                return true;
            }
            idx = (idx + 1) % self.capacity;
            if idx == start {
                break;
            }
        }
        false
    }

    pub fn size(&self) -> usize {
        self.size
    }
}
```

```csharp
// 線形探査法のハッシュ表。キーはint、値は任意の型
class LinearProbingTable<V>
{
    private enum State { Empty, Occupied, Deleted }

    private int _capacity;
    private State[] _states;
    private int[] _keys;
    private V?[] _values;

    public int Size { get; private set; }

    public LinearProbingTable(int capacity = 16)
    {
        _capacity = capacity;
        _states = new State[capacity];
        _keys = new int[capacity];
        _values = new V?[capacity];
    }

    private int Hash(int key)
    {
        int h = key % _capacity;
        return h < 0 ? h + _capacity : h;
    }

    private void Resize()
    {
        var oldStates = _states;
        var oldKeys = _keys;
        var oldValues = _values;
        _capacity *= 2;
        _states = new State[_capacity];
        _keys = new int[_capacity];
        _values = new V?[_capacity];
        Size = 0;
        for (int i = 0; i < oldStates.Length; i++)
        {
            if (oldStates[i] == State.Occupied)
                Insert(oldKeys[i], oldValues[i]!);
        }
    }

    public void Insert(int key, V value)
    {
        if ((double)Size / _capacity > 0.7) Resize();
        int idx = Hash(key);
        int firstDeleted = -1;
        while (_states[idx] != State.Empty)
        {
            if (_states[idx] == State.Deleted && firstDeleted == -1)
            {
                firstDeleted = idx;
            }
            else if (_states[idx] != State.Deleted && _keys[idx] == key)
            {
                _values[idx] = value; // 既存キーは上書き
                return;
            }
            idx = (idx + 1) % _capacity;
        }
        int target = firstDeleted != -1 ? firstDeleted : idx;
        _keys[target] = key;
        _values[target] = value;
        _states[target] = State.Occupied;
        Size++;
    }

    public V? Search(int key)
    {
        int idx = Hash(key);
        int start = idx;
        while (_states[idx] != State.Empty)
        {
            if (_states[idx] != State.Deleted && _keys[idx] == key)
                return _values[idx];
            idx = (idx + 1) % _capacity;
            if (idx == start) break;
        }
        return default;
    }

    public bool Delete(int key)
    {
        int idx = Hash(key);
        int start = idx;
        while (_states[idx] != State.Empty)
        {
            if (_states[idx] != State.Deleted && _keys[idx] == key)
            {
                _states[idx] = State.Deleted; // 墓標を残す
                Size--;
                return true;
            }
            idx = (idx + 1) % _capacity;
            if (idx == start) break;
        }
        return false;
    }
}
```
