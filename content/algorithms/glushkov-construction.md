---
name: Glushkov構成法(位置オートマトン)
category: コンパイラ・構文解析
subcategory: 字句解析
complexity: O(m^2)(mは正規表現中の文字出現数。線形時間に近づける改良版アルゴリズムも存在する)
summary: 正規表現の各文字の出現位置に番号を振り、ε遷移を一切含まない位置オートマトンを構文木のNullable・First・Last・Follow集合から直接構築する字句解析の基礎技法。
---

## 概要

[トンプソン構成法](/algorithms/thompson-construction)は正規表現を「連接・選択・繰り返し」に分解し、各演算に対応する小さなNFA断片をε遷移で繋ぎ合わせることでNFA全体を組み立てる。この方法は実装がシンプルな反面、生成されるNFAにはε遷移でしか使われない中継用の状態が数多く残る。Glushkov構成法(1961年、McNaughton-Yamada構成法とも呼ばれ1960年に独立に発表されている)は、これとは異なるアプローチを取る——正規表現に現れる文字の**出現1つ1つに一意な位置番号**を振り(同じ文字が複数回現れても別々の位置として区別する)、「ある位置の直後にどの位置が来うるか」という関係を構文木から直接計算することで、**ε遷移を一切含まない**非決定性オートマトン(位置オートマトン)をいきなり組み立てる。状態数が「文字出現数+1」ちょうどに一致するという性質があり、[部分集合構成法](/algorithms/subset-construction)でDFA化する前段階として、トンプソン構成法より小さな初期状態数から出発できる。

## 仕組み

1. 正規表現の構文木を作り、各葉(文字の出現1つ1つ)に`1, 2, 3, ...`という一意な位置番号を振る。例えば`(a|b)*a`なら、最初の`a`、`b`、末尾の`a`にそれぞれ異なる位置番号がつく(同じ文字`a`でも出現ごとに区別される)
2. 構文木の各部分式について、次の3つの集合を再帰的に計算する
   - **Nullable**: その部分式が空文字列にマッチしうるか(真偽値)
   - **First**: その部分式にマッチする文字列の先頭になりうる位置の集合
   - **Last**: その部分式にマッチする文字列の末尾になりうる位置の集合
3. **Follow(p)**(位置`p`の直後に来うる位置の集合)を構文木全体から計算する。連接`AB`では、`Last(A)`に含まれる各位置の`Follow`に`First(B)`を加える。繰り返し`A*`では、`Last(A)`に含まれる各位置の`Follow`に`First(A)`自身を加える(ループして自分自身の先頭に戻ってこられることを表す)
4. 位置オートマトンの状態は「開始状態0(擬似的な初期位置)」と「正規表現内の各位置」からなる。遷移は`Follow`集合そのものから機械的に作れる——開始状態0から`First(全体)`に含まれる各位置`p`へ、`p`が表す文字を読んで遷移する辺を引き、各位置`p`から`Follow(p)`に含まれる各位置`q`へ、`q`が表す文字を読んで遷移する辺を引く
5. `Last(全体)`に含まれる位置を受理状態とし、正規表現全体が空文字列にマッチしうる(`Nullable(全体)`が真)なら開始状態0自身も受理状態に加える
6. この手続きはε遷移を一度も作らないため、得られる位置オートマトンの状態数は常に「正規表現中の文字出現数`m` + 1」ちょうどになる

## 特性・トレードオフ

- **状態数の性質**: 文字出現数が`m`個の正規表現に対し、位置オートマトンの状態数は常に`m + 1`個ちょうどになる。[トンプソン構成法](/algorithms/thompson-construction)はおよそ`2m`個前後の状態を生成し、その多くがε遷移専用の中継点であるのと対照的に、Glushkov構成法は無駄のない最小限の状態数から出発できる
- **計算量**: `Follow`集合の素朴な計算(各位置ペアの関係を愚直に調べる方法)は`O(m^2)`だが、構文木を定数回走査するだけで`Follow`集合を計算できる改良アルゴリズム(Brüggemann-Klein、Ponty et al.など)を使えば、線形に近い計算量まで改善できる
- **[トンプソン構成法](/algorithms/thompson-construction)との違い**: トンプソン構成法は正規表現の演算子ごとに小さなNFA断片を再帰的に組み立ててε遷移で接続するため実装が直感的だが、後続の処理(文字列判定やDFA化)の前にε閉包の計算が必要になる。Glushkov構成法は最初から遷移だけのNFAを直接組み立てるため、ε閉包の計算を省略できる代わりに、Nullable・First・Last・Followという4種の集合を構文木全体から計算する前処理が必要になる——両者は「どこで計算コストを払うか」が異なる、等価な言語を認識する2つの構成法である
- **使いどころ**: 正規表現エンジンやXMLスキーマ(DTD、XML Schemaの内容モデル)の検証、状態数を抑えたNFAをそのまま使いたい字句解析器生成、形式言語理論におけるオートマトン構成法の比較研究の基礎。生成された位置オートマトンは、[部分集合構成法](/algorithms/subset-construction)でDFA化し、[DFA最小化](/algorithms/dfa-minimization)で状態数をさらに減らしてから実行されるのが一般的

