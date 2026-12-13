---
name: BZip2圧縮(BWT+MTF+ハフマン符号のパイプライン)
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(n log n)(BWT構築が支配的。MTF・ハフマン符号化は各O(n)またはO(n log n))
summary: Burrows-Wheeler変換で同じ文字を隣接させ、Move-to-Front変換で頻度分布を偏らせ、最後にハフマン符号でエントロピー符号化するという3段階パイプラインでロスレス圧縮を実現する方式。
---

## 概要

BZip2は、1996年にJulian Sewardが開発した、単一のアルゴリズムではなく**3つの異なるアルゴリズムを直列につないだパイプライン**として動作するロスレス圧縮方式である。それぞれの段階は単独では圧縮効果が限定的、あるいは全く圧縮しないにもかかわらず、「前の段階の出力が次の段階にとって都合の良い形になっている」という設計により、組み合わせ全体として高い圧縮率を実現している。具体的には、①[Burrows-Wheeler変換](/algorithms/burrows-wheeler-transform)(BWT)で似た文脈を持つ文字を隣接させ、②[Move-to-Front変換](/algorithms/move-to-front-transform)(MTF)でその隣接性を「小さい数値に偏った分布」に変換し、③ハフマン符号でその偏った分布をエントロピー符号化して実際のビット数を削減する、という3段階から成る。gzip(LZ77系)より高い圧縮率を出しやすいことで知られ、Linuxディストリビューションのパッケージ配布などで広く使われてきた。

## 仕組み

**パイプライン全体の流れ**:

1. **ブロック分割**: 入力データを固定サイズ(通常100KB〜900KB)のブロックに分割する。BZip2は「ブロックソート方式」とも呼ばれ、ブロックごとに独立して以下の処理を行う(ストリーミングではなくブロック単位の処理である点がgzipなどとの違い)
2. **BWT(Burrows-Wheeler変換)**: 各ブロックに[Burrows-Wheeler変換](/algorithms/burrows-wheeler-transform)を適用する。これは接尾辞配列的な考え方で全ての回転をソートし、その最終列を取り出す変換であり、変換自体はデータを圧縮しないが、**同じ文脈を持つ文字が隣接しやすくなる**という重要な性質を作り出す(例えば英文中の "the" の直後に来やすい文字は近い位置に集まる)
3. **MTF(Move-to-Front変換)**: BWTの出力に対して[Move-to-Front変換](/algorithms/move-to-front-transform)を適用する。BWT後の文字列は同じ文字が連続しやすいため、MTFを通すと出力は「0や小さい数字が非常に多い」という強く偏った数列になる
4. **ランレングス符号化(RLE)**: MTF出力に含まれる0の連続(ランレングス符号化と相性が良い)を短く符号化する軽い前処理を挟む(実装によってはBWTの直前にも別のRLEを1段挟み、極端な繰り返しパターンへの耐性を高める)
5. **ハフマン符号化**: 偏った分布を持つ数列に対して、出現頻度の高い値ほど短いビット列を割り当てるハフマン符号を適用し、実際のデータサイズを削減する。BZip2は複数のハフマンテーブルを切り替えながら符号化することで、ブロック内で頻度分布が変化する場合にも適応できるよう工夫されている
6. **復元**: 圧縮時と逆の順序(ハフマン復号 → RLE復元 → MTF逆変換 → BWT逆変換)で処理すれば、元のデータが完全に復元される。各段階が可逆変換であることが、パイプライン全体の可逆性(ロスレス性)を保証している

## 特性・トレードオフ

