---
name: SymSpell綴り訂正
category: 自然言語処理
subcategory: 要約・訂正
complexity: 検索は削除形の数+候補の検証コスト、前処理は辞書サイズに依存
summary: 辞書の各単語から削除だけを行った形を事前に索引化し、検索時はクエリの削除形を引くだけで訂正候補を集める高速な綴り訂正。
---

## 概要

綴り訂正の素朴な方法は、クエリと辞書の全単語の編集距離を計算することだが、辞書が大きいと遅い。SymSpellは「編集操作は、両方の文字列から文字を削除して共通の形に至ることで模倣できる」という対称性を使い、辞書側の削除形だけを事前に索引化する。検索時はクエリの削除形を引くだけで候補が集まるため、挿入・置換・転置の全パターンを生成する方法より桁違いに速い。

## 仕組み

1. **索引構築**: 辞書の各単語について、最大で許容編集距離の回数だけ文字を削除した全ての形を、元の単語へのポインタとともに索引へ登録する
2. **候補収集**: クエリ自身とその削除形について、辞書と削除索引の両方を引いて候補を集める
3. **検証と順位付け**: 集まった候補だけ本当の編集距離を計算し、距離の小さい順、同距離では頻度の高い順に並べる。転置を1操作と数えるため、検証には通常のLevenshtein距離ではなく制限付きDamerau-Levenshtein距離(OSA)を使う
4. 削除のみで済むのは、置換が「両側から1文字ずつ削除」、挿入が「辞書側だけ削除」などと対応付けられるため

## 特性・トレードオフ

- **計算量**: 索引を引く回数はクエリの削除形の数(長さと許容距離で決まる)程度で、辞書サイズにほぼ依存しない。ただし候補の数と、その検証(編集距離計算)のコストは辞書の内容に依存する。下の実装は説明のため索引を毎回構築しているが、実用では事前に構築して保持する
- **メモリとのトレードオフ**: 削除形の索引は辞書より大きくなる。許容距離を2から3に上げると索引が急増する
- **頻度の活用**: 同距離の候補は出現頻度で順位付けでき、自然な訂正が得やすい
- **使いどころ**: 検索クエリの訂正、入力補完、OCR結果の修正

## 使うときの注意

- 許容編集距離を超える誤りは拾えない。距離を上げる場合は索引サイズとの相談になる
- 単語単位の訂正であり、文脈を使った訂正(実在する別単語への誤り)には言語モデルが要る

## 実装例

小さな辞書(頻度つき)を埋め込み、「speling」の最有力訂正「spelling」を返す形で実装する(実用では索引を事前に構築して保持する)。

```python
DICTIONARY = {  # 単語 -> 頻度
    "spelling": 100, "selling": 80, "spell": 60,
    "smelling": 50, "spilling": 30,
}
MAX_DIST = 2


def _deletes(word: str, depth: int) -> set[str]:
    current = {word}
    result = set()
    for _ in range(depth):
        nxt = set()
        for w in current:
            for i in range(len(w)):
                nxt.add(w[:i] + w[i + 1:])
        result |= nxt
        current = nxt
    return result


def _damerau_levenshtein(a: str, b: str) -> int:
    # 転置を1操作と数える制限付き版(OSA)。転置も拾うため通常の
    # Levenshtein距離ではなくこちらで検証する
    la, lb = len(a), len(b)
    dp = [[0] * (lb + 1) for _ in range(la + 1)]
    for i in range(la + 1):
        dp[i][0] = i
    for j in range(lb + 1):
        dp[0][j] = j
    for i in range(1, la + 1):
        for j in range(1, lb + 1):
            cost = 0 if a[i - 1] == b[j - 1] else 1
            dp[i][j] = min(dp[i - 1][j] + 1, dp[i][j - 1] + 1,
                           dp[i - 1][j - 1] + cost)
            if (i > 1 and j > 1 and a[i - 1] == b[j - 2]
                    and a[i - 2] == b[j - 1]):
                dp[i][j] = min(dp[i][j], dp[i - 2][j - 2] + 1)
    return dp[la][lb]


def symspell_correct(query: str) -> str:
    # 削除形の索引を構築する(実用では事前に構築して保持)
    index = {}
    for word in DICTIONARY:
        for deleted in _deletes(word, MAX_DIST):
            index.setdefault(deleted, []).append(word)
    candidates = set()
    for form in {query} | _deletes(query, MAX_DIST):
        if form in DICTIONARY:
            candidates.add(form)
        candidates.update(index.get(form, []))
    ranked = sorted(
        ((w, _damerau_levenshtein(query, w)) for w in candidates),
        key=lambda p: (p[1], -DICTIONARY[p[0]]),
    )
    ranked = [w for w, d in ranked if d <= MAX_DIST]
    return ranked[0] if ranked else query
```

