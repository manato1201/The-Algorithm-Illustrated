---
name: 静的完全ハッシュ探索(FKS法)
category: 探索
subcategory: 配列探索
complexity: O(1)(最悪ケースの探索)、O(n)(期待構築時間)
summary: あらかじめ分かっているキー集合に対し、2段階のハッシュ関数を使って衝突を完全に排除し、最悪ケースでもO(1)の探索を保証する静的ハッシュ構造。
---

## 概要

通常のハッシュテーブルは衝突が起きうる以上、最悪ケースの探索時間はO(n)になりうる。しかし、**探索対象のキー集合があらかじめ全て分かっていて、後から変更されない(静的)**という条件が満たせるなら話は別である。1984年にFredman、Komlós、Szemerédi(頭文字を取ってFKS法と呼ばれる)が発表した手法は、2段階のハッシュ構造を用いることで、事前計算にO(n)の期待時間をかける代わりに、**構築後の探索は最悪ケースでも常にO(1)** という強力な保証を実現する。辞書コンパイラのキーワード判定や、静的なルックアップテーブルなど、「作るのは1回、引くのは何百万回」という用途に理想的な構造である。

## 仕組み

1. n個のキー全体に対し、1段目のハッシュ関数hを使って、n個のバケットに分配する(通常のチェイン法と同様、この時点では複数キーが同じバケットに衝突しうる)
2. 各バケットiについて、そこに入ったキーの個数を mᵢ とする
3. **各バケットごとに、個別の2段目ハッシュテーブル**を用意する。テーブルサイズを mᵢ² にし、そのバケット内のmᵢ個のキーを**衝突なく**配置できる2段目のハッシュ関数 hᵢ をランダムに選び直す(「鳩の巣原理」的な確率計算により、テーブルサイズをmᵢ²にすれば、ランダムなハッシュ関数を選んだときに衝突が起きない確率が1/2以上になることが保証されている——見つかるまで選び直せばよい)
4. 全体のバケットサイズの2乗和 Σmᵢ² が期待値でO(n)に収まるように1段目のハッシュ関数hも(必要なら)選び直す
5. 探索時は、まずキーを1段目のハッシュ関数hにかけてバケット番号を求め、そのバケット専用の2段目ハッシュ関数hᵢにかければ**一意にスロットが決まり、1回の比較で存在確認ができる**

「衝突を許すハッシュテーブルを、衝突しないハッシュテーブルの集まりとして入れ子にする」という二段構えの発想が、最悪ケースO(1)を実現する核心である。

## 特性・トレードオフ

- **計算量**: 構築は期待O(n)(ハッシュ関数の選び直しを含む乱択アルゴリズムのため)。一度構築すれば探索は**常に厳密にO(1)**(ハッシュ計算2回+比較1回)で、最悪ケースの保証がある点が通常のハッシュテーブルとの決定的な違い
- **静的性が絶対条件**: キーの追加・削除には対応できない。集合が変わるたびに再構築(O(n))が必要になる。動的な更新が頻繁な用途にはカッコウハッシュ法や線形探査法の方が適している
- **メモリオーバーヘッド**: 各バケットのテーブルサイズをmᵢ²にするため、単純なハッシュテーブルよりも多くのメモリを消費する(ただし全体の期待値はO(n)に収まるよう設計されている)
- **完全ハッシュ関数(perfect hash function)の代表例**: 「衝突が起きない」ことを保証するハッシュ関数を完全ハッシュ関数と呼び、FKS法はその構築法の古典的な一つ。gperfのようなツールはコンパイル時にキーワード集合向けの完全ハッシュ関数を生成する
- **使いどころ**: プログラミング言語のコンパイラにおける予約語・キーワード判定、DNS/ルーティングテーブルのような読み取り専用の巨大な静的辞書、組み込みシステムでの最悪応答時間保証が必要なルックアップ

## 実装例

