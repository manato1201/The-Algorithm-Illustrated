---
name: 最小DAWG構築
category: データ構造
subcategory: 木構造
complexity: O(全単語の総文字数)
summary: 共通接頭辞だけでなく共通接尾辞も共有するよう状態を統合し、有限の単語集合を最小の決定性オートマトンとして格納する。
---

## 概要

[トライ](/algorithms/trie)は共通接頭辞を共有するが、catとdogのように末尾の構造が同じ単語同士は別々に格納される。最小DAWG(決定性非循環有限オートマトン)は、「そこから受理できる接尾辞の集合」が同じ状態を統合することで、接尾辞側の共有も行い、有限言語に対する最小の決定性オートマトンを得る。辞書をコンパクトに格納でき、検索も単語長に比例する時間で済む。

## 仕組み

1. **トライの構築**: まず全単語をトライに挿入し、単語の終端に受理マークを付ける
2. **状態の署名**: 各頂点について「受理かどうか」と「遷移ラベルと遷移先の統合済み状態の組」を組み合わせた署名を作る。署名が同じ頂点は、そこから先の振る舞いが完全に同じ
3. **ボトムアップ統合**: 葉から根へ向かって署名を登録し、既出の署名は既存状態へ寄せる。これで最小形が得られる
4. **増分構築**: 単語を辞書順に挿入する場合は、直前の単語と共通しない接尾辞部分だけをその都度統合でき、全単語を保持せずに構築できる(最小化済みオートマトンと直前の単語の経路は保持する。実用実装の方式)

## 特性・トレードオフ

- **計算量**: 構築は総文字数に対して線形、検索は単語長に対して線形
- **メモリ**: 共通接尾辞の多い辞書(活用形の多い言語など)ではトライより大幅に小さくなる
- **静的構造**: 最小化は集合が確定していることが前提で、挿入・削除のたびの再最小化は高くつく
- **使いどころ**: スペルチェッカの辞書、形態素解析の辞書、単語集合の配布形式

## 使うときの注意

- 状態の統合は「受理マークと、遷移ラベル・遷移先の組が全て同じ」ときだけ行える。ラベルを落として統合すると言語が変わる
- 頻度や品詞などの付加情報を持つ場合は、署名に含めるか別表に分ける必要がある

## 実装例

単語集合[cat, cats, dog, dogs]の最小DAWGの状態数(7)を求める形で実装する(トライ構築後にボトムアップ統合)。

```python
def minimal_dawg_state_count(words: list[str]) -> int:
    # トライを構築する: 頂点は [受理か, {文字: 子頂点}]
    nodes = [[False, {}]]
    for word in words:
        node = 0
        for ch in word:
            children = nodes[node][1]
            if ch not in children:
                children[ch] = len(nodes)
                nodes.append([False, {}])
            node = children[ch]
        nodes[node][0] = True
    # ボトムアップに署名で状態を統合する
    register = {}

    def visit(node: int) -> int:
        is_final, children = nodes[node]
        signature = (is_final, tuple(
            (ch, visit(child)) for ch, child in sorted(children.items())))
        if signature not in register:
            register[signature] = len(register)
        return register[signature]

    visit(0)
    return len(register)
```

```typescript
function minimalDawgStateCount(words: string[]): number {
  // トライを構築する
  const finals: boolean[] = [false];
  const children: Map<string, number>[] = [new Map()];
  for (const word of words) {
    let node = 0;
    for (const ch of word) {
      let child = children[node].get(ch);
      if (child === undefined) {
        child = finals.length;
        finals.push(false);
        children.push(new Map());
        children[node].set(ch, child);
      }
      node = child;
    }
    finals[node] = true;
  }
  // ボトムアップに署名で状態を統合する
  const register = new Map<string, number>();
  const visit = (node: number): number => {
    const parts = [...children[node].entries()]
      .sort()
      .map(([ch, child]) => `${ch}>${visit(child)}`);
    const signature = `${finals[node] ? "F" : "-"}|${parts.join(",")}`;
    let id = register.get(signature);
    if (id === undefined) {
      id = register.size;
      register.set(signature, id);
    }
    return id;
  };
  visit(0);
  return register.size;
}
```

