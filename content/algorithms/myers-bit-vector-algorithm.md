---
name: Myersのビットベクトル法
category: 文字列
subcategory: パターンマッチング
complexity: O(n)(パターン長が語長以内のとき)
summary: 編集距離のDP表の列方向の差分を2本のビット列で持ち、1文字ごとに定数回のビット演算で距離を更新する近似文字列照合の高速化。
---

## 概要

編集距離の動的計画法は表を1マスずつ埋めるため、長いテキストではO(nm)かかる。Myersのビットベクトル法は、DP表で隣り合うマスの差が-1、0、+1のいずれかしか取らないことに着目し、列方向の差分を「+1の位置」と「-1の位置」の2本のビット列(PvとMv)で表す。1列分の更新が定数回のビット演算に化けるため、パターン長が語長に収まる範囲では近似照合が桁違いに速くなる。

## 仕組み

1. **出現マスク**: 文字ごとに、パターン内での出現位置をビットで表した`PM[文字]`を作る(右端が`pattern[0]`)
2. **初期状態**: `Pv`は全ビット1、`Mv`は0、`score`はパターン長`m`(空文字列との距離)から始める
3. **1文字の更新**: 読んだ文字の`Eq = PM[文字]`を使い、加算を含むビット演算で水平方向の差分`Ph`、`Mh`を求める。最上位ビットが立っていれば`score`を増減させる
4. **次列への受け渡し**: `Ph`、`Mh`を左シフトして次の列の`Pv`、`Mv`を再構成する。処理後の`score`が、その時点までのテキストとパターンの編集距離になる

## 特性・トレードオフ

- **計算量**: 前処理O(m + Σ)の後、1文字あたり定数回のビット演算でO(n)。パターン長は語長以内が前提で、超える場合は複数語に拡張する。下のTypeScript版はビット演算が32bitのため、パターン長30以下が前提になる
- **正確さ**: 近似ではなく、通常の編集距離(Levenshtein距離)と厳密に同じ値を返す
- **応用**: テキスト中の近似出現の検出にも使えるが、その場合は初期行の扱いを変えた変種(Phのシフトで1ではなく0を入れるなど)が必要になる。下の実装はパターンとテキスト全体の編集距離を求める形で、途中のscoreは「パターンと、そこまでのテキスト接頭辞との距離」であり、そのまま閾値で近似出現を報告することはできない
- **使いどころ**: あいまい検索、DNA配列の近似照合など、短いパターンを長いテキストに対して繰り返し照合する場面

## 使うときの注意

- 加算で生じる桁上がりを語長でマスクしないと、余分なビットが結果を壊す
- ビットの向きと`score`の増減条件(最上位ビット)を取り違えやすい

## 実装例

パターン`kitten`とテキスト`sitting`の編集距離`3`を求める形で実装する。

```python
def myers_distance(text: str, pattern: str) -> int:
    m = len(pattern)
    if m == 0:
        return len(text)
    full = (1 << m) - 1
    pm = {}
    for i, ch in enumerate(pattern):
        pm[ch] = pm.get(ch, 0) | (1 << i)
    pv = full  # 列方向の +1 差分
    mv = 0     # 列方向の -1 差分
    score = m
    for ch in text:
        eq = pm.get(ch, 0)
        xv = eq | mv
        xh = ((((eq & pv) + pv) & full ^ pv) | eq) & full
        ph = (mv | ~(xh | pv)) & full
        mh = pv & xh
        if (ph >> (m - 1)) & 1:
            score += 1
        if (mh >> (m - 1)) & 1:
            score -= 1
        ph = ((ph << 1) | 1) & full
        mh = (mh << 1) & full
        pv = (mh | ~(xv | ph)) & full
        mv = ph & xv
    return score
```

```typescript
function myersDistance(text: string, pattern: string): number {
  // TypeScript版はビット演算が32bitのため m <= 30 を前提とする
  const m = pattern.length;
  if (m === 0) return text.length;
  const full = (1 << m) - 1;
  const pm = new Map<string, number>();
  for (let i = 0; i < m; i++) pm.set(pattern[i], (pm.get(pattern[i]) ?? 0) | (1 << i));
  let pv = full; // 列方向の +1 差分
  let mv = 0; // 列方向の -1 差分
  let score = m;
  for (let i = 0; i < text.length; i++) {
    const eq = pm.get(text[i]) ?? 0;
    const xv = eq | mv;
    const xh = (((((eq & pv) + pv) & full) ^ pv) | eq) & full;
    let ph = (mv | ~(xh | pv)) & full;
    let mh = pv & xh;
    if (((ph >> (m - 1)) & 1) === 1) score++;
    if (((mh >> (m - 1)) & 1) === 1) score--;
    ph = ((ph << 1) | 1) & full;
    mh = (mh << 1) & full;
    pv = (mh | ~(xv | ph)) & full;
    mv = ph & xv;
  }
  return score;
}
```

