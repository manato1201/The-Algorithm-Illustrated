---
name: Patriciaトライ(基数木)
category: データ構造
subcategory: 木構造
complexity: 検索・挿入O(キー長)
summary: 分岐しない一本道を文字列ラベルの辺に圧縮するトライで、長い共通接頭辞を持つキー集合を少ない頂点で格納する。
---

## 概要

[トライ](/algorithms/trie)は1文字ごとに頂点を作るため、長い共通接頭辞を持つキーでは一本道の頂点が大量に並ぶ。Patriciaトライ(基数木、圧縮トライ)は、分岐しない区間を1本の辺にまとめ、辺に文字列ラベルを持たせる。頂点数はキーの数に対して線形に収まる。なお本来のPatriciaはビット列に対する二分木を指し、IPアドレスの最長プレフィックス照合ではその形が使われる。ここで扱う文字列ラベル辺の形は基数木(圧縮トライ)と呼ばれることが多い。

## 仕組み

1. **辺ラベル**: 各辺は1文字ではなく文字列をラベルに持つ。頂点は分岐点とキー終端にだけ存在する
2. **挿入**: キーをたどり、辺ラベルと共通する接頭辞の長さを調べる。完全に一致すれば次の頂点へ進み、途中で分かれる場合は辺を共通部分で分割して新しい分岐点を作る
3. **検索**: 辺ラベルとの比較を繰り返しながら進み、キーを使い切った位置が終端マーク付きなら登録済み
4. **最長プレフィックス**: たどる途中で終端マークのある頂点を記録しておけば、最長一致キーを得られる

## 特性・トレードオフ

- **計算量**: 検索・挿入ともキー長に対して線形(各頂点で次の辺を引くコストが定数とみなせる場合)。辺ラベルの比較が定数因子になる
- **メモリ**: 頂点数はキー数に対してO(キー数)(根を含めても高々キー数の2倍程度)。長いキーでも一本道は1辺に圧縮される
- **順序走査**: 子をラベル順にたどればキーを辞書順に列挙できる
- **使いどころ**: ルーティング表の最長プレフィックス照合、文字列辞書、補完候補の列挙

## 使うときの注意

- 辺の分割処理が実装の要で、共通部分がキー末尾と一致する場合(キーが既存ラベルの接頭辞)の扱いを誤りやすい
- 削除時は、分岐が消えた頂点を再び圧縮する必要がある

## 実装例

キー[cat, car, card, care, dog]を挿入したときの頂点数(7、圧縮なしでは10)を求める形で実装する。

```python
def patricia_node_count(keys: list[str]) -> int:
    # 頂点は [終端か, {辺ラベル: 子頂点}]
    nodes = [[False, {}]]
    for key in keys:
        node = 0
        rest = key
        while True:
            if rest == "":
                nodes[node][0] = True
                break
            label = next((lb for lb in nodes[node][1]
                          if lb[0] == rest[0]), None)
            if label is None:
                nodes[node][1][rest] = len(nodes)
                nodes.append([True, {}])
                break
            child = nodes[node][1][label]
            common = 0
            while common < len(label) and common < len(rest) \
                    and label[common] == rest[common]:
                common += 1
            if common == len(label):
                node = child
                rest = rest[common:]
                continue
            # 辺を共通部分で分割する
            mid = len(nodes)
            nodes.append([common == len(rest), {label[common:]: child}])
            del nodes[node][1][label]
            nodes[node][1][label[:common]] = mid
            if common < len(rest):
                nodes[mid][1][rest[common:]] = len(nodes)
                nodes.append([True, {}])
            break
    return len(nodes)
```

```typescript
function patriciaNodeCount(keys: string[]): number {
  const finals: boolean[] = [false];
  const children: Map<string, number>[] = [new Map()];
  for (const key of keys) {
    let node = 0;
    let rest = key;
    for (;;) {
      if (rest === "") {
        finals[node] = true;
        break;
      }
      let label: string | null = null;
      for (const lb of children[node].keys()) {
        if (lb[0] === rest[0]) label = lb;
      }
      if (label === null) {
        children[node].set(rest, finals.length);
        finals.push(true);
        children.push(new Map());
        break;
      }
      const child = children[node].get(label) as number;
      let common = 0;
      while (common < label.length && common < rest.length &&
             label[common] === rest[common]) common++;
      if (common === label.length) {
        node = child;
        rest = rest.slice(common);
        continue;
      }
      // 辺を共通部分で分割する
      const mid = finals.length;
      finals.push(common === rest.length);
      children.push(new Map([[label.slice(common), child]]));
      children[node].delete(label);
      children[node].set(label.slice(0, common), mid);
      if (common < rest.length) {
        children[mid].set(rest.slice(common), finals.length);
        finals.push(true);
        children.push(new Map());
      }
      break;
    }
  }
  return finals.length;
}
```

