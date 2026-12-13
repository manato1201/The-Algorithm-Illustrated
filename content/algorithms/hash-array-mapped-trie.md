---
name: ハッシュ配列マップ木(Hash Array Mapped Trie, HAMT)
category: 探索
subcategory: 配列探索
complexity: O(log₃₂ n) ≈ O(1)(実用上定数とみなせる)
summary: キーのハッシュ値を数ビットずつに区切ってトライ木を辿ることで、変更しても元の木を丸ごとコピーせずに済む「永続的」なハッシュマップを実現する探索構造。
---

## 概要

Clojure、Scala、Elixirといった関数型プログラミング言語では、「一度作ったデータ構造は変更しない(イミュータブル)」という原則の下で、それでも効率よく更新済みの新しいバージョンを作りたいという要求がある。ハッシュ配列マップ木(HAMT)は、Phil Baglerが2000年頃に発表したアイデアを基に、**キーのハッシュ値を5ビットずつ(32分岐)に区切ってトライ木のように辿る**ことで、通常のハッシュテーブルに匹敵する高速な探索を実現しつつ、更新時には変更が及んだパス上のノードだけを複製すればよい「構造共有」を可能にした探索構造である。

## 仕組み

1. キーをハッシュ関数にかけ、32ビット(または64ビット)のハッシュ値を得る
2. ハッシュ値を先頭から5ビットずつのチャンクに分割する(1チャンクは0〜31の値を取り、32分岐の枝番号に対応する)
3. ルートノードから、最初の5ビットを使って32個の子ノードスロットのうち該当する枝を選ぶ
4. その枝を辿った先のノードで、次の5ビットを使ってさらに枝を選ぶ——これを、目的のキーに到達する(または空きスロットに当たる)まで繰り返す
5. 各ノードは実際に使われているスロットだけを保持するために**ビットマップ**(32ビットの整数で「どのスロットが埋まっているか」を記録)を持ち、疎な配列を効率よく表現する
6. **更新(挿入・削除)時**: ルートから対象のキーまでのパス上にあるノードだけを新しく複製し、それ以外の変更されていない部分木は元の木とそのまま共有する。これにより1回の更新がO(log₃₂ n)の複製コストで完了し、古いバージョンの木も(参照が残っていれば)そのまま有効であり続ける

## 特性・トレードオフ

- **計算量**: ハッシュ値が32ビットなら木の深さは高々7段(32^7 > 2^32)程度に収まるため、探索・挿入・削除はO(log₃₂ n)——実用上はほぼO(1)とみなせる速さになる
- **永続性(Persistent)が最大の特徴**: 更新のたびにパス上のノードだけをコピーする「構造共有」により、変更前のバージョンを保持したまま新バージョンを作れる。Undo履歴の保持や、並行処理におけるロックフリーな読み取りに向く
- **通常のハッシュテーブルとのトレードオフ**: 単純な配列ベースのハッシュテーブルはメモリ局所性で有利だが可変(mutable)。HAMTはポインタを辿るためキャッシュ効率はやや劣るが、イミュータブルなAPIと構造共有によるメモリ効率(全体をコピーしなくて済む)を得られる
- **ビットマップによる疎な表現**: 各ノードが「32分岐すべて」を確保するのではなく、実際に使われている枝の数だけ配列を持つことで、メモリの無駄を抑えている(popcountでスロット位置を計算する)
- **使いどころ**: Clojureのpersistent map/vector、ScalaのHashMap/HashSet、Elixir/ErlangのMapの内部実装、関数型言語やイミュータブルデータを重視するアプリケーションでの高速な連想配列

## 実装例

