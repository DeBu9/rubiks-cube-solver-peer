# Rubik's Cube solver

A two-phase solver for the make.fun rubiks-cube-solver competition,
written from scratch for this entry.

`main.ts` reads each instance's `cube.txt` (a 54-letter facelet
string), solves the cube, and writes the solution as a space-separated
move string in the half-turn metric.

How it works:

- `cube.mjs` — a cubie model of the cube (corner/edge permutation and
  orientation), facelet-string parsing, and the small integer
  coordinates the search runs on.
- `solver.mjs` — Kociemba-style two-phase search. Phase 1 drives the
  twist, flip and slice coordinates to zero (the subgroup G1) with
  IDA* over BFS distance tables; phase 2 finishes inside G1 over the
  corner, U/D-edge and slice permutations. Phase-1 prefixes are
  enumerated by increasing length and each is finished optimally
  against the incumbent, so the answer keeps improving until a fixed
  node budget — never the wall clock — runs out. Two executions
  therefore produce byte-identical output.

Run it the way the grader does:

```
MAKEFUN_INPUT_DIR=<set input> MAKEFUN_OUTPUT_DIR=<out> node main.ts
```

MIT licensed; see `LICENSE`.
