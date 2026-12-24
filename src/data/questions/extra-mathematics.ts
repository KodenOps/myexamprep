import type { StaticRow } from './types';
import { fmt, staticBank, uniqueDistractors } from './helpers';

const rows: StaticRow[] = [];

function add(topic: string, prompt: string, correct: string, wrong: string[], explanation: string) {
  const [w1, w2, w3] = uniqueDistractors(correct, wrong);
  rows.push([topic, prompt, correct, w1, w2, w3, explanation]);
}

function addNum(topic: string, prompt: string, correct: number, wrong: number[], explanation: string, unit = '') {
  const withUnit = (value: number) => (unit ? `${fmt(value)} ${unit}` : fmt(value));
  add(topic, prompt, withUnit(correct), wrong.map(withUnit), explanation);
}

const SUP: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻',
};
const sup = (value: number) => String(value).split('').map((c) => SUP[c] ?? c).join('');

const toBase = (value: number, base: number) => value.toString(base).toUpperCase();
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
const frac = (a: number, b: number) => {
  const g = gcd(a, b);
  return `${a / g}/${b / g}`;
};

// ---------- Number & Numeration ----------
for (const n of [19, 20, 22, 23, 24, 26, 27, 28, 29, 30, 31, 33, 34, 35, 37, 38, 39, 40, 41, 42, 43, 44, 46, 47]) {
  const correct = `${toBase(n, 2)}₂`;
  add('Number & Numeration', `Convert ${n}₁₀ to base two.`, correct, [`${toBase(n + 1, 2)}₂`, `${toBase(n - 1, 2)}₂`, `${toBase(n + 2, 2)}₂`], `Divide ${n} repeatedly by 2 and take the remainders from the bottom: ${n}₁₀ = ${toBase(n, 2)}₂.`);
}
for (const n of [20, 21, 22, 23, 24, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 41, 42, 43, 44]) {
  const correct = `${toBase(n, 8)}₈`;
  add('Number & Numeration', `Convert ${n}₁₀ to base eight.`, correct, [`${toBase(n + 1, 8)}₈`, `${toBase(n - 1, 8)}₈`, `${toBase(n + 2, 8)}₈`], `Divide ${n} by 8: ${Math.floor(n / 8)} remainder ${n % 8}. So ${n}₁₀ = ${toBase(n, 8)}₈.`);
}

const lcmPairs: [number, number][] = [[8, 12], [9, 15], [10, 15], [14, 21], [16, 24], [15, 20], [18, 24], [20, 30], [21, 28], [24, 36], [6, 15], [8, 20], [9, 12], [10, 25], [12, 16], [14, 35], [15, 25], [16, 20], [18, 30], [22, 33], [24, 30], [25, 40], [28, 42], [30, 45]];
const lcmOf = (a: number, b: number) => (a * b) / gcd(a, b);
for (const [a, b] of lcmPairs) {
  const l = lcmOf(a, b);
  addNum('Number & Numeration', `What is the LCM of ${a} and ${b}?`, l, [a * b, l / 2, l * 2, a + b], `List the multiples or use prime factors. The LCM of ${a} and ${b} is ${l}.`);
}

const hcfPairs: [number, number][] = [[24, 36], [30, 45], [42, 56], [18, 30], [40, 60], [45, 75], [36, 54], [28, 42], [32, 48], [50, 75], [27, 36], [56, 72], [63, 84], [48, 72], [35, 50], [44, 66], [72, 96], [90, 120], [64, 80], [54, 72]];
for (const [a, b] of hcfPairs) {
  const h = gcd(a, b);
  addNum('Number & Numeration', `What is the HCF of ${a} and ${b}?`, h, [h * 2, h + 1, a - b, h / 2], `The highest common factor of ${a} and ${b} is ${h}.`);
}

const factorCount = (n: number) => {
  let count = 0;
  for (let i = 1; i <= n; i += 1) if (n % i === 0) count += 1;
  return count;
};
for (const n of [24, 28, 30, 32, 40, 42, 48, 50, 54, 56, 60, 64, 72, 75, 80, 84, 90, 96, 100, 108, 120]) {
  const c = factorCount(n);
  addNum('Number & Numeration', `How many factors does ${n} have?`, c, [c + 1, c - 1, c + 2], `${n} has ${c} factors.`);
}

let basexCount = 0;
for (let x = 5; x <= 9 && basexCount < 16; x += 1) {
  for (let tens = 2; tens < x && basexCount < 16; tens += 1) {
    for (let ones = 1; ones < x && basexCount < 16; ones += 1) {
      if (x === 6 && tens === 2 && ones === 3) continue;
      if (basexCount % 3 === 2 && ones < x - 1) ones += 1;
      const value = tens * x + ones;
      addNum('Number & Numeration', `If ${tens}${ones}ₓ = ${value}₁₀, find x.`, x, [x + 1, x - 1, x + 2], `${tens}x + ${ones} = ${value}, so ${tens}x = ${value - ones} and x = ${x}.`);
      basexCount += 1;
    }
  }
}

// ---------- Fractions & Percentages ----------
const discountPairs: [number, number][] = [[5000, 10], [6000, 20], [7200, 25], [9000, 10], [10000, 15], [12000, 30], [15000, 12], [4000, 5], [20000, 10], [16000, 25], [1800, 20], [3500, 10], [2500, 8], [3000, 15], [4500, 20], [5600, 25], [6400, 10], [7500, 20], [8000, 25], [12000, 5]];
for (const [price, pct] of discountPairs) {
  const cut = (price * pct) / 100;
  const correct = price - cut;
  add('Fractions & Percentages', `A jacket costs ₦${price.toLocaleString('en-NG')}. After a ${pct}% discount, what is the new price?`, `₦${correct.toLocaleString('en-NG')}`, [`₦${cut.toLocaleString('en-NG')}`, `₦${(price + cut).toLocaleString('en-NG')}`, `₦${Math.round(correct - cut).toLocaleString('en-NG')}`, `₦${(correct + cut).toLocaleString('en-NG')}`], `${pct}% of ₦${price.toLocaleString('en-NG')} is ₦${cut.toLocaleString('en-NG')}. Subtract it: ₦${price.toLocaleString('en-NG')} − ₦${cut.toLocaleString('en-NG')} = ₦${correct.toLocaleString('en-NG')}.`);
}

