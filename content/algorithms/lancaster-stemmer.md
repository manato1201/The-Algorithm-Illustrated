---
name: Lancasterステマー
category: 自然言語処理
subcategory: トークン化・前処理
complexity: O(n)(規則の繰り返し適用)
summary: 接尾辞規則を当たらなくなるまで繰り返し適用する攻撃的な語幹化で、Porter系より短く切り詰めて再現率を上げる(実装例の規則表は縮小モデル)。
---

## 概要

ステミングの強さには幅がある。[Snowballステマー](/algorithms/snowball-stemmer)が領域の条件で慎重に切り詰めるのに対し、Lancasterステマー(Paice/Husk法)は規則表を繰り返し適用して積極的に短くする。relationalがrelまで縮むような攻撃性は、検索の再現率を上げる一方で別語同士の衝突も増やすため、用途に応じた選択が要る。

## 仕組み

1. **規則表**: 接尾辞に対する書き換え規則を持ち、元の規則には「元の単語にだけ適用」「適用後も続行」などの条件が付く
2. **繰り返し適用**: 語末に一致する最長の規則を適用し、当たらなくなるまで繰り返す。-ingや-edを外した後の二重子音も整理する
3. **最小長**: 語幹が短くなりすぎないよう下限を設ける(下の縮小版では3文字)
4. 下の実装の規則表は、Paice/Huskの完全な規則表の抜粋ではなく、Porter系の接尾辞を借りて「繰り返し適用」という核の動きだけを示す縮小モデルである。出力がLancaster完全版と一致する保証はない

## 特性・トレードオフ

- **計算量**: 単語長に対して線形程度。規則表の走査が定数因子になる
- **攻撃性**: Porter系より短い語幹になるため、活用・派生の違いを強く吸収する
- **衝突のリスク**: 意味の異なる語が同じ語幹になる(過剰ステミング)ことが増え、適合率を下げる場合がある
- **使いどころ**: 再現率を重視する検索や、語彙を強く圧縮したい分類タスク

## 使うときの注意

- 規則表の完全版は条件付き規則を含むため、縮小モデルの出力が完全版と異なる語がある。完全版の出力が必要な場合は既存の実装を使うこと
- 強く切り詰める分、固有名詞や専門用語では誤った統合が起きやすい

## 実装例

規則表の縮小モデルを繰り返し適用し、relational→rel、generously→generのような変換を行う。

```python
RULES = [  # (接尾辞, 置換) 規則表の縮小版
    ("ational", ""), ("fulness", ""), ("ousness", ""), ("iveness", ""),
    ("tional", ""), ("biliti", ""), ("lessli", ""), ("entli", ""),
    ("ation", ""), ("ator", ""), ("alism", ""), ("aliti", ""),
    ("ousli", ""), ("iviti", ""), ("enci", ""), ("anci", ""),
    ("abli", ""), ("izer", ""), ("alli", ""), ("logi", ""),
    ("ness", ""), ("ment", ""), ("ance", ""), ("ence", ""),
    ("able", ""), ("ible", ""), ("ally", ""), ("edly", ""),
    ("ing", ""), ("ies", "i"), ("sses", "ss"), ("ous", ""),
    ("ive", ""), ("ity", ""), ("ed", ""), ("ly", ""), ("es", ""),
    ("s", ""), ("e", ""),
]


def lancaster_stem(word: str) -> str:
    w = word
    for _ in range(10):  # 当たらなくなるまで繰り返す
        applied = False
        for suf, repl in sorted(RULES, key=lambda p: -len(p[0])):
            if not w.endswith(suf):
                continue
            stem = w[:-len(suf)] + repl
            if len(stem) < 3:
                continue
            if suf == "s" and w.endswith(("ss", "us")):
                continue
            if suf == "e" and len(stem) < 4:
                continue
            w = stem
            # -ing/-ed を外した後の二重子音を1つに戻す
            if suf in ("ing", "ed", "edly") and len(w) >= 2 \
                    and w[-1] == w[-2] and w[-1] not in "aeiou":
                w = w[:-1]
            applied = True
            break
        if not applied:
            break
    return w
```

