---
name: 商フィルタ(Quotient Filter)
category: データ構造
subcategory: 確率的・キャッシュ構造
complexity: 検索・挿入が平均 O(1)、削除可能
summary: ハッシュを商と剰余に分け、商を位置・剰余を保存値に使う近似メンバーシップ構造。削除や併合もできる。
---

## 概要

ブルームフィルタは省メモリだが、要素の削除ができず、2つのフィルタの併合もビットOR程度に限られる。商フィルタはハッシュ値を「商」と「剰余」に分割し、商をスロット位置、剰余を保存する指紋として使う。スロットが埋まっていれば右へずらして置き、3bitのメタデータで本来の位置を復元できるようにする。これにより削除や、同じ商・剰余ビット数で作られたフィルタ同士の併合が可能になる。リサイズは商と剰余のビット配分を変える再構築を伴う。キャッシュやストレージの索引で使われる。

## 仕組み

ハッシュ値を商q(上位側のビット)と剰余r(下位側のビット)に分ける。qが本来のスロット位置で、rだけをスロットに保存する(下の実装例ではハッシュの下位6bitのうち上位3bitを商、下位3bitを剰余にしている)。

1. 同じ商を持つ剰余の集まりをrunと呼び、runは商の順に並ぶ。置き場所が埋まっていれば右へずれる
2. 各スロットにoccupied(その商のrunが存在するか)、continuation(runの途中か)、shifted(本来の位置からずれているか)の3bitを持つ
3. 検索ではメタデータを走査して各剰余の商を復元し、対象の商のrunの中に剰余があるか調べる
4. 削除は剰余を取り除いて後ろを詰め直す。併合は両方の剰余を商順にマージする

実装例では、静的なキー集合から配置とメタデータを構築し、復元による検索を示す。

## 特性・トレードオフ

- **計算量**: 負荷率が1から離れている条件では、検索・挿入は期待O(1)。負荷率が高いとrunが長くなり、走査が伸びて最悪では線形に近づく
- **メモリ**: 剰余+3bit/スロット。剰余がrビットなら、非メンバーを誤って「あり」と判定する確率はおよそ2^-rのオーダーになる。ブルームフィルタよりやや大きいが、削除・併合ができる
- **局所性**: 同じ商の剰余が近傍に集まるため、キャッシュに乗りやすい
- **使いどころ**: 削除が必要な近似集合、LSM木のrunごとのフィルタ、分散システムの要約

## 使うときの注意

負荷率を上げすぎるとrunが長くなり、検索の走査が線形に近づく。実用では負荷率を抑え、スロット数に余裕を持たせる。

## 実装例

キー[9, 17, 26, 12, 16, 5, 10]を8スロット(商3bit+剰余3bit)に構築する例。全キーが検索で見つかり、商のrunがずれて並ぶ様子が確認できる(負荷率7/8と高い例であり、実装例は末尾で折り返す配置には対応していない)。

```python
def mix32(key, seed):
    x = ((key ^ seed) * 2654435761) & 0xFFFFFFFF
    x ^= x >> 15
    x = (x * 2246822519) & 0xFFFFFFFF
    x ^= x >> 13
    return x


SLOTS = 8


def quotient_remainder(key):
    h = mix32(key, 7) % 64
    return (h >> 3, h & 7)


def build(keys):
    entries = sorted(quotient_remainder(k) for k in keys)
    slots = [-1] * SLOTS
    occupied = [0] * SLOTS
    continuation = [0] * SLOTS
    shifted = [0] * SLOTS
    prev_q = -1
    for q, r in entries:
        s = q
        while slots[s] != -1:
            s += 1
        slots[s] = r
        occupied[q] = 1
        continuation[s] = 1 if q == prev_q else 0
        shifted[s] = 0 if s == q else 1
        prev_q = q
    return slots, occupied, continuation, shifted


def contains(filter_data, key):
    slots, occupied, continuation, _ = filter_data
    q, r = quotient_remainder(key)
    if not occupied[q]:
        return False
    # メタデータから各剰余の商を復元しながら走査する
    queue = []
    current_q = -1
    for i in range(SLOTS):
        if occupied[i]:
            queue.append(i)
        if slots[i] != -1:
            if continuation[i] == 0:
                current_q = queue.pop(0)
            if current_q == q and slots[i] == r:
                return True
    return False
```