const increasePairs: [number, number][] = [[4000, 10], [5000, 20], [8000, 15], [10000, 5], [15000, 20], [2000, 12], [6000, 25], [9000, 10], [7200, 25], [3000, 30], [11000, 10], [2500, 20], [4200, 5], [5000, 15], [6400, 25]];
for (const [price, pct] of increasePairs) {
  const gain = (price * pct) / 100;
  const correct = price + gain;
  add('Fractions & Percentages', `A bag costs ₦${price.toLocaleString('en-NG')}. Its price increases by ${pct}%. What is the new price?`, `₦${correct.toLocaleString('en-NG')}`, [`₦${gain.toLocaleString('en-NG')}`, `₦${(price - gain).toLocaleString('en-NG')}`, `₦${Math.round(correct + gain).toLocaleString('en-NG')}`, `₦${Math.round(correct - gain).toLocaleString('en-NG')}`], `Increase = ${pct}% of ₦${price.toLocaleString('en-NG')} = ₦${gain.toLocaleString('en-NG')}. New price = ₦${price.toLocaleString('en-NG')} + ₦${gain.toLocaleString('en-NG')} = ₦${correct.toLocaleString('en-NG')}.`);
}

const fracPairs: [number, number, number][] = [[1, 2, 30], [2, 3, 24], [1, 4, 28], [3, 4, 36], [2, 5, 35], [3, 5, 40], [4, 5, 45], [5, 6, 54], [1, 6, 42], [5, 8, 40], [7, 8, 48], [3, 7, 42], [4, 7, 49], [5, 9, 45], [7, 9, 54], [2, 9, 54], [3, 10, 60], [7, 10, 70], [9, 10, 80], [4, 9, 36]];
for (const [a, b, result] of fracPairs) {
  const n = (result * b) / a;
  addNum('Fractions & Percentages', `If ${a}/${b} of a number is ${result}, find the number.`, n, [result + a, result * b, n + b, result], `Let the number be n. (${a}/${b})n = ${result}, so n = ${result} × ${b}/${a} = ${n}.`);
}

const pctPairs: [number, number][] = [[1, 4], [3, 4], [2, 5], [1, 5], [3, 5], [4, 5], [1, 8], [5, 8], [7, 8], [1, 2], [1, 10], [3, 10], [7, 10], [9, 10], [2, 25], [3, 20], [7, 20], [9, 20], [11, 20], [13, 20]];
for (const [a, b] of pctPairs) {
  const pct = (a / b) * 100;
  add('Fractions & Percentages', `Express ${a}/${b} as a percentage.`, `${fmt(pct)}%`, [`${fmt(pct / 2)}%`, `${fmt(pct * 2)}%`, `${fmt(pct + 5)}%`], `${a}/${b} × 100% = ${fmt(pct)}%.`);
}

let siCount = 0;
for (const p of [2000, 5000, 8000, 10000, 12000, 15000, 20000, 25000]) {
  for (const r of [5, 8, 10, 12, 15]) {
    for (const t of [2, 3, 4, 5]) {
      if (siCount >= 20) break;
      if ((siCount + p + r + t) % 4 !== 0) continue;
      const interest = (p * r * t) / 100;
      add('Fractions & Percentages', `Find the simple interest on ₦${p.toLocaleString('en-NG')} at ${r}% per annum for ${t} years.`, `₦${interest.toLocaleString('en-NG')}`, [`₦${(p + interest).toLocaleString('en-NG')}`, `₦${(interest / t).toLocaleString('en-NG')}`, `₦${(interest * 2).toLocaleString('en-NG')}`], `Simple interest = P × R × T ÷ 100 = ${p} × ${r} × ${t} ÷ 100 = ₦${interest.toLocaleString('en-NG')}.`);
      siCount += 1;
    }
    if (siCount >= 20) break;
  }
  if (siCount >= 20) break;
}

for (const [from, to] of [[40, 50], [80, 100], [120, 150], [200, 250], [45, 36], [150, 120], [250, 200], [64, 80], [90, 72], [300, 360], [500, 400], [75, 60]]) {
  const up = to > from;
  const pct = (Math.abs(to - from) / from) * 100;
  add('Fractions & Percentages', `A quantity ${up ? 'increases' : 'decreases'} from ${from} to ${to}. What is the percentage ${up ? 'increase' : 'decrease'}?`, `${fmt(pct)}%`, [`${fmt(pct / 2)}%`, `${fmt(pct * 2)}%`, `${fmt(pct + 5)}%`, `${fmt(pct - 5)}%`], `Change = ${Math.abs(to - from)}. Percentage ${up ? 'increase' : 'decrease'} = ${Math.abs(to - from)}/${from} × 100% = ${fmt(pct)}%.`);
}

// ---------- Indices & Logarithms ----------
let idx = 0;
for (const a of [2, 3, 4, 5, 6, 7, 8, 9, 10, 12]) {
  for (let m = 2; m <= 6 && idx < 21; m += 1) {
    const n = 2 + ((m + a) % 4);
    if ((a === 2 && m === 5 && n === 3) || (a === 2 && n === 5 && m === 3)) continue;
    add('Indices & Logarithms', `Simplify: ${a}${sup(m)} × ${a}${sup(n)}.`, `${a}${sup(m + n)}`, [`${a}${sup(m + n + 1)}`, `${a}${sup(m + n + 2)}`, `${a}${sup(m + n - 1)}`], `When multiplying powers with the same base, add the indices: ${m} + ${n} = ${m + n}.`);
    idx += 1;
  }
}
for (const [a, m, n] of [[2, 3, 2], [3, 2, 3], [5, 2, 2], [4, 2, 2], [2, 4, 2], [6, 2, 3], [7, 2, 2], [3, 3, 2], [2, 5, 2], [8, 2, 2], [4, 3, 2], [5, 2, 3]]) {
  add('Indices & Logarithms', `Simplify: (${a}${sup(m)})${sup(n)}.`, `${a}${sup(m * n)}`, [`${a}${sup(m * n + 1)}`, `${a}${sup(m * n - 1)}`, `${a}${sup(m * n + 2)}`], `Raise a power to a power by multiplying the indices: ${m} × ${n} = ${m * n}.`);
}
for (const [a, m, n] of [[2, 7, 3], [3, 6, 2], [5, 5, 2], [10, 6, 4], [4, 5, 2], [2, 8, 5], [3, 5, 3], [7, 4, 2], [6, 5, 2], [2, 9, 6], [5, 6, 3], [10, 7, 2]]) {
  add('Indices & Logarithms', `Simplify: ${a}${sup(m)} ÷ ${a}${sup(n)}.`, `${a}${sup(m - n)}`, [`${a}${sup(m + n)}`, `${a}${sup(m - n + 1)}`, `${a}${sup(m * n)}`], `When dividing powers with the same base, subtract the indices: ${m} − ${n} = ${m - n}.`);
}
for (const [b, k, x] of [[2, 4, 16], [2, 5, 32], [2, 7, 128], [2, 8, 256], [2, 9, 512], [3, 3, 27], [3, 4, 81], [3, 5, 243], [4, 2, 16], [4, 3, 64], [5, 2, 25], [5, 3, 125], [10, 2, 100], [10, 3, 1000], [6, 2, 36], [7, 2, 49]]) {
  addNum('Indices & Logarithms', `Evaluate: log_${b} ${x}.`, k, [k + 1, k - 1, k + 2], `${b}${sup(k)} = ${x}, so log_${b} ${x} = ${k}.`);
}
for (const [b, k] of [[2, 4], [2, 5], [2, 6], [2, 7], [2, 8], [3, 3], [3, 4], [3, 5], [4, 3], [5, 2], [5, 3], [10, 2], [10, 3], [6, 2], [7, 2]]) {
  const x = b ** k;
  addNum('Indices & Logarithms', `Solve for x: log_${b} x = ${k}.`, x, [b ** (k - 1), b ** (k + 1), b ** (k + 2)], `Rewrite in index form: x = ${b}${sup(k)} = ${x}.`);
}

