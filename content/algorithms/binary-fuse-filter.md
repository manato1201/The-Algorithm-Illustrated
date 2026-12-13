---
name: Binary Fuseフィルタ
category: データ構造
subcategory: 確率的・キャッシュ構造
complexity: 検索 O(1)、構築は期待 O(n)
summary: Xorフィルタのスロット配置をセグメント単位に寄せ、構築と検索の局所性を高めた静的近似メンバーシップ構造。
---

## 概要

Xorフィルタは省メモリだが、3スロットが配列全体に散らばるため、構築時のランダムアクセスが重くなりやすい。Binary Fuseフィルタは配列を小さなセグメントに分け、各キーが連続する3セグメントから1スロットずつ指すように制限する。アクセス範囲が局所化されることで、主に構築が速くなる。静的構造である点はXorフィルタと同じである。

## 仕組み

配列を長さが2の冪のセグメントに分割する。各キーはハッシュで決まる開始セグメントから、連続する3セグメント内のスロットを1つずつ指す。

1. **剥離**: Xorフィルタと同様に、1キーしか指していないスロットから順にキーを剥がす。セグメント構造のおかげで、剥離の走査を局所的に行える
2. **割当**: 逆順に、3スロットのXORが指紋になるよう値を書き込む
3. **検索**: 連続3セグメント内の3スロットを読み、XORと指紋を比べる

セグメント長とスロット数の比を調整することで、構築失敗率とメモリ量のバランスを取る。

## 特性・トレードオフ

- **メモリ**: Xorフィルタと同程度で、指紋8bitならキーあたり約1.1〜1.2バイトが漸近的な目安(下の例は8キーに16スロットで2バイト/キー)
- **速度**: アクセスが局所化され、特に構築がXorフィルタより速い傾向がある。検索速度は条件による
- **弱点**: 静的構造で挿入・削除はできない。セグメント長の選び方で構築失敗率が変わる
- **使いどころ**: 大きな静的データセットの索引、構築時間を短縮したいフィルタ

## 使うときの注意

スロット数が少なすぎると剥離が止まり構築に失敗する。失敗したらシードを変えるか、スロット数・セグメント長を見直すこと。

## 実装例

キー[10, 25, 33, 47, 58, 71, 86, 99]を、長さ4のセグメント4個(16スロット)に構築する例(実装例ではセグメントが末尾で先頭へ折り返す場合があり、剥離も毎回数え直す簡易版である)。

```python
def mix32(key, seed):
    x = ((key ^ seed) * 2654435761) & 0xFFFFFFFF
    x ^= x >> 15
    x = (x * 2246822519) & 0xFFFFFFFF
    x ^= x >> 13
    return x


SEGMENT_LENGTH = 4
SEGMENTS = 4
SIZE = SEGMENT_LENGTH * SEGMENTS


def hashes(key):
    start = mix32(key, 1) % SEGMENTS
    return [((start + i) % SEGMENTS) * SEGMENT_LENGTH
            + mix32(key, 10 + i) % SEGMENT_LENGTH for i in range(3)]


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

const SEGMENT_LENGTH = 4;
const SEGMENTS = 4;
const SIZE = SEGMENT_LENGTH * SEGMENTS;

function hashes(key: number): number[] {
  const start = mix32(key, 1) % SEGMENTS;
  return [0, 1, 2].map(
    (i) =>
      ((start + i) % SEGMENTS) * SEGMENT_LENGTH +
      (mix32(key, 10 + i) % SEGMENT_LENGTH),
  );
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

constexpr int SEGMENT_LENGTH = 4;
constexpr int SEGMENTS = 4;
constexpr int SIZE = SEGMENT_LENGTH * SEGMENTS;

std::array<int, 3> hashes(int key) {
    int start = static_cast<int>(mix32(key, 1) % SEGMENTS);
    std::array<int, 3> result{};
    for (int i = 0; i < 3; ++i) {
        result[i] = ((start + i) % SEGMENTS) * SEGMENT_LENGTH +
                    static_cast<int>(mix32(key, 10 + i) % SEGMENT_LENGTH);
    }
    return result;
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

const SEGMENT_LENGTH: usize = 4;
const SEGMENTS: usize = 4;
const SIZE: usize = SEGMENT_LENGTH * SEGMENTS;

fn hashes(key: i32) -> [usize; 3] {
    let start = (mix32(key, 1) as usize) % SEGMENTS;
    let mut result = [0usize; 3];
    for i in 0..3 {
        result[i] = ((start + i) % SEGMENTS) * SEGMENT_LENGTH
            + (mix32(key, 10 + i as i32) as usize) % SEGMENT_LENGTH;
    }
    result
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

static class BinaryFuseFilter
{
    const int SegmentLength = 4;
    const int Segments = 4;
    const int Size = SegmentLength * Segments;

    static int[] Hashes(int key)
    {
        int start = (int)(Mix.Mix32(key, 1) % Segments);
        var result = new int[3];
        for (int i = 0; i < 3; i++)
        {
            result[i] = ((start + i) % Segments) * SegmentLength
                + (int)(Mix.Mix32(key, 10 + i) % SegmentLength);
        }
        return result;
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
