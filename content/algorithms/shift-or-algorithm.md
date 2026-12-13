---
name: Shift-Or法
category: 文字列
subcategory: パターンマッチング
complexity: 前処理O(m + Σ)、照合O(n)(パターン長が語長以内のとき)
summary: 「接頭辞とどこまで一致したか」をビット列の0で表し、1文字ごとにシフトとORだけで状態を更新するビット並列文字列照合。
---

## 概要

文字列照合の状態は「パターンの接頭辞が、テキストの接尾辞とどこまで一致しているか」で表せる。Shift-Or法はこの状態をビット列に詰め込み、1文字読むごとの更新を「左シフトしてマスクとORする」という数回のビット演算で済ませる。分岐がほぼ無く、パターン長が機械語のビット幅に収まる範囲では非常に高速で、近似照合への拡張も自然にできる。

## 仕組み

1. **マスクの構築**: 文字`c`ごとに、`pattern[i] == c`となる位置`i`だけ0、それ以外1のビット列`mask[c]`を作る(右端ビットが`pattern[0]`)
2. **状態更新**: 状態`state`を全ビット1で初期化し、テキストを1文字読むごとに`state = (state << 1) | mask[文字]`とする
3. **読み方**: `state`のビット`i`が0であることは「ここで終わる接尾辞が、パターンの先頭`i+1`文字と一致している」ことを意味する。最上位側のビット`m-1`が0になれば完全一致
4. シフトにより「一致長が1伸びる」候補が左へ移り、マスクとのORが「文字が合わない候補」を消す

## 特性・トレードオフ

- **計算量**: 前処理O(m + Σ)、照合は1文字あたり定数回のビット演算でO(n)。分岐予測に頼らない
- **制約**: パターン長は語長(通常64ビット)以内。超える場合は複数語への拡張か別手法が必要。下のTypeScript版はビット演算が32bitのため、パターン長30以下が前提になる
- **拡張性**: 誤りを許す版(Wu-Manber法)や複数パターン版へ自然に拡張できる
- **使いどころ**: 短いパターンの高速検索、ビット並列アルゴリズムの入門として

## 使うときの注意

- 0と1の意味が直感と逆(0が一致)なので、Shift-And法(1が一致)と混同しないこと
- シフトで溢れたビットをマスクして幅を保つこと

## 実装例

テキスト`abcabdabcabd`から`abcabd`を探すと出現位置`[0, 6]`が得られる形で実装する。

```python
def shift_or_search(text: str, pattern: str) -> list[int]:
    m = len(pattern)
    if m == 0:
        return list(range(len(text) + 1))
    full = (1 << m) - 1
    # マスク: pattern[i] と一致する位置だけ 0
    mask = {}
    for i, ch in enumerate(pattern):
        mask[ch] = mask.get(ch, full) & ~(1 << i)
    result = []
    state = full
    for i, ch in enumerate(text):
        state = ((state << 1) | mask.get(ch, full)) & full
        if not (state >> (m - 1)) & 1:  # 最上位ビットが 0 なら完全一致
            result.append(i - m + 1)
    return result
```

```typescript
function shiftOrSearch(text: string, pattern: string): number[] {
  // TypeScript版はビット演算が32bitのため m <= 30 を前提とする
  const m = pattern.length;
  if (m === 0) return Array.from({ length: text.length + 1 }, (_, i) => i);
  const full = (1 << m) - 1;
  // マスク: pattern[i] と一致する位置だけ 0
  const mask = new Map<string, number>();
  for (let i = 0; i < m; i++) {
    mask.set(pattern[i], (mask.get(pattern[i]) ?? full) & ~(1 << i));
  }
  const result: number[] = [];
  let state = full;
  for (let i = 0; i < text.length; i++) {
    state = ((state << 1) | (mask.get(text[i]) ?? full)) & full;
    if (((state >> (m - 1)) & 1) === 0) result.push(i - m + 1);
  }
  return result;
}
```

```cpp
#include <cstdint>
#include <string>
#include <unordered_map>
#include <vector>

std::vector<int> shiftOrSearch(const std::string& text,
                               const std::string& pattern) {
    int m = (int)pattern.size();
    std::vector<int> result;
    if (m == 0) {
        for (int i = 0; i <= (int)text.size(); i++) result.push_back(i);
        return result;
    }
    uint64_t full = (m == 64) ? ~0ULL : ((1ULL << m) - 1);
    // マスク: pattern[i] と一致する位置だけ 0(m <= 64 を前提)
    std::unordered_map<char, uint64_t> mask;
    for (int i = 0; i < m; i++) {
        auto it = mask.find(pattern[i]);
        uint64_t v = (it == mask.end() ? full : it->second);
        mask[pattern[i]] = v & ~(1ULL << i);
    }
    uint64_t state = full;
    for (int i = 0; i < (int)text.size(); i++) {
        auto it = mask.find(text[i]);
        state = ((state << 1) | (it == mask.end() ? full : it->second)) & full;
        if (((state >> (m - 1)) & 1ULL) == 0) result.push_back(i - m + 1);
    }
    return result;
}
```

```rust
use std::collections::HashMap;

fn shift_or_search(text: &str, pattern: &str) -> Vec<usize> {
    let text: Vec<char> = text.chars().collect();
    let pattern: Vec<char> = pattern.chars().collect();
    let m = pattern.len();
    if m == 0 {
        return (0..=text.len()).collect();
    }
    let full: u64 = if m == 64 { u64::MAX } else { (1u64 << m) - 1 };
    // マスク: pattern[i] と一致する位置だけ 0(m <= 64 を前提)
    let mut mask: HashMap<char, u64> = HashMap::new();
    for (i, &ch) in pattern.iter().enumerate() {
        let v = mask.get(&ch).copied().unwrap_or(full);
        mask.insert(ch, v & !(1u64 << i));
    }
    let mut result = Vec::new();
    let mut state = full;
    for (i, &ch) in text.iter().enumerate() {
        state = ((state << 1) | mask.get(&ch).copied().unwrap_or(full)) & full;
        if (state >> (m - 1)) & 1 == 0 {
            result.push(i + 1 - m);
        }
    }
    result
}
```

```csharp
using System.Collections.Generic;

static class ShiftOr
{
    public static List<int> Search(string text, string pattern)
    {
        int m = pattern.Length;
        var result = new List<int>();
        if (m == 0)
        {
            for (int i = 0; i <= text.Length; i++) result.Add(i);
            return result;
        }
        ulong full = m == 64 ? ulong.MaxValue : (1UL << m) - 1;
        // マスク: pattern[i] と一致する位置だけ 0(m <= 64 を前提)
        var mask = new Dictionary<char, ulong>();
        for (int i = 0; i < m; i++)
        {
            if (!mask.TryGetValue(pattern[i], out ulong v)) v = full;
            mask[pattern[i]] = v & ~(1UL << i);
        }
        ulong state = full;
        for (int i = 0; i < text.Length; i++)
        {
            if (!mask.TryGetValue(text[i], out ulong mv)) mv = full;
            state = ((state << 1) | mv) & full;
            if (((state >> (m - 1)) & 1UL) == 0) result.Add(i - m + 1);
        }
        return result;
    }
}
```