```cpp
#include <map>
#include <string>
#include <utility>
#include <vector>

struct DawgBuilder {
    std::vector<bool> finals = {false};
    std::vector<std::map<char, int>> children = {{}};
    std::map<std::string, int> register_;

    int visit(int node) {
        std::string signature = finals[node] ? "F|" : "-|";
        for (const auto& [ch, child] : children[node]) {
            signature += ch;
            signature += ">" + std::to_string(visit(child)) + ",";
        }
        auto it = register_.find(signature);
        if (it != register_.end()) return it->second;
        int id = (int)register_.size();
        register_[signature] = id;
        return id;
    }
};

int minimalDawgStateCount(const std::vector<std::string>& words) {
    DawgBuilder builder;
    // トライを構築する
    for (const auto& word : words) {
        int node = 0;
        for (char ch : word) {
            auto it = builder.children[node].find(ch);
            if (it == builder.children[node].end()) {
                int child = (int)builder.finals.size();
                builder.finals.push_back(false);
                builder.children.push_back({});
                builder.children[node][ch] = child;
                node = child;
            } else {
                node = it->second;
            }
        }
        builder.finals[node] = true;
    }
    // ボトムアップに署名で状態を統合する
    builder.visit(0);
    return (int)builder.register_.size();
}
```

```rust
use std::collections::BTreeMap;

fn minimal_dawg_state_count(words: &[&str]) -> usize {
    // トライを構築する
    let mut finals: Vec<bool> = vec![false];
    let mut children: Vec<BTreeMap<char, usize>> = vec![BTreeMap::new()];
    for word in words {
        let mut node = 0;
        for ch in word.chars() {
            let child = match children[node].get(&ch) {
                Some(&child) => child,
                None => {
                    let child = finals.len();
                    finals.push(false);
                    children.push(BTreeMap::new());
                    children[node].insert(ch, child);
                    child
                }
            };
            node = child;
        }
        finals[node] = true;
    }
    // ボトムアップに署名で状態を統合する
    fn visit(
        node: usize,
        finals: &[bool],
        children: &[BTreeMap<char, usize>],
        register: &mut std::collections::HashMap<String, usize>,
    ) -> usize {
        let mut signature = if finals[node] { "F|".to_string() } else { "-|".to_string() };
        for (ch, &child) in &children[node] {
            let child_id = visit(child, finals, children, register);
            signature.push_str(&format!("{}>{},", ch, child_id));
        }
        let next = register.len();
        *register.entry(signature).or_insert(next)
    }
    let mut register = std::collections::HashMap::new();
    visit(0, &finals, &children, &mut register);
    register.len()
}
```

```csharp
using System.Collections.Generic;

static class MinimalDawg
{
    public static int StateCount(string[] words)
    {
        // トライを構築する
        var finals = new List<bool> { false };
        var children = new List<SortedDictionary<char, int>>
        {
            new SortedDictionary<char, int>(),
        };
        foreach (string word in words)
        {
            int node = 0;
            foreach (char ch in word)
            {
                if (!children[node].TryGetValue(ch, out int child))
                {
                    child = finals.Count;
                    finals.Add(false);
                    children.Add(new SortedDictionary<char, int>());
                    children[node][ch] = child;
                }
                node = child;
            }
            finals[node] = true;
        }
        // ボトムアップに署名で状態を統合する
        var register = new Dictionary<string, int>();
        int Visit(int node)
        {
            string signature = finals[node] ? "F|" : "-|";
            foreach (var (ch, child) in children[node])
            {
                signature += $"{ch}>{Visit(child)},";
            }
            if (!register.TryGetValue(signature, out int id))
            {
                id = register.Count;
                register[signature] = id;
            }
            return id;
        }
        Visit(0);
        return register.Count;
    }
}
```
