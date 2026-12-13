---
name: アーク・スタンダード法による遷移依存構文解析
category: 自然言語処理
subcategory: 系列ラベリング・構文解析
complexity: O(n)(n単語の文、貪欲な1パス解析)
summary: スタックとバッファ、shift/left-arc/right-arcの3種類の遷移動作を使い、文を左から右へ1回走査するだけで単語間の依存関係(誰が誰を修飾するか)を組み立てる、効率重視の依存構文解析手法。
---

## 概要

依存構文解析は、文中の各単語が別のどの単語に「係る」かという二項関係(依存関係)の木構造を求めるタスクである。[CKY法](/algorithms/cky-algorithm)に代表されるチャートベースの句構造解析は、文のあらゆる部分区間の組み合わせを動的計画法で網羅的に検討するため`O(n³)`の計算量がかかるが、遷移依存構文解析(transition-based dependency parsing)はまったく異なるアプローチを取る。「スタック」と「未処理の単語を並べたバッファ」という2つのデータ構造を用意し、shift(バッファから単語を読み込む)・left-arc(依存関係を張る)・right-arcという3種類の局所的な遷移動作を、分類器(古典的にはSVMやパーセプトロン、現代的にはニューラルネットワーク)で逐次選択しながら、文を左から右へたった1パスで解析していく。Nivreらによって2000年代に整備されたこのアーク・スタンダード(arc-standard)方式は、構文解析を「木構造の探索問題」から「毎ステップどの遷移を選ぶかという分類問題」へと転換した点が革新的で、線形時間で動作する実用性の高さから、依存構文解析の実装で広く採用されている。

## 仕組み

1. 文の全単語をバッファ(未処理の単語列)に置き、スタックには特別な根(ROOT)ノードだけを積んだ状態から解析を始める
2. 各ステップで、現在のスタックの上位2要素とバッファの先頭要素という局所的な特徴量を見て、3種類の遷移動作のうちどれを実行するかを分類器が選ぶ:
   - **shift**: バッファの先頭の単語をスタックに積む(まだ依存関係を決められない場合)
   - **left-arc**: スタックの上位2つの単語`s2, s1`について、`s1`が`s2`の親であるという依存関係(矢印`s1 → s2`)を張り、`s2`をスタックから取り除く
   - **right-arc**: 逆に`s2`が`s1`の親であるという依存関係(矢印`s2 → s1`)を張り、`s1`をスタックから取り除く
3. left-arc/right-arcを実行するたびに1つの依存関係(アーク)が構文木に追加され、対応する単語がスタックから取り除かれる——このため文全体では単語数`n`に対してちょうど`n`回のshiftと`n`回のarc操作(合計`2n`回程度)で解析が完了し、`O(n)`の線形時間で終わる
4. バッファが空になり、スタックにROOTだけが残った時点で解析終了。その時点までに張られたアークの集合が、文全体の依存構文木となる
5. 訓練時は、正解の依存構文木が与えられた訓練データから「その木を再現するには各ステップでどの遷移を選ぶべきだったか」を逆算した遷移列(oracle)を作り、その遷移列を教師データとして分類器を学習させる

## 特性・トレードオフ

