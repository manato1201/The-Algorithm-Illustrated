---
name: Quick Search法(Sunday法)
category: 文字列
subcategory: パターンマッチング
complexity: 平均は条件次第で劣線形になりうる、最悪O(nm)
summary: 照合窓の直後の1文字を見てずらし幅を決めることで、最大でパターン長+1文字を一気に飛ばせる、Boyer-Moore系の簡潔な文字列照合。
---

## 概要

[Boyer-Moore法](/algorithms/boyer-moore)は不一致文字とグッドサフィックスの2つの規則で大きくずらすが、実装はやや重い。Quick Search法(Sunday法)は「窓の中の不一致位置は見ず、窓の直後にある文字だけを見る」という割り切りで、ずらし表を1つだけに簡略化した。直後の文字がパターンに無ければ窓ごと飛ばせ、あればその最右出現に合わせてずらす。この単純さの割に平均的には速く、短いパターンの検索でよく使われる。

## 仕組み

1. **ずらし表の構築**: パターンの各文字`c`について、窓の直後に`c`が現れたときのずらし幅`shift[c]`を記録する。パターン内で右にある出現ほどずらし幅は小さく、最右出現の値が残る。表にない文字のずらし幅は`m + 1`(パターン長+1)
2. **窓の照合**: テキスト上の窓`text[pos..pos+m)`とパターンを比べる(比較順は任意でよい)
3. **ずらし**: 一致・不一致によらず、窓の直後の文字`text[pos+m]`を見て`pos += shift[その文字]`と進める。直後の文字がパターン内のどこかと重なる可能性を残す最小のずらしなので、出現を取りこぼさない
4. 窓がテキスト末尾を超えたら終了する

## 特性・トレードオフ

- **計算量**: ランダムなテキストで文字種が多い場合などは、窓を大きく飛ばせるため比較回数がテキスト長より少なくなる(劣線形)ことがある。ただしこれは入力分布とパターンに依存する平均の話で、最悪計算量はO(nm)。周期的な入力や文字種が少ない場合は劣化する
- **実装の簡潔さ**: 表は1つ、照合ループも単純で、Boyer-Moore法より短く書ける
- **前処理**: O(m + Σ)(Σは文字種の数)。ハッシュ表を使えば文字種に依存しない
- **使いどころ**: 短〜中程度のパターンの高速検索。最悪保証が必要なら[KMP法](/algorithms/kmp)やTwo-Way法を選ぶ

## 使うときの注意

- ずらし幅は「最右出現」で決めること。左側の出現の値(より大きなずらし幅)を使うと、出現を飛び越えて取りこぼす
- 窓の直後の文字を読むため、末尾付近の境界処理を誤ると範囲外参照になる

## 実装例

テキスト`mississippi`から`issi`を探すと出現位置`[1, 4]`が得られる形で実装する。

```python
def quick_search(text: str, pattern: str) -> list[int]:
    m = len(pattern)
    if m == 0:
        return list(range(len(text) + 1))
    # ずらし表: 右の出現ほど小さい値で上書きされる
    shift = {}
    for i, ch in enumerate(pattern):
        shift[ch] = m - i
    result = []
    pos = 0
    while pos <= len(text) - m:
        if text[pos:pos + m] == pattern:
            result.append(pos)
        if pos + m >= len(text):
            break
        # 窓の直後の文字でずらし幅を決める
        pos += shift.get(text[pos + m], m + 1)
    return result
```

```typescript
function quickSearch(text: string, pattern: string): number[] {
  const m = pattern.length;
  if (m === 0) return Array.from({ length: text.length + 1 }, (_, i) => i);
  // ずらし表: 右の出現ほど小さい値で上書きされる
  const shift = new Map<string, number>();
  for (let i = 0; i < m; i++) shift.set(pattern[i], m - i);
  const result: number[] = [];
  let pos = 0;
  while (pos <= text.length - m) {
    if (text.slice(pos, pos + m) === pattern) result.push(pos);
    if (pos + m >= text.length) break;
    // 窓の直後の文字でずらし幅を決める
    pos += shift.get(text[pos + m]) ?? m + 1;
  }
  return result;
}
```

```cpp
#include <string>
#include <unordered_map>
#include <vector>

std::vector<int> quickSearch(const std::string& text,
                             const std::string& pattern) {
    int m = (int)pattern.size();
    std::vector<int> result;
    if (m == 0) {
        for (int i = 0; i <= (int)text.size(); i++) result.push_back(i);
        return result;
    }
    // ずらし表: 右の出現ほど小さい値で上書きされる
    std::unordered_map<char, int> shift;
    for (int i = 0; i < m; i++) shift[pattern[i]] = m - i;
    int pos = 0;
    while (pos <= (int)text.size() - m) {
        if (text.compare(pos, m, pattern) == 0) result.push_back(pos);
        if (pos + m >= (int)text.size()) break;
        // 窓の直後の文字でずらし幅を決める
        auto it = shift.find(text[pos + m]);
        pos += (it == shift.end() ? m + 1 : it->second);
    }
    return result;
}
```

```rust
use std::collections::HashMap;

fn quick_search(text: &str, pattern: &str) -> Vec<usize> {
    let text: Vec<char> = text.chars().collect();
    let pattern: Vec<char> = pattern.chars().collect();
    let m = pattern.len();
    if m == 0 {
        return (0..=text.len()).collect();
    }
    // ずらし表: 右の出現ほど小さい値で上書きされる
    let mut shift: HashMap<char, usize> = HashMap::new();
    for (i, &ch) in pattern.iter().enumerate() {
        shift.insert(ch, m - i);
    }
    let mut result = Vec::new();
    let mut pos = 0;
    while pos + m <= text.len() {
        if text[pos..pos + m] == pattern[..] {
            result.push(pos);
        }
        if pos + m >= text.len() {
            break;
        }
        // 窓の直後の文字でずらし幅を決める
        pos += shift.get(&text[pos + m]).copied().unwrap_or(m + 1);
    }
    result
}
```

```csharp
using System.Collections.Generic;

static class QuickSearch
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
        // ずらし表: 右の出現ほど小さい値で上書きされる
        var shift = new Dictionary<char, int>();
        for (int i = 0; i < m; i++) shift[pattern[i]] = m - i;
        int pos = 0;
        while (pos <= text.Length - m)
        {
            if (text.Substring(pos, m) == pattern) result.Add(pos);
            if (pos + m >= text.Length) break;
            // 窓の直後の文字でずらし幅を決める
            pos += shift.TryGetValue(text[pos + m], out int s) ? s : m + 1;
        }
        return result;
    }
}
```
