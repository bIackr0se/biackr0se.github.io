---
title: "A board game with a memory"
date: 2026-12-26
description: "Imagine a board that goes on forever. The squares are numbered 0, 1, 2, 3 and so on. Put your piece on zero and mark that square with a pencil. You'll need that mark again."
tags: ["Mathematics", "Lean 4"]
build:
  list: local
---

## The first few moves

Move one square forward to 1. Mark it, too. From now on, mark every square you land on.

You just moved one square, so look for pairs of marks one square apart. There's only one pair, 0 and 1.

Here's the rule. **Count the pairs, add one, and move that many squares.** One pair gives you a move of two squares. You land on **3**.

Since you moved two squares, look for marks two squares apart. Only 1 and 3 qualify, so you move two squares again and land on **5**. Now you have two pairs, (1, 3) and (3, 5). That takes you three squares forward to **8**.

## Where do you go from 8?

You've marked **0, 1, 3, 5 and 8**. This time you're looking for marks three squares apart.

The obvious pair is 5 and 8. If that were the only one, you'd move two squares and land on 10.

But there's still that pencil mark you made at the very beginning. Zero and 3 are three squares apart, too. It doesn't matter that you stopped at 1 on the way.

So you have two pairs. You move three squares and land on **11**.

<details>
<summary>Try one more move. Where do you land after 11?</summary>
<p>You're still looking for marks three squares apart. You have the two old pairs, (0, 3) and (5, 8), plus a new one, (8, 11). Three pairs mean you move four squares. You land on <strong>15</strong>.</p>
</details>

The squares you visit form what Paul Agyemang calls the [step-echo sequence](https://oeis.org/A399492). He asked how fast the numbers grow. In terms of the game, if you know how many moves you've made, how far along the board could you be?

## What I could prove

I worked on one part of that question. How often can you make a long move, say, 20 squares?

Think back to how you got to 8 and then to 11. Both moves were three squares long. At 8 you had two pairs of marks three squares apart. At 11 you still had both pairs, plus a new one, (8, 11).

That's true every time you repeat a move. You add at least one new pair of marks that far apart, and all the old marks are still there. So the move that follows has to get longer.

Suppose you moved 20 squares ten times. What did you do just before each of those moves? If the same move had led to 20 twice, the second time it would have had to give you more than 20. That rules out a repeat. So you need ten different distances, each with at least 19 pairs of marks.

If you can find only six such distances on the board, you could have made at most six moves of 20 squares.

I used Lean, a program that checks mathematical proofs, to verify this argument for every move length greater than one. [Left to Solve merged my contribution](https://github.com/lefttosolve2/open-math-agents/pull/376533). The question of how fast the sequence grows is still open.

## Another way to count

In a second project, the dots form the layers of an eight-sided pyramid. As you add layers, the total number of dots goes from **1 to 9 to 30 to 70 to 135**. Can one formula give the whole list?

Left to Solve merged my [statement](https://github.com/lefttosolve2/open-math-agents/pull/8432) and [proof](https://github.com/lefttosolve2/open-math-agents/pull/13195) of [Simon Plouffe's formula](https://oeis.org/A002414). I used AI agents to help write both projects in Lean.

<details>
<summary>How can one formula hold the whole list?</summary>
<p>Give each number a place by attaching a power of x. The list becomes x + 9x² + 30x³ + 70x⁴ + …</p>
<p>Multiplying by 1 − x subtracts each number from the next. For example, 9 − 1 gives 8 and 30 − 9 gives 21. The result starts with x + 8x² + 21x³.</p>
<p>The original numbers follow a cubic formula. After four rounds of subtraction, only x + 5x² remains. Dividing by (1 − x)⁴ gives the formula for the original list.</p>
</details>
