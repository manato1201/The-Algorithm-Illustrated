---
name: 三進探索木
category: データ構造
subcategory: 木構造
complexity: 検索・挿入 期待O(キー長 + log(単語数))(ランダムな挿入順などの条件付き)
summary: 各頂点が1文字を持ち、小さい・等しい・大きいの3方向に分岐することで、トライの省メモリ性と二分探索木の扱いやすさを両立させる文字列辞書。
---

## 概要

[トライ](/algorithms/trie)は文字種の数だけ子ポインタを持ちがちでメモリを圧迫し、二分探索木は文字列全体の比較を繰り返す。三進探索木は各頂点に1文字だけを持たせ、比較結果に応じて左(小さい)・中央(等しい、次の文字へ)・右(大きい)の3方向に進むことで、両者の中間の性質を持つ。近傍検索や接頭辞検索にも応用できる。

## 仕組み

1. **頂点の意味**: 各頂点は1文字と、左・中央・右の子、単語終端マークを持つ
2. **検索**: 現在の文字と頂点の文字を比べ、小さければ左、大きければ右へ進む(文字位置はそのまま)。等しければ中央へ進んで次の文字へ移る
3. **挿入**: 検索と同じ手順でたどり、行き止まりに頂点を作る。単語の最後の文字の頂点に終端マークを付ける
4. **バランス**: 挿入順によっては左・右方向に偏るため、単語をランダム順や中央値順に入れると性能が安定する

## 特性・トレードオフ

- **メモリ**: 頂点あたり子ポインタ3つで、文字種に依存しない
- **計算量**: ランダムな挿入順など、左・右方向の分岐が偏らない条件では、期待値としてキー長+log(単語数)程度の比較で済む。最悪は挿入順に依存し、単語数に対して線形になりうる
- **応用**: 接頭辞検索、近傍(編集距離内)検索、補完候補の列挙が自然にできる
- **使いどころ**: スペルチェッカの辞書など、文字列集合に対する多様な検索が要る場面

## 使うときの注意

- 辞書順に挿入すると左・右方向の分岐が偏り、二分探索木の最悪ケースに近い劣化をすることがある
- 終端マークの確認を忘れると、登録単語の接頭辞まで「存在する」と誤判定する

## 実装例

単語[cat, car, card, dog, do]を登録し、「card」は存在し「care」は存在しないことを判定する形で実装する(空文字列の登録・検索は扱わない)。

```python
def tst_search(words: list[str], query: str) -> bool:
    # 頂点は [文字, 終端か, 左, 中央, 右]
    nodes = []

    def insert(node: int, word: str, pos: int) -> int:
        if node < 0:
            node = len(nodes)
            nodes.append([word[pos], False, -1, -1, -1])
        if word[pos] < nodes[node][0]:
            nodes[node][2] = insert(nodes[node][2], word, pos)
        elif word[pos] > nodes[node][0]:
            nodes[node][4] = insert(nodes[node][4], word, pos)
        elif pos == len(word) - 1:
            nodes[node][1] = True
        else:
            nodes[node][3] = insert(nodes[node][3], word, pos + 1)
        return node

    root = -1
    for word in words:
        root = insert(root, word, 0)
    node, pos = root, 0
    while node >= 0:
        if query[pos] < nodes[node][0]:
            node = nodes[node][2]
        elif query[pos] > nodes[node][0]:
            node = nodes[node][4]
        elif pos == len(query) - 1:
            return nodes[node][1]
        else:
            pos += 1
            node = nodes[node][3]
    return False
```

```typescript
function tstSearch(words: string[], query: string): boolean {
  type Node = { ch: string; final: boolean; left: number; mid: number; right: number };
  const nodes: Node[] = [];
  const insert = (id: number, word: string, pos: number): number => {
    if (id < 0) {
      id = nodes.length;
      nodes.push({ ch: word[pos], final: false, left: -1, mid: -1, right: -1 });
    }
    const node = nodes[id];
    if (word[pos] < node.ch) node.left = insert(node.left, word, pos);
    else if (word[pos] > node.ch) node.right = insert(node.right, word, pos);
    else if (pos === word.length - 1) node.final = true;
    else node.mid = insert(node.mid, word, pos + 1);
    return id;
  };
  let root = -1;
  for (const word of words) root = insert(root, word, 0);
  let id = root;
  let pos = 0;
  while (id >= 0) {
    const node = nodes[id];
    if (query[pos] < node.ch) id = node.left;
    else if (query[pos] > node.ch) id = node.right;
    else if (pos === query.length - 1) return node.final;
    else {
      pos++;
      id = node.mid;
    }
  }
  return false;
}
```