// ---------- Algebra ----------
function polyText(mid: number, end: number) {
  const midText = mid === 1 ? 'x' : `${mid}x`;
  return `x² + ${midText} + ${end}`;
}
const expandPairs: [number, number][] = [[1, 2], [1, 5], [2, 3], [2, 6], [3, 5], [3, 6], [3, 7], [4, 5], [4, 6], [4, 9], [5, 7], [6, 8], [1, 8], [2, 9], [5, 9], [2, 4], [3, 9], [5, 6], [7, 8], [1, 7], [2, 7], [4, 8], [6, 9], [1, 9], [5, 8]];
for (const [a, b] of expandPairs) {
  if ((a === 3 && b === 4) || (a === 2 && b === 5)) continue;
  const sum = a + b;
  const product = a * b;
  const prompt = `Expand (x + ${a})(x + ${b}).`;
  const correct = polyText(sum, product);
  add('Algebra', prompt, correct, [polyText(product, sum), polyText(sum + 1, product), polyText(sum, product + 1), polyText(sum + 2, product)], `Multiply out: x² + ${a}x + ${b}x + ${a * b} = ${correct}.`);
}

const factorPairs: [number, number][] = [[1, 3], [1, 4], [1, 6], [2, 3], [2, 4], [1, 7], [2, 6], [3, 4], [2, 7], [3, 5], [1, 9], [2, 8], [3, 7], [4, 5], [4, 6], [3, 8], [5, 9], [4, 8]];
for (const [p, q] of factorPairs) {
  if ((p === 2 && q === 5) || (p === 3 && q === 6) || (p === 1 && q === 10)) continue;
  const sum = p + q;
  const product = p * q;
  add('Algebra', `Factorise x² + ${sum}x + ${product}.`, `(x + ${p})(x + ${q})`, [`(x + ${p + 1})(x + ${q})`, `(x + ${p})(x + ${q + 1})`, `(x + ${p + 2})(x + ${q})`, `(x + ${p})(x + ${q + 2})`], `Two numbers that multiply to ${product} and add to ${sum} are ${p} and ${q}.`);
}

let linCount = 0;
for (let a = 2; a <= 9 && linCount < 18; a += 1) {
  for (let x = 2; x <= 12 && linCount < 18; x += 2) {
    const b = 1 + ((a * x + x) % 12);
    if (a === 4 && b === 7 && x === 6) continue;
    const c = a * x + b;
    addNum('Algebra', `Solve for x: ${a}x + ${b} = ${c}.`, x, [x + 1, x - 1, x + 2], `${a}x = ${c} − ${b} = ${c - b}, so x = ${x}.`);
    linCount += 1;
  }
}
let lin2Count = 0;
for (let a = 2; a <= 9 && lin2Count < 16; a += 1) {
  for (let x = 3; x <= 12 && lin2Count < 16; x += 2) {
    const b = 1 + ((a + x) % 10);
    if (a === 5 && b === 8 && x === 7) continue;
    const c = a * x - b;
    if (c <= 0) continue;
    addNum('Algebra', `Solve for x: ${a}x − ${b} = ${c}.`, x, [x + 1, x - 1, x + 2], `${a}x = ${c} + ${b} = ${c + b}, so x = ${x}.`);
    lin2Count += 1;
  }
}

for (const [a, b] of [[3, 4], [5, 2], [6, 3], [7, 5], [8, 4], [9, 6], [10, 3], [12, 5], [15, 4], [11, 7], [13, 6], [14, 8]]) {
  const total = a + b;
  addNum('Algebra', `Simplify: ${a}x + ${b}x.`, total, [a * b, a - b, total + 1], `Both terms have the same letter x, so add the coefficients: ${a} + ${b} = ${total}. Answer: ${total}x.`, 'x');
}
for (const [a, b] of [[7, 3], [9, 4], [12, 5], [15, 6], [11, 8], [14, 9], [10, 4], [18, 7], [13, 6], [16, 9]]) {
  const diff = a - b;
  addNum('Algebra', `Simplify: ${a}x − ${b}x.`, diff, [a + b, a * b, diff + 2], `Subtract the coefficients: ${a} − ${b} = ${diff}. Answer: ${diff}x.`, 'x');
}

for (const [a, b, c, x] of [[2, 3, 4, 5], [3, 2, 1, 4], [1, 4, 2, 6], [2, 5, 3, 3], [4, 1, 2, 2], [3, 3, 5, 4], [5, 2, 1, 3], [2, 1, 7, 5], [1, 3, 4, 7], [4, 2, 6, 3]]) {
  const value = a * x * x + b * x + c;
  addNum('Algebra', `If x = ${x}, find the value of ${a}x² + ${b}x + ${c}.`, value, [value + a, value - b, a * x * x + c, b * x + c], `Substitute x = ${x}: ${a}(${x})² + ${b}(${x}) + ${c} = ${a * x * x} + ${b * x} + ${c} = ${value}.`);
}

