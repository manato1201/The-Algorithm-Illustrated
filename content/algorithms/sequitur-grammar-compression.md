---
name: Sequitur文法圧縮
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(n)(オンライン構築、償却)
summary: 繰り返し現れる隣接二つ組を文法規則に置き換え続け、文字列の繰り返し構造を階層的な文法として抽出する圧縮法(実装例は一括置換の縮小版)。
---

## 概要

テキストの繰り返しは、単なる部分文字列の一致ではなく階層的な構造を持つことが多い。Sequiturは入力を左から読みながら文法を育て、「同じ隣接二つ組(digram)は文法中に1回だけ現れる」「各規則は2回以上使われる」という2条件を保つことで、繰り返し構造を規則の階層として抽出する。得られた文法自体が圧縮表現になり、構造解析の道具としても使われる。

## 仕組み

1. **開始規則**: 本来のSequiturは、入力を1文字ずつ開始規則Sの右辺へ追加していく(オンライン構築)
2. **二つ組の規則化**: 追加のたびに、同じ隣接二つ組が文法中に2回現れたら新しい規則を作って置き換える。これにより同じ二つ組が文法中に重複しなくなる
3. **規則の整理**: 使用回数が1回になった規則は展開して削除する(規則の有用性。開始規則S自体は除く)。置き換えで生じた新しい繰り返しも再帰的に規則化される
4. **縮小版との違い**: 下の実装は入力全体をSに置き、最頻出の二つ組を一括置換する縮小版で、オンライン構築とは規則の切り方が異なる場合がある。一括置換版は二つ組の走査を繰り返すため、償却線形時間の保証もない

## 特性・トレードオフ

- **計算量**: オンライン構築は償却O(n)。文法のサイズは繰り返しの多さに依存する
- **階層構造**: 入れ子になった繰り返しが規則の階層として現れるため、圧縮だけでなく構造の可視化にも向く
- **圧縮率**: 汎用圧縮機に比べると単体では劣ることが多く、文法をさらに符号化して使う
- **使いどころ**: 文法ベース圧縮、時系列やログの繰り返し構造の抽出

## 使うときの注意

- 一括置換の縮小版は、本来のオンライン構築と規則の切り方が異なる場合があり、計算量も償却O(n)にはならない
- 重なる出現(例: `aaa`の中の`aa`)の数え方を誤ると、展開が元に戻らなくなる

## 実装例

「abcabdabcabd」を文法化し、`S:R4 R4|R1:a b|R4:R1 c R1 d`のような規則集合を返す形で実装する(一括置換の縮小版)。

```python
def sequitur(text: str) -> str:
    start = list(text)
    rules = {}  # 規則名 -> トークン列
    next_rule = 1

    def inline_single_use(start):
        # 使用回数1回の規則を展開して消す
        changed = True
        while changed:
            changed = False
            usage = {}
            for tok in start + [t for body in rules.values() for t in body]:
                usage[tok] = usage.get(tok, 0) + 1
            for name in list(rules):
                if usage.get(name, 0) <= 1:
                    body = rules.pop(name)
                    expand = lambda seq: [x for t in seq
                                          for x in (body if t == name else [t])]
                    start = expand(start)
                    for other in rules:
                        rules[other] = expand(rules[other])
                    changed = True
        return start

    while True:
        start = inline_single_use(start)
        sequences = [start] + list(rules.values())
        # 最頻出の二つ組を、重ならない出現で数える
        best, best_count, seen = None, 1, set()
        for seq in sequences:
            for i in range(len(seq) - 1):
                pair = (seq[i], seq[i + 1])
                if pair in seen:
                    continue
                seen.add(pair)
                count = 0
                for s in sequences:
                    j = 0
                    while j + 1 < len(s):
                        if (s[j], s[j + 1]) == pair:
                            count += 1
                            j += 2
                        else:
                            j += 1
                if count > best_count:
                    best, best_count = pair, count
        if best is None:
            break
        name = f"R{next_rule}"
        next_rule += 1
        def replace(seq):
            out, i = [], 0
            while i < len(seq):
                if i + 1 < len(seq) and (seq[i], seq[i + 1]) == best:
                    out.append(name)
                    i += 2
                else:
                    out.append(seq[i])
                    i += 1
            return out
        start = replace(start)
        for other in rules:
            rules[other] = replace(rules[other])
        rules[name] = list(best)
    parts = ["S:" + " ".join(start)]
    parts += [f"{name}:{' '.join(body)}" for name, body in rules.items()]
    return "|".join(parts)
```

