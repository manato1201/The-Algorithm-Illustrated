---
name: 回文木(Eertree / Palindromic Tree)
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(n)
summary: 文字列中に現れる相異なる回文部分文字列すべてをトライ状の木として管理し、追加のたびに新しい回文をO(1)償却で発見・登録するデータ構造。
---

## 概要

[Manacherのアルゴリズム](/algorithms/manacher)は「最も長い回文部分文字列はどこか」という**単一の答え**を線形時間で求めるアルゴリズムだった。一方で、「文字列中に現れる相異なる回文部分文字列を全て列挙したい」「それぞれの回文が何回出現するか数えたい」といった問題には、Manacherのアルゴリズムだけでは対応できない。回文木(Eertree、または Palindromic Tree)は、文字列を1文字ずつ末尾に追加していきながら、その時点までに現れた**相異なる回文部分文字列すべて**をノードとして管理するデータ構造であり、2014年にMikhail Rubinchikらによって考案された。驚くべきことに、文字列の長さ`n`に対して相異なる回文の種類数は最大でも`n`個しかないという事実(後述)に支えられ、全体の構築を線形時間で行える。

## 仕組み

回文木は2本の根を持つ特殊な木構造として実装される。

1. **2つの根ノード**: 長さ`-1`の仮想的な根(奇数長の回文の起点)と、長さ`0`の空文字列を表す根(偶数長の回文の起点)を用意する。それぞれの根から、1文字追加した回文へ向かう辺が伸びていく
2. **サフィックスリンク**: 各ノード(=ある回文)は、「自分より真に短い最長の回文サフィックス(自分自身の末尾から始まる、真部分文字列である最長の回文)」を指すサフィックスリンクを持つ。これはKMP法の失敗関数や[Aho-Corasick法](/algorithms/aho-corasick)のフェイルリンクに相当する仕組みで、新しい回文を効率よく探索するための土台になる
3. **1文字追加する処理**: 文字列の末尾に新しい文字`c`を追加するとき、「現在の文字列全体の末尾に一致する最長の回文」のサフィックスリンクを辿りながら、「その回文の両端に`c`を足すとまた回文になる」ノードを探す。見つかったら、そのノードから`c`を両側に足した新しい回文へ辺を張り(まだ存在しなければ新規ノードを作成する)、これが今回追加した文字を末尾とする最長回文サフィックスになる
4. **なぜ相異なる回文の数はO(n)個か**: 文字列に1文字を追加すると、新しく出現する回文は高々1つしか増えない(「一度の追加で2つ以上の新しい回文が同時に生まれることはない」という回文特有の性質による)。したがって長さ`n`の文字列に含まれる相異なる回文の総数は最大`n`個(+2つの仮想根)に収まり、木のノード数もO(n)で抑えられる
5. **償却計算量がO(1)である理由**: サフィックスリンクを辿る操作は一見1文字あたりO(文字列長)かかりそうに見えるが、「現在の最長回文サフィックスの長さ」がリンクを1回辿るごとに真に短くなり、かつ新規ノード作成のたびにこの長さがたかだか2増えるだけであることから、ならしてO(1)(全体でO(n))に収まることが示せる

## 特性・トレードオフ

- **計算量**: 構築全体でO(n)(アルファベットサイズを`Σ`として、各ノードの子への遷移を配列で持てばO(n)、ハッシュマップで持てばO(n)ただし定数がやや重い)。木の構築後は、各ノードに出現回数のカウンタを持たせれば「相異なる回文の総数」「各回文の出現回数」「最長回文」などをO(n)で全て求められる
- **Manacherのアルゴリズムとの違い**: [Manacherのアルゴリズム](/algorithms/manacher)は「最長の回文」という1つの値を求めることに特化しており、相異なる回文を列挙する用途には向かない。回文木は木構造としてノード数がO(n)に収まる保証があるため、「全ての相異なる回文」を明示的に列挙・カウント・追跡する問題に本質的に適している
- **オンライン性**: 文字列の末尾に1文字ずつ追加しながら構築できる(オンラインアルゴリズム)。ストリーミング的に到着する文字列に対しても、その都度回文の情報を更新できる
- **接尾辞木・接尾辞配列との違い**: [接尾辞配列](/algorithms/suffix-array)や接尾辞木は「文字列の全ての部分文字列」を扱う汎用構造だが、回文木は「回文である部分文字列」だけに特化しているため、ノード数がO(n)に収まるという強い保証を持ち、回文が絡む問題ではより単純かつ高速に動作する
- **使いどころ**: 相異なる回文部分文字列の個数を数える問題、各位置を右端とする回文の個数を数える問題、文字列を回文の並びに分割する動的計画法の高速化、バイオインフォマティクスにおけるDNA配列中のヘアピン構造(回文的な二次構造)の検出など

## 実装例