```typescript
function mix32(key: number, seed: number): number {
  let x = Math.imul(key ^ seed, 2654435761) >>> 0;
  x = (x ^ (x >>> 15)) >>> 0;
  x = Math.imul(x, 2246822519) >>> 0;
  return (x ^ (x >>> 13)) >>> 0;
}

const SLOTS = 8;

interface QuotientFilter {
  slots: number[];
  occupied: number[];
  continuation: number[];
  shifted: number[];
}

function quotientRemainder(key: number): [number, number] {
  const h = mix32(key, 7) % 64;
  return [h >> 3, h & 7];
}

function build(keys: number[]): QuotientFilter {
  const entries = keys
    .map(quotientRemainder)
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const slots = new Array<number>(SLOTS).fill(-1);
  const occupied = new Array<number>(SLOTS).fill(0);
  const continuation = new Array<number>(SLOTS).fill(0);
  const shifted = new Array<number>(SLOTS).fill(0);
  let prevQ = -1;
  for (const [q, r] of entries) {
    let s = q;
    while (slots[s] !== -1) s += 1;
    slots[s] = r;
    occupied[q] = 1;
    continuation[s] = q === prevQ ? 1 : 0;
    shifted[s] = s === q ? 0 : 1;
    prevQ = q;
  }
  return { slots, occupied, continuation, shifted };
}

function contains(filter: QuotientFilter, key: number): boolean {
  const [q, r] = quotientRemainder(key);
  if (!filter.occupied[q]) return false;
  // メタデータから各剰余の商を復元しながら走査する
  const queue: number[] = [];
  let currentQ = -1;
  for (let i = 0; i < SLOTS; i += 1) {
    if (filter.occupied[i]) queue.push(i);
    if (filter.slots[i] !== -1) {
      if (filter.continuation[i] === 0) currentQ = queue.shift() as number;
      if (currentQ === q && filter.slots[i] === r) return true;
    }
  }
  return false;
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
#include <utility>
#include <vector>

constexpr int SLOTS = 8;

struct QuotientFilter {
    std::array<int, SLOTS> slots;
    std::array<int, SLOTS> occupied;
    std::array<int, SLOTS> continuation;
    std::array<int, SLOTS> shifted;
};

std::pair<int, int> quotientRemainder(int key) {
    int h = static_cast<int>(mix32(key, 7) % 64);
    return {h >> 3, h & 7};
}

QuotientFilter build(const std::vector<int>& keys) {
    std::vector<std::pair<int, int>> entries;
    for (int key : keys) entries.push_back(quotientRemainder(key));
    std::sort(entries.begin(), entries.end());
    QuotientFilter f;
    f.slots.fill(-1);
    f.occupied.fill(0);
    f.continuation.fill(0);
    f.shifted.fill(0);
    int prevQ = -1;
    for (auto [q, r] : entries) {
        int s = q;
        while (f.slots[s] != -1) ++s;
        f.slots[s] = r;
        f.occupied[q] = 1;
        f.continuation[s] = (q == prevQ) ? 1 : 0;
        f.shifted[s] = (s == q) ? 0 : 1;
        prevQ = q;
    }
    return f;
}

bool contains(const QuotientFilter& f, int key) {
    auto [q, r] = quotientRemainder(key);
    if (!f.occupied[q]) return false;
    // メタデータから各剰余の商を復元しながら走査する
    std::vector<int> queue;
    size_t head = 0;
    int currentQ = -1;
    for (int i = 0; i < SLOTS; ++i) {
        if (f.occupied[i]) queue.push_back(i);
        if (f.slots[i] != -1) {
            if (f.continuation[i] == 0) currentQ = queue[head++];
            if (currentQ == q && f.slots[i] == r) return true;
        }
    }
    return false;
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

const SLOTS: usize = 8;

struct QuotientFilter {
    slots: [i32; SLOTS],
    occupied: [i32; SLOTS],
    continuation: [i32; SLOTS],
    shifted: [i32; SLOTS],
}

fn quotient_remainder(key: i32) -> (usize, i32) {
    let h = (mix32(key, 7) % 64) as i32;
    ((h >> 3) as usize, h & 7)
}

fn build(keys: &[i32]) -> QuotientFilter {
    let mut entries: Vec<(usize, i32)> =
        keys.iter().map(|&k| quotient_remainder(k)).collect();
    entries.sort();
    let mut f = QuotientFilter {
        slots: [-1; SLOTS],
        occupied: [0; SLOTS],
        continuation: [0; SLOTS],
        shifted: [0; SLOTS],
    };
    let mut prev_q: i32 = -1;
    for (q, r) in entries {
        let mut s = q;
        while f.slots[s] != -1 {
            s += 1;
        }
        f.slots[s] = r;
        f.occupied[q] = 1;
        f.continuation[s] = if q as i32 == prev_q { 1 } else { 0 };
        f.shifted[s] = if s == q { 0 } else { 1 };
        prev_q = q as i32;
    }
    f
}

fn contains(f: &QuotientFilter, key: i32) -> bool {
    let (q, r) = quotient_remainder(key);
    if f.occupied[q] == 0 {
        return false;
    }
    // メタデータから各剰余の商を復元しながら走査する
    let mut queue: Vec<usize> = Vec::new();
    let mut head = 0;
    let mut current_q: i32 = -1;
    for i in 0..SLOTS {
        if f.occupied[i] != 0 {
            queue.push(i);
        }
        if f.slots[i] != -1 {
            if f.continuation[i] == 0 {
                current_q = queue[head] as i32;
                head += 1;
            }
            if current_q == q as i32 && f.slots[i] == r {
                return true;
            }
        }
    }
    false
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

class QuotientFilter
{
    public int[] Slots;
    public int[] Occupied;
    public int[] Continuation;
    public int[] Shifted;
}

static class QuotientFilterBuilder
{
    const int SlotCount = 8;

    static void QuotientRemainder(int key, out int q, out int r)
    {
        int h = (int)(Mix.Mix32(key, 7) % 64);
        q = h >> 3;
        r = h & 7;
    }

    public static QuotientFilter Build(int[] keys)
    {
        var entries = new List<int[]>();
        foreach (int key in keys)
        {
            QuotientRemainder(key, out int q, out int r);
            entries.Add(new[] { q, r });
        }
        entries.Sort((a, b) => a[0] != b[0] ? a[0] - b[0] : a[1] - b[1]);
        var f = new QuotientFilter
        {
            Slots = new int[SlotCount],
            Occupied = new int[SlotCount],
            Continuation = new int[SlotCount],
            Shifted = new int[SlotCount],
        };
        for (int i = 0; i < SlotCount; i++) f.Slots[i] = -1;
        int prevQ = -1;
        foreach (int[] e in entries)
        {
            int s = e[0];
            while (f.Slots[s] != -1) s++;
            f.Slots[s] = e[1];
            f.Occupied[e[0]] = 1;
            f.Continuation[s] = e[0] == prevQ ? 1 : 0;
            f.Shifted[s] = s == e[0] ? 0 : 1;
            prevQ = e[0];
        }
        return f;
    }

    public static bool Contains(QuotientFilter f, int key)
    {
        QuotientRemainder(key, out int q, out int r);
        if (f.Occupied[q] == 0) return false;
        // メタデータから各剰余の商を復元しながら走査する
        var queue = new Queue<int>();
        int currentQ = -1;
        for (int i = 0; i < SlotCount; i++)
        {
            if (f.Occupied[i] != 0) queue.Enqueue(i);
            if (f.Slots[i] != -1)
            {
                if (f.Continuation[i] == 0) currentQ = queue.Dequeue();
                if (currentQ == q && f.Slots[i] == r) return true;
            }
        }
        return false;
    }
}
```
