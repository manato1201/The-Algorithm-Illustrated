---
name: 混同行列と適合率・再現率・F1
category: 機械学習
subcategory: 教師あり学習
complexity: O(N + C²)(サンプル数 N、クラス数 C)
summary: 分類結果を「実際のクラス×予測クラス」の行列にまとめ、クラスごとの適合率・再現率・F1と正解率を読み取る評価の基本形。
---

## 概要

分類器の性能を正解率1つで語ると、誤りの内訳が見えなくなる。病気の見落としと誤診は同じ「誤り」でも意味がまったく違うし、多数派クラスばかり当てていても正解率は高く出る。

混同行列は、**実際のクラスと予測クラスの組み合わせごとに件数を数えた表**である。対角が正解、それ以外が誤りの種類を表す。ここからクラスごとの適合率・再現率・F1が読み取れ、「どのクラスを、どう間違えているか」まで含めて評価できる。

## 仕組み

行を実際のクラス、列を予測クラスとして件数を数える。クラス c について:

- **再現率(Recall)** = `TP / 実際のcの件数`(行の合計)。c をどれだけ拾えたか
- **適合率(Precision)** = `TP / cと予測した件数`(列の合計)。c と言ったうちどれだけ当たったか
- **F1** = 適合率と再現率の調和平均。どちらか一方が低いと大きく下がる
- **正解率** = 対角の合計 ÷ 全件数。**マクロ平均**はクラスごとの指標を単純平均したもので、少数クラスも同等に扱う

実装例は正解率とマクロ適合率・再現率・F1を返す。ここでのマクロF1はクラスごとのF1の単純平均で、マクロ適合率とマクロ再現率の調和平均とは別の定義である。

## 特性・トレードオフ

- **誤りの構造が見える**: どのクラス同士が混同されているかが分かり、特徴量やデータ収集の改善に直結する
- **不均衡に強い読み方**: マクロ平均は少数クラスの性能を埋もれさせない
- **適合率と再現率はトレードオフ**: 判定の閾値を動かすと一般に一方が上がれば他方は下がりやすい(単調とは限らない)。F1はその妥協点を1数値にしたもの
- **使いどころ**: 分類モデルの評価全般。特に誤りの種類ごとにコストが違う場面

## 使うときの注意

- クラスが極端に不均衡な場合、正解率はほぼ無意味になる。マクロ平均やクラス別指標を併記する
- 予測が0件のクラスでは適合率が定義できない。実装例では0として扱っている

## 実装例

```python
def confusion_metrics(y_true: list[int], y_pred: list[int], classes: int):
    # (正解率, マクロ適合率, マクロ再現率, マクロF1) を返す
    matrix = [[0] * classes for _ in range(classes)]
    for t, p in zip(y_true, y_pred):
        matrix[t][p] += 1
    precisions, recalls, f1s = [], [], []
    for c in range(classes):
        tp = matrix[c][c]
        predicted = sum(matrix[r][c] for r in range(classes))
        actual = sum(matrix[c])
        precision = tp / predicted if predicted else 0.0
        recall = tp / actual if actual else 0.0
        f1 = (2 * precision * recall / (precision + recall)
              if precision + recall > 0 else 0.0)
        precisions.append(precision)
        recalls.append(recall)
        f1s.append(f1)
    accuracy = sum(matrix[c][c] for c in range(classes)) / len(y_true)
    return (accuracy, sum(precisions) / classes,
            sum(recalls) / classes, sum(f1s) / classes)
```

```typescript
function confusionMetrics(
  yTrue: number[], yPred: number[], classes: number,
): [number, number, number, number] {
  // (正解率, マクロ適合率, マクロ再現率, マクロF1) を返す
  const matrix: number[][] = Array.from({ length: classes }, () =>
    new Array<number>(classes).fill(0));
  yTrue.forEach((t, i) => {
    matrix[t][yPred[i]]++;
  });
  const precisions: number[] = [];
  const recalls: number[] = [];
  const f1s: number[] = [];
  for (let c = 0; c < classes; c++) {
    const tp = matrix[c][c];
    const predicted = matrix.reduce((s, row) => s + row[c], 0);
    const actual = matrix[c].reduce((s, v) => s + v, 0);
    const precision = predicted > 0 ? tp / predicted : 0;
    const recall = actual > 0 ? tp / actual : 0;
    const f1 = precision + recall > 0
      ? (2 * precision * recall) / (precision + recall)
      : 0;
    precisions.push(precision);
    recalls.push(recall);
    f1s.push(f1);
  }
  const mean = (a: number[]): number => a.reduce((s, v) => s + v, 0) / classes;
  const accuracy =
    matrix.reduce((s, row, c) => s + row[c], 0) / yTrue.length;
  return [accuracy, mean(precisions), mean(recalls), mean(f1s)];
}
```