```python
class EertreeNode:
    __slots__ = ("length", "link", "children")

    def __init__(self, length: int, link: int):
        self.length = length
        self.link = link
        self.children: dict[str, int] = {}


class Eertree:
    def __init__(self):
        # ノード0: 長さ-1の仮想根(奇数長回文の起点)
        # ノード1: 長さ0の根(偶数長回文の起点)
        self.nodes = [EertreeNode(-1, 0), EertreeNode(0, 0)]
        self.s: list[str] = []
        self.last = 1  # 直前までの文字列の末尾を接尾辞とする最長回文のノード

    def _get_suffix_link(self, node_idx: int) -> int:
        n = len(self.s)
        node = self.nodes[node_idx]
        while (
            n - node.length - 2 < 0
            or self.s[n - node.length - 2] != self.s[-1]
        ):
            node_idx = node.link
            node = self.nodes[node_idx]
        return node_idx

    def add_char(self, c: str) -> bool:
        """文字cを追加する。新しい相異なる回文が生まれたらTrueを返す"""
        self.s.append(c)
        cur = self._get_suffix_link(self.last)

        if c in self.nodes[cur].children:
            self.last = self.nodes[cur].children[c]
            return False

        new_length = self.nodes[cur].length + 2
        new_idx = len(self.nodes)
        if new_length == 1:
            link = 1  # 長さ1の回文のサフィックスリンクは空文字列(ノード1)
        else:
            link_source = self._get_suffix_link(self.nodes[cur].link)
            link = self.nodes[link_source].children[c]

        self.nodes.append(EertreeNode(new_length, link))
        self.nodes[cur].children[c] = new_idx
        self.last = new_idx
        return True

    def distinct_palindrome_count(self) -> int:
        return len(self.nodes) - 2  # 2つの仮想根を除く
```

```typescript
class EertreeNode {
  length: number;
  link: number;
  children: Map<string, number> = new Map();

  constructor(length: number, link: number) {
    this.length = length;
    this.link = link;
  }
}

class Eertree {
  nodes: EertreeNode[] = [new EertreeNode(-1, 0), new EertreeNode(0, 0)];
  private s: string[] = [];
  private last = 1; // 直前までの文字列の末尾を接尾辞とする最長回文のノード

  private getSuffixLink(nodeIdx: number): number {
    const n = this.s.length;
    let node = this.nodes[nodeIdx];
    while (
      n - node.length - 2 < 0 ||
      this.s[n - node.length - 2] !== this.s[this.s.length - 1]
    ) {
      nodeIdx = node.link;
      node = this.nodes[nodeIdx];
    }
    return nodeIdx;
  }

  /** 文字cを追加する。新しい相異なる回文が生まれたらtrueを返す */
  addChar(c: string): boolean {
    this.s.push(c);
    const cur = this.getSuffixLink(this.last);

    const existing = this.nodes[cur].children.get(c);
    if (existing !== undefined) {
      this.last = existing;
      return false;
    }

    const newLength = this.nodes[cur].length + 2;
    const newIdx = this.nodes.length;
    let link: number;
    if (newLength === 1) {
      link = 1; // 長さ1の回文のサフィックスリンクは空文字列(ノード1)
    } else {
      const linkSource = this.getSuffixLink(this.nodes[cur].link);
      link = this.nodes[linkSource].children.get(c) as number;
    }

    this.nodes.push(new EertreeNode(newLength, link));
    this.nodes[cur].children.set(c, newIdx);
    this.last = newIdx;
    return true;
  }

  distinctPalindromeCount(): number {
    return this.nodes.length - 2; // 2つの仮想根を除く
  }
}
```

```cpp
#include <string>
#include <unordered_map>
#include <vector>

struct EertreeNode {
    int length;
    int link;
    std::unordered_map<char, int> children;
};

class Eertree {
public:
    Eertree()
        : nodes{{-1, 0, {}}, {0, 0, {}}}, last_(1) {}
    // ノード0: 長さ-1の仮想根(奇数長回文の起点)
    // ノード1: 長さ0の根(偶数長回文の起点)
    // last_: 直前までの文字列の末尾を接尾辞とする最長回文のノード

    // 文字cを追加する。新しい相異なる回文が生まれたらtrueを返す
    bool add_char(char c) {
        s_.push_back(c);
        int cur = get_suffix_link(last_);

        auto it = nodes[cur].children.find(c);
        if (it != nodes[cur].children.end()) {
            last_ = it->second;
            return false;
        }

        int new_length = nodes[cur].length + 2;
        int new_idx = static_cast<int>(nodes.size());
        int link;
        if (new_length == 1) {
            link = 1;  // 長さ1の回文のサフィックスリンクは空文字列(ノード1)
        } else {
            int link_source = get_suffix_link(nodes[cur].link);
            link = nodes[link_source].children[c];
        }

        nodes.push_back({new_length, link, {}});
        nodes[cur].children[c] = new_idx;
        last_ = new_idx;
        return true;
    }

    int distinct_palindrome_count() const {
        return static_cast<int>(nodes.size()) - 2;  // 2つの仮想根を除く
    }

    std::vector<EertreeNode> nodes;

private:
    int get_suffix_link(int node_idx) const {
        int n = static_cast<int>(s_.size());
        while (n - nodes[node_idx].length - 2 < 0 ||
               s_[n - nodes[node_idx].length - 2] != s_.back()) {
            node_idx = nodes[node_idx].link;
        }
        return node_idx;
    }

    std::string s_;
    int last_;
};
```

