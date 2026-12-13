---
name: DC3法(Skew Algorithm)による接尾辞配列の線形時間構築
category: 文字列
subcategory: 接尾辞構造
complexity: O(n)
summary: 接尾辞を開始位置のmod 3で3グループに分け、うち2グループを再帰的にソートしてから残り1グループをそれに基づき比較することで、接尾辞配列をO(n)の線形時間で構築する分割統治アルゴリズム。
---

## 概要

[接尾辞配列](/algorithms/suffix-array)は多くの文字列処理問題の土台になる強力なデータ構造だが、標準的な倍々法(doubling法)による構築はO(n log n)かかる。DC3法(Difference Cover modulo 3、Skew Algorithmとも呼ばれる)は、2003年にJuha Kärkkäinenらによって提案された、接尾辞配列を**真の線形時間O(n)**で構築するアルゴリズムである。「接尾辞を開始位置のmod 3で3つのグループに分け、そのうち2つのグループ(全体の2/3)を再帰的に処理し、残り1つのグループ(全体の1/3)をO(n)のマージ的な比較で組み込む」という分割統治の発想により、再帰の各段階でデータ量が2/3に縮小していくことで全体の計算量を線形に抑える。

## 仕組み

1. **3グループへの分割**: 長さ`n`の文字列の全ての接尾辞を、開始位置`i`が`i mod 3 = 0`(グループ0)、`i mod 3 = 1`(グループ1)、`i mod 3 = 2`(グループ2)の3種類に分ける
2. **B12グループ(mod 3 が 1 または 2)の再帰処理**: グループ1とグループ2に属する接尾辞を合わせて、それぞれ3文字ずつの「トリプレット」に区切ってエンコードし、これらのトリプレットを要素とする**新しい短い文字列**を作る。この新しい文字列に対して同じDC3法を**再帰的に**適用し、B12接尾辞同士の順序を確定させる(トリプレットが全て相異なる値なら直接ソートするだけで済み、重複がある場合のみ再帰呼び出しが発生する)
3. **B0グループ(mod 3 = 0)のソート**: B0接尾辞`i`は「先頭1文字」と「1つ後ろの接尾辞`i+1`(これはB12グループに属し、既に順位が確定している)」のペアとして比較できるため、基数ソートでO(n)にソートできる
4. **マージ**: 順位が確定したB12グループとB0グループを、通常のマージソートのように**2グループ間の大小比較**をしながら1本の接尾辞配列にマージする。B0接尾辞とB12接尾辞の比較は、文字を1〜2文字ずらして「両方ともB1接尾辞になるように」変換してから、既に確定した順位情報を使って定数時間で行える
5. **計算量の再帰式**: 再帰1回あたりの非再帰処理(トリプレットのエンコード・基数ソート・マージ)はO(n)で、再帰呼び出しの対象は元のサイズの2/3(B12グループ分)になる。したがって`T(n) = T(2n/3) + O(n)`という再帰式が成り立ち、これを解くと`T(n) = O(n)`になる(倍々法が`T(n)`回の反復それぞれにO(n log n)かけるのに対し、DC3法はデータサイズを幾何級数的に縮小させながら全体をO(n)に抑える)

## 特性・トレードオフ

- **計算量**: O(n)の真の線形時間。[接尾辞配列](/algorithms/suffix-array)を倍々法で構築するO(n log n)より漸近的に高速だが、定数係数が大きく、実装も複雑なため、実用上は`n`が非常に大きい場合(ゲノム配列全体など数十億文字規模)でない限り倍々法で十分なことが多い
- **接尾辞木との関係**: 接尾辞木を線形時間で構築するUkkonenのアルゴリズムとは異なるアプローチで同じ「線形時間での接尾辞情報の構築」というゴールに到達する。接尾辞配列はメモリ効率で有利なため、大規模データではDC3法+接尾辞配列の組み合わせが好まれることがある
- **アルファベットへの要求**: 基数ソートを使うため、文字の種類数(アルファベットサイズ)が`O(n)`程度に収まっている必要がある(整数列にエンコードされた文字列や、通常のASCII/Unicode文字列であれば問題にならない)
- **使いどころ**: ゲノム配列解析など巨大な文字列に対する接尾辞配列の構築、全文検索エンジンの索引構築、[Burrows-Wheeler変換](/algorithms/burrows-wheeler-transform)の高速な構築(BWTは接尾辞配列から直接導出できる)など、線形時間の保証が実用上重要になる大規模文字列処理