```typescript
function sequitur(text: string): string {
  let start: string[] = [...text];
  const rules = new Map<string, string[]>();
  let nextRule = 1;
  const expandWith = (seq: string[], name: string, body: string[]): string[] =>
    seq.flatMap((tok) => (tok === name ? body : [tok]));
  for (;;) {
    // 使用回数1回の規則を展開して消す
    let changed = true;
    while (changed) {
      changed = false;
      const usage = new Map<string, number>();
      for (const tok of [...start, ...[...rules.values()].flat()]) {
        usage.set(tok, (usage.get(tok) ?? 0) + 1);
      }
      for (const [name, body] of [...rules.entries()]) {
        if ((usage.get(name) ?? 0) <= 1) {
          start = expandWith(start, name, body);
          for (const [other, otherBody] of rules.entries()) {
            if (other !== name) rules.set(other, expandWith(otherBody, name, body));
          }
          rules.delete(name);
          changed = true;
        }
      }
    }
    const sequences: string[][] = [start, ...rules.values()];
    // 最頻出の二つ組を、重ならない出現で数える
    let best: [string, string] | null = null;
    let bestCount = 1;
    const seen = new Set<string>();
    for (const seq of sequences) {
      for (let i = 0; i + 1 < seq.length; i++) {
        const pair: [string, string] = [seq[i], seq[i + 1]];
        const key = pair.join(" ");
        if (seen.has(key)) continue;
        seen.add(key);
        let count = 0;
        for (const s of sequences) {
          let j = 0;
          while (j + 1 < s.length) {
            if (s[j] === pair[0] && s[j + 1] === pair[1]) {
              count++;
              j += 2;
            } else j++;
          }
        }
        if (count > bestCount) {
          best = pair;
          bestCount = count;
        }
      }
    }
    if (best === null) break;
    const name = `R${nextRule++}`;
    const [x, y] = best;
    const replace = (seq: string[]): string[] => {
      const out: string[] = [];
      let i = 0;
      while (i < seq.length) {
        if (i + 1 < seq.length && seq[i] === x && seq[i + 1] === y) {
          out.push(name);
          i += 2;
        } else {
          out.push(seq[i]);
          i++;
        }
      }
      return out;
    };
    start = replace(start);
    for (const [other, body] of rules.entries()) rules.set(other, replace(body));
    rules.set(name, [x, y]);
  }
  const parts = [`S:${start.join(" ")}`];
  for (const [name, body] of rules.entries()) parts.push(`${name}:${body.join(" ")}`);
  return parts.join("|");
}
```