## 実装例

連接・選択(`|`)・繰り返し(`*`)・括弧のみをサポートする正規表現から、構文木のNullable/First/Last/Follow集合を計算して位置オートマトンを構築し、文字列がマッチするかを判定する。

```python
from dataclasses import dataclass
from typing import Union as TUnion


@dataclass
class Leaf:
    char: str
    pos: int


@dataclass
class Concat:
    left: "Node"
    right: "Node"


@dataclass
class Alt:
    left: "Node"
    right: "Node"


@dataclass
class Star:
    inner: "Node"


Node = TUnion[Leaf, Concat, Alt, Star]


class RegexParser:
    """expr := term ('|' term)* / term := factor+ / factor := atom '*'? / atom := char | '(' expr ')'"""

    def __init__(self, pattern: str):
        self.pattern = pattern
        self.pos = 0
        self.next_position = 1  # 位置番号は1から始める(0は開始状態用に予約する)

    def peek(self):
        return self.pattern[self.pos] if self.pos < len(self.pattern) else None

    def parse(self) -> Node:
        return self.expr()

    def expr(self) -> Node:
        left = self.term()
        while self.peek() == "|":
            self.pos += 1
            left = Alt(left, self.term())
        return left

    def term(self) -> Node:
        left = self.factor()
        while self.peek() is not None and self.peek() not in ("|", ")"):
            left = Concat(left, self.factor())
        return left

    def factor(self) -> Node:
        atom = self.atom()
        while self.peek() == "*":
            self.pos += 1
            atom = Star(atom)
        return atom

    def atom(self) -> Node:
        if self.peek() == "(":
            self.pos += 1
            e = self.expr()
            self.pos += 1  # ')'
            return e
        ch = self.pattern[self.pos]
        self.pos += 1
        leaf = Leaf(ch, self.next_position)
        self.next_position += 1
        return leaf


def nullable(node: Node) -> bool:
    if isinstance(node, Leaf):
        return False
    if isinstance(node, Concat):
        return nullable(node.left) and nullable(node.right)
    if isinstance(node, Alt):
        return nullable(node.left) or nullable(node.right)
    return True  # Star


def first(node: Node) -> set[int]:
    if isinstance(node, Leaf):
        return {node.pos}
    if isinstance(node, Concat):
        return first(node.left) | (first(node.right) if nullable(node.left) else set())
    if isinstance(node, Alt):
        return first(node.left) | first(node.right)
    return first(node.inner)  # Star


def last(node: Node) -> set[int]:
    if isinstance(node, Leaf):
        return {node.pos}
    if isinstance(node, Concat):
        return last(node.right) | (last(node.left) if nullable(node.right) else set())
    if isinstance(node, Alt):
        return last(node.left) | last(node.right)
    return last(node.inner)  # Star


def compute_follow(node: Node, follow: dict[int, set[int]]) -> None:
    """構文木を再帰的に辿り、連接と繰り返しに対応するFollow集合を書き込む"""
    if isinstance(node, Concat):
        for p in last(node.left):
            follow.setdefault(p, set()).update(first(node.right))
        compute_follow(node.left, follow)
        compute_follow(node.right, follow)
    elif isinstance(node, Alt):
        compute_follow(node.left, follow)
        compute_follow(node.right, follow)
    elif isinstance(node, Star):
        for p in last(node.inner):
            follow.setdefault(p, set()).update(first(node.inner))
        compute_follow(node.inner, follow)


def collect_positions(node: Node, chars: dict[int, str]) -> None:
    if isinstance(node, Leaf):
        chars[node.pos] = node.char
    elif isinstance(node, (Concat, Alt)):
        collect_positions(node.left, chars)
        collect_positions(node.right, chars)
    elif isinstance(node, Star):
        collect_positions(node.inner, chars)


def build_position_automaton(pattern: str):
    """正規表現から位置オートマトン(状態数 = 文字出現数+1)を構築する"""
    root = RegexParser(pattern).parse()
    chars: dict[int, str] = {}
    collect_positions(root, chars)
    follow: dict[int, set[int]] = {p: set() for p in chars}
    compute_follow(root, follow)

    transitions: dict[tuple[int, str], set[int]] = {}
    for p in first(root):
        transitions.setdefault((0, chars[p]), set()).add(p)
    for p, targets in follow.items():
        for q in targets:
            transitions.setdefault((p, chars[q]), set()).add(q)

    accept = set(last(root))
    if nullable(root):
        accept.add(0)
    return transitions, accept


def matches(pattern: str, text: str) -> bool:
    transitions, accept = build_position_automaton(pattern)
    current = {0}
    for ch in text:
        nxt: set[int] = set()
        for s in current:
            nxt |= transitions.get((s, ch), set())
        current = nxt
        if not current:
            return False
    return bool(current & accept)
```