- **計算量**: BWTの構築が全体のボトルネックで、[接尾辞配列](/algorithms/suffix-array)ベースの構築を使えばO(n log n)(理論上はDC3法のようなO(n)構築も可能)。MTFはO(n × Σ)、ハフマン符号化の構築と適用はO(n log Σ)程度で、BWTに比べれば軽い
- **各段階の役割分担**: BWT単体・MTF単体はいずれもデータを圧縮しない(むしろ同じサイズのまま出力する)。「圧縮するのはハフマン符号化(とRLE)だけ」であり、BWTとMTFの役割は「ハフマン符号化が効きやすいように分布を作り変える前処理」に徹している点がこのパイプラインの設計思想の核心
- **gzip(LZ77系)との比較**: gzipは[LZ77圧縮](/algorithms/lz77-compression)ベースで「過去に出現した部分文字列への参照」を使うのに対し、BZip2はブロック内の統計的な文脈の偏りを利用する。一般にBZip2の方が圧縮率は高くなりやすいが、ブロック単位の処理のため圧縮・展開速度はgzipより遅く、ランダムアクセス性にも劣る
- **ブロックサイズとのトレードオフ**: ブロックを大きくするほど、BWTが活用できる文脈(繰り返しパターンの発見範囲)が広がり圧縮率が向上する傾向があるが、その分メモリ消費と処理時間も増える
- **使いどころ**: `.bz2`/`.tar.bz2`形式のファイル圧縮、Linuxパッケージ(`.deb`の一部など)の配布、ゲノム配列データなど高い圧縮率が求められるテキスト系データの保存。近年はより高圧縮なzstdやxzに置き換わる場面も増えているが、BWTベース圧縮の設計を学ぶ教材として依然として重要

## 実装例

簡略化した実装(ブロック分割・ランレングス符号化・ハフマンテーブルの動的切り替えは省略し、パイプラインの本質である BWT → MTF → ハフマン符号化 の流れを示す)。

```python
import heapq
from collections import Counter


def bwt_transform(s: str) -> tuple[str, int]:
    s = s + "\x00"
    n = len(s)
    rotations = sorted(range(n), key=lambda i: s[i:] + s[:i])
    bwt = "".join(s[(i - 1) % n] for i in rotations)
    original_index = rotations.index(0)
    return bwt, original_index


def mtf_encode(s: str) -> list[int]:
    symbols = sorted(set(s))
    result = []
    for c in s:
        i = symbols.index(c)
        result.append(i)
        symbols.pop(i)
        symbols.insert(0, c)
    return result


def build_huffman_codes(values: list[int]) -> dict[int, str]:
    freq = Counter(values)
    heap = [[w, [v, ""]] for v, w in freq.items()]
    heapq.heapify(heap)
    if len(heap) == 1:
        return {heap[0][1][0]: "0"}
    while len(heap) > 1:
        lo = heapq.heappop(heap)
        hi = heapq.heappop(heap)
        for pair in lo[1:]:
            pair[1] = "0" + pair[1]
        for pair in hi[1:]:
            pair[1] = "1" + pair[1]
        merged = [lo[0] + hi[0]] + lo[1:] + hi[1:]
        heapq.heappush(heap, merged)
    return {v: code for v, code in heap[0][1:]}


def bzip2_like_compress(s: str) -> tuple[str, dict[int, str], int]:
    """BWT -> MTF -> ハフマン符号化 のパイプラインを通し、
    符号化されたビット列・ハフマンテーブル・BWT復元用インデックスを返す"""
    bwt, original_index = bwt_transform(s)
    mtf_values = mtf_encode(bwt)
    codes = build_huffman_codes(mtf_values)
    encoded_bits = "".join(codes[v] for v in mtf_values)
    return encoded_bits, codes, original_index
```