```python
from __future__ import annotations

BITS = 5
WIDTH = 1 << BITS  # 32
MASK = WIDTH - 1


class HAMTNode:
    def __init__(self) -> None:
        self.bitmap = 0
        self.children: list[HAMTNode | tuple[int, object]] = []

    def clone(self) -> "HAMTNode":
        new = HAMTNode()
        new.bitmap = self.bitmap
        new.children = list(self.children)
        return new


def _index_in_children(bitmap: int, bit: int) -> int:
    # 自分より下位のビットの立っている数(popcount)がスロット内の位置になる
    return bin(bitmap & (bit - 1)).count("1")


def hamt_get(root: HAMTNode | None, key: int, hash_val: int | None = None, shift: int = 0) -> object | None:
    if hash_val is None:
        hash_val = hash(key)
    node = root
    while node is not None:
        frag = (hash_val >> shift) & MASK
        bit = 1 << frag
        if not (node.bitmap & bit):
            return None
        idx = _index_in_children(node.bitmap, bit)
        entry = node.children[idx]
        if isinstance(entry, tuple):
            k, v = entry
            return v if k == key else None
        node = entry
        shift += BITS
    return None


def hamt_insert(root: HAMTNode | None, key: int, value: object) -> HAMTNode:
    """変更が及ぶパスのみを複製し、それ以外は元の木と共有する"""
    hash_val = hash(key)

    def go(node: HAMTNode | None, shift: int) -> HAMTNode:
        new_node = node.clone() if node is not None else HAMTNode()
        frag = (hash_val >> shift) & MASK
        bit = 1 << frag
        idx = _index_in_children(new_node.bitmap, bit)

        if not (new_node.bitmap & bit):
            new_node.bitmap |= bit
            new_node.children.insert(idx, (key, value))
            return new_node

        entry = new_node.children[idx]
        if isinstance(entry, tuple):
            k, _ = entry
            if k == key:
                new_node.children[idx] = (key, value)
                return new_node
            # 衝突: サブノードへ昇格させて両方のキーを再配置する(簡略化した実装)
            sub = HAMTNode()
            sub = go(sub, shift + BITS)
            new_node.children[idx] = sub
            return new_node

        new_node.children[idx] = go(entry, shift + BITS)
        return new_node

    return go(root, 0)
```

```typescript
const BITS = 5;
const WIDTH = 1 << BITS; // 32
const MASK = WIDTH - 1;

type Entry = { key: number; value: unknown };

class HAMTNode {
  bitmap = 0;
  children: (HAMTNode | Entry)[] = [];

  clone(): HAMTNode {
    const n = new HAMTNode();
    n.bitmap = this.bitmap;
    n.children = [...this.children];
    return n;
  }
}

function popcount(x: number): number {
  let c = 0;
  while (x) {
    x &= x - 1;
    c++;
  }
  return c;
}

function indexInChildren(bitmap: number, bit: number): number {
  return popcount(bitmap & (bit - 1));
}

function hamtGet(root: HAMTNode | null, key: number, hashVal: number): unknown | undefined {
  let node = root;
  let shift = 0;
  while (node !== null) {
    const frag = (hashVal >>> shift) & MASK;
    const bit = 1 << frag;
    if (!(node.bitmap & bit)) return undefined;
    const idx = indexInChildren(node.bitmap, bit);
    const entry = node.children[idx];
    if ("key" in entry) {
      return entry.key === key ? entry.value : undefined;
    }
    node = entry;
    shift += BITS;
  }
  return undefined;
}

function hamtInsert(root: HAMTNode | null, key: number, value: unknown, hashVal: number): HAMTNode {
  function go(node: HAMTNode | null, shift: number): HAMTNode {
    const newNode = node ? node.clone() : new HAMTNode();
    const frag = (hashVal >>> shift) & MASK;
    const bit = 1 << frag;
    const idx = indexInChildren(newNode.bitmap, bit);

    if (!(newNode.bitmap & bit)) {
      newNode.bitmap |= bit;
      newNode.children.splice(idx, 0, { key, value });
      return newNode;
    }

    const entry = newNode.children[idx];
    if ("key" in entry) {
      if (entry.key === key) {
        newNode.children[idx] = { key, value };
        return newNode;
      }
      // 衝突: サブノードへ昇格(簡略化した実装)
      const sub = go(new HAMTNode(), shift + BITS);
      newNode.children[idx] = sub;
      return newNode;
    }

    newNode.children[idx] = go(entry, shift + BITS);
    return newNode;
  }

  return go(root, 0);
}
```