```typescript
type Node =
  | { kind: "leaf"; char: string; pos: number }
  | { kind: "concat"; left: Node; right: Node }
  | { kind: "alt"; left: Node; right: Node }
  | { kind: "star"; inner: Node };

// expr := term ('|' term)* / term := factor+ / factor := atom '*'? / atom := char | '(' expr ')'
class RegexParser {
  pos = 0;
  nextPosition = 1; // 位置番号は1から始める(0は開始状態用に予約する)
  constructor(private pattern: string) {}

  peek(): string | undefined {
    return this.pattern[this.pos];
  }

  parse(): Node {
    return this.expr();
  }

  private expr(): Node {
    let left = this.term();
    while (this.peek() === "|") {
      this.pos++;
      left = { kind: "alt", left, right: this.term() };
    }
    return left;
  }

  private term(): Node {
    let left = this.factor();
    while (this.peek() !== undefined && this.peek() !== "|" && this.peek() !== ")") {
      left = { kind: "concat", left, right: this.factor() };
    }
    return left;
  }

  private factor(): Node {
    let atom = this.atom();
    while (this.peek() === "*") {
      this.pos++;
      atom = { kind: "star", inner: atom };
    }
    return atom;
  }

  private atom(): Node {
    if (this.peek() === "(") {
      this.pos++;
      const e = this.expr();
      this.pos++; // ')'
      return e;
    }
    const ch = this.pattern[this.pos];
    this.pos++;
    return { kind: "leaf", char: ch, pos: this.nextPosition++ };
  }
}

function nullable(node: Node): boolean {
  switch (node.kind) {
    case "leaf": return false;
    case "concat": return nullable(node.left) && nullable(node.right);
    case "alt": return nullable(node.left) || nullable(node.right);
    case "star": return true;
  }
}

function first(node: Node): Set<number> {
  switch (node.kind) {
    case "leaf": return new Set([node.pos]);
    case "concat": {
      const result = first(node.left);
      if (nullable(node.left)) for (const p of first(node.right)) result.add(p);
      return result;
    }
    case "alt": {
      const result = first(node.left);
      for (const p of first(node.right)) result.add(p);
      return result;
    }
    case "star": return first(node.inner);
  }
}

function last(node: Node): Set<number> {
  switch (node.kind) {
    case "leaf": return new Set([node.pos]);
    case "concat": {
      const result = last(node.right);
      if (nullable(node.right)) for (const p of last(node.left)) result.add(p);
      return result;
    }
    case "alt": {
      const result = last(node.left);
      for (const p of last(node.right)) result.add(p);
      return result;
    }
    case "star": return last(node.inner);
  }
}

// 構文木を再帰的に辿り、連接と繰り返しに対応するFollow集合を書き込む
function computeFollow(node: Node, follow: Map<number, Set<number>>): void {
  if (node.kind === "concat") {
    for (const p of last(node.left)) {
      const set = follow.get(p) ?? new Set<number>();
      for (const q of first(node.right)) set.add(q);
      follow.set(p, set);
    }
    computeFollow(node.left, follow);
    computeFollow(node.right, follow);
  } else if (node.kind === "alt") {
    computeFollow(node.left, follow);
    computeFollow(node.right, follow);
  } else if (node.kind === "star") {
    for (const p of last(node.inner)) {
      const set = follow.get(p) ?? new Set<number>();
      for (const q of first(node.inner)) set.add(q);
      follow.set(p, set);
    }
    computeFollow(node.inner, follow);
  }
}

function collectPositions(node: Node, chars: Map<number, string>): void {
  if (node.kind === "leaf") {
    chars.set(node.pos, node.char);
  } else if (node.kind === "concat" || node.kind === "alt") {
    collectPositions(node.left, chars);
    collectPositions(node.right, chars);
  } else {
    collectPositions(node.inner, chars);
  }
}

interface PositionAutomaton {
  transitions: Map<string, Set<number>>; // `${pos}:${char}` -> 遷移先の位置集合
  accept: Set<number>;
}

// 正規表現から位置オートマトン(状態数 = 文字出現数+1)を構築する
function buildPositionAutomaton(pattern: string): PositionAutomaton {
  const root = new RegexParser(pattern).parse();
  const chars = new Map<number, string>();
  collectPositions(root, chars);
  const follow = new Map<number, Set<number>>();
  for (const p of chars.keys()) follow.set(p, new Set());
  computeFollow(root, follow);

  const transitions = new Map<string, Set<number>>();
  const addEdge = (from: number, ch: string, to: number) => {
    const key = `${from}:${ch}`;
    if (!transitions.has(key)) transitions.set(key, new Set());
    transitions.get(key)!.add(to);
  };
  for (const p of first(root)) addEdge(0, chars.get(p)!, p);
  for (const [p, targets] of follow) {
    for (const q of targets) addEdge(p, chars.get(q)!, q);
  }

  const accept = last(root);
  if (nullable(root)) accept.add(0);
  return { transitions, accept };
}

function matches(pattern: string, text: string): boolean {
  const { transitions, accept } = buildPositionAutomaton(pattern);
  let current = new Set<number>([0]);
  for (const ch of text) {
    const next = new Set<number>();
    for (const s of current) {
      const targets = transitions.get(`${s}:${ch}`);
      if (targets) for (const t of targets) next.add(t);
    }
    current = next;
    if (current.size === 0) return false;
  }
  return [...current].some((s) => accept.has(s));
}
```