// ---------- Equations & Inequalities ----------
const simulPairs: [number, number][] = [[9, 1], [13, 5], [15, 3], [12, 2], [16, 6], [10, 4], [17, 7], [18, 2], [19, 5], [20, 8], [21, 3], [22, 6], [23, 7], [24, 4], [25, 9]];
for (const [s, d] of simulPairs) {
  if ((s === 11 && d === 3) || (s === 14 && d === 4)) continue;
  const x = (s + d) / 2;
  const y = (s - d) / 2;
  addNum('Equations & Inequalities', `Solve x + y = ${s} and x − y = ${d}. Find x.`, x, [y, y + 1, y - 1, x + 1], `Add the equations: 2x = ${s + d}, so x = ${x}. (Then y = ${y}.)`);
  addNum('Equations & Inequalities', `Solve x + y = ${s} and x − y = ${d}. Find y.`, y, [x, x + 1, x - 1, x + 2, y - 1], `Add the equations: 2x = ${s + d}, so x = ${x}. Then y = ${s} − ${x} = ${y}.`);
}

for (const [b, c] of [[5, 6], [6, 8], [8, 12], [8, 15], [10, 21], [11, 24], [12, 35], [13, 30], [14, 40], [15, 36], [16, 48], [17, 60]]) {
  if ((b === 7 && c === 12) || (b === 9 && c === 14)) continue;
  addNum('Equations & Inequalities', `What is the sum of the roots of x² − ${b}x + ${c} = 0?`, b, [-b, b + 1, c, b - 1], `For ax² + bx + c = 0, the sum of the roots is −b/a = ${b}.`);
  addNum('Equations & Inequalities', `What is the product of the roots of x² − ${b}x + ${c} = 0?`, c, [-c, b, c + 1, c - 1], `The product of the roots is c/a = ${c}.`);
}

for (const [a, b, k] of [[3, 4, 2], [2, 5, 3], [4, 3, 2], [5, 6, 4], [2, 7, 5], [6, 4, 3], [3, 8, 4], [4, 9, 5]]) {
  const c = a * k + b;
  add('Equations & Inequalities', `Solve the inequality: ${a}x − ${b} < ${c - 2 * b}.`, `x < ${k}`, [`x > ${k}`, `x < ${k + 1}`, `x > ${k - 1}`], `${a}x < ${c - 2 * b} + ${b} = ${a * k}, so x < ${k}.`);
  add('Equations & Inequalities', `Solve the inequality: ${a}x + ${b} > ${a * k + b}.`, `x > ${k}`, [`x < ${k}`, `x > ${k + 1}`, `x < ${k - 1}`], `${a}x > ${a * k}, so x > ${k}.`);
}

for (const [p, q] of [[2, 3], [2, 5], [3, 4], [3, 7], [4, 5], [4, 6], [5, 6], [6, 7], [1, 8], [2, 9], [3, 8]]) {
  const s = p + q;
  const product = p * q;
  addNum('Equations & Inequalities', `Solve x² − ${s}x + ${product} = 0. What is the smaller root?`, Math.min(p, q), [Math.max(p, q), s, product, Math.min(p, q) + 1], `Factorise: (x − ${p})(x − ${q}) = 0, so x = ${p} or x = ${q}. The smaller root is ${Math.min(p, q)}.`);
}

// ---------- Sequences & Series ----------
let apCount = 0;
for (let a = 1; a <= 12 && apCount < 20; a += 1) {
  for (let d = 2; d <= 9 && apCount < 20; d += 1) {
    const n = 5 + ((a + d) % 12);
    if ((a === 4 && d === 3 && n === 10) || (a === 7 && d === 5 && n === 8)) continue;
    const term = a + (n - 1) * d;
    addNum('Sequences & Series', `The first term of an AP is ${a} and its common difference is ${d}. Find the ${n}th term.`, term, [a + n * d, term + 1, term - d, a + (n - 1) * (d + 1)], `Tₙ = a + (n − 1)d = ${a} + ${n - 1} × ${d} = ${term}.`);
    apCount += 1;
  }
}

let apSumCount = 0;
for (let a = 1; a <= 9 && apSumCount < 18; a += 1) {
  for (let d = 2; d <= 8 && apSumCount < 18; d += 1) {
    const n = 5 + ((a * d) % 8);
    if ((a === 2 && d === 3 && n === 10) || (a === 3 && d === 4 && n === 6)) continue;
    const sum = (n * (2 * a + (n - 1) * d)) / 2;
    addNum('Sequences & Series', `Find the sum of the first ${n} terms of the AP ${a}, ${a + d}, ${a + 2 * d}, ...`, sum, [sum + n, sum - d, (n * (a + (n - 1) * d)) / 2, sum * 2], `a = ${a}, d = ${d}. Sₙ = n/2 × [2a + (n − 1)d] = ${n}/2 × [${2 * a} + ${(n - 1) * d}] = ${sum}.`);
    apSumCount += 1;
  }
}

let gpCount = 0;
for (const a of [1, 2, 3, 4, 5]) {
  for (const r of [2, 3, 4]) {
    for (const n of [4, 5, 6, 7]) {
      if (gpCount >= 20) break;
      if (a === 2 && r === 3 && n === 5) continue;
      if ((a + r + n) % 2 !== 0) continue;
      const term = a * r ** (n - 1);
      addNum('Sequences & Series', `The first term of a GP is ${a} and its common ratio is ${r}. Find the ${n}th term.`, term, [a * r ** n, term * r, term + a, a * r ** (n - 2)], `Tₙ = arⁿ⁻¹, so T${n} = ${a} × ${r}${sup(n - 1)} = ${term}.`);
      gpCount += 1;
    }
    if (gpCount >= 20) break;
  }
  if (gpCount >= 20) break;
}

for (const [d, t2] of [[3, 7], [4, 9], [5, 12], [6, 15], [2, 8], [7, 11], [3, 13], [8, 20], [4, 15], [5, 18]]) {
  const t5 = t2 + 3 * d;
  addNum('Sequences & Series', `The 5th term of an AP is ${t5} and the 2nd term is ${t2}. Find the common difference.`, d, [d + 1, d - 1, d * 2, t5 - t2], `T₅ − T₂ = ${t5} − ${t2} = ${t5 - t2}, and T₅ − T₂ = 3d. So d = ${t5 - t2}/3 = ${d}.`);
}