- **計算量**: 各ステップの遷移選択がスタック・バッファの局所的な情報だけで`O(1)`(分類器の推論コストを除く)に決まり、文全体でも遷移回数が単語数`n`に線形なため、解析全体が`O(n)`で完了する。これは`O(n³ × 文法規則数)`かかる[CKY法](/algorithms/cky-algorithm)のようなチャートベース手法と比べて圧倒的に高速で、大規模コーパスの解析やリアルタイム処理に向く
- **貪欲な決定の誤り伝播**: 各ステップで最も確からしい遷移を貪欲に選び、後戻りをしないため、序盤の誤った選択が後続のすべての解析結果に影響を及ぼす(誤り伝播)。ビームサーチで複数の遷移列候補を並行して保持し、最終的に最も良いものを選ぶことでこの弱点をある程度緩和できる
- **CKY法との根本的なアプローチの違い**: [CKY法](/algorithms/cky-algorithm)は「あらゆる部分区間の可能な構造を動的計画法で網羅的に検討し、最終的に最良の構造を選ぶ」というボトムアップの網羅的探索であるのに対し、遷移依存構文解析は「毎ステップ局所的な特徴から次の一手を分類器に決めさせ、後戻りしない」という貪欲な逐次決定である。前者は句構造(構成素)を、後者は依存構造(単語間の二項関係)を求めるという解析対象の違いもある
- **使いどころ**: 高速性が求められる大規模テキスト処理パイプライン(spaCyなど実用的な自然言語処理ライブラリの依存構文解析器の多くがこの方式)、語順の比較的自由な言語(日本語など)の構文解析、[条件付き確率場(CRF)](/algorithms/conditional-random-field)などと組み合わせた品詞タグ付け後の後段処理

## 実装例

```python
from dataclasses import dataclass, field


@dataclass
class ParserState:
    stack: list[int]  # 単語のインデックス(0はROOT)
    buffer: list[int]
    arcs: list[tuple[int, int]] = field(default_factory=list)  # (head, dependent)


def shift(state: ParserState) -> None:
    state.stack.append(state.buffer.pop(0))


def left_arc(state: ParserState) -> None:
    dependent = state.stack.pop(-2)  # s2が子になる
    head = state.stack[-1]
    state.arcs.append((head, dependent))


def right_arc(state: ParserState) -> None:
    dependent = state.stack.pop()  # s1が子になる
    head = state.stack[-1]
    state.arcs.append((head, dependent))


def can_left_arc(state: ParserState) -> bool:
    # ROOT(index 0)は子になれない
    return len(state.stack) >= 2 and state.stack[-2] != 0


def can_right_arc(state: ParserState) -> bool:
    return len(state.stack) >= 2


def oracle_transition(state: ParserState, gold_heads: dict[int, int]) -> str:
    """訓練データの正解ヘッド(gold_heads[dependent] = head)から次に取るべき遷移を逆算する"""
    if can_left_arc(state):
        s1, s2 = state.stack[-1], state.stack[-2]
        if gold_heads.get(s2) == s1 and not _has_pending_children(s2, state, gold_heads):
            return "left-arc"
    if can_right_arc(state):
        s1, s2 = state.stack[-1], state.stack[-2]
        if gold_heads.get(s1) == s2 and not _has_pending_children(s1, state, gold_heads):
            return "right-arc"
    return "shift"


def _has_pending_children(word: int, state: ParserState, gold_heads: dict[int, int]) -> bool:
    # wordを子に持つ単語がまだバッファに残っているなら、まだwordを確定できない
    attached = {d for _, d in state.arcs}
    return any(gold_heads.get(b) == word for b in state.buffer) or any(
        gold_heads.get(w) == word and w not in attached and w != word
        for w in state.stack
        if w != word
    )


def parse(n_words: int, oracle) -> list[tuple[int, int]]:
    state = ParserState(stack=[0], buffer=list(range(1, n_words + 1)))
    while state.buffer or len(state.stack) > 1:
        transition = oracle(state)
        if transition == "left-arc" and can_left_arc(state):
            left_arc(state)
        elif transition == "right-arc" and can_right_arc(state):
            right_arc(state)
        elif state.buffer:
            shift(state)
        else:
            right_arc(state)  # バッファが空でスタックに複数残る場合は強制的にright-arcで畳む
    return state.arcs
```