```typescript
const DICTIONARY = new Map<string, number>([
  ["spelling", 100], ["selling", 80], ["spell", 60],
  ["smelling", 50], ["spilling", 30],
]); // 単語 -> 頻度
const MAX_DIST = 2;

function deletesOf(word: string, depth: number): Set<string> {
  let current = new Set<string>([word]);
  const result = new Set<string>();
  for (let d = 0; d < depth; d++) {
    const next = new Set<string>();
    for (const w of current) {
      for (let i = 0; i < w.length; i++) next.add(w.slice(0, i) + w.slice(i + 1));
    }
    for (const w of next) result.add(w);
    current = next;
  }
  return result;
}

// 転置を1操作と数える制限付きDamerau-Levenshtein距離(OSA)
function damerauLevenshtein(a: string, b: string): number {
  const la = a.length;
  const lb = b.length;
  const dp: number[][] = Array.from({ length: la + 1 }, () => new Array(lb + 1).fill(0));
  for (let i = 0; i <= la; i++) dp[i][0] = i;
  for (let j = 0; j <= lb; j++) dp[0][j] = j;
  for (let i = 1; i <= la; i++) {
    for (let j = 1; j <= lb; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1);
      }
    }
  }
  return dp[la][lb];
}

function symspellCorrect(query: string): string {
  // 削除形の索引を構築する(実用では事前に構築して保持)
  const index = new Map<string, string[]>();
  for (const word of DICTIONARY.keys()) {
    for (const deleted of deletesOf(word, MAX_DIST)) {
      const list = index.get(deleted) ?? [];
      list.push(word);
      index.set(deleted, list);
    }
  }
  const candidates = new Set<string>();
  for (const form of [query, ...deletesOf(query, MAX_DIST)]) {
    if (DICTIONARY.has(form)) candidates.add(form);
    for (const word of index.get(form) ?? []) candidates.add(word);
  }
  const ranked = [...candidates]
    .map((word) => ({ word, dist: damerauLevenshtein(query, word) }))
    .filter((c) => c.dist <= MAX_DIST)
    .sort((x, y) => x.dist - y.dist ||
      (DICTIONARY.get(y.word) ?? 0) - (DICTIONARY.get(x.word) ?? 0));
  return ranked.length > 0 ? ranked[0].word : query;
}
```

