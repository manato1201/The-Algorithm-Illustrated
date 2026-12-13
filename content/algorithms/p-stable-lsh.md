---
name: p-安定分布によるLSH(p-Stable LSH)
category: 情報検索・ランキング
subcategory: 近似検索
complexity: O(D)(1ベクトルあたりのハッシュ計算、Dはベクトルの次元数)
summary: p-安定分布に従う乱数ベクトルへの射影とハッシュ幅による量子化を組み合わせ、ユークリッド距離(L2)が近いベクトルほど同じハッシュ値になりやすいという性質を持つ局所性鋭敏型ハッシュを構成する手法。
---

## 概要

[ランダム射影LSH](/algorithms/random-projection-lsh)がコサイン類似度(ベクトルの向きの近さ)を近似するために超平面への射影の符号だけを使うのに対し、p-安定LSH(p-Stable LSH、別名E2LSH)は**ユークリッド距離(L2距離)**が近いベクトルを同じハッシュバケットに落としやすくするために設計された、別系統の局所性鋭敏型ハッシュである。2004年にDatarらが提案したこの手法は、「p-安定分布」と呼ばれる確率分布——複数の独立同分布な確率変数の重み付き和が、再び同じ分布に従うという特殊な性質を持つ分布——の理論を利用する。ユークリッド距離(L2)の場合、標準正規分布(ガウス分布)がちょうどこの2-安定性を満たすことが知られており、ガウス分布からサンプリングした乱数ベクトルへの射影を、一定幅の区間ごとに量子化するだけで、L2距離に鋭敏なハッシュ関数が作れる。[MinHash/LSH](/algorithms/minhash-lsh)(集合のJaccard類似度向け)・[ランダム射影LSH](/algorithms/random-projection-lsh)(コサイン類似度向け)と並び、**対象とする距離・類似度の種類によってLSHファミリーを使い分ける**という考え方の代表例になっている。

## 仕組み

1. ベクトルの次元数`D`に対して、各成分が標準正規分布`N(0,1)`からサンプリングされたランダムベクトル`a`(`a`はガウス分布に従うため2-安定)を用意する。ガウス分布は2-安定分布の代表例であり、L2距離(ユークリッド距離、p=2)に対応するLSHにはこの分布が使われる
2. ハッシュ幅(バケット幅)を決めるパラメータ`w`と、量子化の基準点をずらすための一様分布からのオフセット`b ~ Uniform[0, w)`を用意する
3. ベクトル`v`に対して、以下のハッシュ関数でスカラーのハッシュ値を計算する:
   `h(v) = floor((a・v + b) / w)`
   `a・v`はベクトル`v`をランダムな1次元の直線に射影した値であり、その射影値を幅`w`の区間ごとに離散化(量子化)している
4. **理論的な保証**: p-安定分布の性質により、2つのベクトル`u`, `v`の射影値の差`a・(u-v)`の分布は、`u`と`v`のユークリッド距離`||u-v||_2`にスケールされた同じp-安定分布に従う。つまり**ユークリッド距離が近い2点ほど、射影値も近くなりやすく、結果として同じ量子化バケットに落ちる確率が高くなる**
5. 1本のハッシュ関数だけでは精度が粗いため、実務では`k`本のハッシュ関数の出力を連結して1つのハッシュキーとし(バンディング)、さらに複数のハッシュテーブル(`L`個)を用意して和集合を取ることで、[MinHash/LSH](/algorithms/minhash-lsh)と同様の「AND-OR構成」により精度(再現率と適合率のバランス)を調整する

## 特性・トレードオフ

- **距離の種類による使い分け**: [MinHash/LSH](/algorithms/minhash-lsh)は集合のJaccard類似度、[ランダム射影LSH](/algorithms/random-projection-lsh)はベクトルのコサイン類似度(角度)、p-安定LSHはベクトルのユークリッド距離(L2、大きさも考慮した空間的な近さ)と、それぞれ異なる類似度指標に特化している。扱いたいデータの性質(集合か実数ベクトルか、向きが重要か絶対的な距離が重要か)によって適切なLSHファミリーを選ぶ必要がある
- **ハッシュ幅`w`のチューニング**: `w`を大きくすると1つのバケットに入るベクトルが増え再現率が上がるが、無関係なベクトル同士も同じバケットに入りやすくなり適合率が下がる。逆に`w`を小さくすると精度は上がるが取りこぼしが増える、というトレードオフになる
- **バンディングによる精度調整**: [MinHash/LSH](/algorithms/minhash-lsh)と同じ発想で、ハッシュ関数の本数`k`(AND条件、精度重視)とハッシュテーブルの数`L`(OR条件、再現率重視)を調整することで、目的の精度・再現率のバランスに合わせてパラメータを設計できる
- **使いどころ**: 高次元の実数値特徴ベクトル(画像特徴量、センサーデータ)に対するユークリッド距離ベースの近似最近傍探索、大規模な音声・画像の重複検出、[HNSW](/algorithms/hnsw)のようなグラフベースの手法が使えないメモリ制約下での軽量な近似検索、局所性鋭敏型ハッシュ理論全体の中でL2距離を扱う代表的な構成法としての教育的価値