```typescript
interface ParserState {
  stack: number[]; // 単語のインデックス(0はROOT)
  buffer: number[];
  arcs: Array<[number, number]>; // [head, dependent]
}

function shift(state: ParserState): void {
  state.stack.push(state.buffer.shift()!);
}

function leftArc(state: ParserState): void {
  const dependent = state.stack.splice(-2, 1)[0]; // s2が子になる
  const head = state.stack[state.stack.length - 1];
  state.arcs.push([head, dependent]);
}

function rightArc(state: ParserState): void {
  const dependent = state.stack.pop()!; // s1が子になる
  const head = state.stack[state.stack.length - 1];
  state.arcs.push([head, dependent]);
}

function canLeftArc(state: ParserState): boolean {
  return state.stack.length >= 2 && state.stack[state.stack.length - 2] !== 0;
}

function canRightArc(state: ParserState): boolean {
  return state.stack.length >= 2;
}

function hasPendingChildren(word: number, state: ParserState, goldHeads: Map<number, number>): boolean {
  const attached = new Set(state.arcs.map(([, d]) => d));
  const inBuffer = state.buffer.some((b) => goldHeads.get(b) === word);
  const inStack = state.stack.some((w) => w !== word && goldHeads.get(w) === word && !attached.has(w));
  return inBuffer || inStack;
}

function oracleTransition(state: ParserState, goldHeads: Map<number, number>): "shift" | "left-arc" | "right-arc" {
  if (canLeftArc(state)) {
    const s1 = state.stack[state.stack.length - 1];
    const s2 = state.stack[state.stack.length - 2];
    if (goldHeads.get(s2) === s1 && !hasPendingChildren(s2, state, goldHeads)) return "left-arc";
  }
  if (canRightArc(state)) {
    const s1 = state.stack[state.stack.length - 1];
    const s2 = state.stack[state.stack.length - 2];
    if (goldHeads.get(s1) === s2 && !hasPendingChildren(s1, state, goldHeads)) return "right-arc";
  }
  return "shift";
}

function parse(nWords: number, oracle: (state: ParserState) => "shift" | "left-arc" | "right-arc"): Array<[number, number]> {
  const state: ParserState = { stack: [0], buffer: Array.from({ length: nWords }, (_, i) => i + 1), arcs: [] };
  while (state.buffer.length > 0 || state.stack.length > 1) {
    const transition = oracle(state);
    if (transition === "left-arc" && canLeftArc(state)) {
      leftArc(state);
    } else if (transition === "right-arc" && canRightArc(state)) {
      rightArc(state);
    } else if (state.buffer.length > 0) {
      shift(state);
    } else {
      rightArc(state); // バッファが空でスタックに複数残る場合は強制的にright-arcで畳む
    }
  }
  return state.arcs;
}
```

