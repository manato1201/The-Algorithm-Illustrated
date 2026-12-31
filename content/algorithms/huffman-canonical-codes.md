---
name: 正準ハフマン符号(Canonical Huffman Codes)
category: 貪欲法
subcategory: 基本貪欲法
complexity: O(n log n)
summary: ハフマン木そのものではなく各記号の符号長だけを記録し、記号を符号長順に並べ替えて機械的に符号を再構成することで、符号表の保存コストを劇的に圧縮する手法。
---

## 概要

[ハフマン符号化](/algorithms/huffman-coding)は、頻度の低い記号ほど長い符号を貪欲に割り当てることで最適な圧縮率を達成するが、実用上は見落とされがちな問題がある。それは「復号する側が同じ符号表を持っていなければ復号できない」という点だ。素朴には、木構造そのもの(各ノードのポインタや形状)をファイルに埋め込んで送る必要があるが、記号数が多いと木の記述だけで無視できないオーバーヘッドになる。

正準ハフマン符号(canonical Huffman code)は、この問題を「木を送るのではなく、**各記号の符号長だけを送る**」という発想で解決する。驚くべきことに、記号を(1)符号長の昇順、(2)同じ長さなら記号の辞書順、で並べ替えさえすれば、木の形状情報を一切使わずに、決まった規則だけで一意に符号を再構成できる。DEFLATE(ZIPやgzip、PNGの内部)やJPEGのハフマンテーブルは、まさにこの正準形式で符号長のリストだけを保存している。

## 仕組み

1. 通常のハフマン木構築アルゴリズム(頻度の低い2ノードを繰り返し併合する貪欲法)で、各記号の**符号長**(木の根から葉までの深さ)だけを求める。木そのものは使い捨てて構わない
2. 記号を「符号長が短い順」→「同じ長さなら記号(のインデックスやコード)の辞書順」でソートする
3. 最初の記号(最短の符号長を持つ最初の記号)には `0` を並べた符号長ぶんのビット列(全て0)を割り当てる
4. 以降、ソート順に記号を処理し、**直前の符号に1を足し、その後で目的の符号長までビットを左シフト**する、という規則的な手続きで次々に符号を生成する:
   ```
   code = 0
   for i in sorted symbols:
       assign code (with length[i] bits) to symbol i
       code = (code + 1) << (length[i+1] - length[i])
   ```
5. 復号側は「各符号長ごとに何個の記号があるか」というごく短いテーブル(あるいは記号数の配列)さえあれば、この規則から符号表全体を再構成できる

木構造を復元しているわけではないが、同じ規則で符号を機械的に再生成しているだけなので、結果として得られる符号長の組み合わせは元のハフマン木と(接頭辞性を保ったまま)完全に等価な符号になる。

## 特性・トレードオフ

- **符号表の圧縮**: 木のポインタ構造をそのまま保存すると記号数`n`に対してO(n)個のノード情報(左右の子への参照など)が必要だが、正準形式では「各記号の符号長」というO(n)個の小さな整数(多くは4〜15程度に収まる)だけで済み、さらに符号長ごとの記号数として差分符号化すればより小さくなる。DEFLATEでは符号長のリスト自体をさらにハフマン符号化するほど、この圧縮効果が重視されている
- **貪欲法としての位置づけ**: 符号長を決める段階(通常のハフマン木構築)は[ハフマン符号化](/algorithms/huffman-coding)と全く同じ「最も軽い2つを毎回貪欲に結合する」戦略であり、これが大域最適な符号長の割り当てになることは証明済み。正準化はその最適解を「保存・伝送しやすい形」に変換するだけの後処理であり、符号長の割り当て自体を変えるわけではない(貪欲法の最適性は正準化によって損なわれない)
- **符号自体は元のハフマン符号と異なりうる**: 正準符号は元の木が生成した符号のビットパターンとは一致しないことが多いが、各記号の符号長は完全に一致し、接頭辞性(ある符号が他の符号の先頭部分にならない)も保たれるため、圧縮率は元のハフマン符号と全く同じになる。「どのビット列を使うか」ではなく「どの長さを使うか」だけが圧縮率を決めるという点が本質
- **使いどころ**: DEFLATE(ZIP・gzip・PNG)、JPEG、多くのフォント埋め込み形式など、符号表そのものを繰り返し(あるいはファイルごとに)送信・保存する必要がある実用的な圧縮フォーマットのほぼ全てで採用されている標準的な実装技法