## 実装例

```python
import random
import math
from collections import defaultdict


def generate_hash_functions(dim: int, k: int, w: float, seed: int | None = None) -> list[tuple[list[float], float]]:
    rng = random.Random(seed)
    functions = []
    for _ in range(k):
        a = [rng.gauss(0, 1) for _ in range(dim)]  # ガウス分布(2-安定)からサンプリング
        b = rng.uniform(0, w)
        functions.append((a, b))
    return functions


def hash_vector(vector: list[float], functions: list[tuple[list[float], float]], w: float) -> tuple[int, ...]:
    keys = []
    for a, b in functions:
        projection = sum(vi * ai for vi, ai in zip(vector, a))
        keys.append(math.floor((projection + b) / w))
    return tuple(keys)


class PStableLSHIndex:
    """k本のハッシュ関数(AND)を束ねたテーブルをL個(OR)束ねてL2距離の近似探索を行う。"""

    def __init__(self, dim: int, k: int = 4, l_tables: int = 3, w: float = 4.0, seed: int = 0):
        self.w = w
        self.tables: list[dict[tuple[int, ...], list[int]]] = [defaultdict(list) for _ in range(l_tables)]
        self.hash_fns = [generate_hash_functions(dim, k, w, seed=seed + t) for t in range(l_tables)]

    def insert(self, idx: int, vector: list[float]) -> None:
        for table, fns in zip(self.tables, self.hash_fns):
            key = hash_vector(vector, fns, self.w)
            table[key].append(idx)

    def query_candidates(self, vector: list[float]) -> set[int]:
        candidates: set[int] = set()
        for table, fns in zip(self.tables, self.hash_fns):
            key = hash_vector(vector, fns, self.w)
            candidates.update(table.get(key, []))
        return candidates
```

```typescript
type Vec = number[];

function gaussianRandom(rand: () => number = Math.random): number {
  const u1 = rand();
  const u2 = rand();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function generateHashFunctions(
  dim: number,
  k: number,
  w: number,
  rand: () => number = Math.random,
): [Vec, number][] {
  const functions: [Vec, number][] = [];
  for (let i = 0; i < k; i++) {
    const a = Array.from({ length: dim }, () => gaussianRandom(rand)); // ガウス分布(2-安定)からサンプリング
    const b = rand() * w;
    functions.push([a, b]);
  }
  return functions;
}

function hashVector(vector: Vec, functions: [Vec, number][], w: number): string {
  const keys = functions.map(([a, b]) => {
    const projection = vector.reduce((s, vi, i) => s + vi * a[i], 0);
    return Math.floor((projection + b) / w);
  });
  return keys.join(",");
}

class PStableLshIndex {
  private w: number;
  private tables: Map<string, number[]>[];
  private hashFns: [Vec, number][][];

  constructor(dim: number, k = 4, lTables = 3, w = 4.0, rand: () => number = Math.random) {
    this.w = w;
    this.tables = Array.from({ length: lTables }, () => new Map());
    this.hashFns = Array.from({ length: lTables }, () => generateHashFunctions(dim, k, w, rand));
  }

  insert(idx: number, vector: Vec): void {
    this.tables.forEach((table, t) => {
      const key = hashVector(vector, this.hashFns[t], this.w);
      const bucket = table.get(key) ?? [];
      bucket.push(idx);
      table.set(key, bucket);
    });
  }

  queryCandidates(vector: Vec): Set<number> {
    const candidates = new Set<number>();
    this.tables.forEach((table, t) => {
      const key = hashVector(vector, this.hashFns[t], this.w);
      for (const idx of table.get(key) ?? []) candidates.add(idx);
    });
    return candidates;
  }
}
```