```cpp
#include <cstdint>
#include <functional>
#include <memory>
#include <optional>
#include <utility>
#include <variant>
#include <vector>

constexpr int BITS = 5;
constexpr int WIDTH = 1 << BITS; // 32
constexpr int MASK = WIDTH - 1;

struct HAMTNode {
    uint32_t bitmap = 0;
    // 要素は (キー, 値) のペアか、サブノードへの共有ポインタ
    std::vector<std::variant<std::pair<long long, long long>,
                             std::shared_ptr<HAMTNode>>> children;
};
using HAMTNodePtr = std::shared_ptr<HAMTNode>;

int index_in_children(uint32_t bitmap, uint32_t bit) {
    // 自分より下位のビットの立っている数(popcount)がスロット内の位置になる
    uint32_t x = bitmap & (bit - 1);
    int c = 0;
    while (x) { x &= x - 1; c++; }
    return c;
}

// 小さい非負整数では Python の hash(key) = key と一致する恒等ハッシュ
static uint64_t hash_key(long long key) { return static_cast<uint64_t>(key); }
static int frag_of(uint64_t hash_val, int shift) {
    return shift < 64 ? (int)((hash_val >> shift) & MASK) : 0;
}

std::optional<long long> hamt_get(const HAMTNodePtr& root, long long key) {
    uint64_t hash_val = hash_key(key);
    HAMTNodePtr node = root;
    int shift = 0;
    while (node) {
        uint32_t bit = 1u << frag_of(hash_val, shift);
        if (!(node->bitmap & bit)) return std::nullopt;
        const auto& entry = node->children[index_in_children(node->bitmap, bit)];
        if (std::holds_alternative<std::pair<long long, long long>>(entry)) {
            const auto& [k, v] = std::get<std::pair<long long, long long>>(entry);
            if (k == key) return v;
            return std::nullopt;
        }
        node = std::get<HAMTNodePtr>(entry);
        shift += BITS;
    }
    return std::nullopt;
}

HAMTNodePtr hamt_insert(const HAMTNodePtr& root, long long key, long long value) {
    // 変更が及ぶパスのみを複製し、それ以外は元の木と共有する
    uint64_t hash_val = hash_key(key);
    std::function<HAMTNodePtr(const HAMTNodePtr&, int)> go =
        [&](const HAMTNodePtr& node, int shift) -> HAMTNodePtr {
        auto new_node = node ? std::make_shared<HAMTNode>(*node)
                             : std::make_shared<HAMTNode>();
        uint32_t bit = 1u << frag_of(hash_val, shift);
        int idx = index_in_children(new_node->bitmap, bit);
        if (!(new_node->bitmap & bit)) {
            new_node->bitmap |= bit;
            new_node->children.insert(new_node->children.begin() + idx,
                                      std::make_pair(key, value));
            return new_node;
        }
        const auto& entry = new_node->children[idx];
        if (std::holds_alternative<std::pair<long long, long long>>(entry)) {
            if (std::get<std::pair<long long, long long>>(entry).first == key) {
                new_node->children[idx] = std::make_pair(key, value);
                return new_node;
            }
            // 衝突: サブノードへ昇格させて両方のキーを再配置する(簡略化した実装)
            new_node->children[idx] = go(std::make_shared<HAMTNode>(), shift + BITS);
            return new_node;
        }
        new_node->children[idx] = go(std::get<HAMTNodePtr>(entry), shift + BITS);
        return new_node;
    };
    return go(root, 0);
}
```

```rust
use std::rc::Rc;

const BITS: u32 = 5;
const WIDTH: u32 = 1 << BITS; // 32
const MASK: u64 = (WIDTH - 1) as u64;

#[derive(Clone)]
enum Child {
    Entry(i64, i64), // (キー, 値)
    Node(Rc<HAMTNode>),
}

#[derive(Clone)]
struct HAMTNode {
    bitmap: u32,
    children: Vec<Child>,
}

fn index_in_children(bitmap: u32, bit: u32) -> usize {
    // 自分より下位のビットの立っている数(popcount)がスロット内の位置になる
    (bitmap & (bit - 1)).count_ones() as usize
}

// 小さい非負整数では Python の hash(key) = key と一致する恒等ハッシュ
fn hash_key(key: i64) -> u64 { key as u64 }
fn frag_of(hash_val: u64, shift: u32) -> u32 {
    if shift < 64 { ((hash_val >> shift) & MASK) as u32 } else { 0 }
}

fn hamt_get(root: Option<&HAMTNode>, key: i64) -> Option<i64> {
    let hash_val = hash_key(key);
    let mut node = root;
    let mut shift = 0;
    while let Some(n) = node {
        let bit = 1u32 << frag_of(hash_val, shift);
        if n.bitmap & bit == 0 { return None; }
        match &n.children[index_in_children(n.bitmap, bit)] {
            Child::Entry(k, v) => return if *k == key { Some(*v) } else { None },
            Child::Node(sub) => { node = Some(sub); shift += BITS; }
        }
    }
    None
}

fn hamt_insert(root: Option<&HAMTNode>, key: i64, value: i64) -> HAMTNode {
    // 変更が及ぶパスのみを複製し、それ以外は元の木と共有する
    fn go(node: Option<&HAMTNode>, shift: u32, hash_val: u64, key: i64, value: i64) -> HAMTNode {
        let mut new_node = node.cloned().unwrap_or(HAMTNode { bitmap: 0, children: Vec::new() });
        let bit = 1u32 << frag_of(hash_val, shift);
        let idx = index_in_children(new_node.bitmap, bit);
        if new_node.bitmap & bit == 0 {
            new_node.bitmap |= bit;
            new_node.children.insert(idx, Child::Entry(key, value));
            return new_node;
        }
        match new_node.children[idx].clone() {
            Child::Entry(k, _) if k == key => {
                new_node.children[idx] = Child::Entry(key, value);
            }
            Child::Entry(_, _) => {
                // 衝突: サブノードへ昇格させて両方のキーを再配置する(簡略化した実装)
                let sub = go(None, shift + BITS, hash_val, key, value);
                new_node.children[idx] = Child::Node(Rc::new(sub));
            }
            Child::Node(sub) => {
                let updated = go(Some(&sub), shift + BITS, hash_val, key, value);
                new_node.children[idx] = Child::Node(Rc::new(updated));
            }
        }
        new_node
    }
    go(root, 0, hash_key(key), key, value)
}
```

