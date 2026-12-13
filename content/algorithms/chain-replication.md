---
name: Chain Replication(チェーン複製)
category: 分散システム
subcategory: データ分散・整合性
complexity: 書き込みはチェーン長に比例、読みは尾1台
summary: 書き込みを頭から尾へ流し、尾まで届いた時点で確定として読みに応える。
---
## 概要

複製の整合性を強く保ちながら、確定済みの値を尾から読めるようにする方式の一つが Chain Replication である(読みは尾に集中するため、読み負荷の分散自体はこの方式の主眼ではない)。ノードを鎖状に並べ、書き込みは頭から尾へ順に伝播し、尾に届いた時点で初めて確定として応答する。読みは尾から行うため、確定済みの最新版だけが見える。生まれた背景は、強い整合性と読みスループットの両立を狙った複製方式の探求である。

## 仕組み

1. 書き込みは頭で受け付け、中間ノードを経て尾へ伝播する
2. 尾まで届いた書き込みだけを確定としてクライアントへ応答する
3. 読みは尾から行い、確定済みの最新版を返す
4. 障害時は、落ちたノードを鎖から外し、新しい頭・尾を決めて継続する

可視化は、この固定シナリオを状態機械として実際に再生し、状態遷移を計算して表示する。書き込みv1・v2が頭→中間→尾と伝播し、尾で確定してから読める遷移を示す。

## 特性・トレードオフ

- **強い整合性**: 障害検出と構成変更(頭・尾の交代)が正しく行われる前提では、尾の読みは確定済み最新版を返し、古い値が見えない
- **書き込み遅延**: 確定までチェーン長分の伝播を待つ
- **尾の負荷**: 読みが尾に集中するため、読みが多い場合は尾の増強等が要る

## 使うときの注意

伝播途中の書き込みは中間ノードに見えても未確定である。障害時の未確定分の扱い(破棄か引き継ぎか)を設計で決める必要がある。

## 実装例

書き込みを鎖に流して尾から読む例。結果は "head=2,mid=2,tail=2,read=2" になる。

```python
def demo():
    chain = {"head": 0, "mid": 0, "tail": 0}
    for version in [1, 2]:
        for node in ["head", "mid", "tail"]:  # 頭から尾へ伝播
            chain[node] = version
        # 尾まで届いて初めて確定。読みは尾から
        read = chain["tail"]
    return (f"head={chain['head']},mid={chain['mid']},"
            f"tail={chain['tail']},read={read}")
```

```typescript
function demo(): string {
  const chain: Record<string, number> = { head: 0, mid: 0, tail: 0 };
  let read = 0;
  for (const version of [1, 2]) {
    for (const node of ["head", "mid", "tail"]) {
      chain[node] = version; // 頭から尾へ伝播
    }
    read = chain.tail; // 尾まで届いて初めて確定。読みは尾から
  }
  return `head=${chain.head},mid=${chain.mid},tail=${chain.tail},read=${read}`;
}
```

```cpp
#include <map>
#include <string>
#include <vector>

std::string demo() {
    std::map<std::string, int> chain =
        {{"head", 0}, {"mid", 0}, {"tail", 0}};
    int read = 0;
    for (int version : {1, 2}) {
        for (const std::string& node : {"head", "mid", "tail"}) {
            chain[node] = version;  // 頭から尾へ伝播
        }
        read = chain["tail"];  // 尾で確定。読みは尾から
    }
    return "head=" + std::to_string(chain["head"])
         + ",mid=" + std::to_string(chain["mid"])
         + ",tail=" + std::to_string(chain["tail"])
         + ",read=" + std::to_string(read);
}
```

```rust
use std::collections::BTreeMap;

fn demo() -> String {
    let mut chain: BTreeMap<&str, i32> =
        [("head", 0), ("mid", 0), ("tail", 0)].into_iter().collect();
    let mut read = 0;
    for version in [1, 2] {
        for node in ["head", "mid", "tail"] {
            chain.insert(node, version); // 頭から尾へ伝播
        }
        read = chain["tail"]; // 尾まで届いて初めて確定。読みは尾から
    }
    format!("head={},mid={},tail={},read={}",
        chain["head"], chain["mid"], chain["tail"], read)
}
```

```csharp
using System.Collections.Generic;

static class ChainReplicationDemo
{
    public static string Demo()
    {
        var chain = new Dictionary<string, int>
        {
            ["head"] = 0, ["mid"] = 0, ["tail"] = 0,
        };
        int read = 0;
        foreach (var version in new[] { 1, 2 })
        {
            foreach (var node in new[] { "head", "mid", "tail" })
            {
                chain[node] = version; // 頭から尾へ伝播
            }
            read = chain["tail"]; // 尾まで届いて初めて確定。読みは尾から
        }
        return $"head={chain["head"]},mid={chain["mid"]},tail={chain["tail"]},read={read}";
    }
}
```