```cpp
#include <string>
#include <vector>

struct TstNode {
    char ch;
    bool final = false;
    int left = -1, mid = -1, right = -1;
};

static int tstInsert(std::vector<TstNode>& nodes, int id,
                     const std::string& word, int pos) {
    if (id < 0) {
        id = (int)nodes.size();
        nodes.push_back({word[pos]});
    }
    if (word[pos] < nodes[id].ch) {
        int child = tstInsert(nodes, nodes[id].left, word, pos);
        nodes[id].left = child;
    } else if (word[pos] > nodes[id].ch) {
        int child = tstInsert(nodes, nodes[id].right, word, pos);
        nodes[id].right = child;
    } else if (pos == (int)word.size() - 1) {
        nodes[id].final = true;
    } else {
        int child = tstInsert(nodes, nodes[id].mid, word, pos + 1);
        nodes[id].mid = child;
    }
    return id;
}

bool tstSearch(const std::vector<std::string>& words,
               const std::string& query) {
    std::vector<TstNode> nodes;
    int root = -1;
    for (const auto& word : words) root = tstInsert(nodes, root, word, 0);
    int id = root, pos = 0;
    while (id >= 0) {
        if (query[pos] < nodes[id].ch) id = nodes[id].left;
        else if (query[pos] > nodes[id].ch) id = nodes[id].right;
        else if (pos == (int)query.size() - 1) return nodes[id].final;
        else {
            pos++;
            id = nodes[id].mid;
        }
    }
    return false;
}
```

```rust
struct TstNode {
    ch: char,
    is_final: bool,
    left: i32,
    mid: i32,
    right: i32,
}

fn tst_insert(nodes: &mut Vec<TstNode>, id: i32, word: &[char], pos: usize) -> i32 {
    let id = if id < 0 {
        nodes.push(TstNode {
            ch: word[pos],
            is_final: false,
            left: -1,
            mid: -1,
            right: -1,
        });
        nodes.len() as i32 - 1
    } else {
        id
    };
    let idx = id as usize;
    if word[pos] < nodes[idx].ch {
        let child = tst_insert(nodes, nodes[idx].left, word, pos);
        nodes[idx].left = child;
    } else if word[pos] > nodes[idx].ch {
        let child = tst_insert(nodes, nodes[idx].right, word, pos);
        nodes[idx].right = child;
    } else if pos == word.len() - 1 {
        nodes[idx].is_final = true;
    } else {
        let child = tst_insert(nodes, nodes[idx].mid, word, pos + 1);
        nodes[idx].mid = child;
    }
    id
}

fn tst_search(words: &[&str], query: &str) -> bool {
    let mut nodes: Vec<TstNode> = Vec::new();
    let mut root = -1;
    for word in words {
        let chars: Vec<char> = word.chars().collect();
        root = tst_insert(&mut nodes, root, &chars, 0);
    }
    let query: Vec<char> = query.chars().collect();
    let mut id = root;
    let mut pos = 0;
    while id >= 0 {
        let node = &nodes[id as usize];
        if query[pos] < node.ch {
            id = node.left;
        } else if query[pos] > node.ch {
            id = node.right;
        } else if pos == query.len() - 1 {
            return node.is_final;
        } else {
            pos += 1;
            id = node.mid;
        }
    }
    false
}
```

```csharp
using System.Collections.Generic;

static class TernarySearchTree
{
    class Node
    {
        public char Ch;
        public bool Final;
        public int Left = -1, Mid = -1, Right = -1;
    }

    public static bool Search(string[] words, string query)
    {
        var nodes = new List<Node>();
        int Insert(int id, string word, int pos)
        {
            if (id < 0)
            {
                id = nodes.Count;
                nodes.Add(new Node { Ch = word[pos] });
            }
            var node = nodes[id];
            if (word[pos] < node.Ch) node.Left = Insert(node.Left, word, pos);
            else if (word[pos] > node.Ch) node.Right = Insert(node.Right, word, pos);
            else if (pos == word.Length - 1) node.Final = true;
            else node.Mid = Insert(node.Mid, word, pos + 1);
            return id;
        }
        int root = -1;
        foreach (string word in words) root = Insert(root, word, 0);
        int id = root, pos = 0;
        while (id >= 0)
        {
            var node = nodes[id];
            if (query[pos] < node.Ch) id = node.Left;
            else if (query[pos] > node.Ch) id = node.Right;
            else if (pos == query.Length - 1) return node.Final;
            else
            {
                pos++;
                id = node.Mid;
            }
        }
        return false;
    }
}
```
