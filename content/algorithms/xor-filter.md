---
name: Xorフィルタ
category: データ構造
subcategory: 確率的・キャッシュ構造
complexity: 検索 O(1)、構築は期待 O(n)
summary: 3スロットのXORが指紋になるよう静的に構築する近似メンバーシップ構造。ブルームフィルタより省メモリで速い。
---

## 概要

ブルームフィルタはビット配列への複数回のランダムアクセスが必要で、誤判定率を下げるほどメモリも増える。Xorフィルタはキー集合が事前に分かっている静的な場面に絞り、「各キーの指す3スロットのXORが指紋と一致する」という方程式を満たす配列を構築する。検索は3スロット読んでXORするだけで、同じ誤判定率ならブルームフィルタよりメモリが少なく済むことが知られている。

## 仕組み

配列を3区画に分け、各キーは各区画から1スロットずつ、合計3スロットを指す。

1. **剥離(peeling)**: 1つのキーしか指していないスロットを見つけ、そのキーを取り除いて記録する。これを繰り返して全キーを剥がす
2. **割当**: 剥がした逆順に、3スロットのXORが指紋になるよう、記録したスロットへ値を書き込む
3. **検索**: 3スロットのXORを計算し、指紋と一致すれば「あり」、しなければ「なし」と判定する

剥離が途中で止まったら構築失敗で、シードを変えてやり直す。スロット数はキー数の約1.23倍が目安になる(下の例は8キーに12スロットで1.5倍)。

## 特性・トレードオフ

- **メモリ**: 指紋8bitなら誤判定率は約1/256で、キーあたり約1.23バイト(漸近的な目安)。同じ誤判定率のブルームフィルタより小さい
- **検索**: 3回の読み取りとXORのみで済む
- **弱点**: 静的構造で、構築後の挿入・削除はできない。構築に失敗する確率があり、シードの再試行が要る
- **使いどころ**: 不変のデータセットに対する索引、LSM木のrunごとのフィルタ、辞書の要約

## 使うときの注意

キー集合が変わるたびに再構築が必要になる。更新が頻繁な場面では商フィルタやカッコーフィルタのような動的構造を選ぶこと。

## 実装例

キー[10, 25, 33, 47, 58, 71, 86, 99]を12スロットに構築する例。全キーで3スロットのXORが指紋と一致する(実装例の剥離は毎回数え直す簡易版で、構築はO(n^2)程度かかる。実用実装はキューで期待O(n)にする)。

```python
def mix32(key, seed):
    x = ((key ^ seed) * 2654435761) & 0xFFFFFFFF
    x ^= x >> 15
    x = (x * 2246822519) & 0xFFFFFFFF
    x ^= x >> 13
    return x


SIZE = 12


def hashes(key):
    seg = SIZE // 3
    return [mix32(key, 1) % seg,
            seg + mix32(key, 2) % seg,
            2 * seg + mix32(key, 3) % seg]


def fingerprint(key):
    return mix32(key, 99) % 255 + 1


def build(keys):
    remaining = set(keys)
    stack = []
    while remaining:
        count = [0] * SIZE
        for key in remaining:
            for s in hashes(key):
                count[s] += 1
        found = None
        for key in sorted(remaining):
            for s in hashes(key):
                if count[s] == 1:
                    found = (key, s)
                    break
            if found:
                break
        if found is None:
            raise ValueError("peeling failed; retry with another seed")
        stack.append(found)
        remaining.remove(found[0])
    slots = [0] * SIZE
    for key, slot in reversed(stack):
        value = fingerprint(key)
        for s in hashes(key):
            if s != slot:
                value ^= slots[s]
        slots[slot] = value & 0xFF
    return slots


def contains(slots, key):
    value = 0
    for s in hashes(key):
        value ^= slots[s]
    return value == fingerprint(key)
```