```python
import random


class StaticPerfectHash:
    def __init__(self, keys: list[int]) -> None:
        self.n = len(keys)
        self.outer_size = max(1, self.n)
        self.outer_a, self.outer_b, self.p = self._pick_hash_params()

        buckets: list[list[int]] = [[] for _ in range(self.outer_size)]
        for k in keys:
            buckets[self._outer_hash(k)].append(k)

        # 各バケットごとに衝突しない第2段ハッシュを見つける
        self.inner_tables: list[list[int | None]] = []
        self.inner_params: list[tuple[int, int]] = []
        for bucket in buckets:
            table, params = self._build_inner(bucket)
            self.inner_tables.append(table)
            self.inner_params.append(params)

    def _pick_hash_params(self) -> tuple[int, int, int]:
        p = 1_000_000_007  # 十分大きな素数
        a = random.randint(1, p - 1)
        b = random.randint(0, p - 1)
        return a, b, p

    def _outer_hash(self, key: int) -> int:
        return ((self.outer_a * key + self.outer_b) % self.p) % self.outer_size

    def _build_inner(self, bucket: list[int]) -> tuple[list[int | None], tuple[int, int]]:
        m = len(bucket)
        if m == 0:
            return [], (0, 0)
        size = max(1, m * m)
        p = 1_000_000_007
        while True:
            a = random.randint(1, p - 1)
            b = random.randint(0, p - 1)
            table: list[int | None] = [None] * size
            ok = True
            for key in bucket:
                idx = ((a * key + b) % p) % size
                if table[idx] is not None:
                    ok = False
                    break
                table[idx] = key
            if ok:
                return table, (a, b)

    def contains(self, key: int) -> bool:
        outer_idx = self._outer_hash(key)
        a, b = self.inner_params[outer_idx]
        table = self.inner_tables[outer_idx]
        if not table:
            return False
        p = 1_000_000_007
        idx = ((a * key + b) % p) % len(table)
        return table[idx] == key
```

```typescript
class StaticPerfectHash {
  private n: number;
  private outerSize: number;
  private p = 1_000_000_007;
  private outerA: number;
  private outerB: number;
  private innerTables: (number | null)[][] = [];
  private innerParams: [number, number][] = [];

  constructor(keys: number[]) {
    this.n = keys.length;
    this.outerSize = Math.max(1, this.n);
    [this.outerA, this.outerB] = this.pickHashParams();

    const buckets: number[][] = Array.from(
      { length: this.outerSize },
      () => [],
    );
    for (const k of keys) buckets[this.outerHash(k)].push(k);

    for (const bucket of buckets) {
      const [table, params] = this.buildInner(bucket);
      this.innerTables.push(table);
      this.innerParams.push(params);
    }
  }

  private pickHashParams(): [number, number] {
    const a = 1 + Math.floor(Math.random() * (this.p - 1));
    const b = Math.floor(Math.random() * this.p);
    return [a, b];
  }

  private outerHash(key: number): number {
    return (
      Number(
        (((BigInt(this.outerA) * BigInt(key) + BigInt(this.outerB)) %
          BigInt(this.p)) +
          BigInt(this.p)) %
          BigInt(this.p),
      ) % this.outerSize
    );
  }

  private buildInner(bucket: number[]): [(number | null)[], [number, number]] {
    const m = bucket.length;
    if (m === 0) return [[], [0, 0]];
    const size = Math.max(1, m * m);
    while (true) {
      const a = 1 + Math.floor(Math.random() * (this.p - 1));
      const b = Math.floor(Math.random() * this.p);
      const table: (number | null)[] = new Array(size).fill(null);
      let ok = true;
      for (const key of bucket) {
        const idx =
          Number(
            (((BigInt(a) * BigInt(key) + BigInt(b)) % BigInt(this.p)) +
              BigInt(this.p)) %
              BigInt(this.p),
          ) % size;
        if (table[idx] !== null) {
          ok = false;
          break;
        }
        table[idx] = key;
      }
      if (ok) return [table, [a, b]];
    }
  }

  contains(key: number): boolean {
    const outerIdx = this.outerHash(key);
    const [a, b] = this.innerParams[outerIdx];
    const table = this.innerTables[outerIdx];
    if (table.length === 0) return false;
    const idx =
      Number(
        (((BigInt(a) * BigInt(key) + BigInt(b)) % BigInt(this.p)) +
          BigInt(this.p)) %
          BigInt(this.p),
      ) % table.length;
    return table[idx] === key;
  }
}
```

