---
name: Cache-Aside(キャッシュアサイド)パターン
category: デザインパターン
subcategory: 構造
complexity: ヒット時はキャッシュ参照分(ネットワーク・シリアライズ・値の大きさに依存)、ミス時はDB読み込み分が追加
summary: アプリがキャッシュとDBの両方を操作し、ミス時だけDBから補充する。
---
## 概要

同じデータを繰り返しDBから読むと、遅延とDB負荷が積み重なる。Cache-Aside は、読み取り時にまずキャッシュを見て、無ければDBから読んでキャッシュへ格納し、書き込み時にはDB更新とキャッシュ無効化を行う方式である。生まれた背景は、キャッシュ層に永続化の責任を持たせず、アプリ側で単純に制御したいという要求である。

## 仕組み

1. 読み: キャッシュにあれば返し(ヒット)、無ければDBから読んでキャッシュへ格納して返す(ミス)
2. 書き: DBを更新し、対応するキャッシュを無効化する(次回読みで取り直す)
3. 有効期限(TTL)を付け、無効化漏れがあっても古い値が残り続けないようにする
4. ミスが同時に集中する場合は、ロックや早期再計算でDBへの殺到を抑える

可視化は、この固定シナリオを状態機械として実際に再生し、状態遷移を計算して表示する。読み・書き6操作を再生し、DB読み込み3回・ヒット2回で最新値150が返る遷移を示す。

## 特性・トレードオフ

- **単純で柔軟**: キャッシュは必要なキーだけを持ち、障害時もDBへフォールバックできる
- **古い値の窓**: DB更新から無効化までの間や、無効化に失敗してTTLが切れるまでは古い値が見える可能性がある
- **スタンピード**: 人気キーの失効時にミスが集中し、DBへ負荷が跳ねることがある

## よくある誤解

書き込み時にキャッシュへ新値を書く方式(write-through)とは別物である。Cache-Aside は無効化して次回読みで補充するため、通常は書き込み直後の読みはミスになる。ただし無効化の失敗や、ミスした読みが古い値を後から書き戻す競合があると、TTLまで古い値が残りうる。

## 実装例

読み・書き・無効化を行う例。結果は "loads=3,hits=2,k1=150" になる。

```python
class CacheAside:
    def __init__(self):
        self.db = {"k1": 100, "k2": 200}
        self.cache = {}
        self.loads = 0
        self.hits = 0

    def read(self, key):
        if key in self.cache:
            self.hits += 1
            return self.cache[key]
        self.loads += 1  # ミス時だけDBから読む
        self.cache[key] = self.db[key]
        return self.cache[key]

    def write(self, key, value):
        self.db[key] = value
        self.cache.pop(key, None)  # 古い値を無効化

def demo():
    app = CacheAside()
    app.read("k1")
    app.read("k1")
    app.read("k2")
    app.write("k1", 150)
    value = app.read("k1")
    app.read("k1")
    return f"loads={app.loads},hits={app.hits},k1={value}"
```

```typescript
class CacheAside {
  private db = new Map([["k1", 100], ["k2", 200]]);
  private cache = new Map<string, number>();
  loads = 0;
  hits = 0;
  read(key: string): number {
    const cached = this.cache.get(key);
    if (cached !== undefined) {
      this.hits++;
      return cached;
    }
    this.loads++; // ミス時だけDBから読む
    const value = this.db.get(key) ?? 0;
    this.cache.set(key, value);
    return value;
  }
  write(key: string, value: number): void {
    this.db.set(key, value);
    this.cache.delete(key); // 古い値を無効化
  }
}
function demo(): string {
  const app = new CacheAside();
  app.read("k1");
  app.read("k1");
  app.read("k2");
  app.write("k1", 150);
  const value = app.read("k1");
  app.read("k1");
  return `loads=${app.loads},hits=${app.hits},k1=${value}`;
}
```

```cpp
#include <map>
#include <string>

class CacheAside {
    std::map<std::string, int> db{{"k1", 100}, {"k2", 200}};
    std::map<std::string, int> cache;
public:
    int loads = 0;
    int hits = 0;
    int read(const std::string& key) {
        auto it = cache.find(key);
        if (it != cache.end()) { hits++; return it->second; }
        loads++;  // ミス時だけDBから読む
        cache[key] = db[key];
        return cache[key];
    }
    void write(const std::string& key, int value) {
        db[key] = value;
        cache.erase(key);  // 古い値を無効化
    }
};

std::string demo() {
    CacheAside app;
    app.read("k1");
    app.read("k1");
    app.read("k2");
    app.write("k1", 150);
    int value = app.read("k1");
    app.read("k1");
    return "loads=" + std::to_string(app.loads)
         + ",hits=" + std::to_string(app.hits)
         + ",k1=" + std::to_string(value);
}
```

```rust
use std::collections::BTreeMap;

struct CacheAside {
    db: BTreeMap<&'static str, i32>,
    cache: BTreeMap<&'static str, i32>,
    loads: i32,
    hits: i32,
}

impl CacheAside {
    fn read(&mut self, key: &'static str) -> i32 {
        if let Some(value) = self.cache.get(key) {
            self.hits += 1;
            return *value;
        }
        self.loads += 1; // ミス時だけDBから読む
        let value = self.db[key];
        self.cache.insert(key, value);
        value
    }
    fn write(&mut self, key: &'static str, value: i32) {
        self.db.insert(key, value);
        self.cache.remove(key); // 古い値を無効化
    }
}

fn demo() -> String {
    let mut app = CacheAside {
        db: [("k1", 100), ("k2", 200)].into_iter().collect(),
        cache: BTreeMap::new(),
        loads: 0,
        hits: 0,
    };
    app.read("k1");
    app.read("k1");
    app.read("k2");
    app.write("k1", 150);
    let value = app.read("k1");
    app.read("k1");
    format!("loads={},hits={},k1={}", app.loads, app.hits, value)
}
```

```csharp
using System.Collections.Generic;

class CacheAside
{
    private readonly Dictionary<string, int> db = new()
    {
        ["k1"] = 100, ["k2"] = 200,
    };
    private readonly Dictionary<string, int> cache = new();
    public int Loads { get; private set; }
    public int Hits { get; private set; }

    public int Read(string key)
    {
        if (cache.TryGetValue(key, out var cached))
        {
            Hits++;
            return cached;
        }
        Loads++; // ミス時だけDBから読む
        cache[key] = db[key];
        return cache[key];
    }
    public void Write(string key, int value)
    {
        db[key] = value;
        cache.Remove(key); // 古い値を無効化
    }
}

static class CacheAsideDemo
{
    public static string Demo()
    {
        var app = new CacheAside();
        app.Read("k1");
        app.Read("k1");
        app.Read("k2");
        app.Write("k1", 150);
        int value = app.Read("k1");
        app.Read("k1");
        return $"loads={app.Loads},hits={app.Hits},k1={value}";
    }
}
```