// ---------- Geometry & Mensuration ----------
for (const r of [14, 21, 28, 35, 42, 49, 56, 63]) {
  const area = ((22 / 7) * r * r);
  const valid = [area / 2, area * 2, (22 / 7) * r, r * r].filter((v) => v !== area);
  add('Geometry & Mensuration', `Find the area of a circle with radius ${r} cm. (Take π = 22/7)`, `${fmt(area)} cm²`, valid.map((v) => `${fmt(v)} cm²`), `Area = πr² = 22/7 × ${r} × ${r} = ${fmt(area)} cm².`);
}
for (const d of [14, 28, 42, 56, 70]) {
  const r = d / 2;
  const area = (22 / 7) * r * r;
  add('Geometry & Mensuration', `Find the area of a circle with diameter ${d} cm. (Take π = 22/7)`, `${fmt(area)} cm²`, [`${fmt(area * 2)} cm²`, `${fmt(area / 2)} cm²`, `${fmt((22 / 7) * d)} cm²`], `Radius = diameter ÷ 2 = ${r} cm. Area = πr² = 22/7 × ${r} × ${r} = ${fmt(area)} cm².`);
}

const rectPairs: [number, number][] = [[8, 3], [10, 4], [15, 6], [7, 5], [9, 4], [11, 7], [14, 8], [18, 6], [20, 9], [13, 5], [16, 7], [25, 10], [6, 4], [12, 8], [9, 7], [11, 6], [15, 9], [17, 4], [22, 8], [30, 12]];
for (const [l, w] of rectPairs) {
  const per = 2 * (l + w);
  const area = l * w;
  add('Geometry & Mensuration', `Find the perimeter of a rectangle that is ${l} cm long and ${w} cm wide.`, `${per} cm`, [`${area} cm`, `${l + w} cm`, `${per * 2} cm`], `Perimeter = 2(l + w) = 2(${l} + ${w}) = ${per} cm.`);
  add('Geometry & Mensuration', `Find the area of a rectangle that is ${l} cm long and ${w} cm wide.`, `${area} cm²`, [`${per} cm²`, `${l + w} cm²`, `${area * 2} cm²`], `Area = length × width = ${l} × ${w} = ${area} cm².`);
}

for (const [r, h] of [[14, 5], [7, 20], [21, 4], [28, 2], [7, 15], [14, 3], [21, 2], [35, 4], [14, 10], [28, 5]]) {
  const vol = (22 / 7) * r * r * h;
  const area = (22 / 7) * r * r;
  const curved = 2 * (22 / 7) * r * h;
  add('Geometry & Mensuration', `Find the volume of a cylinder with radius ${r} cm and height ${h} cm. (Take π = 22/7)`, `${fmt(vol)} cm³`, [`${fmt(area)} cm³`, `${fmt(curved)} cm³`, `${fmt(vol * 2)} cm³`, `${fmt(vol / 2)} cm³`], `Volume = πr²h = 22/7 × ${r} × ${r} × ${h} = ${fmt(vol)} cm³.`);
}

for (const [a, b] of [[35, 72], [40, 65], [52, 48], [63, 47], [28, 84], [75, 55], [31, 49], [44, 66], [37, 58], [25, 95], [68, 42], [81, 39], [57, 43], [29, 61], [46, 74]]) {
  const c = 180 - a - b;
  add('Geometry & Mensuration', `Two angles of a triangle are ${a}° and ${b}°. Find the third angle.`, `${c}°`, [`${a + b}°`, `${c + 5}°`, `${c - 5}°`, `${90 - a}°`], `Angles in a triangle add to 180°: 180° − (${a}° + ${b}°) = ${c}°.`);
}

for (const [a, b, h] of [[6, 10, 4], [5, 9, 6], [10, 16, 5], [7, 13, 8], [12, 18, 4], [9, 15, 10], [14, 22, 6], [8, 14, 7], [11, 17, 9], [4, 12, 10]]) {
  const area = ((a + b) * h) / 2;
  add('Geometry & Mensuration', `Find the area of a trapezium with parallel sides ${a} cm and ${b} cm and height ${h} cm.`, `${fmt(area)} cm²`, [`${fmt((a + b) * h)} cm²`, `${fmt(a * b)} cm²`, `${fmt(((a - b) * h) / 2)} cm²`], `Area = ½(a + b)h = ½(${a} + ${b})(${h}) = ${fmt(area)} cm².`);
}

for (const [name, n] of [['heptagon', 7], ['octagon', 8], ['nonagon', 9], ['decagon', 10], ['undecagon', 11], ['dodecagon', 12]] as [string, number][]) {
  const sum = (n - 2) * 180;
  add('Geometry & Mensuration', `What is the sum of the interior angles of a regular ${name}?`, `${sum}°`, [`${sum + 180}°`, `${sum - 180}°`, `${sum + 360}°`, `${Math.round(sum / 2)}°`], `Sum = (n − 2) × 180° = (${n} − 2) × 180° = ${sum}°.`);
}

// ---------- Trigonometry ----------
const trigValues: Record<string, string[]> = {
  sin: ['0', '1/2', '√2/2', '√3/2', '1', '−1/2', '−√2/2', '−√3/2', '−1'],
  cos: ['1', '√3/2', '√2/2', '1/2', '0', '−1/2', '−√2/2', '−√3/2', '−1'],
  tan: ['0', '1/√3', '1', '√3', '−√3', '−1', '−1/√3'],
};
const sinTable: [number, string][] = [[0, '0'], [30, '1/2'], [45, '√2/2'], [60, '√3/2'], [90, '1'], [120, '√3/2'], [135, '√2/2'], [150, '1/2'], [180, '0'], [210, '−1/2'], [225, '−√2/2'], [240, '−√3/2'], [270, '−1'], [300, '−√3/2'], [315, '−√2/2'], [330, '−1/2']];
const cosTable: [number, string][] = [[0, '1'], [30, '√3/2'], [45, '√2/2'], [60, '1/2'], [90, '0'], [120, '−1/2'], [135, '−√2/2'], [150, '−√3/2'], [180, '−1'], [210, '−√3/2'], [225, '−√2/2'], [240, '−1/2'], [270, '0'], [300, '1/2'], [315, '√2/2'], [330, '√3/2']];
const tanTable: [number, string][] = [[0, '0'], [30, '1/√3'], [45, '1'], [60, '√3'], [120, '−√3'], [135, '−1'], [150, '−1/√3'], [180, '0'], [225, '1'], [240, '√3'], [300, '−√3'], [315, '−1'], [330, '−1/√3']];
for (const [angle, value] of sinTable) {
  if (angle === 30 || angle === 60 || angle === 90) continue;
  add('Trigonometry', `What is the value of sin ${angle}°?`, value, trigValues.sin.filter((v) => v !== value), `From the special angles table, sin ${angle}° = ${value}.`);
}
for (const [angle, value] of cosTable) {
  if (angle === 0 || angle === 60) continue;
  add('Trigonometry', `What is the value of cos ${angle}°?`, value, trigValues.cos.filter((v) => v !== value), `From the special angles table, cos ${angle}° = ${value}.`);
}
for (const [angle, value] of tanTable) {
  if (angle === 45) continue;
  add('Trigonometry', `What is the value of tan ${angle}°?`, value, trigValues.tan.filter((v) => v !== value), `From the special angles table, tan ${angle}° = ${value}.`);
}

