---
title: "The step-echo sequence"
date: 2026-12-26
description: "Start with 0 and 1. Take the difference between the last two numbers. Count how many pairs in the list have that same difference. Add one to the count to get the size of the next step."
tags: ["Mathematics", "Lean 4"]
build:
  list: local
---

## From 0 and 1 to 3, 5 and 8

Each number in the sequence is a term. The difference between consecutive terms is called a **gap**. In [Paul Agyemang's definition](https://oeis.org/A399492), a **pair** can be any two terms, even if other terms lie between them. Subtract the earlier term from the later one and count each pair once.

Here's how the list grows.

- **0, 1.** Only one pair differs by 1, since 1 − 0 = 1. Add one to the count to get a gap of 2. Add that gap to the last term to get 1 + 2 = **3**.
- **0, 1, 3.** The last gap is now 2. Only 3 − 1 gives 2, so the next gap is again 2. The next term is **5**.
- **0, 1, 3, 5.** Now both 3 − 1 and 5 − 3 give 2. Two pairs give a gap of 3, taking us to **8**.

Notice that 5 − 1 = 4 as well. We didn't count it because we were looking for differences of 2. It will matter later.

## How often can a gap repeat?

At **0, 1, 3, 5, 8**, the last gap is 3. Two pairs give that difference, (0, 3) and (5, 8). This is where the distinction matters. If we counted only neighbors, we'd miss (0, 3) and predict 10. Counting both pairs gives the correct next term, **11**.

We now have two consecutive gaps of 3. Can we get a third?

The two old pairs are still there, and 11 − 8 gives us another. With three pairs, the next gap is 4. We get **15**.

A third consecutive gap of 3 is impossible. How often can 3 recur if we allow other gaps in between? I worked on that question for gaps of any size.

## Counting backwards

The first six terms are 0, 1, 3, 5, 8, 11. Their five gaps are **1, 2, 2, 3, 3**. Look one position to the left of each 3. The first follows a 2. The second follows a 3.

Why couldn't both follow a 2? Each time a gap of 2 occurs, it creates another pair of terms that differ by 2. Earlier pairs still count. So each time the rule uses 2, it produces a strictly larger answer than the last time it used 2. It can produce 3 only once.

This property of consecutive gaps also appears in [Yu Masumoto's earlier proof](https://github.com/lefttosolve2/open-math-agents/pull/124713). I used it in reverse. **If a gap of 20 occurs ten times, the ten gaps immediately before it must all have different sizes.**

To produce a gap of 20, the previous gap must have appeared as a difference between exactly 19 pairs at that point. More pairs may appear later. So at the end of the list, we can count how many different gap sizes occur as differences at least 19 times. Each can account for at most one gap of 20.

## The bound on repetitions

Take the first n + 1 terms, which give n gaps. Define two counts on that same list.

- **F(D)** counts how many of the n gaps have size D.
- **P(t)** counts how many distinct gap sizes occur as differences between at least t pairs of terms. Here the two terms can be anywhere in the list.

For every integer D ≥ 2, **F(D) ≤ P(D − 1)**. The proof assigns each occurrence of D to the gap size immediately before it. Every assigned size meets the threshold D − 1, and no size gets used twice. Mathematicians call such an assignment an injection.

I formalized the argument in Lean, a proof assistant that checks each deduction against formal definitions.

<details>
<summary>How does this formula match the Lean code?</summary>
<p>In the <a href="https://github.com/lefttosolve2/open-math-agents/blob/7f85cff763526dbf846eff3fda7a10a3def5e182/reductions/oeis-a399492.R2.H1.R1.lean#L32-L37">merged lemma</a>, the threshold is written as “more than t pairs” and the hypothesis is t + 1 &lt; D. Set t = D − 2. Because the counts are integers, more than D − 2 means at least D − 1.</p>
<p>The cutoff matters. In 0, 1, 3, the gap of 2 occurs once. Neither gap size occurs as a difference twice. Requiring at least D pairs would give the false inequality 1 ≤ 0.</p>
</details>

## When the third 3 appears

At **0, 1, 3, 5, 8, 11**, only two gap sizes occur as differences at least twice. We have two pairs at distance 2 and three at distance 3. So P(2) = 2. There are also two gaps of 3, so F(3) = 2. The bound is exact.

Now include **15**. The last gap is 15 − 11 = 4. For the first time, we need that difference we passed over at the start, **5 − 1 = 4**. Those are the only two pairs at distance 4. The next gap is 3, taking us to 18.

The three gaps of 3 followed gaps of 2, 3 and 4, respectively. All three sizes now meet the threshold, and the bound is exact again. **F(3) = P(2) = 3.**

## How this helps with the growth question

Number the terms starting at index 0. Agyemang [conjectured](https://oeis.org/A399492) that the term at index n is at most a constant times n√n for all sufficiently large n. This is what the notation O(n√n) means. Since the sequence starts at zero, that term is the sum of the first n gaps. A large gap contributes once each time it occurs, so its frequency matters as much as its size.

One [existing proof strategy](https://github.com/lefttosolve2/open-math-agents/pull/125443) asks for a bound on the sum of the squared frequencies F(D)². Squaring gives more weight to gaps that repeat often. My [contribution](https://github.com/lefttosolve2/open-math-agents/pull/376533) shows how to handle the large gaps if another estimate in that strategy holds. The growth conjecture remains open.

<details>
<summary>Which estimates are still needed?</summary>
<p>Let s be the smallest integer strictly greater than √n. For D &gt; s, the inequality above gives F(D) ≤ P(s). Multiplying by F(D) and summing over these large gaps gives a total of at most n P(s), since all frequencies together sum to n.</p>
<p>The <a href="https://github.com/lefttosolve2/open-math-agents/blob/7f85cff763526dbf846eff3fda7a10a3def5e182/reductions/oeis-a399492.R2.H1.R1.lean#L151-L208">second lemma</a> shows that the proposed estimate for nonconsecutive pairs would give P(s) = O(√n). Two estimates remain to be proved. The sum of F(D)² for D ≤ s must be O(n√n). And if B(D) counts nonconsecutive pairs at distance D, the sum of B(D)² over all observed gap sizes must also be O(n√n).</p>
</details>

## A second use for differences

In [another project](https://oeis.org/A002414), I used differences to check a formula for the octagonal pyramidal numbers, which begin 1, 9, 30, 70, 135.

A generating function stores a sequence as the coefficients of a power series. Here the series begins **x + 9x² + 30x³ + 70x⁴ + 135x⁵ + …**. Simon Plouffe proposed that the entire series equals **x(1 + 5x)/(1 − x)⁴**.

<details>
<summary>Where does the fourth power come from?</summary>
<p>Multiplying the series by 1 − x takes successive differences. For example, 9 − 1 gives 8 and 30 − 9 gives 21, so the new series starts with x + 8x² + 21x³.</p>
<p>The original coefficients follow a cubic polynomial. Its fourth differences vanish. After four multiplications by 1 − x, only x + 5x² remains. Dividing by (1 − x)⁴ recovers Plouffe's formula.</p>
</details>

Left to Solve merged the [formal statement](https://github.com/lefttosolve2/open-math-agents/pull/8432) and the [complete proof](https://github.com/lefttosolve2/open-math-agents/pull/13195). I used AI agents to help write both projects in Lean.