## 実装例

```python
def code_lengths_from_freqs(freqs: dict[str, int]) -> dict[str, int]:
    """通常のハフマン木構築で各記号の符号長だけを求める。"""
    import heapq
    from itertools import count

    tie = count()
    heap = [[f, next(tie), [ch]] for ch, f in freqs.items()]
    heapq.heapify(heap)
    lengths: dict[str, int] = {ch: 0 for ch in freqs}

    if len(heap) == 1:
        lengths[heap[0][2][0]] = 1
        return lengths

    while len(heap) > 1:
        f1, _, syms1 = heapq.heappop(heap)
        f2, _, syms2 = heapq.heappop(heap)
        for s in syms1 + syms2:
            lengths[s] += 1
        heapq.heappush(heap, [f1 + f2, next(tie), syms1 + syms2])

    return lengths


def build_canonical_codes(lengths: dict[str, int]) -> dict[str, str]:
    """符号長の辞書から正準ハフマン符号を機械的に再構成する。"""
    # 符号長が短い順、同じ長さなら記号の辞書順にソート
    symbols = sorted(lengths.keys(), key=lambda s: (lengths[s], s))

    codes: dict[str, str] = {}
    code = 0
    prev_len = 0
    for sym in symbols:
        length = lengths[sym]
        code <<= (length - prev_len)
        codes[sym] = format(code, f"0{length}b")
        code += 1
        prev_len = length

    return codes


def encode(text: str, codes: dict[str, str]) -> str:
    return "".join(codes[c] for c in text)


def decode(bits: str, codes: dict[str, str]) -> str:
    rev = {v: k for k, v in codes.items()}
    out, buf = [], ""
    for b in bits:
        buf += b
        if buf in rev:
            out.append(rev[buf])
            buf = ""
    return "".join(out)
```

```typescript
function codeLengthsFromFreqs(freqs: Map<string, number>): Map<string, number> {
  type HeapNode = { freq: number; syms: string[] };
  const heap: HeapNode[] = [...freqs.entries()].map(([ch, f]) => ({
    freq: f,
    syms: [ch],
  }));
  const lengths = new Map<string, number>([...freqs.keys()].map((s) => [s, 0]));

  const pop = (): HeapNode => {
    heap.sort((a, b) => a.freq - b.freq);
    return heap.shift()!;
  };

  if (heap.length === 1) {
    lengths.set(heap[0].syms[0], 1);
    return lengths;
  }

  while (heap.length > 1) {
    const n1 = pop();
    const n2 = pop();
    for (const s of [...n1.syms, ...n2.syms]) {
      lengths.set(s, (lengths.get(s) ?? 0) + 1);
    }
    heap.push({ freq: n1.freq + n2.freq, syms: [...n1.syms, ...n2.syms] });
  }

  return lengths;
}

function buildCanonicalCodes(lengths: Map<string, number>): Map<string, string> {
  const symbols = [...lengths.keys()].sort((a, b) => {
    const lenA = lengths.get(a)!;
    const lenB = lengths.get(b)!;
    return lenA !== lenB ? lenA - lenB : a < b ? -1 : 1;
  });

  const codes = new Map<string, string>();
  let code = 0;
  let prevLen = 0;
  for (const sym of symbols) {
    const length = lengths.get(sym)!;
    code <<= length - prevLen;
    codes.set(sym, code.toString(2).padStart(length, "0"));
    code += 1;
    prevLen = length;
  }

  return codes;
}

function encode(text: string, codes: Map<string, string>): string {
  return [...text].map((c) => codes.get(c)!).join("");
}

function decode(bits: string, codes: Map<string, string>): string {
  const rev = new Map([...codes.entries()].map(([k, v]) => [v, k]));
  const out: string[] = [];
  let buf = "";
  for (const b of bits) {
    buf += b;
    if (rev.has(buf)) {
      out.push(rev.get(buf)!);
      buf = "";
    }
  }
  return out.join("");
}
```