## 実装例

説明のための簡略化した実装(番兵として文字コード0を末尾に3つ追加し、境界処理を単純化している)。

```python
def dc3_suffix_array(s: str) -> list[int]:
    # 文字を整数配列に変換し、番兵(0)を3つ追加して境界処理を単純化する
    alphabet = sorted(set(s))
    rank_map = {c: i + 1 for i, c in enumerate(alphabet)}
    arr = [rank_map[c] for c in s] + [0, 0, 0]
    return _dc3(arr, len(s))


def _radix_sort(indices: list[int], arr: list[int], key_len: int, max_val: int) -> list[int]:
    result = indices
    for k in range(key_len - 1, -1, -1):
        buckets: list[list[int]] = [[] for _ in range(max_val + 2)]
        for idx in result:
            key = arr[idx + k] if idx + k < len(arr) else 0
            buckets[key].append(idx)
        result = [idx for bucket in buckets for idx in bucket]
    return result


def _dc3(arr: list[int], n: int) -> list[int]:
    b12 = [i for i in range(n + 1) if i % 3 != 0]
    max_val = max(arr) if arr else 0

    sorted12 = _radix_sort(b12, arr, 3, max_val)

    # トリプレットにランクを振る(重複があれば再帰、なければそのまま使う)
    rank = {}
    cur_rank = 0
    prev_triple = None
    has_duplicate = False
    for idx in sorted12:
        triple = tuple(arr[idx:idx + 3])
        if triple != prev_triple:
            cur_rank += 1
            prev_triple = triple
        else:
            has_duplicate = True
        rank[idx] = cur_rank

    if has_duplicate:
        # トリプレットのランク列に対して再帰的にDC3を適用する
        reduced = []
        idx_map = []
        for i in b12:
            if i % 3 == 1:
                reduced.append(rank[i])
        for i in b12:
            if i % 3 == 2:
                reduced.append(rank[i])
        half = (len(reduced) + 1) // 2
        idx_map = [i for i in range(1, n + 1, 3)] + [i for i in range(2, n + 1, 3)]
        reduced_padded = reduced + [0, 0, 0]
        sa_reduced = _dc3(reduced_padded, len(reduced))
        sorted_b12_positions = [idx_map[i] for i in sa_reduced if i < len(idx_map)]
    else:
        sorted_b12_positions = sorted12

    rank_of = {pos: r for r, pos in enumerate(sorted_b12_positions)}

    b0 = [i for i in range(0, n + 1, 3)]
    b0_keyed = sorted(
        b0,
        key=lambda i: (arr[i], rank_of.get(i + 1, -1)),
    )

    # B0とB12をマージする
    merged = []
    i, j = 0, 0
    while i < len(b0_keyed) and j < len(sorted_b12_positions):
        a, b = b0_keyed[i], sorted_b12_positions[j]
        if _less(arr, rank_of, a, b, n):
            merged.append(a)
            i += 1
        else:
            merged.append(b)
            j += 1
    merged.extend(b0_keyed[i:])
    merged.extend(sorted_b12_positions[j:])

    return [pos for pos in merged if pos < n]


def _less(arr: list[int], rank_of: dict[int, int], a: int, b: int, n: int) -> bool:
    if a % 3 == 1 or b % 3 == 1:
        # 両方とも(または片方が繰り上がって)B1として比較できる
        ka = (arr[a], rank_of.get(a + 1, -1))
        kb = (arr[b], rank_of.get(b + 1, -1))
        return ka < kb
    ka = (arr[a], arr[a + 1] if a + 1 <= n else 0, rank_of.get(a + 2, -1))
    kb = (arr[b], arr[b + 1] if b + 1 <= n else 0, rank_of.get(b + 2, -1))
    return ka < kb
```