```rust
use std::collections::HashMap;

struct EertreeNode {
    length: i32,
    link: usize,
    children: HashMap<char, usize>,
}

struct Eertree {
    nodes: Vec<EertreeNode>,
    s: Vec<char>,
    last: usize, // 直前までの文字列の末尾を接尾辞とする最長回文のノード
}

impl Eertree {
    fn new() -> Self {
        Eertree {
            // ノード0: 長さ-1の仮想根(奇数長回文の起点)
            // ノード1: 長さ0の根(偶数長回文の起点)
            nodes: vec![
                EertreeNode { length: -1, link: 0, children: HashMap::new() },
                EertreeNode { length: 0, link: 0, children: HashMap::new() },
            ],
            s: Vec::new(),
            last: 1,
        }
    }

    fn get_suffix_link(&self, mut node_idx: usize) -> usize {
        let n = self.s.len() as i32;
        loop {
            let node = &self.nodes[node_idx];
            let pos = n - node.length - 2;
            if pos >= 0 && self.s[pos as usize] == *self.s.last().unwrap() {
                return node_idx;
            }
            node_idx = node.link;
        }
    }

    /// 文字cを追加する。新しい相異なる回文が生まれたらtrueを返す
    fn add_char(&mut self, c: char) -> bool {
        self.s.push(c);
        let cur = self.get_suffix_link(self.last);

        if let Some(&existing) = self.nodes[cur].children.get(&c) {
            self.last = existing;
            return false;
        }

        let new_length = self.nodes[cur].length + 2;
        let new_idx = self.nodes.len();
        let link = if new_length == 1 {
            1 // 長さ1の回文のサフィックスリンクは空文字列(ノード1)
        } else {
            let link_source = self.get_suffix_link(self.nodes[cur].link);
            self.nodes[link_source].children[&c]
        };

        self.nodes.push(EertreeNode {
            length: new_length,
            link,
            children: HashMap::new(),
        });
        self.nodes[cur].children.insert(c, new_idx);
        self.last = new_idx;
        true
    }

    fn distinct_palindrome_count(&self) -> usize {
        self.nodes.len() - 2 // 2つの仮想根を除く
    }
}
```

```csharp
using System.Collections.Generic;

class EertreeNode
{
    public int Length;
    public int Link;
    public Dictionary<char, int> Children = new();

    public EertreeNode(int length, int link)
    {
        Length = length;
        Link = link;
    }
}

class Eertree
{
    // ノード0: 長さ-1の仮想根(奇数長回文の起点)
    // ノード1: 長さ0の根(偶数長回文の起点)
    public List<EertreeNode> Nodes = new() { new(-1, 0), new(0, 0) };
    private readonly List<char> _s = new();
    private int _last = 1; // 直前までの文字列の末尾を接尾辞とする最長回文のノード

    private int GetSuffixLink(int nodeIdx)
    {
        int n = _s.Count;
        var node = Nodes[nodeIdx];
        while (n - node.Length - 2 < 0 ||
               _s[n - node.Length - 2] != _s[_s.Count - 1])
        {
            nodeIdx = node.Link;
            node = Nodes[nodeIdx];
        }
        return nodeIdx;
    }

    // 文字cを追加する。新しい相異なる回文が生まれたらtrueを返す
    public bool AddChar(char c)
    {
        _s.Add(c);
        int cur = GetSuffixLink(_last);

        if (Nodes[cur].Children.TryGetValue(c, out int existing))
        {
            _last = existing;
            return false;
        }

        int newLength = Nodes[cur].Length + 2;
        int newIdx = Nodes.Count;
        int link;
        if (newLength == 1)
        {
            link = 1; // 長さ1の回文のサフィックスリンクは空文字列(ノード1)
        }
        else
        {
            int linkSource = GetSuffixLink(Nodes[cur].Link);
            link = Nodes[linkSource].Children[c];
        }

        Nodes.Add(new EertreeNode(newLength, link));
        Nodes[cur].Children[c] = newIdx;
        _last = newIdx;
        return true;
    }

    public int DistinctPalindromeCount()
    {
        return Nodes.Count - 2; // 2つの仮想根を除く
    }
}
```
