---
name: Repository(リポジトリ)パターン
category: デザインパターン
subcategory: 構造
complexity: 操作あたり保存先の検索コストに依存
summary: 永続化の詳細を隠し、コレクションのような操作でデータへアクセスさせる。
---
## 概要

ドメインのコードがSQLやファイル形式を直接知っていると、保存方式の変更が業務ロジック全体に波及し、テストも実DBなしでは書けなくなる。Repository パターンは、データの保存・取得を「コレクションへの追加・検索・削除」のような操作として抽象化し、保存先の詳細をその内側に閉じ込める。生まれた背景は、ドメインモデルと永続化技術の結合を断ち、どちらも独立に変えられるようにしたいという要求である。

## 仕組み

1. 利用側が使う操作(save / find / delete など)をインターフェースとして定義する
2. 実装がSQL・ファイル・外部APIなど保存先ごとの詳細を引き受ける
3. 利用側はインターフェースだけに依存し、保存先の種類を知らない
4. テストではメモリ上の実装に差し替え、実DBなしで業務ロジックを検証する(ただしメモリ実装は制約違反・トランザクション・同時実行などを再現しないため、保存先固有の挙動は別途実物で検証が要る)

可視化は、この固定シナリオを状態機械として実際に再生し、状態遷移を計算して表示する。保存・検索・更新・削除の7操作を再生し、最終的に2件が残る遷移を示す。

## 特性・トレードオフ

- **交換可能性**: 保存先の移行やテスト用差し替えが利用側に波及しない
- **抽象の漏れ**: 複雑な検索条件や性能要件は、汎用インターフェースでは表しきれず、結局保存先固有の知識が必要になることがある
- **過剰な層**: 単純なCRUDだけのアプリでは、薄いラッパーが増えるだけになりやすい

## 使うときの注意

汎用的な findAll のような操作を安易に公開すると、全件取得のような非効率な使い方が広がる。用途に合わせた検索操作を定義する方が安全である。

## 実装例

メモリ実装のリポジトリへ保存・検索・更新・削除を行う例。結果は "u2:500,u3:400" になる。

```python
class Repository:
    # 保存先の詳細はこの内側に閉じ込める(ここではメモリ実装)
    def __init__(self):
        self._store = {}

    def save(self, key, value):
        self._store[key] = value

    def delete(self, key):
        self._store.pop(key, None)

    def find(self, min_value):
        return [(k, v) for k, v in self._store.items() if v >= min_value]

def demo():
    repo = Repository()
    repo.save("u1", 100)
    repo.save("u2", 250)
    repo.save("u3", 400)
    repo.save("u2", 500)  # 更新
    repo.delete("u1")
    return ",".join(f"{k}:{v}" for k, v in repo.find(200))
```

```typescript
class Repository {
  // 保存先の詳細はこの内側に閉じ込める(ここではメモリ実装)
  private store = new Map<string, number>();
  save(key: string, value: number): void {
    this.store.set(key, value);
  }
  delete(key: string): void {
    this.store.delete(key);
  }
  find(minValue: number): [string, number][] {
    return [...this.store].filter(([, v]) => v >= minValue);
  }
}
function demo(): string {
  const repo = new Repository();
  repo.save("u1", 100);
  repo.save("u2", 250);
  repo.save("u3", 400);
  repo.save("u2", 500); // 更新
  repo.delete("u1");
  return repo.find(200).map(([k, v]) => `${k}:${v}`).join(",");
}
```

```cpp
#include <map>
#include <string>
#include <utility>
#include <vector>

class Repository {
    std::map<std::string, int> store;  // メモリ実装
public:
    void save(const std::string& key, int value) { store[key] = value; }
    void remove(const std::string& key) { store.erase(key); }
    std::vector<std::pair<std::string, int>> find(int minValue) {
        std::vector<std::pair<std::string, int>> result;
        for (const auto& [k, v] : store)
            if (v >= minValue) result.emplace_back(k, v);
        return result;
    }
};

std::string demo() {
    Repository repo;
    repo.save("u1", 100);
    repo.save("u2", 250);
    repo.save("u3", 400);
    repo.save("u2", 500);  // 更新
    repo.remove("u1");
    std::string out;
    for (const auto& [k, v] : repo.find(200)) {
        if (!out.empty()) out += ",";
        out += k + ":" + std::to_string(v);
    }
    return out;
}
```

```rust
use std::collections::BTreeMap;

struct Repository {
    store: BTreeMap<&'static str, i32>, // メモリ実装
}

impl Repository {
    fn save(&mut self, key: &'static str, value: i32) {
        self.store.insert(key, value);
    }
    fn delete(&mut self, key: &str) {
        self.store.remove(key);
    }
    fn find(&self, min_value: i32) -> Vec<(&'static str, i32)> {
        self.store.iter()
            .filter(|(_, v)| **v >= min_value)
            .map(|(k, v)| (*k, *v))
            .collect()
    }
}

fn demo() -> String {
    let mut repo = Repository { store: BTreeMap::new() };
    repo.save("u1", 100);
    repo.save("u2", 250);
    repo.save("u3", 400);
    repo.save("u2", 500); // 更新
    repo.delete("u1");
    repo.find(200).iter()
        .map(|(k, v)| format!("{k}:{v}"))
        .collect::<Vec<_>>().join(",")
}
```

```csharp
using System.Collections.Generic;
using System.Linq;

class Repository
{
    // 保存先の詳細はこの内側に閉じ込める(ここではメモリ実装)
    private readonly Dictionary<string, int> store = new();
    public void Save(string key, int value) => store[key] = value;
    public void Delete(string key) => store.Remove(key);
    public List<KeyValuePair<string, int>> Find(int minValue) =>
        store.Where(kv => kv.Value >= minValue).ToList();
}

static class RepositoryDemo
{
    public static string Demo()
    {
        var repo = new Repository();
        repo.Save("u1", 100);
        repo.Save("u2", 250);
        repo.Save("u3", 400);
        repo.Save("u2", 500); // 更新
        repo.Delete("u1");
        return string.Join(",", repo.Find(200).Select(kv => $"{kv.Key}:{kv.Value}"));
    }
}
```