```typescript
function bwtTransform(input: string): { bwt: string; originalIndex: number } {
  const s = input + "\x00";
  const n = s.length;
  const rotationIndices = Array.from({ length: n }, (_, i) => i);
  rotationIndices.sort((a, b) => {
    const ra = s.slice(a) + s.slice(0, a);
    const rb = s.slice(b) + s.slice(0, b);
    return ra < rb ? -1 : ra > rb ? 1 : 0;
  });
  const bwt = rotationIndices.map((i) => s[(i - 1 + n) % n]).join("");
  const originalIndex = rotationIndices.indexOf(0);
  return { bwt, originalIndex };
}

function mtfEncode(s: string): number[] {
  const symbols = Array.from(new Set(s.split(""))).sort();
  const result: number[] = [];
  for (const c of s) {
    const i = symbols.indexOf(c);
    result.push(i);
    symbols.splice(i, 1);
    symbols.unshift(c);
  }
  return result;
}

interface HuffmanNode {
  weight: number;
  value?: number;
  code: string;
  children?: [HuffmanNode, HuffmanNode];
}

function buildHuffmanCodes(values: number[]): Map<number, string> {
  const freq = new Map<number, number>();
  for (const v of values) freq.set(v, (freq.get(v) ?? 0) + 1);

  let nodes: HuffmanNode[] = [...freq.entries()].map(([value, weight]) => ({
    weight,
    value,
    code: "",
  }));

  if (nodes.length === 1) {
    return new Map([[nodes[0].value as number, "0"]]);
  }

  while (nodes.length > 1) {
    nodes.sort((a, b) => a.weight - b.weight);
    const lo = nodes.shift() as HuffmanNode;
    const hi = nodes.shift() as HuffmanNode;
    nodes.push({ weight: lo.weight + hi.weight, code: "", children: [lo, hi] });
  }

  const codes = new Map<number, string>();
  const walk = (node: HuffmanNode, prefix: string) => {
    if (node.children) {
      walk(node.children[0], prefix + "0");
      walk(node.children[1], prefix + "1");
    } else {
      codes.set(node.value as number, prefix || "0");
    }
  };
  walk(nodes[0], "");
  return codes;
}

function bzip2LikeCompress(s: string): {
  encodedBits: string;
  codes: Map<number, string>;
  originalIndex: number;
} {
  const { bwt, originalIndex } = bwtTransform(s);
  const mtfValues = mtfEncode(bwt);
  const codes = buildHuffmanCodes(mtfValues);
  const encodedBits = mtfValues.map((v) => codes.get(v) as string).join("");
  return { encodedBits, codes, originalIndex };
}
```

```cpp
#include <algorithm>
#include <map>
#include <string>
#include <tuple>
#include <utility>
#include <vector>

std::pair<std::string, int> bwt_transform(const std::string& input) {
    std::string s = input + '\0';
    int n = static_cast<int>(s.size());
    std::vector<int> rotations(n);
    for (int i = 0; i < n; i++) rotations[i] = i;
    std::sort(rotations.begin(), rotations.end(), [&](int a, int b) {
        return s.substr(a) + s.substr(0, a) < s.substr(b) + s.substr(0, b);
    });
    std::string bwt;
    int original_index = 0;
    for (int i = 0; i < n; i++) {
        bwt += s[(rotations[i] - 1 + n) % n];
        if (rotations[i] == 0) original_index = i;
    }
    return {bwt, original_index};
}

std::vector<int> mtf_encode(const std::string& s) {
    std::vector<unsigned char> symbols(s.begin(), s.end());
    std::sort(symbols.begin(), symbols.end());
    symbols.erase(std::unique(symbols.begin(), symbols.end()), symbols.end());
    std::vector<int> result;
    for (unsigned char c : s) {
        int i = static_cast<int>(
            std::find(symbols.begin(), symbols.end(), c) - symbols.begin());
        result.push_back(i);
        symbols.erase(symbols.begin() + i);
        symbols.insert(symbols.begin(), c);
    }
    return result;
}

std::map<int, std::string> build_huffman_codes(const std::vector<int>& values) {
    std::map<int, int> freq;
    for (int v : values) freq[v]++;
    // 各ノードは重みと、含まれる値と符号の組のリストを持つ
    struct Node {
        int weight;
        std::vector<std::pair<int, std::string>> members;
    };
    std::vector<Node> heap;
    for (const auto& [v, w] : freq) heap.push_back({w, {{v, ""}}});
    if (heap.size() == 1) return {{heap[0].members[0].first, "0"}};
    while (heap.size() > 1) {
        // 重みが同じときは先頭の値の小さい順に取り出す(Python版のヒープと同じ)
        std::sort(heap.begin(), heap.end(), [](const Node& a, const Node& b) {
            if (a.weight != b.weight) return a.weight < b.weight;
            return a.members[0].first < b.members[0].first;
        });
        Node lo = heap[0], hi = heap[1];
        heap.erase(heap.begin(), heap.begin() + 2);
        for (auto& pair : lo.members) pair.second = "0" + pair.second;
        for (auto& pair : hi.members) pair.second = "1" + pair.second;
        Node merged{lo.weight + hi.weight, lo.members};
        merged.members.insert(merged.members.end(),
                              hi.members.begin(), hi.members.end());
        heap.push_back(merged);
    }
    std::map<int, std::string> codes;
    for (const auto& [v, code] : heap[0].members) codes[v] = code;
    return codes;
}

// BWT -> MTF -> ハフマン符号化 のパイプラインを通し、
// 符号化されたビット列・ハフマンテーブル・BWT復元用インデックスを返す
std::tuple<std::string, std::map<int, std::string>, int>
bzip2_like_compress(const std::string& s) {
    auto [bwt, original_index] = bwt_transform(s);
    std::vector<int> mtf_values = mtf_encode(bwt);
    std::map<int, std::string> codes = build_huffman_codes(mtf_values);
    std::string encoded_bits;
    for (int v : mtf_values) encoded_bits += codes[v];
    return {encoded_bits, codes, original_index};
}
```

