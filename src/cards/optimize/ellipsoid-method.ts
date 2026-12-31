import { $, Plane, f, range, type Card, type float, type Pt } from "../kit.ts";

function ellipsoid(cons: float[][]): float[] {
  // a x + b y ≤ c を全部守る点を探す。P は楕円の形
  let x = 0.0, y = 0.0, p = 4.0, q = 0.0, r = 4.0;
  const $shape = () => { const l = Math.sqrt(p), m = q / l, n = Math.sqrt(Math.max(1e-9, r - m * m)); return range(41).map((i) => { const t = (i / 40) * 2 * Math.PI, u = Math.cos(t), v = Math.sin(t); return [x + l * u, y + m * u + n * v] as Pt; }); }, $ln = (c: number[]): Pt[] => { const g = Math.hypot(c[0], c[1]), ox = (c[0] * c[2]) / (g * g), oy = (c[1] * c[2]) / (g * g); return [[ox - (3 * c[1]) / g, oy + (3 * c[0]) / g], [ox + (3 * c[1]) / g, oy - (3 * c[0]) / g]]; };
  for (let t = 0; t < 60; t++) {
    let bad = -1;
    for (let k = 0; k < cons.length; k++) {
      if (cons[k][0] * x + cons[k][1] * y > cons[k][2]) {
        bad = k;
        break;
      }
    }
    $(bad < 0 ? `中心 (${f(x)}, ${f(y)}) は、条件を全部守っている。答えが見つかった。` : `中心 (${f(x)}, ${f(y)}) は、条件 ${bad + 1} を破っている。線の向こうの半分を捨てる。`, Plane("楕円と条件の線", { box: [-2.2, -2.2, 2.2, 2.2], line: { p: [$shape()], i: cons.filter((_, k) => k !== bad).map($ln), s: bad < 0 ? [] : [$ln(cons[bad])] }, pt: { [bad < 0 ? "d" : "c"]: [[x, y]] } }), { 楕円の広さ: f(Math.PI * Math.sqrt(p * r - q * q)) });
    if (bad < 0) break;
    const a = cons[bad][0], b = cons[bad][1];
    const u = p * a + q * b, v = q * a + r * b, len = Math.sqrt(a * u + b * v);
    // 2 次元のときの、半分を包む最小の楕円
    x -= u / len / 3;
    y -= v / len / 3;
    const k = 4.0 / 3, w = 2.0 / 3;
    p = k * (p - (w * u * u) / (len * len));
    q = k * (q - (w * u * v) / (len * len));
    r = k * (r - (w * v * v) / (len * len));
  }
  return [x, y];
}

export const card: Card = {
  id: "ellipsoid-method",
  name: "楕円体法",
  category: "最適化・確率的手法",
  sub: "厳密最適化",
  cost: "O(次元² × 桁数) 回",
  summary: "答えのある場所を楕円で囲み、半分に切っては、その半分を包む小さな楕円に替えていく。",
  about: [
    "1947 年からの単体法はふつう速いが、意地の悪い問題ではとても遅くなる。「線形計画は、いつでも速く解けるのか」という問いに、1979 年、ハチヤンが、この方法を使って「解ける」と答え、新聞にも載った。実際の計算では遅いが、理論の上での意味はとても大きい。",
  ],
  steps: [
    "答えを含む大きな楕円から始める",
    "中心が条件を破っていれば、その条件の線で半分に切る",
    "残った半分を包む、いちばん小さい楕円を作る",
    "中心が条件を全部守ったら終わり",
  ],
  traits: [
    "縮み方: 1 回ごとに面積が決まった割合以下になる",
    "その後: 1984 年の内点法が、理論でも実際でも速い方法になった",
  ],
  legend: { c: "楕円の中心", p: "いまの楕円", s: "破っている条件", d: "答えのある場所" },
  input: () => [[[1, 1, 1.4], [-1, 0.2, -0.55], [0.3, -1, -0.45]]],
  main: ellipsoid,
  check: (out: float[], cons: float[][]) => cons.every(([a, b, c]) => a * out[0] + b * out[1] <= c),
};