```typescript
function mix32(key: number, seed: number): number {
  let x = Math.imul(key ^ seed, 2654435761) >>> 0;
  x = (x ^ (x >>> 15)) >>> 0;
  x = Math.imul(x, 2246822519) >>> 0;
  return (x ^ (x >>> 13)) >>> 0;
}

const SIZE = 12;

function hashes(key: number): number[] {
  const seg = SIZE / 3;
  return [
    mix32(key, 1) % seg,
    seg + (mix32(key, 2) % seg),
    2 * seg + (mix32(key, 3) % seg),
  ];
}

function fingerprint(key: number): number {
  return (mix32(key, 99) % 255) + 1;
}

function build(keys: number[]): number[] {
  const remaining = new Set(keys);
  const stack: Array<[number, number]> = [];
  while (remaining.size > 0) {
    const count = new Array<number>(SIZE).fill(0);
    for (const key of remaining) {
      for (const s of hashes(key)) count[s] += 1;
    }
    let found: [number, number] | null = null;
    for (const key of [...remaining].sort((a, b) => a - b)) {
      for (const s of hashes(key)) {
        if (count[s] === 1) {
          found = [key, s];
          break;
        }
      }
      if (found !== null) break;
    }
    if (found === null) throw new Error("peeling failed; retry with another seed");
    stack.push(found);
    remaining.delete(found[0]);
  }
  const slots = new Array<number>(SIZE).fill(0);
  for (const [key, slot] of [...stack].reverse()) {
    let value = fingerprint(key);
    for (const s of hashes(key)) {
      if (s !== slot) value ^= slots[s];
    }
    slots[slot] = value & 0xff;
  }
  return slots;
}

function contains(slots: number[], key: number): boolean {
  let value = 0;
  for (const s of hashes(key)) value ^= slots[s];
  return value === fingerprint(key);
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
#include <array>
#include <stdexcept>
#include <utility>
#include <vector>

constexpr int SIZE = 12;

std::array<int, 3> hashes(int key) {
    constexpr int seg = SIZE / 3;
    return {static_cast<int>(mix32(key, 1) % seg),
            seg + static_cast<int>(mix32(key, 2) % seg),
            2 * seg + static_cast<int>(mix32(key, 3) % seg)};
}

int fingerprint(int key) {
    return static_cast<int>(mix32(key, 99) % 255) + 1;
}

std::array<int, SIZE> build(const std::vector<int>& keys) {
    std::vector<int> remaining = keys;
    std::vector<std::pair<int, int>> stack;
    while (!remaining.empty()) {
        std::array<int, SIZE> count{};
        count.fill(0);
        for (int key : remaining)
            for (int s : hashes(key)) count[s] += 1;
        std::pair<int, int> found{-1, -1};
        std::vector<int> sorted = remaining;
        std::sort(sorted.begin(), sorted.end());
        for (int key : sorted) {
            for (int s : hashes(key)) {
                if (count[s] == 1) {
                    found = {key, s};
                    break;
                }
            }
            if (found.first != -1) break;
        }
        if (found.first == -1)
            throw std::runtime_error("peeling failed; retry with another seed");
        stack.push_back(found);
        remaining.erase(std::remove(remaining.begin(), remaining.end(),
                                     found.first),
                        remaining.end());
    }
    std::array<int, SIZE> slots{};
    slots.fill(0);
    for (int i = (int)stack.size() - 1; i >= 0; --i) {
        auto [key, slot] = stack[i];
        int value = fingerprint(key);
        for (int s : hashes(key))
            if (s != slot) value ^= slots[s];
        slots[slot] = value & 0xFF;
    }
    return slots;
}

bool contains(const std::array<int, SIZE>& slots, int key) {
    int value = 0;
    for (int s : hashes(key)) value ^= slots[s];
    return value == fingerprint(key);
}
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

const SIZE: usize = 12;

fn hashes(key: i32) -> [usize; 3] {
    let seg = SIZE / 3;
    [
        (mix32(key, 1) as usize) % seg,
        seg + (mix32(key, 2) as usize) % seg,
        2 * seg + (mix32(key, 3) as usize) % seg,
    ]
}

fn fingerprint(key: i32) -> i32 {
    (mix32(key, 99) % 255) as i32 + 1
}

fn build(keys: &[i32]) -> [i32; SIZE] {
    let mut remaining: Vec<i32> = keys.to_vec();
    let mut stack: Vec<(i32, usize)> = Vec::new();
    while !remaining.is_empty() {
        let mut count = [0i32; SIZE];
        for &key in &remaining {
            for s in hashes(key) {
                count[s] += 1;
            }
        }
        let mut sorted = remaining.clone();
        sorted.sort();
        let mut found: Option<(i32, usize)> = None;
        for key in sorted {
            for s in hashes(key) {
                if count[s] == 1 {
                    found = Some((key, s));
                    break;
                }
            }
            if found.is_some() {
                break;
            }
        }
        let (key, slot) = found.expect("peeling failed; retry with another seed");
        stack.push((key, slot));
        remaining.retain(|&k| k != key);
    }
    let mut slots = [0i32; SIZE];
    for &(key, slot) in stack.iter().rev() {
        let mut value = fingerprint(key);
        for s in hashes(key) {
            if s != slot {
                value ^= slots[s];
            }
        }
        slots[slot] = value & 0xFF;
    }
    slots
}

fn contains(slots: &[i32; SIZE], key: i32) -> bool {
    let mut value = 0;
    for s in hashes(key) {
        value ^= slots[s];
    }
    value == fingerprint(key)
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

static class XorFilter
{
    const int Size = 12;

    static int[] Hashes(int key)
    {
        int seg = Size / 3;
        return new[]
        {
            (int)(Mix.Mix32(key, 1) % seg),
            seg + (int)(Mix.Mix32(key, 2) % seg),
            2 * seg + (int)(Mix.Mix32(key, 3) % seg),
        };
    }

    static int Fingerprint(int key)
    {
        return (int)(Mix.Mix32(key, 99) % 255) + 1;
    }

    public static int[] Build(int[] keys)
    {
        var remaining = new List<int>(keys);
        var stack = new List<int[]>();
        while (remaining.Count > 0)
        {
            var count = new int[Size];
            foreach (int key in remaining)
                foreach (int s in Hashes(key)) count[s]++;
            int[] found = null;
            var sorted = new List<int>(remaining);
            sorted.Sort();
            foreach (int key in sorted)
            {
                foreach (int s in Hashes(key))
                {
                    if (count[s] == 1) { found = new[] { key, s }; break; }
                }
                if (found != null) break;
            }
            if (found == null)
                throw new InvalidOperationException(
                    "peeling failed; retry with another seed");
            stack.Add(found);
            remaining.Remove(found[0]);
        }
        var slots = new int[Size];
        for (int i = stack.Count - 1; i >= 0; i--)
        {
            int key = stack[i][0];
            int slot = stack[i][1];
            int value = Fingerprint(key);
            foreach (int s in Hashes(key))
                if (s != slot) value ^= slots[s];
            slots[slot] = value & 0xFF;
        }
        return slots;
    }

    public static bool Contains(int[] slots, int key)
    {
        int value = 0;
        foreach (int s in Hashes(key)) value ^= slots[s];
        return value == Fingerprint(key);
    }
}
```
