---
name: Hopscotchハッシュ
category: データ構造
subcategory: 確率的・キャッシュ構造
complexity: 検索は近傍H以内のみ(最悪O(H))、挿入は平均 O(1)
summary: 各キーをホーム位置の近傍内に必ず置き、ビットマップで所在を示すオープンアドレス法。検索の走査範囲が限定される。
---

## 概要

オープンアドレス法は衝突したキーを離れたスロットへ置くため、検索時にどこまで探せばよいか分からず、クラスタが伸びると遅くなる。Hopscotchハッシュは、各キーをホーム位置から決まった距離(近傍)以内に必ず置くという約束を守り、ホーム位置のビットマップで「近傍のどこにあるか」を示す。空きが近傍の外にある場合は、既存のキーを少しずつ退避させて空きを近づける。並行ハッシュ表の基礎としても知られる。

## 仕組み

近傍の大きさをH(例: 4)とする。各スロットは、そこをホームとするキーが近傍のどこにあるかを示すHビットのビットマップを持つ。

1. **検索**: ホーム位置のビットマップを見て、ビットの立った位置だけを調べる
2. **挿入**: まず空きスロットを探す。近傍内ならそのまま置く
3. 空きが近傍の外なら、空きの手前H-1スロットの中から「空きへ移しても自分の近傍内に収まるキー」を探して退避させ、空きをホームへ近づける。これを繰り返す
4. 退避できるキーが無ければ挿入失敗で、表の拡張(リハッシュ)が必要になる

ビットマップが検索範囲を限定するため、負荷率が高くても検索は安定しやすい(ビットマップの表示は2進表記で、右端がホーム位置、左へ行くほど遠いスロットを表す)。

## 特性・トレードオフ

- **検索**: ビットマップで候補が絞られ、走査範囲は近傍内に収まる。キャッシュにも乗りやすい
- **挿入**: 退避の連鎖が起きることがあり、負荷率が高いと失敗してリハッシュになる
- **メモリ**: スロットごとにビットマップ分が追加で必要
- **使いどころ**: 高負荷率で使いたいハッシュ表、並行ハッシュ表の設計

## 使うときの注意

近傍Hを小さくしすぎると挿入失敗が頻発し、大きくするとビットマップと検索範囲が広がる。負荷率と合わせて調整すること。下の実装はキー-1を空きの印に使い、重複キーの挿入や満杯時の処理は含めていない。

## 実装例

キー[5, 21, 6, 8, 9, 37]を16スロット・近傍4で挿入する例。最後の37では空きが近傍の外にあるため、9と8を退避させて空きを近づける。

```python
SIZE = 16
NEIGHBORHOOD = 4


class HopscotchHash:
    def __init__(self):
        self.table = [-1] * SIZE
        self.home = [-1] * SIZE
        self.bitmap = [0] * SIZE

    def contains(self, key):
        h = key % SIZE
        for d in range(NEIGHBORHOOD):
            if self.bitmap[h] & (1 << d):
                if self.table[(h + d) % SIZE] == key:
                    return True
        return False

    def insert(self, key):
        h = key % SIZE
        j = h
        while self.table[j] != -1:
            j = (j + 1) % SIZE
        # 空きをホームの近傍内へ近づける
        while (j - h) % SIZE >= NEIGHBORHOOD:
            moved = False
            for i in range(1, NEIGHBORHOOD):
                cand = (j - i) % SIZE
                cand_home = self.home[cand]
                if (self.table[cand] != -1
                        and (j - cand_home) % SIZE < NEIGHBORHOOD):
                    self.bitmap[cand_home] ^= (
                        (1 << ((cand - cand_home) % SIZE))
                        | (1 << ((j - cand_home) % SIZE)))
                    self.table[j] = self.table[cand]
                    self.home[j] = cand_home
                    self.table[cand] = -1
                    self.home[cand] = -1
                    j = cand
                    moved = True
                    break
            if not moved:
                return False  # リハッシュが必要
        self.table[j] = key
        self.home[j] = h
        self.bitmap[h] |= 1 << ((j - h) % SIZE)
        return True
```

```typescript
const SIZE = 16;
const NEIGHBORHOOD = 4;

class HopscotchHash {
  table = new Array<number>(SIZE).fill(-1);
  private home = new Array<number>(SIZE).fill(-1);
  private bitmap = new Array<number>(SIZE).fill(0);

  contains(key: number): boolean {
    const h = key % SIZE;
    for (let d = 0; d < NEIGHBORHOOD; d += 1) {
      if (this.bitmap[h] & (1 << d)) {
        if (this.table[(h + d) % SIZE] === key) return true;
      }
    }
    return false;
  }

  insert(key: number): boolean {
    const h = key % SIZE;
    let j = h;
    while (this.table[j] !== -1) j = (j + 1) % SIZE;
    // 空きをホームの近傍内へ近づける
    while ((j - h + SIZE) % SIZE >= NEIGHBORHOOD) {
      let moved = false;
      for (let i = 1; i < NEIGHBORHOOD; i += 1) {
        const cand = (j - i + SIZE) % SIZE;
        const candHome = this.home[cand];
        if (
          this.table[cand] !== -1 &&
          (j - candHome + SIZE) % SIZE < NEIGHBORHOOD
        ) {
          this.bitmap[candHome] ^=
            (1 << ((cand - candHome + SIZE) % SIZE)) |
            (1 << ((j - candHome + SIZE) % SIZE));
          this.table[j] = this.table[cand];
          this.home[j] = candHome;
          this.table[cand] = -1;
          this.home[cand] = -1;
          j = cand;
          moved = true;
          break;
        }
      }
      if (!moved) return false; // リハッシュが必要
    }
    this.table[j] = key;
    this.home[j] = h;
    this.bitmap[h] |= 1 << ((j - h + SIZE) % SIZE);
    return true;
  }
}
```