```cpp
#include <numeric>
#include <tuple>
#include <vector>
using namespace std;

tuple<double, double, double, double> confusionMetrics(
    const vector<int>& yTrue, const vector<int>& yPred, int classes) {
    // (正解率, マクロ適合率, マクロ再現率, マクロF1) を返す
    vector<vector<int>> matrix(classes, vector<int>(classes, 0));
    for (size_t i = 0; i < yTrue.size(); i++) matrix[yTrue[i]][yPred[i]]++;
    double precisionSum = 0.0, recallSum = 0.0, f1Sum = 0.0;
    for (int c = 0; c < classes; c++) {
        int tp = matrix[c][c];
        int predicted = 0, actual = 0;
        for (int r = 0; r < classes; r++) predicted += matrix[r][c];
        for (int j = 0; j < classes; j++) actual += matrix[c][j];
        double precision = predicted > 0 ? (double)tp / predicted : 0.0;
        double recall = actual > 0 ? (double)tp / actual : 0.0;
        double f1 = precision + recall > 0
            ? 2 * precision * recall / (precision + recall) : 0.0;
        precisionSum += precision;
        recallSum += recall;
        f1Sum += f1;
    }
    int correct = 0;
    for (int c = 0; c < classes; c++) correct += matrix[c][c];
    return {(double)correct / (double)yTrue.size(),
            precisionSum / classes, recallSum / classes, f1Sum / classes};
}
```

```rust
fn confusion_metrics(
    y_true: &[usize],
    y_pred: &[usize],
    classes: usize,
) -> (f64, f64, f64, f64) {
    // (正解率, マクロ適合率, マクロ再現率, マクロF1) を返す
    let mut matrix = vec![vec![0i64; classes]; classes];
    for (&t, &p) in y_true.iter().zip(y_pred) {
        matrix[t][p] += 1;
    }
    let (mut precision_sum, mut recall_sum, mut f1_sum) = (0.0, 0.0, 0.0);
    for c in 0..classes {
        let tp = matrix[c][c] as f64;
        let predicted: i64 = (0..classes).map(|r| matrix[r][c]).sum();
        let actual: i64 = matrix[c].iter().sum();
        let precision = if predicted > 0 { tp / predicted as f64 } else { 0.0 };
        let recall = if actual > 0 { tp / actual as f64 } else { 0.0 };
        let f1 = if precision + recall > 0.0 {
            2.0 * precision * recall / (precision + recall)
        } else {
            0.0
        };
        precision_sum += precision;
        recall_sum += recall;
        f1_sum += f1;
    }
    let correct: i64 = (0..classes).map(|c| matrix[c][c]).sum();
    (
        correct as f64 / y_true.len() as f64,
        precision_sum / classes as f64,
        recall_sum / classes as f64,
        f1_sum / classes as f64,
    )
}
```

```csharp
using System;

static (double, double, double, double) ConfusionMetrics(
    int[] yTrue, int[] yPred, int classes)
{
    // (正解率, マクロ適合率, マクロ再現率, マクロF1) を返す
    var matrix = new int[classes, classes];
    for (int i = 0; i < yTrue.Length; i++) matrix[yTrue[i], yPred[i]]++;
    double precisionSum = 0.0, recallSum = 0.0, f1Sum = 0.0;
    for (int c = 0; c < classes; c++)
    {
        int tp = matrix[c, c];
        int predicted = 0, actual = 0;
        for (int r = 0; r < classes; r++) predicted += matrix[r, c];
        for (int j = 0; j < classes; j++) actual += matrix[c, j];
        double precision = predicted > 0 ? (double)tp / predicted : 0.0;
        double recall = actual > 0 ? (double)tp / actual : 0.0;
        double f1 = precision + recall > 0
            ? 2 * precision * recall / (precision + recall) : 0.0;
        precisionSum += precision;
        recallSum += recall;
        f1Sum += f1;
    }
    int correct = 0;
    for (int c = 0; c < classes; c++) correct += matrix[c, c];
    return ((double)correct / yTrue.Length,
            precisionSum / classes, recallSum / classes, f1Sum / classes);
}
```