```cpp
#include <algorithm>
#include <map>
#include <queue>
#include <string>
#include <tuple>
#include <vector>
#include <functional>

// 通常のハフマン木構築で各記号の符号長だけを求める
std::map<std::string, int> code_lengths_from_freqs(
    const std::map<std::string, int>& freqs) {
    // (頻度, 同点の順序, 記号の集合) の最小ヒープ
    using Node = std::tuple<int, int, std::vector<std::string>>;
    std::priority_queue<Node, std::vector<Node>, std::greater<Node>> heap;
    std::map<std::string, int> lengths;
    int tie = 0;
    for (const auto& [ch, f] : freqs) {
        heap.push({f, tie++, {ch}});
        lengths[ch] = 0;
    }
    if (heap.size() == 1) {
        lengths[std::get<2>(heap.top())[0]] = 1;
        return lengths;
    }
    while (heap.size() > 1) {
        auto [f1, t1, syms1] = heap.top();
        heap.pop();
        auto [f2, t2, syms2] = heap.top();
        heap.pop();
        for (const auto& s : syms1) lengths[s] += 1;
        for (const auto& s : syms2) lengths[s] += 1;
        syms1.insert(syms1.end(), syms2.begin(), syms2.end());
        heap.push({f1 + f2, tie++, syms1});
    }
    return lengths;
}

// 符号長の辞書から正準ハフマン符号を機械的に再構成する
std::map<std::string, std::string> build_canonical_codes(
    const std::map<std::string, int>& lengths) {
    // 符号長が短い順、同じ長さなら記号の辞書順にソート
    std::vector<std::string> symbols;
    for (const auto& [sym, len] : lengths) symbols.push_back(sym);
    std::sort(symbols.begin(), symbols.end(), [&](const auto& a, const auto& b) {
        return std::tie(lengths.at(a), a) < std::tie(lengths.at(b), b);
    });

    std::map<std::string, std::string> codes;
    long long code = 0;
    int prev_len = 0;
    for (const auto& sym : symbols) {
        int length = lengths.at(sym);
        code <<= (length - prev_len);
        std::string bits;
        for (int i = length - 1; i >= 0; --i)
            bits += ((code >> i) & 1) ? '1' : '0';
        codes[sym] = bits;
        code += 1;
        prev_len = length;
    }
    return codes;
}

std::string encode(const std::string& text,
                   const std::map<std::string, std::string>& codes) {
    std::string out;
    for (char c : text) out += codes.at(std::string(1, c));
    return out;
}

std::string decode(const std::string& bits,
                   const std::map<std::string, std::string>& codes) {
    std::map<std::string, std::string> rev;
    for (const auto& [sym, code] : codes) rev[code] = sym;
    std::string out, buf;
    for (char b : bits) {
        buf += b;
        auto it = rev.find(buf);
        if (it != rev.end()) {
            out += it->second;
            buf.clear();
        }
    }
    return out;
}
```