```cpp
#include <array>

constexpr int SIZE = 16;
constexpr int NEIGHBORHOOD = 4;

class HopscotchHash {
    std::array<int, SIZE> home;
    std::array<int, SIZE> bitmap;

public:
    std::array<int, SIZE> table;

    HopscotchHash() {
        table.fill(-1);
        home.fill(-1);
        bitmap.fill(0);
    }

    bool contains(int key) const {
        int h = key % SIZE;
        for (int d = 0; d < NEIGHBORHOOD; ++d) {
            if (bitmap[h] & (1 << d)) {
                if (table[(h + d) % SIZE] == key) return true;
            }
        }
        return false;
    }

    bool insert(int key) {
        int h = key % SIZE;
        int j = h;
        while (table[j] != -1) j = (j + 1) % SIZE;
        // 空きをホームの近傍内へ近づける
        while ((j - h + SIZE) % SIZE >= NEIGHBORHOOD) {
            bool moved = false;
            for (int i = 1; i < NEIGHBORHOOD; ++i) {
                int cand = (j - i + SIZE) % SIZE;
                int candHome = home[cand];
                if (table[cand] != -1 &&
                    (j - candHome + SIZE) % SIZE < NEIGHBORHOOD) {
                    bitmap[candHome] ^=
                        (1 << ((cand - candHome + SIZE) % SIZE)) |
                        (1 << ((j - candHome + SIZE) % SIZE));
                    table[j] = table[cand];
                    home[j] = candHome;
                    table[cand] = -1;
                    home[cand] = -1;
                    j = cand;
                    moved = true;
                    break;
                }
            }
            if (!moved) return false;  // リハッシュが必要
        }
        table[j] = key;
        home[j] = h;
        bitmap[h] |= 1 << ((j - h + SIZE) % SIZE);
        return true;
    }
};
```

```rust
const SIZE: usize = 16;
const NEIGHBORHOOD: usize = 4;

struct HopscotchHash {
    table: [i32; SIZE],
    home: [i32; SIZE],
    bitmap: [i32; SIZE],
}

impl HopscotchHash {
    fn new() -> Self {
        HopscotchHash { table: [-1; SIZE], home: [-1; SIZE], bitmap: [0; SIZE] }
    }

    fn contains(&self, key: i32) -> bool {
        let h = (key as usize) % SIZE;
        for d in 0..NEIGHBORHOOD {
            if self.bitmap[h] & (1 << d) != 0
                && self.table[(h + d) % SIZE] == key
            {
                return true;
            }
        }
        false
    }

    fn insert(&mut self, key: i32) -> bool {
        let h = (key as usize) % SIZE;
        let mut j = h;
        while self.table[j] != -1 {
            j = (j + 1) % SIZE;
        }
        // 空きをホームの近傍内へ近づける
        while (j + SIZE - h) % SIZE >= NEIGHBORHOOD {
            let mut moved = false;
            for i in 1..NEIGHBORHOOD {
                let cand = (j + SIZE - i) % SIZE;
                let cand_home = self.home[cand];
                if self.table[cand] != -1
                    && (j + SIZE - cand_home as usize) % SIZE < NEIGHBORHOOD
                {
                    let ch = cand_home as usize;
                    self.bitmap[ch] ^=
                        (1 << ((cand + SIZE - ch) % SIZE))
                            | (1 << ((j + SIZE - ch) % SIZE));
                    self.table[j] = self.table[cand];
                    self.home[j] = cand_home;
                    self.table[cand] = -1;
                    self.home[cand] = -1;
                    j = cand;
                    moved = true;
                    break;
                }
            }
            if !moved {
                return false; // リハッシュが必要
            }
        }
        self.table[j] = key;
        self.home[j] = h as i32;
        self.bitmap[h] |= 1 << ((j + SIZE - h) % SIZE);
        true
    }
}
```

```csharp
class HopscotchHash
{
    const int Size = 16;
    const int Neighborhood = 4;
    public int[] Table = new int[Size];
    private readonly int[] home = new int[Size];
    private readonly int[] bitmap = new int[Size];

    public HopscotchHash()
    {
        for (int i = 0; i < Size; i++) { Table[i] = -1; home[i] = -1; }
    }

    public bool Contains(int key)
    {
        int h = key % Size;
        for (int d = 0; d < Neighborhood; d++)
        {
            if ((bitmap[h] & (1 << d)) != 0)
            {
                if (Table[(h + d) % Size] == key) return true;
            }
        }
        return false;
    }

    public bool Insert(int key)
    {
        int h = key % Size;
        int j = h;
        while (Table[j] != -1) j = (j + 1) % Size;
        // 空きをホームの近傍内へ近づける
        while ((j - h + Size) % Size >= Neighborhood)
        {
            bool moved = false;
            for (int i = 1; i < Neighborhood; i++)
            {
                int cand = (j - i + Size) % Size;
                int candHome = home[cand];
                if (Table[cand] != -1
                    && (j - candHome + Size) % Size < Neighborhood)
                {
                    bitmap[candHome] ^=
                        (1 << ((cand - candHome + Size) % Size))
                        | (1 << ((j - candHome + Size) % Size));
                    Table[j] = Table[cand];
                    home[j] = candHome;
                    Table[cand] = -1;
                    home[cand] = -1;
                    j = cand;
                    moved = true;
                    break;
                }
            }
            if (!moved) return false; // リハッシュが必要
        }
        Table[j] = key;
        home[j] = h;
        bitmap[h] |= 1 << ((j - h + Size) % Size);
        return true;
    }
}
```