```cpp
#include <map>
#include <memory>
#include <set>
#include <string>
#include <utility>
// 連接・選択(|)・繰り返し(*)・括弧のみの正規表現の構文木(Starはleftが内側)
struct Node {
    enum Kind { Leaf, Concat, Alt, Star } kind;
    char ch = 0; int pos = 0;  // Leafの文字と位置番号(1から。0は開始状態用)
    std::shared_ptr<Node> left, right;
    explicit Node(Kind k) : kind(k) {}
};
using NodePtr = std::shared_ptr<Node>;
static NodePtr makeNode(Node::Kind k, NodePtr l, NodePtr r = nullptr) {
    auto n = std::make_shared<Node>(k); n->left = l; n->right = r; return n;
}
// expr := term ('|' term)* / term := factor+ / factor := atom '*'? / atom := char | '(' expr ')'
struct RegexParser {
    std::string pattern; size_t index = 0; int nextPosition = 1;
    std::map<int, char> chars;  // 位置番号 -> 文字
    explicit RegexParser(std::string p) : pattern(std::move(p)) {}
    int peek() const { return index < pattern.size() ? pattern[index] : -1; }
    NodePtr parse() { return expr(); }
    NodePtr expr() {
        auto left = term();
        while (peek() == '|') { index++; left = makeNode(Node::Alt, left, term()); }
        return left;
    }
    NodePtr term() {
        auto left = factor();
        while (peek() != -1 && peek() != '|' && peek() != ')')
            left = makeNode(Node::Concat, left, factor());
        return left;
    }
    NodePtr factor() {
        auto a = atom();
        while (peek() == '*') { index++; a = makeNode(Node::Star, a); }
        return a;
    }
    NodePtr atom() {
        if (peek() == '(') { index++; auto e = expr(); index++; return e; }  // ')'
        auto leaf = std::make_shared<Node>(Node::Leaf);
        leaf->ch = pattern[index++]; leaf->pos = nextPosition++;
        chars[leaf->pos] = leaf->ch;
        return leaf;
    }
};
bool nullable(const NodePtr& n) {
    switch (n->kind) {
        case Node::Leaf: return false;
        case Node::Concat: return nullable(n->left) && nullable(n->right);
        case Node::Alt: return nullable(n->left) || nullable(n->right);
        default: return true;  // Star
    }
}
std::set<int> firstSet(const NodePtr& n) {
    if (n->kind == Node::Leaf) return {n->pos};
    if (n->kind == Node::Star) return firstSet(n->left);
    auto result = firstSet(n->left);
    if (n->kind == Node::Alt || nullable(n->left))
        for (int p : firstSet(n->right)) result.insert(p);
    return result;
}
std::set<int> lastSet(const NodePtr& n) {
    if (n->kind == Node::Leaf) return {n->pos};
    if (n->kind == Node::Star) return lastSet(n->left);
    auto result = lastSet(n->right);
    if (n->kind == Node::Alt || nullable(n->right))
        for (int p : lastSet(n->left)) result.insert(p);
    return result;
}
// 構文木を辿り、連接と繰り返しに対応するFollow集合を書き込む
void computeFollow(const NodePtr& n, std::map<int, std::set<int>>& follow) {
    if (n->kind == Node::Concat) {
        for (int p : lastSet(n->left))
            for (int q : firstSet(n->right)) follow[p].insert(q);
        computeFollow(n->left, follow); computeFollow(n->right, follow);
    } else if (n->kind == Node::Alt) {
        computeFollow(n->left, follow); computeFollow(n->right, follow);
    } else if (n->kind == Node::Star) {
        for (int p : lastSet(n->left))
            for (int q : firstSet(n->left)) follow[p].insert(q);
        computeFollow(n->left, follow);
    }
}
using Transitions = std::map<std::pair<int, char>, std::set<int>>;
// 正規表現から位置オートマトン(状態数 = 文字出現数+1)を構築する
std::pair<Transitions, std::set<int>> buildPositionAutomaton(const std::string& pattern) {
    RegexParser parser(pattern);
    auto root = parser.parse();
    auto& chars = parser.chars;
    std::map<int, std::set<int>> follow;
    for (const auto& [p, ch] : chars) follow[p] = {};
    computeFollow(root, follow);
    Transitions transitions;
    for (int p : firstSet(root)) transitions[{0, chars[p]}].insert(p);
    for (const auto& [p, targets] : follow)
        for (int q : targets) transitions[{p, chars[q]}].insert(q);
    auto accept = lastSet(root);
    if (nullable(root)) accept.insert(0);
    return {transitions, accept};
}
bool matches(const std::string& pattern, const std::string& text) {
    auto [transitions, accept] = buildPositionAutomaton(pattern);
    std::set<int> current = {0};
    for (char ch : text) {
        std::set<int> next;
        for (int s : current) {
            auto it = transitions.find({s, ch});
            if (it != transitions.end()) next.insert(it->second.begin(), it->second.end());
        }
        current = next;
        if (current.empty()) return false;
    }
    for (int s : current) if (accept.count(s)) return true;
    return false;
}
```