```cpp
#include <algorithm>
#include <set>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>

static std::set<std::string> deletesOf(const std::string& word, int depth) {
    std::set<std::string> current = {word};
    std::set<std::string> result;
    for (int d = 0; d < depth; d++) {
        std::set<std::string> next;
        for (const auto& w : current) {
            for (size_t i = 0; i < w.size(); i++) {
                next.insert(w.substr(0, i) + w.substr(i + 1));
            }
        }
        result.insert(next.begin(), next.end());
        current = next;
    }
    return result;
}

// 転置を1操作と数える制限付きDamerau-Levenshtein距離(OSA)
static int damerauLevenshtein(const std::string& a, const std::string& b) {
    int la = (int)a.size(), lb = (int)b.size();
    std::vector<std::vector<int>> dp(la + 1, std::vector<int>(lb + 1, 0));
    for (int i = 0; i <= la; i++) dp[i][0] = i;
    for (int j = 0; j <= lb; j++) dp[0][j] = j;
    for (int i = 1; i <= la; i++) {
        for (int j = 1; j <= lb; j++) {
            int cost = a[i - 1] == b[j - 1] ? 0 : 1;
            dp[i][j] = std::min({dp[i - 1][j] + 1, dp[i][j - 1] + 1,
                                 dp[i - 1][j - 1] + cost});
            if (i > 1 && j > 1 && a[i - 1] == b[j - 2] &&
                a[i - 2] == b[j - 1]) {
                dp[i][j] = std::min(dp[i][j], dp[i - 2][j - 2] + 1);
            }
        }
    }
    return dp[la][lb];
}

std::string symspellCorrect(const std::string& query) {
    // 単語 -> 頻度
    static const std::unordered_map<std::string, int> dictionary = {
        {"spelling", 100}, {"selling", 80}, {"spell", 60},
        {"smelling", 50}, {"spilling", 30},
    };
    const int maxDist = 2;
    // 削除形の索引を構築する(実用では事前に構築して保持)
    std::unordered_map<std::string, std::vector<std::string>> index;
    for (const auto& [word, freq] : dictionary) {
        for (const auto& deleted : deletesOf(word, maxDist)) {
            index[deleted].push_back(word);
        }
    }
    std::set<std::string> candidates;
    std::set<std::string> forms = deletesOf(query, maxDist);
    forms.insert(query);
    for (const auto& form : forms) {
        if (dictionary.count(form)) candidates.insert(form);
        auto it = index.find(form);
        if (it != index.end()) {
            candidates.insert(it->second.begin(), it->second.end());
        }
    }
    std::vector<std::pair<std::string, int>> ranked;
    for (const auto& word : candidates) {
        int dist = damerauLevenshtein(query, word);
        if (dist <= maxDist) ranked.push_back({word, dist});
    }
    std::sort(ranked.begin(), ranked.end(),
              [&](const auto& x, const auto& y) {
                  if (x.second != y.second) return x.second < y.second;
                  return dictionary.at(x.first) > dictionary.at(y.first);
              });
    return ranked.empty() ? query : ranked[0].first;
}
```

```rust
use std::collections::{HashMap, HashSet};

fn deletes_of(word: &str, depth: usize) -> HashSet<String> {
    let mut current: HashSet<String> = [word.to_string()].into_iter().collect();
    let mut result = HashSet::new();
    for _ in 0..depth {
        let mut next = HashSet::new();
        for w in &current {
            let chars: Vec<char> = w.chars().collect();
            for i in 0..chars.len() {
                next.insert(
                    chars[..i].iter().chain(&chars[i + 1..]).collect::<String>(),
                );
            }
        }
        result.extend(next.iter().cloned());
        current = next;
    }
    result
}

// 転置を1操作と数える制限付きDamerau-Levenshtein距離(OSA)
fn damerau_levenshtein(a: &str, b: &str) -> usize {
    let a: Vec<char> = a.chars().collect();
    let b: Vec<char> = b.chars().collect();
    let (la, lb) = (a.len(), b.len());
    let mut dp = vec![vec![0usize; lb + 1]; la + 1];
    for i in 0..=la {
        dp[i][0] = i;
    }
    for j in 0..=lb {
        dp[0][j] = j;
    }
    for i in 1..=la {
        for j in 1..=lb {
            let cost = if a[i - 1] == b[j - 1] { 0 } else { 1 };
            dp[i][j] = (dp[i - 1][j] + 1)
                .min(dp[i][j - 1] + 1)
                .min(dp[i - 1][j - 1] + cost);
            if i > 1 && j > 1 && a[i - 1] == b[j - 2] && a[i - 2] == b[j - 1] {
                dp[i][j] = dp[i][j].min(dp[i - 2][j - 2] + 1);
            }
        }
    }
    dp[la][lb]
}

fn symspell_correct(query: &str) -> String {
    // 単語 -> 頻度
    let dictionary: HashMap<&str, i64> = [
        ("spelling", 100), ("selling", 80), ("spell", 60),
        ("smelling", 50), ("spilling", 30),
    ]
    .into_iter()
    .collect();
    let max_dist = 2;
    // 削除形の索引を構築する(実用では事前に構築して保持)
    let mut index: HashMap<String, Vec<String>> = HashMap::new();
    for word in dictionary.keys() {
        for deleted in deletes_of(word, max_dist) {
            index.entry(deleted).or_default().push(word.to_string());
        }
    }
    let mut candidates: HashSet<String> = HashSet::new();
    let mut forms = deletes_of(query, max_dist);
    forms.insert(query.to_string());
    for form in &forms {
        if dictionary.contains_key(form.as_str()) {
            candidates.insert(form.clone());
        }
        if let Some(words) = index.get(form) {
            candidates.extend(words.iter().cloned());
        }
    }
    let mut ranked: Vec<(String, usize)> = candidates
        .into_iter()
        .map(|word| {
            let dist = damerau_levenshtein(query, &word);
            (word, dist)
        })
        .filter(|(_, dist)| *dist <= max_dist)
        .collect();
    ranked.sort_by(|x, y| {
        x.1.cmp(&y.1).then_with(|| {
            dictionary[y.0.as_str()].cmp(&dictionary[x.0.as_str()])
        })
    });
    ranked
        .first()
        .map(|(word, _)| word.clone())
        .unwrap_or_else(|| query.to_string())
}
```