for (const h of [12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34]) {
  const opp = h / 2;
  add('Trigonometry', `In a right-angled triangle, angle θ is 30° and the hypotenuse is ${h} cm. Find the length of the side opposite θ.`, `${opp} cm`, [`${h} cm`, `${h - 2} cm`, `${fmt(h / 3)} cm`], `sin θ = opposite / hypotenuse, so sin 30° = x / ${h}. Then x = ${h} × 1/2 = ${opp} cm.`);
  add('Trigonometry', `In a right-angled triangle, angle θ is 60° and the hypotenuse is ${h} cm. Find the side adjacent to θ.`, `${opp} cm`, [`${h} cm`, `${h - 2} cm`, `${fmt(h / 3)} cm`], `cos θ = adjacent / hypotenuse, so cos 60° = x / ${h}. Then x = ${h} × 1/2 = ${opp} cm.`);
}

const triples: [number, number, number][] = [[6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [7, 24, 25], [12, 16, 20], [10, 24, 26], [15, 20, 25], [20, 21, 29], [18, 24, 30], [9, 40, 41], [12, 35, 37]];
for (const [a, b, c] of triples) {
  add('Trigonometry', `A right-angled triangle has two shorter sides of ${a} cm and ${b} cm. Find the length of the hypotenuse.`, `${c} cm`, [`${a + b} cm`, `${c + 2} cm`, `${c - 2} cm`], `By Pythagoras: c² = a² + b² = ${a * a} + ${b * b} = ${c * c}, so c = ${c} cm.`);
}

for (const [deg, rad] of [[30, 'π/6 rad'], [45, 'π/4 rad'], [60, 'π/3 rad'], [90, 'π/2 rad'], [120, '2π/3 rad'], [135, '3π/4 rad'], [150, '5π/6 rad'], [180, 'π rad'], [240, '4π/3 rad'], [270, '3π/2 rad'], [300, '5π/3 rad'], [360, '2π rad']] as [number, string][]) {
  add('Trigonometry', `Convert ${deg}° to radians.`, rad, ['π/6 rad', 'π/4 rad', 'π/3 rad', 'π/2 rad', '2π/3 rad', '5π/6 rad', 'π rad', '3π/2 rad', '2π rad'].filter((v) => v !== rad), `${deg}° × π/180° = ${rad}.`);
}

// ---------- Coordinate Geometry ----------
const offsets: [number, number, number][] = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [7, 24, 25], [12, 16, 20], [15, 20, 25], [10, 24, 26], [20, 21, 29]];
let distCount = 0;
for (let k = 0; k < offsets.length && distCount < 20; k += 1) {
  const [dx, dy, d] = offsets[k];
  for (let start = 0; start < 2 && distCount < 20; start += 1) {
    const x1 = 1 + ((k + start * 3) % 8);
    const y1 = 2 + ((k * 2 + start) % 7);
    const x2 = x1 + dx;
    const y2 = y1 + dy;
    if ((x1 === 1 && y1 === 2 && x2 === 4 && y2 === 6) || (x1 === 2 && y1 === 3 && x2 === 10 && y2 === 9)) continue;
    addNum('Coordinate Geometry', `Find the distance between A(${x1}, ${y1}) and B(${x2}, ${y2}).`, d, [d + 1, dx + dy, d - 1], `d = √[(${x2} − ${x1})² + (${y2} − ${y1})²] = √(${dx * dx} + ${dy * dy}) = √${d * d} = ${d}.`);
    distCount += 1;
  }
}

let midCount = 0;
for (let a = 1; a <= 9 && midCount < 20; a += 1) {
  for (let b = 1; b <= 5 && midCount < 20; b += 1) {
    const x1 = a;
    const y1 = b;
    const x2 = x1 + 2 * (b + 2);
    const y2 = y1 + 2 * (a + 1);
    if (x1 === 2 && y1 === 4 && x2 === 8 && y2 === 10) continue;
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    add('Coordinate Geometry', `Find the midpoint of the line segment joining (${x1}, ${y1}) and (${x2}, ${y2}).`, `(${mx}, ${my})`, [`(${x2 - x1}, ${y2 - y1})`, `(${mx + 1}, ${my})`, `(${mx}, ${my + 1})`], `Midpoint = ((${x1} + ${x2})/2, (${y1} + ${y2})/2) = (${mx}, ${my}).`);
    midCount += 1;
  }
}

let gradCount = 0;
for (const m of [2, 3, 4, 5, 6, -2, -3]) {
  for (let x1 = 1; x1 <= 8 && gradCount < 18; x1 += 2) {
    const dx = 2 + ((x1 + Math.abs(m)) % 3);
    const x2 = x1 + dx;
    const y1 = 1 + ((x1 * m + 20) % 9);
    const y2 = y1 + m * dx;
    if ((x1 === 1 && y1 === 2 && x2 === 5 && y2 === 10) || y2 < 0) continue;
    addNum('Coordinate Geometry', `Find the gradient of the line joining (${x1}, ${y1}) and (${x2}, ${y2}).`, m, [m + 1, m - 1, -m, dx], `Gradient = (${y2} − ${y1})/(${x2} − ${x1}) = ${m * dx}/${dx} = ${m}.`);
    gradCount += 1;
  }
}

for (const [m, c] of [[2, 3], [4, 1], [5, 2], [1, 4], [3, 5], [2, 7], [6, 1], [4, 3], [5, 4], [7, 2], [3, 1], [2, 5]]) {
  if (m === 3 && c === 2) continue;
  add('Coordinate Geometry', `Find the equation of the line with gradient ${m} that passes through (0, ${c}).`, `y = ${m}x + ${c}`, [`y = ${c}x + ${m}`, `y = ${m}x − ${c}`, `y = x + ${m * c}`], `Using y = mx + c with m = ${m} and c = ${c} gives y = ${m}x + ${c}.`);
}

