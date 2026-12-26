---
title: "What comes after 0, 1, 3, 5?"
date: 2026-12-26
description: "The jump from 3 to 5 is 2. How many pairs of numbers in the list are 2 apart? Add one to your count. That's how far to jump from 5."
tags: ["Mathematics", "Lean 4"]
build:
  list: local
---

## The next number is 8

The pairs (1, 3) and (3, 5) both differ by 2. Add one to the count and you get a jump of 3. So the next number is 5 + 3 = **8**.

Use the same rule after each jump. Now the list is **0, 1, 3, 5, 8**. The last jump was 3. Can you find all the pairs that differ by 3? The numbers in a pair can be anywhere in the list.

<details>
<summary>Check the next number</summary>
<p>The pairs are 0 and 3, and 5 and 8. Two pairs give another jump of 3, so the list continues with <strong>11</strong>.</p>
</details>

Paul Agyemang called this the [step-echo sequence](https://oeis.org/A399492). He asked how fast the numbers grow as you keep adding terms. I worked on one part of that question. In a list of a given length, how often can the same big jump occur?

## How often can a jump repeat?

Look at the two jumps of 2 in **0, 1, 3, 5, 8**. After the first one, the list jumped by 2 again. After the second, it jumped by 3.

There is a reason the second answer had to be bigger. Every time you jump by 2, you create a new pair of numbers that differ by 2. All the old pairs still count. So each time the rule sees a jump of 2, it gives a bigger answer than it did last time.

That works for any jump size. It also lets us reason backwards. Suppose you find ten jumps of 20. Look at the jump just before each one. You must find ten different sizes. Each of those ten sizes must have turned up as a difference between **at least 19 pairs** of numbers. Otherwise the rule could never have given 20.

That gives a way to limit how often a large jump can happen. Count how many different sizes have enough pairs to produce it.

## What I proved

I used [Lean](https://lean-lang.org/), a program that checks mathematical arguments, to verify that counting rule for every jump size greater than one. [Left to Solve merged the proof](https://github.com/lefttosolve2/open-math-agents/pull/376533) as part of a larger argument. The question of how fast the sequence grows remains open.

## A second sequence

The numbers **1, 9, 30, 70, 135** count the dots in pyramids built from octagonal layers. Here the question was whether one formula gives the right count for every pyramid size.

Left to Solve merged my [statement](https://github.com/lefttosolve2/open-math-agents/pull/8432) and [proof](https://github.com/lefttosolve2/open-math-agents/pull/13195) of [Simon Plouffe's formula](https://oeis.org/A002414). I used AI agents to help write both projects in Lean.

<details>
<summary>How can one formula hold the whole list?</summary>
<p>Give each number a place by attaching a power of x. The list becomes x + 9x² + 30x³ + 70x⁴ + …</p>
<p>Multiplying by 1 − x subtracts each number from the next. For example, 9 − 1 gives 8 and 30 − 9 gives 21. The result starts with x + 8x² + 21x³.</p>
<p>The original numbers follow a cubic formula. After four rounds of subtraction, only x + 5x² remains. Dividing by (1 − x)⁴ gives the formula for the original list.</p>
</details>