```rust
use std::collections::BTreeMap;

fn bwt_transform(input: &str) -> (String, usize) {
    let mut s: Vec<char> = input.chars().collect();
    s.push('\0');
    let n = s.len();
    let mut rotations: Vec<usize> = (0..n).collect();
    rotations.sort_by(|&a, &b| {
        let ra: Vec<char> = s[a..].iter().chain(&s[..a]).copied().collect();
        let rb: Vec<char> = s[b..].iter().chain(&s[..b]).copied().collect();
        ra.cmp(&rb)
    });
    let bwt: String = rotations.iter().map(|&i| s[(i + n - 1) % n]).collect();
    let original_index = rotations.iter().position(|&i| i == 0).unwrap();
    (bwt, original_index)
}

fn mtf_encode(s: &str) -> Vec<usize> {
    let mut symbols: Vec<char> = s.chars().collect();
    symbols.sort_unstable();
    symbols.dedup();
    let mut result = Vec::new();
    for c in s.chars() {
        let i = symbols.iter().position(|&x| x == c).unwrap();
        result.push(i);
        symbols.remove(i);
        symbols.insert(0, c);
    }
    result
}

fn build_huffman_codes(values: &[usize]) -> BTreeMap<usize, String> {
    let mut freq: BTreeMap<usize, usize> = BTreeMap::new();
    for &v in values {
        *freq.entry(v).or_insert(0) += 1;
    }
    // 各ノードは重みと、含まれる値と符号の組のリストを持つ
    struct Node {
        weight: usize,
        members: Vec<(usize, String)>,
    }
    let mut heap: Vec<Node> = freq
        .into_iter()
        .map(|(v, w)| Node { weight: w, members: vec![(v, String::new())] })
        .collect();
    if heap.len() == 1 {
        return BTreeMap::from([(heap[0].members[0].0, "0".to_string())]);
    }
    while heap.len() > 1 {
        // 重みが同じときは先頭の値の小さい順に取り出す(Python版のヒープと同じ)
        heap.sort_by(|a, b| {
            a.weight.cmp(&b.weight).then(a.members[0].0.cmp(&b.members[0].0))
        });
        let mut lo = heap.remove(0);
        let mut hi = heap.remove(0);
        for pair in &mut lo.members {
            pair.1 = format!("0{}", pair.1);
        }
        for pair in &mut hi.members {
            pair.1 = format!("1{}", pair.1);
        }
        let mut members = lo.members;
        members.extend(hi.members);
        heap.push(Node { weight: lo.weight + hi.weight, members });
    }
    heap.remove(0).members.into_iter().collect()
}

/// BWT -> MTF -> ハフマン符号化 のパイプラインを通し、
/// 符号化されたビット列・ハフマンテーブル・BWT復元用インデックスを返す
fn bzip2_like_compress(s: &str) -> (String, BTreeMap<usize, String>, usize) {
    let (bwt, original_index) = bwt_transform(s);
    let mtf_values = mtf_encode(&bwt);
    let codes = build_huffman_codes(&mtf_values);
    let encoded_bits: String = mtf_values.iter().map(|v| codes[v].as_str()).collect();
    (encoded_bits, codes, original_index)
}
```