// ---------- Calculus ----------
const termText = (coef: number, exp: number) => (exp === 1 ? `${coef}x` : exp === 0 ? `${coef}` : `${coef}x${sup(exp)}`);
for (const a of [2, 3, 5, 6, 7, 8, 9, 10, 11, 12]) {
  for (const n of [2, 3, 4]) {
    if ((a === 4 && n === 3) || (a === 7 && n === 2)) continue;
    if ((a + n) % 2 !== 0) continue;
    const correct = termText(a * n, n - 1);
    add('Calculus', `Differentiate y = ${a}x${sup(n)} with respect to x.`, correct, [termText(a, n - 1), termText(a * n, n), termText(a, n), termText(a * n + 1, n - 1)], `Multiply by the power and reduce it by 1: ${a} × ${n}x${sup(n - 1)} = ${correct}.`);
  }
}
for (const [a, n, b] of [[3, 2, 3], [3, 2, 4], [3, 2, 5], [6, 2, 2], [6, 2, 3], [6, 2, 4], [9, 2, 2], [9, 2, 3], [12, 2, 2], [2, 1, 2], [2, 1, 3], [2, 1, 4], [4, 1, 2], [4, 1, 3], [6, 1, 2], [8, 1, 2], [2, 3, 2], [4, 3, 2], [1, 3, 2], [5, 3, 2], [2, 3, 4], [4, 3, 4]]) {
  if ((a === 3 && n === 2 && b === 2) || (a === 2 && n === 1 && b === 3)) continue;
  const result = (a * b ** (n + 1)) / (n + 1);
  if (!Number.isInteger(result)) continue;
  addNum('Calculus', `Evaluate ∫₀${sup(b)} ${a}x${sup(n)} dx.`, result, [result + a, result * 2, result - 1], `∫${a}x${sup(n)} dx = ${a / (n + 1)}x${sup(n + 1)}. From 0 to ${b}: ${a / (n + 1)}(${b})${sup(n + 1)} = ${result}.`);
}
for (const [a, b, k] of [[1, 3, 2], [2, 1, 3], [3, 2, 4], [2, 4, 1], [1, 5, 2], [4, 1, 3], [3, 1, 5], [2, 3, 2], [5, 2, 3], [1, 2, 6], [4, 3, 2]]) {
  if (a === 1 && b === 5 && k === 3) continue;
  const value = 2 * a * k + b;
  addNum('Calculus', `If y = ${a}x² + ${b}x, find dy/dx at x = ${k}.`, value, [value + 1, value + 2, 2 * a * k, value - 1], `dy/dx = ${2 * a}x + ${b}. At x = ${k}: ${2 * a}(${k}) + ${b} = ${value}.`);
}

// ---------- Statistics ----------
const meanSets: number[][] = [
  [3, 5, 7, 9, 11], [2, 4, 6, 8, 10], [6, 7, 8, 9, 10], [1, 3, 5, 7, 9],
  [5, 8, 11, 14, 17], [4, 6, 8, 10, 12], [7, 9, 11, 13, 15], [2, 6, 10, 14, 18],
  [3, 8, 13, 18, 23], [10, 12, 14, 16, 18], [5, 7, 9, 11, 13], [1, 4, 7, 10, 13],
  [9, 11, 13, 15, 17], [6, 10, 14, 18, 22], [8, 12, 16, 20, 24], [3, 6, 9, 12, 15],
  [4, 9, 14, 19, 24], [7, 10, 13, 16, 19], [2, 5, 8, 11, 14], [11, 13, 15, 17, 19],
  [1, 5, 9, 13, 17], [6, 11, 16, 21, 26], [5, 10, 15, 20, 25],
];
for (const set of meanSets) {
  const sum = set.reduce((t, v) => t + v, 0);
  const mean = sum / set.length;
  const text = set.slice(0, -1).join(', ') + ' and ' + set[set.length - 1];
  addNum('Statistics', `Find the mean of ${text}.`, mean, [mean + 1, mean - 1, mean + 2], `Sum = ${sum}. Mean = ${sum}/${set.length} = ${mean}.`);
}

const medianSets: number[][] = [
  [2, 9, 4, 8, 7], [11, 4, 8, 15, 6], [5, 12, 3, 10, 7], [14, 8, 18, 10, 12],
  [9, 3, 11, 5, 13], [6, 14, 9, 12, 4], [7, 15, 11, 5, 10], [18, 6, 14, 9, 12],
  [4, 10, 16, 8, 12], [3, 7, 12, 9, 5], [13, 17, 9, 15, 11], [8, 16, 12, 20, 10],
  [6, 11, 15, 14, 7], [12, 18, 15, 9, 14], [5, 9, 13, 8, 11], [20, 14, 18, 12, 16],
  [10, 15, 8, 17, 12], [4, 8, 13, 7, 10], [16, 10, 14, 18, 12], [2, 6, 10, 8, 4],
];
for (const set of medianSets) {
  const sorted = [...set].sort((a, b) => a - b);
  const median = sorted[2];
  const text = set.slice(0, -1).join(', ') + ' and ' + set[set.length - 1];
  addNum('Statistics', `Find the median of ${text}.`, median, [median + 1, median - 1, median + 2], `Arrange in order: ${sorted.join(', ')}. The middle value is ${median}.`);
}

for (const [set, mode] of [
  [[2, 5, 5, 1, 5, 3], 5], [[1, 4, 4, 2, 4, 6], 4], [[3, 3, 8, 2, 9, 3], 3], [[6, 7, 7, 1, 2, 7], 7],
  [[2, 2, 9, 4, 8, 2], 2], [[1, 8, 8, 5, 3, 8], 8], [[4, 6, 6, 2, 1, 6], 6], [[9, 9, 3, 5, 7, 9], 9],
  [[10, 2, 10, 4, 6, 10], 10], [[3, 11, 11, 5, 2, 11], 11],
] as [number[], number][]) {
  const text = set.slice(0, -1).join(', ') + ' and ' + set[set.length - 1];
  const others = [...new Set(set)].filter((v) => v !== mode);
  addNum('Statistics', `Find the mode of ${text}.`, mode, [others[0], others[1], mode + 1], `The mode is the value that appears most often: ${mode} appears several times.`);
}