```cpp
#include <map>
#include <set>
#include <string>
#include <utility>
#include <vector>

using Tokens = std::vector<std::string>;

static Tokens expandWith(const Tokens& seq, const std::string& name,
                         const Tokens& body) {
    Tokens out;
    for (const auto& tok : seq) {
        if (tok == name) out.insert(out.end(), body.begin(), body.end());
        else out.push_back(tok);
    }
    return out;
}

std::string sequitur(const std::string& text) {
    Tokens start;
    for (char ch : text) start.push_back(std::string(1, ch));
    std::map<std::string, Tokens> rules;
    std::vector<std::string> order;
    int nextRule = 1;
    while (true) {
        // 使用回数1回の規則を展開して消す
        bool changed = true;
        while (changed) {
            changed = false;
            std::map<std::string, int> usage;
            for (const auto& tok : start) usage[tok]++;
            for (const auto& [name, body] : rules)
                for (const auto& tok : body) usage[tok]++;
            for (const auto& name : order) {
                auto it = rules.find(name);
                if (it != rules.end() && usage[name] <= 1) {
                    Tokens body = it->second;
                    start = expandWith(start, name, body);
                    for (auto& [other, otherBody] : rules) {
                        if (other != name)
                            otherBody = expandWith(otherBody, name, body);
                    }
                    rules.erase(it);
                    changed = true;
                }
            }
        }
        std::vector<Tokens> sequences = {start};
        for (const auto& name : order) {
            auto it = rules.find(name);
            if (it != rules.end()) sequences.push_back(it->second);
        }
        // 最頻出の二つ組を、重ならない出現で数える
        std::pair<std::string, std::string> best;
        int bestCount = 1;
        bool found = false;
        std::set<std::pair<std::string, std::string>> seen;
        for (const auto& seq : sequences) {
            for (size_t i = 0; i + 1 < seq.size(); i++) {
                auto pair = std::make_pair(seq[i], seq[i + 1]);
                if (!seen.insert(pair).second) continue;
                int count = 0;
                for (const auto& s : sequences) {
                    size_t j = 0;
                    while (j + 1 < s.size()) {
                        if (s[j] == pair.first && s[j + 1] == pair.second) {
                            count++;
                            j += 2;
                        } else j++;
                    }
                }
                if (count > bestCount) {
                    best = pair;
                    bestCount = count;
                    found = true;
                }
            }
        }
        if (!found) break;
        std::string name = "R" + std::to_string(nextRule++);
        auto replace = [&](const Tokens& seq) {
            Tokens out;
            size_t i = 0;
            while (i < seq.size()) {
                if (i + 1 < seq.size() && seq[i] == best.first &&
                    seq[i + 1] == best.second) {
                    out.push_back(name);
                    i += 2;
                } else {
                    out.push_back(seq[i]);
                    i++;
                }
            }
            return out;
        };
        start = replace(start);
        for (auto& [other, body] : rules) body = replace(body);
        rules[name] = {best.first, best.second};
        order.push_back(name);
    }
    auto join = [](const Tokens& seq) {
        std::string out;
        for (size_t i = 0; i < seq.size(); i++) {
            if (i) out += " ";
            out += seq[i];
        }
        return out;
    };
    std::string result = "S:" + join(start);
    for (const auto& name : order) {
        auto it = rules.find(name);
        if (it != rules.end()) result += "|" + name + ":" + join(it->second);
    }
    return result;
}
```

```rust
use std::collections::{HashMap, HashSet};

fn sequitur(text: &str) -> String {
    let mut start: Vec<String> = text.chars().map(|c| c.to_string()).collect();
    let mut rules: Vec<(String, Vec<String>)> = Vec::new();
    let mut next_rule = 1;
    let expand = |seq: &[String], name: &str, body: &[String]| -> Vec<String> {
        seq.iter()
            .flat_map(|tok| {
                if tok == name {
                    body.to_vec()
                } else {
                    vec![tok.clone()]
                }
            })
            .collect()
    };
    loop {
        // 使用回数1回の規則を展開して消す
        loop {
            let mut usage: HashMap<String, usize> = HashMap::new();
            for tok in start.iter().chain(rules.iter().flat_map(|(_, b)| b.iter())) {
                *usage.entry(tok.clone()).or_insert(0) += 1;
            }
            let victim = rules
                .iter()
                .find(|(name, _)| usage.get(name).copied().unwrap_or(0) <= 1)
                .map(|(name, body)| (name.clone(), body.clone()));
            match victim {
                None => break,
                Some((name, body)) => {
                    start = expand(&start, &name, &body);
                    for (other, other_body) in rules.iter_mut() {
                        if *other != name {
                            *other_body = expand(other_body, &name, &body);
                        }
                    }
                    rules.retain(|(n, _)| *n != name);
                }
            }
        }
        let sequences: Vec<Vec<String>> = std::iter::once(start.clone())
            .chain(rules.iter().map(|(_, b)| b.clone()))
            .collect();
        // 最頻出の二つ組を、重ならない出現で数える
        let mut best: Option<(String, String)> = None;
        let mut best_count = 1;
        let mut seen: HashSet<(String, String)> = HashSet::new();
        for seq in &sequences {
            for i in 0..seq.len().saturating_sub(1) {
                let pair = (seq[i].clone(), seq[i + 1].clone());
                if !seen.insert(pair.clone()) {
                    continue;
                }
                let mut count = 0;
                for s in &sequences {
                    let mut j = 0;
                    while j + 1 < s.len() {
                        if s[j] == pair.0 && s[j + 1] == pair.1 {
                            count += 1;
                            j += 2;
                        } else {
                            j += 1;
                        }
                    }
                }
                if count > best_count {
                    best = Some(pair);
                    best_count = count;
                }
            }
        }
        let (x, y) = match best {
            None => break,
            Some(pair) => pair,
        };
        let name = format!("R{}", next_rule);
        next_rule += 1;
        let replace = |seq: &[String]| -> Vec<String> {
            let mut out = Vec::new();
            let mut i = 0;
            while i < seq.len() {
                if i + 1 < seq.len() && seq[i] == x && seq[i + 1] == y {
                    out.push(name.clone());
                    i += 2;
                } else {
                    out.push(seq[i].clone());
                    i += 1;
                }
            }
            out
        };
        start = replace(&start);
        for (_, body) in rules.iter_mut() {
            *body = replace(body);
        }
        rules.push((name, vec![x, y]));
    }
    let mut parts = vec![format!("S:{}", start.join(" "))];
    for (name, body) in &rules {
        parts.push(format!("{}:{}", name, body.join(" ")));
    }
    parts.join("|")
}
```

