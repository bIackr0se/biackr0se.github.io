---
title: "How often can a gap repeat?"
date: 2026-12-26
description: "In the sequence 0, 1, 3, 5, 8, 11, 15, the gap from 5 to 8 is 3. So is the gap from 8 to 11. I proved a bound on how often the same gap can occur in the first n steps."
tags: ["Mathematics", "Lean 4"]
build:
  list: local
---

## Why 11 comes after 8

Paul Agyemang's [step-echo sequence](https://oeis.org/A399492) starts with 0 and 1. Each new gap depends on how often the previous gap appears as a difference between **any two terms** so far. The two terms needn't be neighbors.

Take the first five terms, **0, 1, 3, 5, 8**. The last gap is 8 − 5 = 3. There are exactly two ways to get a difference of 3 from this list.

- 3 − 0 = 3
- 8 − 5 = 3

The rule says to add one to that count. Two differences give a gap of 3, so the next term is 8 + 3 = **11**.

<details>
<summary>Why does the next gap increase to 4?</summary>
<p>The last gap is still 3. Both original differences still count, and now there's a third, 11 − 8 = 3. The next gap is 3 + 1 = 4, so the sequence continues with 15.</p>
</details>

## The bound

Whenever a gap repeats, it contributes a new pair of terms with that difference. All earlier pairs still count. For example, the first gap of 3 was followed by another 3. The second was followed by 4. In general, if you fix a gap size and list the gaps that follow it, that list is strictly increasing.

Read this backwards. If a gap of 20 occurs ten times, the ten gaps immediately before those occurrences must all be different. Each of those ten values must occur as a difference at least 19 times, because the rule adds one to the count.

For the first n + 1 terms, define two counts.

- **F(D)** counts the gaps of size D between consecutive terms.
- **P(t)** counts distinct gap sizes that appear as differences between at least t pairs of terms, including nonconsecutive ones.

The bound is **F(D) ≤ P(D − 1)** for every integer D ≥ 2. The first gap, 1, has no predecessor.

I [verified this bound in Lean 4](https://github.com/lefttosolve2/open-math-agents/pull/376533) as part of a larger proof. It reduces the work needed to estimate how often large gaps repeat. Agyemang's conjecture that the sequence grows at most on the order of n√n remains open.

## A generating function for octagonal pyramidal numbers

In a separate project, I formalized [Simon Plouffe's formula](https://oeis.org/A002414) for the octagonal pyramidal numbers. The generating function is **x(1 + 5x)/(1 − x)⁴**. Expanding it gives x + 9x² + 30x³ + 70x⁴ + 135x⁵ + …, whose coefficients are the terms of the sequence.

Left to Solve merged the [formal statement](https://github.com/lefttosolve2/open-math-agents/pull/8432) and the [complete proof](https://github.com/lefttosolve2/open-math-agents/pull/13195). I used AI agents to help write both projects in Lean.

<details>
<summary>Why does the denominator have a fourth power?</summary>
<p>Multiplying the series by 1 − x takes successive differences. For example, 9 − 1 gives 8 and 30 − 9 gives 21, so the new series starts with x + 8x² + 21x³.</p>
<p>The coefficients follow a cubic polynomial. After four rounds of subtraction, all terms of degree four and above vanish. What remains is x + 5x².</p>
</details>