```cpp
#include <cstdint>
#include <optional>
#include <utility>
#include <vector>

class StaticPerfectHash {
public:
    explicit StaticPerfectHash(const std::vector<int>& keys)
        : outer_size_(keys.empty() ? 1 : static_cast<int>(keys.size())) {
        auto [a, b] = pick_hash_params();
        outer_a_ = a;
        outer_b_ = b;

        std::vector<std::vector<int>> buckets(outer_size_);
        for (int k : keys) buckets[outer_hash(k)].push_back(k);

        // 各バケットごとに衝突しない第2段ハッシュを見つける
        for (const auto& bucket : buckets) {
            auto [table, params] = build_inner(bucket);
            inner_tables_.push_back(table);
            inner_params_.push_back(params);
        }
    }

    bool contains(int key) const {
        int outer_idx = outer_hash(key);
        auto [a, b] = inner_params_[outer_idx];
        const auto& table = inner_tables_[outer_idx];
        if (table.empty()) return false;
        int idx = static_cast<int>(hash(a, b, key) % static_cast<long long>(table.size()));
        return table[idx].has_value() && table[idx].value() == key;
    }

private:
    static constexpr long long P = 1'000'000'007LL;  // 十分大きな素数
    uint32_t state_ = 0x9E3779B9u;  // 固定シードの小さな乱数(xorshift32)

    uint32_t next_random() {
        state_ ^= state_ << 13;
        state_ ^= state_ >> 17;
        state_ ^= state_ << 5;
        return state_;
    }
    long long below(long long n) { return next_random() % static_cast<uint32_t>(n); }

    // 負のキーでもPythonの % と同じく非負の剰余にする
    static long long hash(long long a, long long b, int key) {
        long long v = (a * key + b) % P;
        return v < 0 ? v + P : v;
    }
    std::pair<long long, long long> pick_hash_params() {
        return {1 + below(P - 1), below(P)};
    }
    int outer_hash(int key) const {
        return static_cast<int>(hash(outer_a_, outer_b_, key) % outer_size_);
    }
    std::pair<std::vector<std::optional<int>>, std::pair<long long, long long>>
    build_inner(const std::vector<int>& bucket) {
        int m = static_cast<int>(bucket.size());
        if (m == 0) return {{}, {0, 0}};
        int size = m * m > 1 ? m * m : 1;
        while (true) {
            long long a = 1 + below(P - 1);
            long long b = below(P);
            std::vector<std::optional<int>> table(size);
            bool ok = true;
            for (int key : bucket) {
                int idx = static_cast<int>(hash(a, b, key) % size);
                if (table[idx].has_value()) { ok = false; break; }
                table[idx] = key;
            }
            if (ok) return {table, {a, b}};
        }
    }

    int outer_size_;
    long long outer_a_ = 0, outer_b_ = 0;
    std::vector<std::vector<std::optional<int>>> inner_tables_;
    std::vector<std::pair<long long, long long>> inner_params_;
};
```