```rust
use std::cmp::Reverse;
use std::collections::{BTreeMap, BinaryHeap};

// 通常のハフマン木構築で各記号の符号長だけを求める
fn code_lengths_from_freqs(freqs: &BTreeMap<String, i64>) -> BTreeMap<String, usize> {
    // (頻度, 同点の順序, 記号の集合) の最小ヒープ
    let mut heap: BinaryHeap<Reverse<(i64, usize, Vec<String>)>> = BinaryHeap::new();
    let mut lengths: BTreeMap<String, usize> = BTreeMap::new();
    let mut tie = 0usize;
    for (ch, &f) in freqs {
        heap.push(Reverse((f, tie, vec![ch.clone()])));
        tie += 1;
        lengths.insert(ch.clone(), 0);
    }
    if heap.len() == 1 {
        let Reverse((_, _, syms)) = heap.peek().unwrap();
        lengths.insert(syms[0].clone(), 1);
        return lengths;
    }
    while heap.len() > 1 {
        let Reverse((f1, _, syms1)) = heap.pop().unwrap();
        let Reverse((f2, _, syms2)) = heap.pop().unwrap();
        for s in syms1.iter().chain(syms2.iter()) {
            *lengths.get_mut(s).unwrap() += 1;
        }
        let mut merged = syms1;
        merged.extend(syms2);
        heap.push(Reverse((f1 + f2, tie, merged)));
        tie += 1;
    }
    lengths
}

// 符号長の辞書から正準ハフマン符号を機械的に再構成する
fn build_canonical_codes(
    lengths: &BTreeMap<String, usize>,
) -> BTreeMap<String, String> {
    // 符号長が短い順、同じ長さなら記号の辞書順にソート
    let mut symbols: Vec<&String> = lengths.keys().collect();
    symbols.sort_by(|a, b| (lengths[*a], *a).cmp(&(lengths[*b], *b)));

    let mut codes = BTreeMap::new();
    let mut code: u64 = 0;
    let mut prev_len = 0usize;
    for sym in symbols {
        let length = lengths[sym];
        code <<= length - prev_len;
        codes.insert(sym.clone(), format!("{:0width$b}", code, width = length));
        code += 1;
        prev_len = length;
    }
    codes
}

fn encode(text: &str, codes: &BTreeMap<String, String>) -> String {
    text.chars().map(|c| codes[&c.to_string()].as_str()).collect()
}

fn decode(bits: &str, codes: &BTreeMap<String, String>) -> String {
    let rev: BTreeMap<&String, &String> =
        codes.iter().map(|(sym, code)| (code, sym)).collect();
    let mut out = String::new();
    let mut buf = String::new();
    for b in bits.chars() {
        buf.push(b);
        if let Some(sym) = rev.get(&buf) {
            out.push_str(sym);
            buf.clear();
        }
    }
    out
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

// 通常のハフマン木構築で各記号の符号長だけを求める
static Dictionary<string, int> CodeLengthsFromFreqs(
    Dictionary<string, int> freqs)
{
    // 記号の集合を (頻度, 同点の順序) の優先度で保持する最小ヒープ
    var heap = new PriorityQueue<List<string>, (int freq, int tie)>();
    var lengths = new Dictionary<string, int>();
    int tie = 0;
    foreach (var (ch, f) in freqs)
    {
        heap.Enqueue(new List<string> { ch }, (f, tie++));
        lengths[ch] = 0;
    }
    if (heap.Count == 1)
    {
        lengths[heap.Peek()[0]] = 1;
        return lengths;
    }
    while (heap.Count > 1)
    {
        heap.TryDequeue(out var syms1, out var p1);
        heap.TryDequeue(out var syms2, out var p2);
        foreach (var s in syms1!.Concat(syms2!)) lengths[s] += 1;
        heap.Enqueue(syms1!.Concat(syms2!).ToList(), (p1.freq + p2.freq, tie++));
    }
    return lengths;
}

// 符号長の辞書から正準ハフマン符号を機械的に再構成する
static Dictionary<string, string> BuildCanonicalCodes(
    Dictionary<string, int> lengths)
{
    // 符号長が短い順、同じ長さなら記号の辞書順にソート
    var symbols = lengths.Keys
        .OrderBy(s => lengths[s])
        .ThenBy(s => s, StringComparer.Ordinal);

    var codes = new Dictionary<string, string>();
    long code = 0;
    int prevLen = 0;
    foreach (var sym in symbols)
    {
        int length = lengths[sym];
        code <<= length - prevLen;
        codes[sym] = Convert.ToString(code, 2).PadLeft(length, '0');
        code += 1;
        prevLen = length;
    }
    return codes;
}

static string Encode(string text, Dictionary<string, string> codes)
    => string.Concat(text.Select(c => codes[c.ToString()]));

static string Decode(string bits, Dictionary<string, string> codes)
{
    var rev = codes.ToDictionary(kv => kv.Value, kv => kv.Key);
    var outChars = new List<string>();
    string buf = "";
    foreach (char b in bits)
    {
        buf += b;
        if (rev.TryGetValue(buf, out var sym))
        {
            outChars.Add(sym);
            buf = "";
        }
    }
    return string.Concat(outChars);
}
```