```cpp
#include <cmath>
#include <cstdint>
#include <map>
#include <set>
#include <utility>
#include <vector>

// 固定シードの小さな乱数(線形合同法+Box-Muller法)で再現できるようにする
struct Rng {
    uint32_t state;
    explicit Rng(uint32_t seed) : state(seed ? seed : 1) {}
    double next() {
        state = state * 1664525u + 1013904223u;
        return state / 4294967296.0;
    }
    double gauss() {  // 標準正規分布(2-安定)からサンプリング
        double u1 = 1.0 - next();  // 0を避ける
        double u2 = next();
        return std::sqrt(-2.0 * std::log(u1)) * std::cos(2.0 * std::acos(-1.0) * u2);
    }
    double uniform(double lo, double hi) { return lo + next() * (hi - lo); }
};

using HashFunction = std::pair<std::vector<double>, double>;

std::vector<HashFunction> generate_hash_functions(int dim, int k, double w,
                                                  uint32_t seed = 0) {
    Rng rng(seed);
    std::vector<HashFunction> functions;
    for (int i = 0; i < k; ++i) {
        std::vector<double> a(dim);
        for (double& x : a) x = rng.gauss();
        functions.push_back({a, rng.uniform(0.0, w)});
    }
    return functions;
}

std::vector<long long> hash_vector(const std::vector<double>& vector,
                                   const std::vector<HashFunction>& functions, double w) {
    std::vector<long long> keys;
    for (const auto& [a, b] : functions) {
        double projection = 0.0;
        for (size_t i = 0; i < vector.size(); ++i) projection += vector[i] * a[i];
        keys.push_back(static_cast<long long>(std::floor((projection + b) / w)));
    }
    return keys;
}

// k本のハッシュ関数(AND)を束ねたテーブルをL個(OR)束ねてL2距離の近似探索を行う
class PStableLSHIndex {
public:
    PStableLSHIndex(int dim, int k = 4, int l_tables = 3, double w = 4.0,
                    uint32_t seed = 0)
        : w_(w), tables_(l_tables) {
        for (int t = 0; t < l_tables; ++t)
            hash_fns_.push_back(generate_hash_functions(dim, k, w, seed + t));
    }

    void insert(int idx, const std::vector<double>& vector) {
        for (size_t t = 0; t < tables_.size(); ++t)
            tables_[t][hash_vector(vector, hash_fns_[t], w_)].push_back(idx);
    }

    std::set<int> query_candidates(const std::vector<double>& vector) const {
        std::set<int> candidates;
        for (size_t t = 0; t < tables_.size(); ++t) {
            auto it = tables_[t].find(hash_vector(vector, hash_fns_[t], w_));
            if (it != tables_[t].end())
                candidates.insert(it->second.begin(), it->second.end());
        }
        return candidates;
    }

private:
    double w_;
    std::vector<std::map<std::vector<long long>, std::vector<int>>> tables_;
    std::vector<std::vector<HashFunction>> hash_fns_;
};
```

```rust
use std::collections::{BTreeMap, BTreeSet};

// 固定シードの小さな乱数(線形合同法+Box-Muller法)で再現できるようにする
struct Rng {
    state: u32,
}

impl Rng {
    fn new(seed: u32) -> Self {
        Rng { state: if seed == 0 { 1 } else { seed } }
    }
    fn next(&mut self) -> f64 {
        self.state = self.state.wrapping_mul(1664525).wrapping_add(1013904223);
        self.state as f64 / 4294967296.0
    }
    fn gauss(&mut self) -> f64 {
        // 標準正規分布(2-安定)からサンプリング
        let u1 = 1.0 - self.next(); // 0を避ける
        let u2 = self.next();
        (-2.0 * u1.ln()).sqrt() * (2.0 * std::f64::consts::PI * u2).cos()
    }
    fn uniform(&mut self, lo: f64, hi: f64) -> f64 {
        lo + self.next() * (hi - lo)
    }
}

type HashFunction = (Vec<f64>, f64);

fn generate_hash_functions(dim: usize, k: usize, w: f64, seed: u32) -> Vec<HashFunction> {
    let mut rng = Rng::new(seed);
    (0..k)
        .map(|_| {
            let a: Vec<f64> = (0..dim).map(|_| rng.gauss()).collect();
            (a, rng.uniform(0.0, w))
        })
        .collect()
}

fn hash_vector(vector: &[f64], functions: &[HashFunction], w: f64) -> Vec<i64> {
    functions
        .iter()
        .map(|(a, b)| {
            let projection: f64 = vector.iter().zip(a).map(|(v, x)| v * x).sum();
            ((projection + b) / w).floor() as i64
        })
        .collect()
}

// k本のハッシュ関数(AND)を束ねたテーブルをL個(OR)束ねてL2距離の近似探索を行う
struct PStableLshIndex {
    w: f64,
    tables: Vec<BTreeMap<Vec<i64>, Vec<i32>>>,
    hash_fns: Vec<Vec<HashFunction>>,
}

impl PStableLshIndex {
    fn new(dim: usize, k: usize, l_tables: usize, w: f64, seed: u32) -> Self {
        PStableLshIndex {
            w,
            tables: (0..l_tables).map(|_| BTreeMap::new()).collect(),
            hash_fns: (0..l_tables)
                .map(|t| generate_hash_functions(dim, k, w, seed + t as u32))
                .collect(),
        }
    }

    fn insert(&mut self, idx: i32, vector: &[f64]) {
        for t in 0..self.tables.len() {
            let key = hash_vector(vector, &self.hash_fns[t], self.w);
            self.tables[t].entry(key).or_default().push(idx);
        }
    }

    fn query_candidates(&self, vector: &[f64]) -> BTreeSet<i32> {
        let mut candidates = BTreeSet::new();
        for t in 0..self.tables.len() {
            let key = hash_vector(vector, &self.hash_fns[t], self.w);
            if let Some(bucket) = self.tables[t].get(&key) {
                candidates.extend(bucket.iter().copied());
            }
        }
        candidates
    }
}
```