```rust
use std::collections::{BTreeMap, BTreeSet, HashMap};
// 連接・選択(|)・繰り返し(*)・括弧のみの正規表現の構文木
enum Node {
    Leaf { pos: usize },
    Concat(Box<Node>, Box<Node>), Alt(Box<Node>, Box<Node>), Star(Box<Node>),
}
// expr := term ('|' term)* / term := factor+ / factor := atom '*'? / atom := char | '(' expr ')'
struct RegexParser { chars: Vec<char>, index: usize,
    next_position: usize, // 位置番号は1から始める(0は開始状態用に予約する)
    positions: HashMap<usize, char>, // 位置番号 -> 文字
}
impl RegexParser {
    fn new(pattern: &str) -> Self {
        RegexParser { chars: pattern.chars().collect(), index: 0, next_position: 1,
                      positions: HashMap::new() }
    }
    fn peek(&self) -> Option<char> { self.chars.get(self.index).copied() }
    fn parse(&mut self) -> Node { self.expr() }
    fn expr(&mut self) -> Node {
        let mut left = self.term();
        while self.peek() == Some('|') { self.index += 1;
            left = Node::Alt(Box::new(left), Box::new(self.term())); }
        left
    }
    fn term(&mut self) -> Node {
        let mut left = self.factor();
        while matches!(self.peek(), Some(c) if c != '|' && c != ')') {
            left = Node::Concat(Box::new(left), Box::new(self.factor()));
        }
        left
    }
    fn factor(&mut self) -> Node {
        let mut atom = self.atom();
        while self.peek() == Some('*') { self.index += 1;
            atom = Node::Star(Box::new(atom)); }
        atom
    }
    fn atom(&mut self) -> Node {
        if self.peek() == Some('(') {
            self.index += 1; let e = self.expr(); self.index += 1; return e; // ')'
        }
        let ch = self.chars[self.index]; self.index += 1;
        let pos = self.next_position; self.next_position += 1;
        self.positions.insert(pos, ch);
        Node::Leaf { pos }
    }
}
fn nullable(node: &Node) -> bool {
    match node {
        Node::Leaf { .. } => false, Node::Concat(l, r) => nullable(l) && nullable(r),
        Node::Alt(l, r) => nullable(l) || nullable(r), Node::Star(_) => true,
    }
}
fn first(node: &Node) -> BTreeSet<usize> {
    match node {
        Node::Leaf { pos } => [*pos].into_iter().collect(),
        Node::Concat(l, r) => {
            let mut result = first(l);
            if nullable(l) { result.extend(first(r)); } result
        }
        Node::Alt(l, r) => first(l).union(&first(r)).copied().collect(),
        Node::Star(inner) => first(inner),
    }
}
fn last(node: &Node) -> BTreeSet<usize> {
    match node {
        Node::Leaf { pos } => [*pos].into_iter().collect(),
        Node::Concat(l, r) => {
            let mut result = last(r);
            if nullable(r) { result.extend(last(l)); } result
        }
        Node::Alt(l, r) => last(l).union(&last(r)).copied().collect(), Node::Star(inner) => last(inner),
    }
}
// 構文木を辿り、連接と繰り返しに対応するFollow集合を書き込む
fn compute_follow(node: &Node, follow: &mut HashMap<usize, BTreeSet<usize>>) {
    match node {
        Node::Concat(l, r) => {
            for p in last(l) { follow.entry(p).or_default().extend(first(r)); }
            compute_follow(l, follow); compute_follow(r, follow);
        }
        Node::Alt(l, r) => { compute_follow(l, follow); compute_follow(r, follow); }
        Node::Star(inner) => {
            for p in last(inner) { follow.entry(p).or_default().extend(first(inner)); }
            compute_follow(inner, follow);
        }
        Node::Leaf { .. } => {}
    }
}
type Transitions = BTreeMap<(usize, char), BTreeSet<usize>>; // (状態,文字)->遷移先
// 正規表現から位置オートマトン(状態数 = 文字出現数+1)を構築する
fn build_position_automaton(pattern: &str) -> (Transitions, BTreeSet<usize>) {
    let mut parser = RegexParser::new(pattern);
    let root = parser.parse();
    let chars = &parser.positions;
    let mut follow: HashMap<usize, BTreeSet<usize>> =
        chars.keys().map(|p| (*p, BTreeSet::new())).collect();
    compute_follow(&root, &mut follow);
    let mut transitions = Transitions::new();
    for p in first(&root) { transitions.entry((0, chars[&p])).or_default().insert(p); }
    for (p, targets) in &follow {
        for q in targets { transitions.entry((*p, chars[q])).or_default().insert(*q); }
    }
    let mut accept = last(&root);
    if nullable(&root) { accept.insert(0); } // 空文字列も受理
    (transitions, accept)
}
fn matches(pattern: &str, text: &str) -> bool {
    let (transitions, accept) = build_position_automaton(pattern);
    let mut current: BTreeSet<usize> = [0].into_iter().collect();
    for ch in text.chars() {
        let mut next = BTreeSet::new();
        for s in &current {
            if let Some(targets) = transitions.get(&(*s, ch)) { next.extend(targets); }
        }
        current = next;
        if current.is_empty() { return false; } // 遷移先が無ければ不一致
    }
    current.iter().any(|s| accept.contains(s))
}
```