```cpp
#include <map>
#include <string>
#include <vector>

int patriciaNodeCount(const std::vector<std::string>& keys) {
    std::vector<bool> finals = {false};
    std::vector<std::map<std::string, int>> children = {{}};
    for (const auto& key : keys) {
        int node = 0;
        std::string rest = key;
        while (true) {
            if (rest.empty()) {
                finals[node] = true;
                break;
            }
            std::string label;
            bool found = false;
            for (const auto& [lb, child] : children[node]) {
                if (lb[0] == rest[0]) {
                    label = lb;
                    found = true;
                }
            }
            if (!found) {
                children[node][rest] = (int)finals.size();
                finals.push_back(true);
                children.push_back({});
                break;
            }
            int child = children[node][label];
            size_t common = 0;
            while (common < label.size() && common < rest.size() &&
                   label[common] == rest[common]) common++;
            if (common == label.size()) {
                node = child;
                rest = rest.substr(common);
                continue;
            }
            // 辺を共通部分で分割する
            int mid = (int)finals.size();
            finals.push_back(common == rest.size());
            children.push_back({{label.substr(common), child}});
            children[node].erase(label);
            children[node][label.substr(0, common)] = mid;
            if (common < rest.size()) {
                children[mid][rest.substr(common)] = (int)finals.size();
                finals.push_back(true);
                children.push_back({});
            }
            break;
        }
    }
    return (int)finals.size();
}
```

```rust
use std::collections::BTreeMap;

fn patricia_node_count(keys: &[&str]) -> usize {
    let mut finals: Vec<bool> = vec![false];
    let mut children: Vec<BTreeMap<String, usize>> = vec![BTreeMap::new()];
    for key in keys {
        let mut node = 0;
        let mut rest = key.to_string();
        loop {
            if rest.is_empty() {
                finals[node] = true;
                break;
            }
            let label = children[node]
                .keys()
                .find(|lb| lb.as_bytes()[0] == rest.as_bytes()[0])
                .cloned();
            let label = match label {
                None => {
                    children[node].insert(rest.clone(), finals.len());
                    finals.push(true);
                    children.push(BTreeMap::new());
                    break;
                }
                Some(label) => label,
            };
            let child = children[node][&label];
            let mut common = 0;
            while common < label.len() && common < rest.len()
                && label.as_bytes()[common] == rest.as_bytes()[common]
            {
                common += 1;
            }
            if common == label.len() {
                node = child;
                rest = rest[common..].to_string();
                continue;
            }
            // 辺を共通部分で分割する
            let mid = finals.len();
            finals.push(common == rest.len());
            let mut mid_children = BTreeMap::new();
            mid_children.insert(label[common..].to_string(), child);
            children.push(mid_children);
            children[node].remove(&label);
            children[node].insert(label[..common].to_string(), mid);
            if common < rest.len() {
                children[mid].insert(rest[common..].to_string(), finals.len());
                finals.push(true);
                children.push(BTreeMap::new());
            }
            break;
        }
    }
    finals.len()
}
```

```csharp
using System.Collections.Generic;

static class PatriciaTrie
{
    public static int NodeCount(string[] keys)
    {
        var finals = new List<bool> { false };
        var children = new List<Dictionary<string, int>>
        {
            new Dictionary<string, int>(),
        };
        foreach (string key in keys)
        {
            int node = 0;
            string rest = key;
            while (true)
            {
                if (rest == "")
                {
                    finals[node] = true;
                    break;
                }
                string label = null;
                foreach (string lb in children[node].Keys)
                {
                    if (lb[0] == rest[0]) label = lb;
                }
                if (label == null)
                {
                    children[node][rest] = finals.Count;
                    finals.Add(true);
                    children.Add(new Dictionary<string, int>());
                    break;
                }
                int child = children[node][label];
                int common = 0;
                while (common < label.Length && common < rest.Length &&
                       label[common] == rest[common]) common++;
                if (common == label.Length)
                {
                    node = child;
                    rest = rest[common..];
                    continue;
                }
                // 辺を共通部分で分割する
                int mid = finals.Count;
                finals.Add(common == rest.Length);
                children.Add(new Dictionary<string, int>
                {
                    [label[common..]] = child,
                });
                children[node].Remove(label);
                children[node][label[..common]] = mid;
                if (common < rest.Length)
                {
                    children[mid][rest[common..]] = finals.Count;
                    finals.Add(true);
                    children.Add(new Dictionary<string, int>());
                }
                break;
            }
        }
        return finals.Count;
    }
}
```