```typescript
function dc3SuffixArray(s: string): number[] {
  const alphabet = Array.from(new Set(s.split(""))).sort();
  const rankMap = new Map(alphabet.map((c, i) => [c, i + 1]));
  const arr = [...s].map((c) => rankMap.get(c) as number).concat([0, 0, 0]);
  return dc3(arr, s.length);
}

function radixSort(
  indices: number[],
  arr: number[],
  keyLen: number,
  maxVal: number,
): number[] {
  let result = indices;
  for (let k = keyLen - 1; k >= 0; k--) {
    const buckets: number[][] = Array.from({ length: maxVal + 2 }, () => []);
    for (const idx of result) {
      const key = idx + k < arr.length ? arr[idx + k] : 0;
      buckets[key].push(idx);
    }
    result = buckets.flat();
  }
  return result;
}

function dc3(arr: number[], n: number): number[] {
  const b12: number[] = [];
  for (let i = 0; i <= n; i++) if (i % 3 !== 0) b12.push(i);
  const maxVal = arr.length ? Math.max(...arr) : 0;

  const sorted12 = radixSort(b12, arr, 3, maxVal);

  const rank = new Map<number, number>();
  let curRank = 0;
  let prevTriple: string | null = null;
  let hasDuplicate = false;
  for (const idx of sorted12) {
    const triple = `${arr[idx]},${arr[idx + 1] ?? 0},${arr[idx + 2] ?? 0}`;
    if (triple !== prevTriple) {
      curRank++;
      prevTriple = triple;
    } else {
      hasDuplicate = true;
    }
    rank.set(idx, curRank);
  }

  let sortedB12Positions: number[];
  if (hasDuplicate) {
    const reduced: number[] = [];
    for (let i = 1; i <= n; i += 3) reduced.push(rank.get(i) as number);
    for (let i = 2; i <= n; i += 3) reduced.push(rank.get(i) as number);
    const idxMap: number[] = [];
    for (let i = 1; i <= n; i += 3) idxMap.push(i);
    for (let i = 2; i <= n; i += 3) idxMap.push(i);
    const reducedPadded = reduced.concat([0, 0, 0]);
    const saReduced = dc3(reducedPadded, reduced.length);
    sortedB12Positions = saReduced
      .filter((i) => i < idxMap.length)
      .map((i) => idxMap[i]);
  } else {
    sortedB12Positions = sorted12;
  }

  const rankOf = new Map<number, number>();
  sortedB12Positions.forEach((pos, r) => rankOf.set(pos, r));

  const b0: number[] = [];
  for (let i = 0; i <= n; i += 3) b0.push(i);
  const b0Keyed = [...b0].sort((x, y) => {
    const kx: [number, number] = [arr[x], rankOf.get(x + 1) ?? -1];
    const ky: [number, number] = [arr[y], rankOf.get(y + 1) ?? -1];
    return kx[0] - ky[0] || kx[1] - ky[1];
  });

  const less = (a: number, b: number): boolean => {
    if (a % 3 === 1 || b % 3 === 1) {
      const ka: [number, number] = [arr[a], rankOf.get(a + 1) ?? -1];
      const kb: [number, number] = [arr[b], rankOf.get(b + 1) ?? -1];
      return ka[0] !== kb[0] ? ka[0] < kb[0] : ka[1] < kb[1];
    }
    const ka: [number, number, number] = [
      arr[a],
      a + 1 <= n ? arr[a + 1] : 0,
      rankOf.get(a + 2) ?? -1,
    ];
    const kb: [number, number, number] = [
      arr[b],
      b + 1 <= n ? arr[b + 1] : 0,
      rankOf.get(b + 2) ?? -1,
    ];
    if (ka[0] !== kb[0]) return ka[0] < kb[0];
    if (ka[1] !== kb[1]) return ka[1] < kb[1];
    return ka[2] < kb[2];
  };

  const merged: number[] = [];
  let i = 0;
  let j = 0;
  while (i < b0Keyed.length && j < sortedB12Positions.length) {
    const a = b0Keyed[i];
    const b = sortedB12Positions[j];
    if (less(a, b)) {
      merged.push(a);
      i++;
    } else {
      merged.push(b);
      j++;
    }
  }
  merged.push(...b0Keyed.slice(i));
  merged.push(...sortedB12Positions.slice(j));

  return merged.filter((pos) => pos < n);
}
```