```typescript
const RULES: [string, string][] = [
  ["ational", ""], ["fulness", ""], ["ousness", ""], ["iveness", ""],
  ["tional", ""], ["biliti", ""], ["lessli", ""], ["entli", ""],
  ["ation", ""], ["ator", ""], ["alism", ""], ["aliti", ""],
  ["ousli", ""], ["iviti", ""], ["enci", ""], ["anci", ""],
  ["abli", ""], ["izer", ""], ["alli", ""], ["logi", ""],
  ["ness", ""], ["ment", ""], ["ance", ""], ["ence", ""],
  ["able", ""], ["ible", ""], ["ally", ""], ["edly", ""],
  ["ing", ""], ["ies", "i"], ["sses", "ss"], ["ous", ""],
  ["ive", ""], ["ity", ""], ["ed", ""], ["ly", ""], ["es", ""],
  ["s", ""], ["e", ""],
]; // 規則表の縮小版

function lancasterStem(word: string): string {
  let w = word;
  for (let iter = 0; iter < 10; iter++) {
    let applied = false;
    const sorted = [...RULES].sort((a, b) => b[0].length - a[0].length);
    for (const [suf, repl] of sorted) {
      if (!w.endsWith(suf)) continue;
      const stem = w.slice(0, -suf.length) + repl;
      if (stem.length < 3) continue;
      if (suf === "s" && (w.endsWith("ss") || w.endsWith("us"))) continue;
      if (suf === "e" && stem.length < 4) continue;
      w = stem;
      // -ing/-ed を外した後の二重子音を1つに戻す
      if ((suf === "ing" || suf === "ed" || suf === "edly") && w.length >= 2 &&
          w[w.length - 1] === w[w.length - 2] && !"aeiou".includes(w[w.length - 1])) {
        w = w.slice(0, -1);
      }
      applied = true;
      break;
    }
    if (!applied) break;
  }
  return w;
}
```

```cpp
#include <algorithm>
#include <string>
#include <utility>
#include <vector>

static bool endsWithLancaster(const std::string& s, const std::string& suf) {
    return s.size() >= suf.size() &&
           s.compare(s.size() - suf.size(), suf.size(), suf) == 0;
}

std::string lancasterStem(const std::string& word) {
    // 規則表の縮小版
    std::vector<std::pair<std::string, std::string>> rules = {
        {"ational", ""}, {"fulness", ""}, {"ousness", ""}, {"iveness", ""},
        {"tional", ""}, {"biliti", ""}, {"lessli", ""}, {"entli", ""},
        {"ation", ""}, {"ator", ""}, {"alism", ""}, {"aliti", ""},
        {"ousli", ""}, {"iviti", ""}, {"enci", ""}, {"anci", ""},
        {"abli", ""}, {"izer", ""}, {"alli", ""}, {"logi", ""},
        {"ness", ""}, {"ment", ""}, {"ance", ""}, {"ence", ""},
        {"able", ""}, {"ible", ""}, {"ally", ""}, {"edly", ""},
        {"ing", ""}, {"ies", "i"}, {"sses", "ss"}, {"ous", ""},
        {"ive", ""}, {"ity", ""}, {"ed", ""}, {"ly", ""}, {"es", ""},
        {"s", ""}, {"e", ""},
    };
    std::sort(rules.begin(), rules.end(),
              [](const auto& a, const auto& b) {
                  return a.first.size() > b.first.size();
              });
    std::string w = word;
    for (int iter = 0; iter < 10; iter++) {
        bool applied = false;
        for (const auto& [suf, repl] : rules) {
            if (!endsWithLancaster(w, suf)) continue;
            std::string stem = w.substr(0, w.size() - suf.size()) + repl;
            if (stem.size() < 3) continue;
            if (suf == "s" && (endsWithLancaster(w, "ss") ||
                               endsWithLancaster(w, "us")))
                continue;
            if (suf == "e" && stem.size() < 4) continue;
            w = stem;
            // -ing/-ed を外した後の二重子音を1つに戻す
            if ((suf == "ing" || suf == "ed" || suf == "edly") &&
                w.size() >= 2 && w.back() == w[w.size() - 2] &&
                std::string("aeiou").find(w.back()) == std::string::npos) {
                w.pop_back();
            }
            applied = true;
            break;
        }
        if (!applied) break;
    }
    return w;
}
```