```csharp
using System;
using System.Collections.Generic;
using System.Linq;

static (string Bwt, int OriginalIndex) BwtTransform(string input)
{
    string s = input + "\0";
    int n = s.Length;
    var rotations = Enumerable.Range(0, n).ToList();
    rotations.Sort((a, b) => string.CompareOrdinal(
        s.Substring(a) + s.Substring(0, a),
        s.Substring(b) + s.Substring(0, b)));
    string bwt = new string(rotations.Select(i => s[(i - 1 + n) % n]).ToArray());
    return (bwt, rotations.IndexOf(0));
}

static List<int> MtfEncode(string s)
{
    var symbols = s.Distinct().OrderBy(c => c).ToList();
    var result = new List<int>();
    foreach (char c in s)
    {
        int i = symbols.IndexOf(c);
        result.Add(i);
        symbols.RemoveAt(i);
        symbols.Insert(0, c);
    }
    return result;
}

static Dictionary<int, string> BuildHuffmanCodes(List<int> values)
{
    var freq = new Dictionary<int, int>();
    foreach (int v in values) freq[v] = freq.GetValueOrDefault(v) + 1;
    // 各ノードは重みと、含まれる値と符号の組のリストを持つ
    var heap = freq
        .Select(kv => (Weight: kv.Value,
                       Members: new List<(int Value, string Code)> { (kv.Key, "") }))
        .ToList();
    if (heap.Count == 1)
        return new Dictionary<int, string> { [heap[0].Members[0].Value] = "0" };
    while (heap.Count > 1)
    {
        // 重みが同じときは先頭の値の小さい順に取り出す(Python版のヒープと同じ)
        heap.Sort((a, b) => a.Weight != b.Weight
            ? a.Weight.CompareTo(b.Weight)
            : a.Members[0].Value.CompareTo(b.Members[0].Value));
        var lo = heap[0];
        var hi = heap[1];
        heap.RemoveRange(0, 2);
        var members = lo.Members.Select(p => (p.Value, "0" + p.Code))
            .Concat(hi.Members.Select(p => (p.Value, "1" + p.Code)))
            .ToList();
        heap.Add((lo.Weight + hi.Weight, members));
    }
    return heap[0].Members.ToDictionary(p => p.Value, p => p.Code);
}

// BWT -> MTF -> ハフマン符号化 のパイプラインを通し、
// 符号化されたビット列・ハフマンテーブル・BWT復元用インデックスを返す
static (string EncodedBits, Dictionary<int, string> Codes, int OriginalIndex)
    Bzip2LikeCompress(string s)
{
    var (bwt, originalIndex) = BwtTransform(s);
    var mtfValues = MtfEncode(bwt);
    var codes = BuildHuffmanCodes(mtfValues);
    string encodedBits = string.Concat(mtfValues.Select(v => codes[v]));
    return (encodedBits, codes, originalIndex);
}
```