```cpp
#include <algorithm>
#include <array>
#include <map>
#include <set>
#include <string>
#include <utility>
#include <vector>

std::vector<int> dc3(const std::vector<int>& arr, int n);  // 前方宣言(再帰用)

std::vector<int> dc3_suffix_array(const std::string& s) {
    // 文字を整数配列に変換し、番兵(0)を3つ追加して境界処理を単純化する
    std::set<unsigned char> alphabet(s.begin(), s.end());
    std::map<unsigned char, int> rank_map;
    int r = 1;
    for (unsigned char c : alphabet) rank_map[c] = r++;
    std::vector<int> arr;
    for (unsigned char c : s) arr.push_back(rank_map[c]);
    arr.insert(arr.end(), {0, 0, 0});
    return dc3(arr, static_cast<int>(s.size()));
}

std::vector<int> radix_sort(std::vector<int> indices, const std::vector<int>& arr,
                            int key_len, int max_val) {
    std::vector<int> result = indices;
    for (int k = key_len - 1; k >= 0; k--) {
        std::vector<std::vector<int>> buckets(max_val + 2);
        for (int idx : result) {
            int key = idx + k < static_cast<int>(arr.size()) ? arr[idx + k] : 0;
            buckets[key].push_back(idx);
        }
        result.clear();
        for (const auto& bucket : buckets)
            result.insert(result.end(), bucket.begin(), bucket.end());
    }
    return result;
}

bool dc3_less(const std::vector<int>& arr, const std::vector<int>& rank_of,
              int a, int b, int n) {
    if (a % 3 == 1 || b % 3 == 1) {
        // 両方とも(または片方が繰り上がって)B1として比較できる
        return std::pair<int, int>{arr[a], rank_of[a + 1]} <
               std::pair<int, int>{arr[b], rank_of[b + 1]};
    }
    auto key = [&](int i) {
        return std::array<int, 3>{arr[i], i + 1 <= n ? arr[i + 1] : 0, rank_of[i + 2]};
    };
    return key(a) < key(b);
}

std::vector<int> dc3(const std::vector<int>& arr, int n) {
    std::vector<int> b12;
    for (int i = 0; i <= n; i++) if (i % 3 != 0) b12.push_back(i);
    int max_val = arr.empty() ? 0 : *std::max_element(arr.begin(), arr.end());

    std::vector<int> sorted12 = radix_sort(b12, arr, 3, max_val);

    // トリプレットにランクを振る(重複があれば再帰、なければそのまま使う)
    std::vector<int> rank(n + 1, 0);
    int cur_rank = 0;
    std::array<int, 3> prev_triple{-1, -1, -1};
    bool has_duplicate = false;
    for (int idx : sorted12) {
        std::array<int, 3> triple{arr[idx], arr[idx + 1], arr[idx + 2]};
        if (triple != prev_triple) {
            cur_rank++;
            prev_triple = triple;
        } else {
            has_duplicate = true;
        }
        rank[idx] = cur_rank;
    }

    std::vector<int> sorted_b12_positions;
    if (has_duplicate) {
        // トリプレットのランク列に対して再帰的にDC3を適用する
        std::vector<int> reduced, idx_map;
        for (int i = 1; i <= n; i += 3) { reduced.push_back(rank[i]); idx_map.push_back(i); }
        for (int i = 2; i <= n; i += 3) { reduced.push_back(rank[i]); idx_map.push_back(i); }
        std::vector<int> reduced_padded = reduced;
        reduced_padded.insert(reduced_padded.end(), {0, 0, 0});
        std::vector<int> sa_reduced = dc3(reduced_padded, static_cast<int>(reduced.size()));
        for (int i : sa_reduced)
            if (i < static_cast<int>(idx_map.size())) sorted_b12_positions.push_back(idx_map[i]);
    } else {
        sorted_b12_positions = sorted12;
    }

    std::vector<int> rank_of(n + 3, -1);
    for (int r = 0; r < static_cast<int>(sorted_b12_positions.size()); r++) rank_of[sorted_b12_positions[r]] = r;

    std::vector<int> b0;
    for (int i = 0; i <= n; i += 3) b0.push_back(i);
    std::sort(b0.begin(), b0.end(), [&](int x, int y) {
        return std::pair<int, int>{arr[x], rank_of[x + 1]} <
               std::pair<int, int>{arr[y], rank_of[y + 1]};
    });

    // B0とB12をマージする
    std::vector<int> merged;
    size_t i = 0, j = 0;
    while (i < b0.size() && j < sorted_b12_positions.size()) {
        int a = b0[i], b = sorted_b12_positions[j];
        if (dc3_less(arr, rank_of, a, b, n)) { merged.push_back(a); i++; }
        else { merged.push_back(b); j++; }
    }
    merged.insert(merged.end(), b0.begin() + i, b0.end());
    merged.insert(merged.end(), sorted_b12_positions.begin() + j, sorted_b12_positions.end());

    std::vector<int> result;
    for (int pos : merged) if (pos < n) result.push_back(pos);
    return result;
}
```