```csharp
using System;
using System.Collections.Generic;

// 固定シードの小さな乱数(線形合同法+Box-Muller法)で再現できるようにする
class Rng
{
    private uint _state;
    public Rng(uint seed) { _state = seed == 0 ? 1u : seed; }
    public double Next()
    {
        _state = _state * 1664525u + 1013904223u;
        return _state / 4294967296.0;
    }
    public double Gauss() // 標準正規分布(2-安定)からサンプリング
    {
        double u1 = 1.0 - Next(); // 0を避ける
        double u2 = Next();
        return Math.Sqrt(-2.0 * Math.Log(u1)) * Math.Cos(2.0 * Math.PI * u2);
    }
    public double Uniform(double lo, double hi) => lo + Next() * (hi - lo);
}

// k本のハッシュ関数(AND)を束ねたテーブルをL個(OR)束ねてL2距離の近似探索を行う
class PStableLshIndex
{
    private readonly double _w;
    private readonly List<Dictionary<string, List<int>>> _tables = new();
    private readonly List<List<(List<double>, double)>> _hashFns = new();

    public static List<(List<double>, double)> GenerateHashFunctions(
        int dim, int k, double w, uint seed = 0)
    {
        var rng = new Rng(seed);
        var functions = new List<(List<double>, double)>();
        for (int i = 0; i < k; i++)
        {
            var a = new List<double>();
            for (int j = 0; j < dim; j++) a.Add(rng.Gauss());
            functions.Add((a, rng.Uniform(0, w)));
        }
        return functions;
    }

    public static List<long> HashVector(
        List<double> vector, List<(List<double>, double)> functions, double w)
    {
        var keys = new List<long>();
        foreach (var (a, b) in functions)
        {
            double projection = 0;
            for (int i = 0; i < vector.Count; i++) projection += vector[i] * a[i];
            keys.Add((long)Math.Floor((projection + b) / w));
        }
        return keys;
    }

    public PStableLshIndex(int dim, int k = 4, int lTables = 3, double w = 4.0, uint seed = 0)
    {
        _w = w;
        for (int t = 0; t < lTables; t++)
        {
            _tables.Add(new Dictionary<string, List<int>>());
            _hashFns.Add(GenerateHashFunctions(dim, k, w, seed + (uint)t));
        }
    }

    public void Insert(int idx, List<double> vector)
    {
        for (int t = 0; t < _tables.Count; t++)
        {
            string key = string.Join(",", HashVector(vector, _hashFns[t], _w));
            if (!_tables[t].TryGetValue(key, out var bucket))
                _tables[t][key] = bucket = new List<int>();
            bucket.Add(idx);
        }
    }

    public HashSet<int> QueryCandidates(List<double> vector)
    {
        var candidates = new HashSet<int>();
        for (int t = 0; t < _tables.Count; t++)
        {
            string key = string.Join(",", HashVector(vector, _hashFns[t], _w));
            if (_tables[t].TryGetValue(key, out var bucket))
                foreach (int idx in bucket) candidates.Add(idx);
        }
        return candidates;
    }
}
```
