---
name: 内容定義チャンキング(CDC)
category: 文字列
subcategory: 回文・圧縮その他
complexity: O(n)(1パス走査)
summary: ローリングハッシュが条件を満たした位置でデータを区切る。挿入があっても後続の境界がずれにくく、重複排除に効く。
---

## 概要

バックアップや重複排除では、データをチャンクに分けてハッシュで管理する。固定長で区切ると、先頭近くへの1バイト挿入で後続の全チャンク境界がずれ、重複として検出できなくなる。内容定義チャンキングは、直近のバイト列のローリングハッシュが条件を満たした位置を境界とするため、境界が内容で決まり、挿入の影響が近傍で収まる。rsync系の差分転送や、重複排除ストレージの基礎技術である。

## 仕組み

1. データを1バイトずつ走査し、直近Wバイトのローリングハッシュを更新する
2. ハッシュの下位ビットがすべて0になるなど、決めた条件を満たしたらそこをチャンク境界とする
3. チャンクが短くなりすぎないよう最小長、長くなりすぎないよう最大長で強制的に区切る
4. 条件の厳しさ(下位ビット数)で平均チャンク長が決まる。最小長・最大長の制限がなければ、kビット条件の平均は約2^kバイトになる。最小長を設けると平均はそれより長くなる

ローリングハッシュにはRabinフィンガープリントやGearハッシュなどが使われ、1バイトの更新をO(1)で行える。下の実装は直近4バイトのハッシュを毎回計算し直す簡易版で、窓はチャンク境界をまたがない。

## 特性・トレードオフ

- **計算量**: 1パスO(n)。境界判定はバイトごとに定数時間
- **重複検出**: 挿入・削除の影響が局所化され、似たデータ同士で多くのチャンクを共有できる
- **弱点**: チャンク長にばらつきが出るため、メタデータ量と圧縮効率の調整が要る。最小・最大長の設定も結果に影響する
- **使いどころ**: 重複排除バックアップ、差分同期、コンテンツアドレス型ストレージ

## よくある誤解

「平均チャンク長ちょうどで区切れる」わけではない。境界は確率的に現れるため長さは分布を持ち、最小・最大長で裾を切るのが実務上の扱いになる。

## 実装例

20バイトのデータ[12, 200, 45, 90, 33, 210, 77, 150, 60, 240, 18, 99, 130, 55, 180, 25, 70, 220, 40, 160]を、直近4バイトのハッシュが4で割り切れる位置で区切る例。チャンク長は[5, 6, 4, 5]になる。

```python
MIN_LENGTH = 4
MAX_LENGTH = 8
MOD = 4


def chunk_lengths(data):
    lengths = []
    start = 0
    for i in range(len(data)):
        length = i - start + 1
        if length < MIN_LENGTH:
            continue
        # 直近4バイトのローリングハッシュ(簡易版)
        h = 0
        for j in range(i - 3, i + 1):
            h = ((h * 257) + data[j]) & 0xFFFF
        if h % MOD == 0 or length >= MAX_LENGTH:
            lengths.append(length)
            start = i + 1
    if start < len(data):
        lengths.append(len(data) - start)
    return lengths
```

```typescript
const MIN_LENGTH = 4;
const MAX_LENGTH = 8;
const MOD = 4;

function chunkLengths(data: number[]): number[] {
  const lengths: number[] = [];
  let start = 0;
  for (let i = 0; i < data.length; i += 1) {
    const length = i - start + 1;
    if (length < MIN_LENGTH) continue;
    // 直近4バイトのローリングハッシュ(簡易版)
    let h = 0;
    for (let j = i - 3; j <= i; j += 1) {
      h = ((h * 257 + data[j]) & 0xffff) >>> 0;
    }
    if (h % MOD === 0 || length >= MAX_LENGTH) {
      lengths.push(length);
      start = i + 1;
    }
  }
  if (start < data.length) lengths.push(data.length - start);
  return lengths;
}
```

```cpp
#include <vector>

constexpr int MIN_LENGTH = 4;
constexpr int MAX_LENGTH = 8;
constexpr int MOD = 4;

std::vector<int> chunkLengths(const std::vector<int>& data) {
    std::vector<int> lengths;
    int start = 0;
    for (int i = 0; i < (int)data.size(); ++i) {
        int length = i - start + 1;
        if (length < MIN_LENGTH) continue;
        // 直近4バイトのローリングハッシュ(簡易版)
        int h = 0;
        for (int j = i - 3; j <= i; ++j)
            h = ((h * 257) + data[j]) & 0xFFFF;
        if (h % MOD == 0 || length >= MAX_LENGTH) {
            lengths.push_back(length);
            start = i + 1;
        }
    }
    if (start < (int)data.size())
        lengths.push_back((int)data.size() - start);
    return lengths;
}
```

```rust
const MIN_LENGTH: usize = 4;
const MAX_LENGTH: usize = 8;
const MOD: u32 = 4;

fn chunk_lengths(data: &[u8]) -> Vec<usize> {
    let mut lengths = Vec::new();
    let mut start = 0;
    for i in 0..data.len() {
        let length = i - start + 1;
        if length < MIN_LENGTH {
            continue;
        }
        // 直近4バイトのローリングハッシュ(簡易版)
        let mut h: u32 = 0;
        for j in (i - 3)..=i {
            h = ((h * 257) + data[j] as u32) & 0xFFFF;
        }
        if h % MOD == 0 || length >= MAX_LENGTH {
            lengths.push(length);
            start = i + 1;
        }
    }
    if start < data.len() {
        lengths.push(data.len() - start);
    }
    lengths
}
```

```csharp
using System.Collections.Generic;

static class ContentDefinedChunking
{
    const int MinLength = 4;
    const int MaxLength = 8;
    const int Mod = 4;

    public static List<int> ChunkLengths(int[] data)
    {
        var lengths = new List<int>();
        int start = 0;
        for (int i = 0; i < data.Length; i++)
        {
            int length = i - start + 1;
            if (length < MinLength) continue;
            // 直近4バイトのローリングハッシュ(簡易版)
            int h = 0;
            for (int j = i - 3; j <= i; j++)
                h = ((h * 257) + data[j]) & 0xFFFF;
            if (h % Mod == 0 || length >= MaxLength)
            {
                lengths.Add(length);
                start = i + 1;
            }
        }
        if (start < data.Length)
            lengths.Add(data.Length - start);
        return lengths;
    }
}
```