```csharp
using System;
using System.Collections.Generic;

class HAMTNode
{
    public uint Bitmap = 0;
    // 要素は (キー, 値) のタプルか、サブノード
    public List<object> Children = new();

    public HAMTNode Clone()
    {
        var n = new HAMTNode { Bitmap = Bitmap };
        n.Children = new List<object>(Children);
        return n;
    }
}

static class Hamt
{
    const int Bits = 5;
    const int Width = 1 << Bits; // 32
    const int Mask = Width - 1;

    static int IndexInChildren(uint bitmap, uint bit)
    {
        // 自分より下位のビットの立っている数(popcount)がスロット内の位置になる
        uint x = bitmap & (bit - 1);
        int c = 0;
        while (x != 0) { x &= x - 1; c++; }
        return c;
    }

    // 小さい非負整数では Python の hash(key) = key と一致する恒等ハッシュ
    static ulong HashKey(long key) => (ulong)key;
    static int FragOf(ulong hashVal, int shift) =>
        shift < 64 ? (int)((hashVal >> shift) & (ulong)Mask) : 0;

    public static long? Get(HAMTNode? root, long key)
    {
        ulong hashVal = HashKey(key);
        HAMTNode? node = root;
        int shift = 0;
        while (node != null)
        {
            uint bit = 1u << FragOf(hashVal, shift);
            if ((node.Bitmap & bit) == 0) return null;
            object entry = node.Children[IndexInChildren(node.Bitmap, bit)];
            if (entry is ValueTuple<long, long> e)
                return e.Item1 == key ? e.Item2 : null;
            node = (HAMTNode)entry;
            shift += Bits;
        }
        return null;
    }

    public static HAMTNode Insert(HAMTNode? root, long key, long value)
    {
        // 変更が及ぶパスのみを複製し、それ以外は元の木と共有する
        ulong hashVal = HashKey(key);
        HAMTNode Go(HAMTNode? node, int shift)
        {
            HAMTNode newNode = node?.Clone() ?? new HAMTNode();
            uint bit = 1u << FragOf(hashVal, shift);
            int idx = IndexInChildren(newNode.Bitmap, bit);
            if ((newNode.Bitmap & bit) == 0)
            {
                newNode.Bitmap |= bit;
                newNode.Children.Insert(idx, (key, value));
                return newNode;
            }
            object entry = newNode.Children[idx];
            if (entry is ValueTuple<long, long> e)
            {
                if (e.Item1 == key)
                {
                    newNode.Children[idx] = (key, value);
                    return newNode;
                }
                // 衝突: サブノードへ昇格させて両方のキーを再配置する(簡略化した実装)
                newNode.Children[idx] = Go(new HAMTNode(), shift + Bits);
                return newNode;
            }
            newNode.Children[idx] = Go((HAMTNode)entry, shift + Bits);
            return newNode;
        }
        return Go(root, 0);
    }
}
```