```cpp
#include <functional>
#include <string>
#include <unordered_map>
#include <unordered_set>
#include <utility>
#include <vector>

struct ParserState {
    std::vector<int> stack;   // 単語のインデックス(0はROOT)
    std::vector<int> buffer;
    std::vector<std::pair<int, int>> arcs;  // (head, dependent)
};

void shift(ParserState& state) {
    state.stack.push_back(state.buffer.front());
    state.buffer.erase(state.buffer.begin());
}

void left_arc(ParserState& state) {
    int dependent = state.stack[state.stack.size() - 2];  // s2が子になる
    state.stack.erase(state.stack.end() - 2);
    state.arcs.push_back({state.stack.back(), dependent});
}

void right_arc(ParserState& state) {
    int dependent = state.stack.back();  // s1が子になる
    state.stack.pop_back();
    state.arcs.push_back({state.stack.back(), dependent});
}

bool can_left_arc(const ParserState& state) {
    // ROOT(index 0)は子になれない
    return state.stack.size() >= 2 && state.stack[state.stack.size() - 2] != 0;
}

bool can_right_arc(const ParserState& state) {
    return state.stack.size() >= 2;
}

bool has_pending_children(int word, const ParserState& state,
                          const std::unordered_map<int, int>& gold_heads) {
    // wordを子に持つ単語がまだ残っているなら、まだwordを確定できない
    std::unordered_set<int> attached;
    for (const auto& arc : state.arcs) attached.insert(arc.second);
    auto head_is_word = [&](int w) {
        auto it = gold_heads.find(w);
        return it != gold_heads.end() && it->second == word;
    };
    for (int b : state.buffer)
        if (head_is_word(b)) return true;
    for (int w : state.stack)
        if (w != word && head_is_word(w) && !attached.count(w)) return true;
    return false;
}

std::string oracle_transition(const ParserState& state,
                              const std::unordered_map<int, int>& gold_heads) {
    // 正解ヘッド(gold_heads[dependent] = head)から次に取るべき遷移を逆算する
    auto gold_head = [&gold_heads](int w) {
        auto it = gold_heads.find(w);
        return it == gold_heads.end() ? -1 : it->second;
    };
    if (can_left_arc(state)) {
        int s1 = state.stack.back(), s2 = state.stack[state.stack.size() - 2];
        if (gold_head(s2) == s1 && !has_pending_children(s2, state, gold_heads))
            return "left-arc";
    }
    if (can_right_arc(state)) {
        int s1 = state.stack.back(), s2 = state.stack[state.stack.size() - 2];
        if (gold_head(s1) == s2 && !has_pending_children(s1, state, gold_heads))
            return "right-arc";
    }
    return "shift";
}

std::vector<std::pair<int, int>> parse(
    int n_words, const std::function<std::string(const ParserState&)>& oracle) {
    ParserState state;
    state.stack = {0};
    for (int i = 1; i <= n_words; ++i) state.buffer.push_back(i);
    while (!state.buffer.empty() || state.stack.size() > 1) {
        std::string transition = oracle(state);
        if (transition == "left-arc" && can_left_arc(state)) {
            left_arc(state);
        } else if (transition == "right-arc" && can_right_arc(state)) {
            right_arc(state);
        } else if (!state.buffer.empty()) {
            shift(state);
        } else {
            right_arc(state);  // バッファが空で複数残る場合は強制的にright-arcで畳む
        }
    }
    return state.arcs;
}
```