```csharp
using System.Collections.Generic;
// 連接・選択(|)・繰り返し(*)・括弧のみの正規表現の構文木
abstract record Node;
record Leaf(char Char, int Pos) : Node; record Concat(Node Left, Node Right) : Node;
record Alt(Node Left, Node Right) : Node; record Star(Node Inner) : Node;
// expr := term ('|' term)* / term := factor+ / factor := atom '*'? / atom := char | '(' expr ')'
class RegexParser {
    private readonly string _pattern; private int _index, _nextPosition = 1;
    // 位置番号は1から(0は開始状態用)。Charsは位置番号 -> 文字
    public Dictionary<int, char> Chars { get; } = new();
    public RegexParser(string pattern) => _pattern = pattern;
    private char? Peek => _index < _pattern.Length ? _pattern[_index] : null;
    public Node Parse() => Expr();
    private Node Expr() {
        var left = Term();
        while (Peek == '|') { _index++; left = new Alt(left, Term()); }
        return left; }
    private Node Term() {
        var left = Factor();
        while (Peek is char c && c != '|' && c != ')') left = new Concat(left, Factor());
        return left; }
    private Node Factor() {
        var atom = Atom();
        while (Peek == '*') { _index++; atom = new Star(atom); }
        return atom; }
    private Node Atom() {
        if (Peek == '(') { _index++; var e = Expr(); _index++; return e; } // ')'
        var leaf = new Leaf(_pattern[_index++], _nextPosition++);
        Chars[leaf.Pos] = leaf.Char;
        return leaf; } }
static class Glushkov {
    public static bool Nullable(Node node) => node switch {
        Leaf => false,
        Concat c => Nullable(c.Left) && Nullable(c.Right),
        Alt a => Nullable(a.Left) || Nullable(a.Right),
        _ => true, // Star
    };
    public static HashSet<int> First(Node node) => node switch {
        Leaf leaf => new HashSet<int> { leaf.Pos },
        Star star => First(star.Inner),
        Concat c => Union(First(c.Left), Nullable(c.Left) ? First(c.Right) : null),
        Alt a => Union(First(a.Left), First(a.Right)),
        _ => new HashSet<int>(), };
    public static HashSet<int> Last(Node node) => node switch {
        Leaf leaf => new HashSet<int> { leaf.Pos },
        Star star => Last(star.Inner),
        Concat c => Union(Last(c.Right), Nullable(c.Right) ? Last(c.Left) : null),
        Alt a => Union(Last(a.Left), Last(a.Right)),
        _ => new HashSet<int>(), };
    private static HashSet<int> Union(HashSet<int> a, HashSet<int>? b)
    { if (b is not null) a.UnionWith(b); return a; }
    // 構文木を辿り、連接と繰り返しに対応するFollow集合を書き込む
    static void ComputeFollow(Node node, Dictionary<int, HashSet<int>> follow) {
        switch (node) {
            case Concat c:
                foreach (var p in Last(c.Left)) follow[p].UnionWith(First(c.Right));
                ComputeFollow(c.Left, follow); ComputeFollow(c.Right, follow); break;
            case Alt a:
                ComputeFollow(a.Left, follow); ComputeFollow(a.Right, follow); break;
            case Star s:
                foreach (var p in Last(s.Inner)) follow[p].UnionWith(First(s.Inner));
                ComputeFollow(s.Inner, follow); break; } }
    // 正規表現から位置オートマトン(状態数 = 文字出現数+1)を構築する
    public static (Dictionary<(int, char), HashSet<int>>, HashSet<int>)
        BuildPositionAutomaton(string pattern) {
        var parser = new RegexParser(pattern);
        var root = parser.Parse();
        var chars = parser.Chars;
        var follow = new Dictionary<int, HashSet<int>>();
        foreach (var p in chars.Keys) follow[p] = new HashSet<int>();
        ComputeFollow(root, follow);
        var transitions = new Dictionary<(int, char), HashSet<int>>();
        void AddEdge(int from, char ch, int to) {
            if (!transitions.TryGetValue((from, ch), out var set))
                transitions[(from, ch)] = set = new HashSet<int>();
            set.Add(to); }
        foreach (var p in First(root)) AddEdge(0, chars[p], p);
        foreach (var (p, targets) in follow)
            foreach (var q in targets) AddEdge(p, chars[q], q);
        var accept = Last(root);
        if (Nullable(root)) accept.Add(0); // 空文字列も受理
        return (transitions, accept); }
    public static bool Matches(string pattern, string text) {
        var (transitions, accept) = BuildPositionAutomaton(pattern);
        var current = new HashSet<int> { 0 };
        foreach (var ch in text) {
            var next = new HashSet<int>();
            foreach (var s in current)
                if (transitions.TryGetValue((s, ch), out var targets)) next.UnionWith(targets);
            current = next;
            if (current.Count == 0) return false; }
        return current.Overlaps(accept); } }
```