```rust
fn lancaster_stem(word: &str) -> String {
    // 規則表の縮小版
    let mut rules: Vec<(&str, &str)> = vec![
        ("ational", ""), ("fulness", ""), ("ousness", ""), ("iveness", ""),
        ("tional", ""), ("biliti", ""), ("lessli", ""), ("entli", ""),
        ("ation", ""), ("ator", ""), ("alism", ""), ("aliti", ""),
        ("ousli", ""), ("iviti", ""), ("enci", ""), ("anci", ""),
        ("abli", ""), ("izer", ""), ("alli", ""), ("logi", ""),
        ("ness", ""), ("ment", ""), ("ance", ""), ("ence", ""),
        ("able", ""), ("ible", ""), ("ally", ""), ("edly", ""),
        ("ing", ""), ("ies", "i"), ("sses", "ss"), ("ous", ""),
        ("ive", ""), ("ity", ""), ("ed", ""), ("ly", ""), ("es", ""),
        ("s", ""), ("e", ""),
    ];
    rules.sort_by_key(|(suf, _)| std::cmp::Reverse(suf.len()));
    let mut w = word.to_string();
    for _ in 0..10 {
        let mut applied = false;
        for (suf, repl) in &rules {
            if !w.ends_with(suf) {
                continue;
            }
            let stem = format!("{}{}", &w[..w.len() - suf.len()], repl);
            if stem.len() < 3 {
                continue;
            }
            if *suf == "s" && (w.ends_with("ss") || w.ends_with("us")) {
                continue;
            }
            if *suf == "e" && stem.len() < 4 {
                continue;
            }
            w = stem;
            // -ing/-ed を外した後の二重子音を1つに戻す
            let bytes = w.as_bytes();
            if matches!(*suf, "ing" | "ed" | "edly") && w.len() >= 2
                && bytes[w.len() - 1] == bytes[w.len() - 2]
                && !"aeiou".contains(bytes[w.len() - 1] as char)
            {
                w.pop();
            }
            applied = true;
            break;
        }
        if !applied {
            break;
        }
    }
    w
}
```

```csharp
using System;
using System.Collections.Generic;

static class Lancaster
{
    // 規則表の縮小版
    static readonly (string, string)[] Rules =
    {
        ("ational", ""), ("fulness", ""), ("ousness", ""), ("iveness", ""),
        ("tional", ""), ("biliti", ""), ("lessli", ""), ("entli", ""),
        ("ation", ""), ("ator", ""), ("alism", ""), ("aliti", ""),
        ("ousli", ""), ("iviti", ""), ("enci", ""), ("anci", ""),
        ("abli", ""), ("izer", ""), ("alli", ""), ("logi", ""),
        ("ness", ""), ("ment", ""), ("ance", ""), ("ence", ""),
        ("able", ""), ("ible", ""), ("ally", ""), ("edly", ""),
        ("ing", ""), ("ies", "i"), ("sses", "ss"), ("ous", ""),
        ("ive", ""), ("ity", ""), ("ed", ""), ("ly", ""), ("es", ""),
        ("s", ""), ("e", ""),
    };

    public static string Stem(string word)
    {
        var sorted = ((string, string)[])Rules.Clone();
        Array.Sort(sorted, (a, b) => b.Item1.Length.CompareTo(a.Item1.Length));
        string w = word;
        for (int iter = 0; iter < 10; iter++)
        {
            bool applied = false;
            foreach (var (suf, repl) in sorted)
            {
                if (!w.EndsWith(suf)) continue;
                string stem = w[..^suf.Length] + repl;
                if (stem.Length < 3) continue;
                if (suf == "s" && (w.EndsWith("ss") || w.EndsWith("us")))
                    continue;
                if (suf == "e" && stem.Length < 4) continue;
                w = stem;
                // -ing/-ed を外した後の二重子音を1つに戻す
                if ((suf == "ing" || suf == "ed" || suf == "edly") &&
                    w.Length >= 2 && w[^1] == w[^2] && !"aeiou".Contains(w[^1]))
                {
                    w = w[..^1];
                }
                applied = true;
                break;
            }
            if (!applied) break;
        }
        return w;
    }
}
```