```csharp
using System.Collections.Generic;
static class Sequitur
{
    public static string Build(string text)
    {
        var start = new List<string>();
        foreach (char ch in text) start.Add(ch.ToString());
        var rules = new List<KeyValuePair<string, List<string>>>();
        int nextRule = 1;
        List<string> Expand(List<string> seq, string name, List<string> body)
        {
            var outSeq = new List<string>();
            foreach (string tok in seq)
            {
                if (tok == name) outSeq.AddRange(body);
                else outSeq.Add(tok);
            }
            return outSeq;
        }
        while (true)
        {
            // 使用回数1回の規則を展開して消す
            bool changed = true;
            while (changed)
            {
                changed = false;
                var usage = new Dictionary<string, int>();
                void Count(List<string> seq)
                {
                    foreach (string tok in seq)
                        usage[tok] = usage.TryGetValue(tok, out int c) ? c + 1 : 1;
                }
                Count(start);
                foreach (var rule in rules) Count(rule.Value);
                for (int r = 0; r < rules.Count; r++)
                {
                    string name = rules[r].Key;
                    if (!usage.TryGetValue(name, out int u) || u <= 1)
                    {
                        var body = rules[r].Value;
                        start = Expand(start, name, body);
                        for (int o = 0; o < rules.Count; o++)
                        {
                            if (rules[o].Key != name)
                            {
                                rules[o] = new KeyValuePair<string, List<string>>(
                                    rules[o].Key, Expand(rules[o].Value, name, body));
                            } }
                        rules.RemoveAt(r);
                        changed = true;
                        break; } } }
            var sequences = new List<List<string>> { start };
            foreach (var rule in rules) sequences.Add(rule.Value);
            // 最頻出の二つ組を、重ならない出現で数える
            string bestX = "", bestY = "";
            int bestCount = 1;
            var seen = new HashSet<string>();
            foreach (var seq in sequences)
            {
                for (int i = 0; i + 1 < seq.Count; i++)
                {
                    string key = seq[i] + " " + seq[i + 1];
                    if (!seen.Add(key)) continue;
                    int count = 0;
                    foreach (var s in sequences)
                    { int j = 0;
                        while (j + 1 < s.Count)
                        {
                            if (s[j] == seq[i] && s[j + 1] == seq[i + 1])
                            { count++;
                                j += 2; }
                            else j++;
                        } }
                    if (count > bestCount)
                    {
                        bestX = seq[i];
                        bestY = seq[i + 1];
                        bestCount = count;
                    } } }
            if (bestCount < 2) break;
            string newName = "R" + nextRule++;
            List<string> Replace(List<string> seq)
            {
                var outSeq = new List<string>();
                int i = 0;
                while (i < seq.Count)
                {
                    if (i + 1 < seq.Count && seq[i] == bestX && seq[i + 1] == bestY)
                    {
                        outSeq.Add(newName);
                        i += 2;
                    } else {
                        outSeq.Add(seq[i]);
                        i++; } }
                return outSeq;
            }
            start = Replace(start);
            for (int o = 0; o < rules.Count; o++)
            {
                rules[o] = new KeyValuePair<string, List<string>>(
                    rules[o].Key, Replace(rules[o].Value));
            }
            rules.Add(new KeyValuePair<string, List<string>>(
                newName, new List<string> { bestX, bestY }));
        }
        var parts = new List<string> { "S:" + string.Join(" ", start) };
        foreach (var rule in rules)
        {
            parts.Add(rule.Key + ":" + string.Join(" ", rule.Value));
        }
        return string.Join("|", parts);
    } }
```