```rust
// 固定シードの小さな乱数(xorshift32)。再現できるようにする
struct SimpleRng {
    state: u32,
}

impl SimpleRng {
    fn new() -> Self {
        SimpleRng { state: 0x9E37_79B9 }
    }
    fn below(&mut self, n: i64) -> i64 {
        self.state ^= self.state << 13;
        self.state ^= self.state >> 17;
        self.state ^= self.state << 5;
        (self.state % n as u32) as i64
    }
}

struct StaticPerfectHash {
    outer_size: usize,
    outer_a: i64,
    outer_b: i64,
    inner_tables: Vec<Vec<Option<i32>>>,
    inner_params: Vec<(i64, i64)>,
}

impl StaticPerfectHash {
    const P: i64 = 1_000_000_007; // 十分大きな素数

    fn new(keys: &[i32]) -> Self {
        let outer_size = keys.len().max(1);
        let mut rng = SimpleRng::new();
        let (outer_a, outer_b) = Self::pick_hash_params(&mut rng);

        let mut buckets: Vec<Vec<i32>> = vec![Vec::new(); outer_size];
        for &k in keys {
            let idx = (Self::hash(outer_a, outer_b, k) % outer_size as i64) as usize;
            buckets[idx].push(k);
        }

        // 各バケットごとに衝突しない第2段ハッシュを見つける
        let mut inner_tables = Vec::new();
        let mut inner_params = Vec::new();
        for bucket in &buckets {
            let (table, params) = Self::build_inner(bucket, &mut rng);
            inner_tables.push(table);
            inner_params.push(params);
        }
        StaticPerfectHash { outer_size, outer_a, outer_b, inner_tables, inner_params }
    }

    // 負のキーでもPythonの % と同じく非負の剰余にする
    fn hash(a: i64, b: i64, key: i32) -> i64 {
        let v = (a * key as i64 + b) % Self::P;
        if v < 0 { v + Self::P } else { v }
    }

    fn pick_hash_params(rng: &mut SimpleRng) -> (i64, i64) {
        (1 + rng.below(Self::P - 1), rng.below(Self::P))
    }

    fn outer_hash(&self, key: i32) -> usize {
        (Self::hash(self.outer_a, self.outer_b, key) % self.outer_size as i64) as usize
    }

    fn build_inner(bucket: &[i32], rng: &mut SimpleRng) -> (Vec<Option<i32>>, (i64, i64)) {
        let m = bucket.len();
        if m == 0 {
            return (Vec::new(), (0, 0));
        }
        let size = (m * m).max(1);
        loop {
            let a = 1 + rng.below(Self::P - 1);
            let b = rng.below(Self::P);
            let mut table: Vec<Option<i32>> = vec![None; size];
            let mut ok = true;
            for &key in bucket {
                let idx = (Self::hash(a, b, key) % size as i64) as usize;
                if table[idx].is_some() {
                    ok = false;
                    break;
                }
                table[idx] = Some(key);
            }
            if ok {
                return (table, (a, b));
            }
        }
    }

    fn contains(&self, key: i32) -> bool {
        let outer_idx = self.outer_hash(key);
        let (a, b) = self.inner_params[outer_idx];
        let table = &self.inner_tables[outer_idx];
        if table.is_empty() {
            return false;
        }
        let idx = (Self::hash(a, b, key) % table.len() as i64) as usize;
        table[idx] == Some(key)
    }
}
```

```csharp
using System.Collections.Generic;

class StaticPerfectHash
{
    private const long P = 1_000_000_007L; // 十分大きな素数
    private readonly int _outerSize;
    private readonly long _outerA;
    private readonly long _outerB;
    private readonly List<int?[]> _innerTables = new();
    private readonly List<(long, long)> _innerParams = new();
    private uint _state = 0x9E3779B9u; // 固定シードの小さな乱数(xorshift32)

    public StaticPerfectHash(int[] keys)
    {
        _outerSize = keys.Length > 0 ? keys.Length : 1;
        (_outerA, _outerB) = PickHashParams();

        var buckets = new List<int>[_outerSize];
        for (int i = 0; i < _outerSize; i++) buckets[i] = new List<int>();
        foreach (int k in keys) buckets[OuterHash(k)].Add(k);

        // 各バケットごとに衝突しない第2段ハッシュを見つける
        foreach (var bucket in buckets)
        {
            var (table, prms) = BuildInner(bucket);
            _innerTables.Add(table);
            _innerParams.Add(prms);
        }
    }

    private long Below(long n)
    {
        _state ^= _state << 13;
        _state ^= _state >> 17;
        _state ^= _state << 5;
        return _state % (uint)n;
    }

    // 負のキーでもPythonの % と同じく非負の剰余にする
    private static long Hash(long a, long b, int key)
    {
        long v = (a * key + b) % P;
        return v < 0 ? v + P : v;
    }

    private (long, long) PickHashParams() => (1 + Below(P - 1), Below(P));

    private int OuterHash(int key) => (int)(Hash(_outerA, _outerB, key) % _outerSize);

    private (int?[], (long, long)) BuildInner(List<int> bucket)
    {
        int m = bucket.Count;
        if (m == 0) return (new int?[0], (0, 0));
        int size = m * m > 1 ? m * m : 1;
        while (true)
        {
            long a = 1 + Below(P - 1);
            long b = Below(P);
            var table = new int?[size];
            bool ok = true;
            foreach (int key in bucket)
            {
                int idx = (int)(Hash(a, b, key) % size);
                if (table[idx] != null) { ok = false; break; }
                table[idx] = key;
            }
            if (ok) return (table, (a, b));
        }
    }

    public bool Contains(int key)
    {
        int outerIdx = OuterHash(key);
        var (a, b) = _innerParams[outerIdx];
        var table = _innerTables[outerIdx];
        if (table.Length == 0) return false;
        int idx = (int)(Hash(a, b, key) % table.Length);
        return table[idx] == key;
    }
}
```