for (const set of [[4, 16, 9, 25, 12], [18, 5, 31, 12, 9], [45, 22, 8, 36, 19], [7, 28, 15, 42, 11], [60, 18, 35, 9, 27], [3, 19, 11, 26, 8], [14, 50, 23, 7, 41], [33, 12, 38, 5, 20], [10, 45, 27, 16, 6], [55, 21, 13, 40, 29]]) {
  const range = Math.max(...set) - Math.min(...set);
  const text = set.slice(0, -1).join(', ') + ' and ' + set[set.length - 1];
  addNum('Statistics', `Find the range of the numbers ${text}.`, range, [range + 1, range - 1, Math.max(...set), Math.min(...set)], `Range = highest − lowest = ${Math.max(...set)} − ${Math.min(...set)} = ${range}.`);
}

// ---------- Probability ----------
const diePool = ['1/6', '1/3', '1/2', '2/3', '5/6'];
for (let k = 1; k <= 5; k += 1) {
  const correct = frac(6 - k, 6);
  add('Probability', `A fair die is rolled once. What is the probability of getting a number greater than ${k}?`, correct, diePool.filter((v) => v !== correct), `Numbers greater than ${k} are ${Array.from({ length: 6 - k }, (_, i) => k + 1 + i).join(', ')}: ${6 - k} of 6 outcomes. Probability = ${correct}.`);
}
for (let k = 2; k <= 6; k += 1) {
  const correct = frac(k - 1, 6);
  add('Probability', `A fair die is rolled once. What is the probability of getting a number less than ${k}?`, correct, diePool.filter((v) => v !== correct), `Numbers less than ${k} are 1 to ${k - 1}: ${k - 1} of 6 outcomes. Probability = ${correct}.`);
}
add('Probability', 'A fair die is rolled once. What is the probability of getting a multiple of 3?', '1/3', ['1/2', '1/6', '2/3'], 'The outcomes are 3 and 6: 2 of 6, so 2/6 = 1/3.');
add('Probability', 'A fair die is rolled once. What is the probability of getting a prime number?', '1/2', ['1/3', '2/3', '1/6'], 'The prime outcomes are 2, 3 and 5: 3 of 6, so 3/6 = 1/2.');
add('Probability', 'A fair die is rolled once. What is the probability of getting a number at most 2?', '1/3', ['1/2', '1/6', '2/3'], 'The outcomes are 1 and 2: 2 of 6, so 2/6 = 1/3.');
add('Probability', 'A fair die is rolled once. What is the probability of getting a number at least 5?', '1/3', ['1/2', '2/3', '1/6'], 'The outcomes are 5 and 6: 2 of 6, so 2/6 = 1/3.');

const bagPairs: [number, number][] = [[2, 3], [1, 4], [3, 7], [5, 3], [2, 5], [4, 7], [3, 4], [5, 7], [2, 9], [6, 5], [7, 5], [4, 3]];
for (const [r, b] of bagPairs) {
  const total = r + b;
  add('Probability', `A bag contains ${r} red balls and ${b} blue balls. One ball is picked at random. What is the probability that it is red?`, frac(r, total), [frac(b, total), frac(r, b), frac(total, r)], `There are ${total} balls in total and ${r} are red, so the probability is ${frac(r, total)}.`);
  add('Probability', `A bag contains ${r} red balls and ${b} blue balls. One ball is picked at random. What is the probability that it is blue?`, frac(b, total), [frac(r, total), frac(b, r), frac(total, b)], `There are ${total} balls in total and ${b} are blue, so the probability is ${frac(b, total)}.`);
}

for (const [prompt, correct, wrong, explanation] of [
  ['A fair coin is tossed once. What is the probability of getting a tail?', '1/2', ['1/4', '1', '0'], 'One favourable outcome out of two equally likely outcomes.'],
  ['Two fair coins are tossed together. What is the probability of getting two heads?', '1/4', ['1/2', '3/4', '1/3'], 'The possible outcomes are HH, HT, TH and TT. Only HH is two heads, so the probability is 1/4.'],
  ['Two fair coins are tossed together. What is the probability of getting two tails?', '1/4', ['1/2', '3/4', '1/3'], 'Only TT gives two tails out of HH, HT, TH and TT, so the probability is 1/4.'],
  ['Two fair coins are tossed together. What is the probability of getting at least one head?', '3/4', ['1/2', '1/4', '1/3'], 'Three outcomes have a head: HH, HT and TH. Probability = 3/4.'],
  ['Two fair coins are tossed together. What is the probability of getting exactly one head?', '1/2', ['1/4', '3/4', '1/3'], 'Two outcomes give exactly one head: HT and TH. Probability = 2/4 = 1/2.'],
  ['Three fair coins are tossed together. What is the probability of getting three heads?', '1/8', ['1/4', '3/8', '1/6'], 'There are 8 equally likely outcomes and only HHH gives three heads, so the probability is 1/8.'],
  ['Three fair coins are tossed together. What is the probability of getting at least one tail?', '7/8', ['1/8', '3/4', '1/2'], 'The only outcome without a tail is HHH, so 7 of 8 outcomes have at least one tail. Probability = 7/8.'],
] as [string, string, string[], string][]) {
  add('Probability', prompt, correct, wrong, explanation);
}

for (const [name, correct] of [['king', '1/13'], ['queen', '1/13'], ['ace', '1/13'], ['heart', '1/4'], ['spade', '1/4'], ['diamond', '1/4'], ['club', '1/4'], ['red card', '1/2'], ['black card', '1/2']] as [string, string][]) {
  add('Probability', `A card is picked at random from a standard pack of 52 playing cards. What is the probability that it is a ${name}?`, correct, ['1/13', '1/4', '1/2', '1/26', '1/3'].filter((v) => v !== correct), `Count the favourable cards and divide by 52. The probability is ${correct}.`);
}

for (const [max, mult] of [[20, 3], [30, 5], [40, 8], [50, 7], [24, 6], [36, 9], [15, 4], [28, 4], [32, 8], [45, 9], [25, 5], [18, 6]]) {
  const count = Math.floor(max / mult);
  add('Probability', `A number is chosen at random from 1 to ${max}. What is the probability that it is a multiple of ${mult}?`, frac(count, max), [frac(mult, max), frac(count + 1, max), frac(max - count, max), frac(count - 1, max)], `The multiples of ${mult} from 1 to ${max} are ${mult}, ${mult * 2}, ..., ${count * mult}: ${count} multiples. Probability = ${frac(count, max)}.`);
}

export const extraMathematicsQuestions = staticBank('mathematics', 'genm', rows);