```rust
use std::collections::{HashMap, HashSet};

struct ParserState {
    stack: Vec<i32>,  // 単語のインデックス(0はROOT)
    buffer: Vec<i32>,
    arcs: Vec<(i32, i32)>, // (head, dependent)
}

fn shift(state: &mut ParserState) {
    let word = state.buffer.remove(0);
    state.stack.push(word);
}

fn left_arc(state: &mut ParserState) {
    let dependent = state.stack.remove(state.stack.len() - 2); // s2が子になる
    let head = *state.stack.last().unwrap();
    state.arcs.push((head, dependent));
}

fn right_arc(state: &mut ParserState) {
    let dependent = state.stack.pop().unwrap(); // s1が子になる
    let head = *state.stack.last().unwrap();
    state.arcs.push((head, dependent));
}

fn can_left_arc(state: &ParserState) -> bool {
    // ROOT(index 0)は子になれない
    state.stack.len() >= 2 && state.stack[state.stack.len() - 2] != 0
}

fn can_right_arc(state: &ParserState) -> bool {
    state.stack.len() >= 2
}

fn has_pending_children(word: i32, state: &ParserState, gold_heads: &HashMap<i32, i32>) -> bool {
    // wordを子に持つ単語がまだ残っているなら、まだwordを確定できない
    let attached: HashSet<i32> = state.arcs.iter().map(|&(_, d)| d).collect();
    state.buffer.iter().any(|b| gold_heads.get(b) == Some(&word))
        || state
            .stack
            .iter()
            .any(|&w| w != word && gold_heads.get(&w) == Some(&word) && !attached.contains(&w))
}

fn oracle_transition(state: &ParserState, gold_heads: &HashMap<i32, i32>) -> &'static str {
    // 正解ヘッド(gold_heads[dependent] = head)から次に取るべき遷移を逆算する
    if can_left_arc(state) {
        let s1 = *state.stack.last().unwrap();
        let s2 = state.stack[state.stack.len() - 2];
        if gold_heads.get(&s2) == Some(&s1) && !has_pending_children(s2, state, gold_heads) {
            return "left-arc";
        }
    }
    if can_right_arc(state) {
        let s1 = *state.stack.last().unwrap();
        let s2 = state.stack[state.stack.len() - 2];
        if gold_heads.get(&s1) == Some(&s2) && !has_pending_children(s1, state, gold_heads) {
            return "right-arc";
        }
    }
    "shift"
}

fn parse<F: FnMut(&ParserState) -> String>(n_words: i32, mut oracle: F) -> Vec<(i32, i32)> {
    let mut state = ParserState {
        stack: vec![0],
        buffer: (1..=n_words).collect(),
        arcs: Vec::new(),
    };
    while !state.buffer.is_empty() || state.stack.len() > 1 {
        let transition = oracle(&state);
        if transition == "left-arc" && can_left_arc(&state) {
            left_arc(&mut state);
        } else if transition == "right-arc" && can_right_arc(&state) {
            right_arc(&mut state);
        } else if !state.buffer.is_empty() {
            shift(&mut state);
        } else {
            right_arc(&mut state); // バッファが空で複数残る場合は強制的にright-arcで畳む
        }
    }
    state.arcs
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

class ParserState
{
    public List<int> Stack = new();  // 単語のインデックス(0はROOT)
    public List<int> Buffer = new();
    public List<(int, int)> Arcs = new(); // (head, dependent)
}

static void Shift(ParserState state)
{
    state.Stack.Add(state.Buffer[0]);
    state.Buffer.RemoveAt(0);
}

static void LeftArc(ParserState state)
{
    int dependent = state.Stack[^2]; // s2が子になる
    state.Stack.RemoveAt(state.Stack.Count - 2);
    state.Arcs.Add((state.Stack[^1], dependent));
}

static void RightArc(ParserState state)
{
    int dependent = state.Stack[^1]; // s1が子になる
    state.Stack.RemoveAt(state.Stack.Count - 1);
    state.Arcs.Add((state.Stack[^1], dependent));
}

static bool CanLeftArc(ParserState state) =>
    state.Stack.Count >= 2 && state.Stack[^2] != 0; // ROOT(index 0)は子になれない

static bool CanRightArc(ParserState state) => state.Stack.Count >= 2;

static bool HasPendingChildren(int word, ParserState state, Dictionary<int, int> goldHeads)
{
    // wordを子に持つ単語がまだ残っているなら、まだwordを確定できない
    var attached = new HashSet<int>(state.Arcs.Select(a => a.Item2));
    return state.Buffer.Any(b => goldHeads.GetValueOrDefault(b, -1) == word)
        || state.Stack.Any(w => w != word
                                && goldHeads.GetValueOrDefault(w, -1) == word
                                && !attached.Contains(w));
}

static string OracleTransition(ParserState state, Dictionary<int, int> goldHeads)
{
    // 正解ヘッド(goldHeads[dependent] = head)から次に取るべき遷移を逆算する
    if (CanLeftArc(state))
    {
        int s1 = state.Stack[^1], s2 = state.Stack[^2];
        if (goldHeads.GetValueOrDefault(s2, -1) == s1
            && !HasPendingChildren(s2, state, goldHeads)) return "left-arc";
    }
    if (CanRightArc(state))
    {
        int s1 = state.Stack[^1], s2 = state.Stack[^2];
        if (goldHeads.GetValueOrDefault(s1, -1) == s2
            && !HasPendingChildren(s1, state, goldHeads)) return "right-arc";
    }
    return "shift";
}

static List<(int, int)> Parse(int nWords, Func<ParserState, string> oracle)
{
    var state = new ParserState { Stack = new List<int> { 0 } };
    for (int i = 1; i <= nWords; i++) state.Buffer.Add(i);
    while (state.Buffer.Count > 0 || state.Stack.Count > 1)
    {
        string transition = oracle(state);
        if (transition == "left-arc" && CanLeftArc(state)) LeftArc(state);
        else if (transition == "right-arc" && CanRightArc(state)) RightArc(state);
        else if (state.Buffer.Count > 0) Shift(state);
        else RightArc(state); // バッファが空で複数残る場合は強制的にright-arcで畳む
    }
    return state.Arcs;
}
```