```csharp
using System;
using System.Collections.Generic;

static class SymSpell
{
    // 単語 -> 頻度
    static readonly Dictionary<string, int> Dictionary = new()
    {
        ["spelling"] = 100, ["selling"] = 80, ["spell"] = 60,
        ["smelling"] = 50, ["spilling"] = 30,
    };
    const int MaxDist = 2;

    static HashSet<string> DeletesOf(string word, int depth)
    {
        var current = new HashSet<string> { word };
        var result = new HashSet<string>();
        for (int d = 0; d < depth; d++)
        {
            var next = new HashSet<string>();
            foreach (string w in current)
            {
                for (int i = 0; i < w.Length; i++)
                {
                    next.Add(w[..i] + w[(i + 1)..]);
                }
            }
            result.UnionWith(next);
            current = next;
        }
        return result;
    }

    // 転置を1操作と数える制限付きDamerau-Levenshtein距離(OSA)
    static int DamerauLevenshtein(string a, string b)
    {
        int la = a.Length, lb = b.Length;
        var dp = new int[la + 1, lb + 1];
        for (int i = 0; i <= la; i++) dp[i, 0] = i;
        for (int j = 0; j <= lb; j++) dp[0, j] = j;
        for (int i = 1; i <= la; i++)
        {
            for (int j = 1; j <= lb; j++)
            {
                int cost = a[i - 1] == b[j - 1] ? 0 : 1;
                dp[i, j] = Math.Min(
                    Math.Min(dp[i - 1, j] + 1, dp[i, j - 1] + 1),
                    dp[i - 1, j - 1] + cost);
                if (i > 1 && j > 1 && a[i - 1] == b[j - 2] &&
                    a[i - 2] == b[j - 1])
                {
                    dp[i, j] = Math.Min(dp[i, j], dp[i - 2, j - 2] + 1);
                }
            }
        }
        return dp[la, lb];
    }

    public static string Correct(string query)
    {
        // 削除形の索引を構築する(実用では事前に構築して保持)
        var index = new Dictionary<string, List<string>>();
        foreach (string word in Dictionary.Keys)
        {
            foreach (string deleted in DeletesOf(word, MaxDist))
            {
                if (!index.TryGetValue(deleted, out var list))
                {
                    list = new List<string>();
                    index[deleted] = list;
                }
                list.Add(word);
            }
        }
        var candidates = new HashSet<string>();
        var forms = DeletesOf(query, MaxDist);
        forms.Add(query);
        foreach (string form in forms)
        {
            if (Dictionary.ContainsKey(form)) candidates.Add(form);
            if (index.TryGetValue(form, out var words))
            {
                candidates.UnionWith(words);
            }
        }
        var ranked = new List<(string Word, int Dist)>();
        foreach (string word in candidates)
        {
            int dist = DamerauLevenshtein(query, word);
            if (dist <= MaxDist) ranked.Add((word, dist));
        }
        ranked.Sort((x, y) => x.Dist != y.Dist
            ? x.Dist.CompareTo(y.Dist)
            : Dictionary[y.Word].CompareTo(Dictionary[x.Word]));
        return ranked.Count > 0 ? ranked[0].Word : query;
    }
}
```
