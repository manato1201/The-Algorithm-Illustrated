---
name: Morris-Pratt法
category: 文字列
subcategory: パターンマッチング
complexity: O(n + m)(前処理O(m)、照合O(n))
summary: パターンの自己重なりを失敗関数に記録し、不一致時にテキストを巻き戻さずパターンだけをずらす文字列照合の原形で、KMP法の土台になった手法。
---

## 概要

素朴な文字列照合は不一致のたびに開始位置を1つずらして最初から比べ直すため、周期的な文字列では同じ文字を何度も比較してしまう。Morris-Pratt法は、パターン自身の接頭辞と接尾辞の重なりを事前に調べ、「ここまで一致していたなら、不一致でもこの長さ分は一致が保証される」という情報を失敗関数(next表)にしておくことで、テキスト側を一度も後戻りさせずに照合する。後にKnuthが改良を加えたものが[KMP法](/algorithms/kmp)として知られ、本法はその原形にあたる。

## 仕組み

1. **失敗関数の構築**: `next[j]`を「パターンの先頭`j`文字が一致した状態で不一致が起きたとき、次に試すべき一致長」と定義し、パターン自身を自分と照合しながら求める。`next[0] = -1`は「テキストも1文字進める」印になる
2. **照合**: テキスト位置`i`とパターン位置`j`を比べ、一致すれば両方進める。不一致なら`j = next[j]`としてパターンだけをずらし、`i`はそのままに同じ文字を再比較する
3. **完全一致後**: 出現を記録し、`j = next[j]`に戻して重なって現れる出現(例: パターン`aba`が`ababa`の位置0と2に現れる場合)も漏らさず探す
4. ずらしても一致が保証される部分は再比較しないため、比較回数の合計はテキスト長に対して線形に収まる

## 特性・トレードオフ

- **計算量**: 前処理O(m)、照合O(n)、追加メモリO(m)。最悪でも線形時間が保証される
- **KMP法との違い**: KMP法(の最適化版)は、不一致を起こした文字と次に比べるパターン文字が同じ場合に、その比較も不一致と確定できる分だけ遷移を先へ進める(nextval)。Morris-Pratt法ではその確定した不一致の再比較が残ることがあるが、計算量のオーダーは同じで実装は素直
- **入力の性質に強い**: 周期的なテキストやパターンでも劣化せず、ストリーム入力(戻れない入力)にも使える
- **使いどころ**: 文字列照合の基礎として、また失敗関数の考え方はオートマトン構築や接頭辞関数の応用全般に広がる

## 使うときの注意

- `next`表の定義(何文字一致した状態からの遷移か)を実装ごとに確認すること。定義がずれると重なる出現を取りこぼす
- 空パターンの扱いは仕様として決めておく(下の実装では全位置を返す)

## 実装例

テキスト`ababaababa`から`ababa`を探すと出現位置`[0, 5]`が得られる形で、失敗関数の構築と照合を実装する。

```python
def morris_pratt_search(text: str, pattern: str) -> list[int]:
    m = len(pattern)
    if m == 0:
        return list(range(len(text) + 1))
    # 失敗関数: next[j] は不一致時に戻る一致長
    nxt = [-1] * (m + 1)
    j = -1
    for i in range(m):
        while j >= 0 and pattern[j] != pattern[i]:
            j = nxt[j]
        j += 1
        nxt[i + 1] = j
    result = []
    j = 0
    for i, ch in enumerate(text):
        while j >= 0 and pattern[j] != ch:
            j = nxt[j]  # テキストは巻き戻さずパターンだけずらす
        j += 1
        if j == m:
            result.append(i - m + 1)
            j = nxt[j]  # 重なる出現も探す
    return result
```

```typescript
function morrisPrattSearch(text: string, pattern: string): number[] {
  const m = pattern.length;
  if (m === 0) return Array.from({ length: text.length + 1 }, (_, i) => i);
  // 失敗関数: next[j] は不一致時に戻る一致長
  const next: number[] = new Array(m + 1).fill(-1);
  let j = -1;
  for (let i = 0; i < m; i++) {
    while (j >= 0 && pattern[j] !== pattern[i]) j = next[j];
    j++;
    next[i + 1] = j;
  }
  const result: number[] = [];
  j = 0;
  for (let i = 0; i < text.length; i++) {
    while (j >= 0 && pattern[j] !== text[i]) j = next[j];
    j++;
    if (j === m) {
      result.push(i - m + 1);
      j = next[j]; // 重なる出現も探す
    }
  }
  return result;
}
```

```cpp
#include <string>
#include <vector>

std::vector<int> morrisPrattSearch(const std::string& text,
                                   const std::string& pattern) {
    int m = (int)pattern.size();
    if (m == 0) {
        std::vector<int> all;
        for (int i = 0; i <= (int)text.size(); i++) all.push_back(i);
        return all;
    }
    // 失敗関数: next[j] は不一致時に戻る一致長
    std::vector<int> next(m + 1, -1);
    int j = -1;
    for (int i = 0; i < m; i++) {
        while (j >= 0 && pattern[j] != pattern[i]) j = next[j];
        next[i + 1] = ++j;
    }
    std::vector<int> result;
    j = 0;
    for (int i = 0; i < (int)text.size(); i++) {
        while (j >= 0 && pattern[j] != text[i]) j = next[j];
        if (++j == m) {
            result.push_back(i - m + 1);
            j = next[j];  // 重なる出現も探す
        }
    }
    return result;
}
```

```rust
fn morris_pratt_search(text: &str, pattern: &str) -> Vec<usize> {
    let text: Vec<char> = text.chars().collect();
    let pattern: Vec<char> = pattern.chars().collect();
    let m = pattern.len();
    if m == 0 {
        return (0..=text.len()).collect();
    }
    // 失敗関数: next[j] は不一致時に戻る一致長(-1 は番兵)
    let mut next = vec![-1isize; m + 1];
    let mut j: isize = -1;
    for i in 0..m {
        while j >= 0 && pattern[j as usize] != pattern[i] {
            j = next[j as usize];
        }
        j += 1;
        next[i + 1] = j;
    }
    let mut result = Vec::new();
    let mut j: isize = 0;
    for (i, &ch) in text.iter().enumerate() {
        while j >= 0 && pattern[j as usize] != ch {
            j = next[j as usize];
        }
        j += 1;
        if j as usize == m {
            result.push(i + 1 - m);
            j = next[j as usize]; // 重なる出現も探す
        }
    }
    result
}
```

```csharp
using System.Collections.Generic;

static class MorrisPratt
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
        // 失敗関数: next[j] は不一致時に戻る一致長
        var next = new int[m + 1];
        for (int i = 0; i <= m; i++) next[i] = -1;
        int j = -1;
        for (int i = 0; i < m; i++)
        {
            while (j >= 0 && pattern[j] != pattern[i]) j = next[j];
            next[i + 1] = ++j;
        }
        j = 0;
        for (int i = 0; i < text.Length; i++)
        {
            while (j >= 0 && pattern[j] != text[i]) j = next[j];
            if (++j == m)
            {
                result.Add(i - m + 1);
                j = next[j]; // 重なる出現も探す
            }
        }
        return result;
    }
}
```