```cpp
#include <cstdint>
#include <string>
#include <unordered_map>

int myersDistance(const std::string& text, const std::string& pattern) {
    int m = (int)pattern.size();
    if (m == 0) return (int)text.size();
    uint64_t full = (m == 64) ? ~0ULL : ((1ULL << m) - 1);
    std::unordered_map<char, uint64_t> pm;
    for (int i = 0; i < m; i++) pm[pattern[i]] |= 1ULL << i;
    uint64_t pv = full;  // 列方向の +1 差分
    uint64_t mv = 0;     // 列方向の -1 差分
    int score = m;
    for (char ch : text) {
        auto it = pm.find(ch);
        uint64_t eq = (it == pm.end() ? 0 : it->second);
        uint64_t xv = eq | mv;
        uint64_t xh = (((((eq & pv) + pv) & full) ^ pv) | eq) & full;
        uint64_t ph = (mv | ~(xh | pv)) & full;
        uint64_t mh = pv & xh;
        if ((ph >> (m - 1)) & 1ULL) score++;
        if ((mh >> (m - 1)) & 1ULL) score--;
        ph = ((ph << 1) | 1ULL) & full;
        mh = (mh << 1) & full;
        pv = (mh | ~(xv | ph)) & full;
        mv = ph & xv;
    }
    return score;
}
```

```rust
use std::collections::HashMap;

fn myers_distance(text: &str, pattern: &str) -> usize {
    let pattern: Vec<char> = pattern.chars().collect();
    let m = pattern.len();
    if m == 0 {
        return text.chars().count();
    }
    let full: u64 = if m == 64 { u64::MAX } else { (1u64 << m) - 1 };
    let mut pm: HashMap<char, u64> = HashMap::new();
    for (i, &ch) in pattern.iter().enumerate() {
        *pm.entry(ch).or_insert(0) |= 1u64 << i;
    }
    let mut pv = full; // 列方向の +1 差分
    let mut mv = 0u64; // 列方向の -1 差分
    let mut score = m as isize;
    for ch in text.chars() {
        let eq = pm.get(&ch).copied().unwrap_or(0);
        let xv = eq | mv;
        let xh = (((((eq & pv).wrapping_add(pv)) & full) ^ pv) | eq) & full;
        let mut ph = (mv | !(xh | pv)) & full;
        let mut mh = pv & xh;
        if (ph >> (m - 1)) & 1 == 1 {
            score += 1;
        }
        if (mh >> (m - 1)) & 1 == 1 {
            score -= 1;
        }
        ph = ((ph << 1) | 1) & full;
        mh = (mh << 1) & full;
        pv = (mh | !(xv | ph)) & full;
        mv = ph & xv;
    }
    score as usize
}
```

```csharp
using System.Collections.Generic;

static class Myers
{
    public static int Distance(string text, string pattern)
    {
        int m = pattern.Length;
        if (m == 0) return text.Length;
        ulong full = m == 64 ? ulong.MaxValue : (1UL << m) - 1;
        var pm = new Dictionary<char, ulong>();
        for (int i = 0; i < m; i++)
        {
            pm.TryGetValue(pattern[i], out ulong v);
            pm[pattern[i]] = v | (1UL << i);
        }
        ulong pv = full; // 列方向の +1 差分
        ulong mv = 0;    // 列方向の -1 差分
        int score = m;
        foreach (char ch in text)
        {
            pm.TryGetValue(ch, out ulong eq);
            ulong xv = eq | mv;
            ulong xh = (((((eq & pv) + pv) & full) ^ pv) | eq) & full;
            ulong ph = (mv | ~(xh | pv)) & full;
            ulong mh = pv & xh;
            if (((ph >> (m - 1)) & 1UL) == 1) score++;
            if (((mh >> (m - 1)) & 1UL) == 1) score--;
            ph = ((ph << 1) | 1UL) & full;
            mh = (mh << 1) & full;
            pv = (mh | ~(xv | ph)) & full;
            mv = ph & xv;
        }
        return score;
    }
}
```