```rust
use std::collections::BTreeMap;

fn dc3_suffix_array(s: &str) -> Vec<usize> {
    // 文字を整数配列に変換し、番兵(0)を3つ追加して境界処理を単純化する
    let mut alphabet: Vec<char> = s.chars().collect();
    alphabet.sort_unstable();
    alphabet.dedup();
    let rank_map: BTreeMap<char, i32> = alphabet
        .iter()
        .enumerate()
        .map(|(i, &c)| (c, i as i32 + 1))
        .collect();
    let mut arr: Vec<i32> = s.chars().map(|c| rank_map[&c]).collect();
    arr.extend([0, 0, 0]);
    dc3(&arr, s.chars().count())
}

fn radix_sort(indices: Vec<usize>, arr: &[i32], key_len: usize,
              max_val: i32) -> Vec<usize> {
    let mut result = indices;
    for k in (0..key_len).rev() {
        let mut buckets: Vec<Vec<usize>> = vec![Vec::new(); (max_val + 2) as usize];
        for &idx in &result {
            let key = if idx + k < arr.len() { arr[idx + k] } else { 0 };
            buckets[key as usize].push(idx);
        }
        result = buckets.into_iter().flatten().collect();
    }
    result
}

fn dc3_less(arr: &[i32], rank_of: &[i64], a: usize, b: usize, n: usize) -> bool {
    if a % 3 == 1 || b % 3 == 1 {
        // 両方とも(または片方が繰り上がって)B1として比較できる
        return (arr[a], rank_of[a + 1]) < (arr[b], rank_of[b + 1]);
    }
    let key = |i: usize| {
        (arr[i], if i + 1 <= n { arr[i + 1] } else { 0 }, rank_of[i + 2])
    };
    key(a) < key(b)
}

fn dc3(arr: &[i32], n: usize) -> Vec<usize> {
    let b12: Vec<usize> = (0..=n).filter(|i| i % 3 != 0).collect();
    let max_val = arr.iter().copied().max().unwrap_or(0);

    let sorted12 = radix_sort(b12, arr, 3, max_val);

    // トリプレットにランクを振る(重複があれば再帰、なければそのまま使う)
    let mut rank = vec![0i32; n + 1];
    let mut cur_rank = 0;
    let mut prev_triple: Option<(i32, i32, i32)> = None;
    let mut has_duplicate = false;
    for &idx in &sorted12 {
        let triple = (arr[idx], arr[idx + 1], arr[idx + 2]);
        if Some(triple) != prev_triple {
            cur_rank += 1;
            prev_triple = Some(triple);
        } else {
            has_duplicate = true;
        }
        rank[idx] = cur_rank;
    }

    let sorted_b12_positions: Vec<usize> = if has_duplicate {
        // トリプレットのランク列に対して再帰的にDC3を適用する
        let mut reduced = Vec::new();
        let mut idx_map = Vec::new();
        for i in (1..=n).step_by(3) {
            reduced.push(rank[i]);
            idx_map.push(i);
        }
        for i in (2..=n).step_by(3) {
            reduced.push(rank[i]);
            idx_map.push(i);
        }
        let mut reduced_padded = reduced.clone();
        reduced_padded.extend([0, 0, 0]);
        dc3(&reduced_padded, reduced.len())
            .into_iter()
            .filter(|&i| i < idx_map.len())
            .map(|i| idx_map[i])
            .collect()
    } else {
        sorted12
    };

    let mut rank_of = vec![-1i64; n + 3];
    for (r, &pos) in sorted_b12_positions.iter().enumerate() {
        rank_of[pos] = r as i64;
    }

    let mut b0: Vec<usize> = (0..=n).step_by(3).collect();
    b0.sort_by_key(|&i| (arr[i], rank_of[i + 1]));

    // B0とB12をマージする
    let mut merged = Vec::new();
    let (mut i, mut j) = (0, 0);
    while i < b0.len() && j < sorted_b12_positions.len() {
        let (a, b) = (b0[i], sorted_b12_positions[j]);
        if dc3_less(arr, &rank_of, a, b, n) {
            merged.push(a);
            i += 1;
        } else {
            merged.push(b);
            j += 1;
        }
    }
    merged.extend_from_slice(&b0[i..]);
    merged.extend_from_slice(&sorted_b12_positions[j..]);

    merged.into_iter().filter(|&pos| pos < n).collect()
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static List<int> Dc3SuffixArray(string s)
{
    // 文字を整数配列に変換し、番兵(0)を3つ追加して境界処理を単純化する
    var alphabet = s.Distinct().OrderBy(c => c).ToList();
    var rankMap = alphabet.Select((c, i) => (c, i + 1))
        .ToDictionary(p => p.c, p => p.Item2);
    var arr = s.Select(c => rankMap[c]).Concat(new[] { 0, 0, 0 }).ToList();
    return Dc3(arr, s.Length);
}

static List<int> RadixSort(List<int> indices, List<int> arr,
                           int keyLen, int maxVal)
{
    var result = indices;
    for (int k = keyLen - 1; k >= 0; k--)
    {
        var buckets = Enumerable.Range(0, maxVal + 2)
            .Select(_ => new List<int>()).ToList();
        foreach (int idx in result)
        {
            int key = idx + k < arr.Count ? arr[idx + k] : 0;
            buckets[key].Add(idx);
        }
        result = buckets.SelectMany(b => b).ToList();
    }
    return result;
}

static bool Dc3Less(List<int> arr, int[] rankOf, int a, int b, int n)
{
    if (a % 3 == 1 || b % 3 == 1)
    {
        // 両方とも(または片方が繰り上がって)B1として比較できる
        return (arr[a], rankOf[a + 1]).CompareTo((arr[b], rankOf[b + 1])) < 0;
    }
    var ka = (arr[a], a + 1 <= n ? arr[a + 1] : 0, rankOf[a + 2]);
    var kb = (arr[b], b + 1 <= n ? arr[b + 1] : 0, rankOf[b + 2]);
    return ka.CompareTo(kb) < 0;
}

static List<int> Dc3(List<int> arr, int n)
{
    var b12 = Enumerable.Range(0, n + 1).Where(i => i % 3 != 0).ToList();
    int maxVal = arr.Count > 0 ? arr.Max() : 0;

    var sorted12 = RadixSort(b12, arr, 3, maxVal);

    // トリプレットにランクを振る(重複があれば再帰、なければそのまま使う)
    var rank = new int[n + 1];
    int curRank = 0;
    (int, int, int)? prevTriple = null;
    bool hasDuplicate = false;
    foreach (int idx in sorted12)
    {
        var triple = (arr[idx], arr[idx + 1], arr[idx + 2]);
        if (triple != prevTriple)
        {
            curRank++;
            prevTriple = triple;
        }
        else
        {
            hasDuplicate = true;
        }
        rank[idx] = curRank;
    }

    List<int> sortedB12Positions;
    if (hasDuplicate)
    {
        // トリプレットのランク列に対して再帰的にDC3を適用する
        var reduced = new List<int>();
        var idxMap = new List<int>();
        for (int i = 1; i <= n; i += 3) { reduced.Add(rank[i]); idxMap.Add(i); }
        for (int i = 2; i <= n; i += 3) { reduced.Add(rank[i]); idxMap.Add(i); }
        var reducedPadded = reduced.Concat(new[] { 0, 0, 0 }).ToList();
        sortedB12Positions = Dc3(reducedPadded, reduced.Count)
            .Where(i => i < idxMap.Count)
            .Select(i => idxMap[i])
            .ToList();
    }
    else
    {
        sortedB12Positions = sorted12;
    }

    var rankOf = new int[n + 3];
    Array.Fill(rankOf, -1);
    for (int r = 0; r < sortedB12Positions.Count; r++)
        rankOf[sortedB12Positions[r]] = r;

    var b0 = Enumerable.Range(0, n / 3 + 1).Select(i => i * 3).ToList();
    b0.Sort((x, y) =>
        (arr[x], rankOf[x + 1]).CompareTo((arr[y], rankOf[y + 1])));

    // B0とB12をマージする
    var merged = new List<int>();
    int i2 = 0, j = 0;
    while (i2 < b0.Count && j < sortedB12Positions.Count)
    {
        int a = b0[i2], b = sortedB12Positions[j];
        if (Dc3Less(arr, rankOf, a, b, n)) { merged.Add(a); i2++; }
        else { merged.Add(b); j++; }
    }
    merged.AddRange(b0.Skip(i2));
    merged.AddRange(sortedB12Positions.Skip(j));

    return merged.Where(pos => pos < n).ToList();
}
```
