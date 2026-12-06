// Rubik's Cube solver entry: reads every instance of the set under
// the input directory, solves each cube with the two-phase solver in
// solver.mjs, and writes the move string to the output directory.
// The solver budgets its work in search nodes, never by the clock, so
// repeated executions write identical bytes.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fromFacelets, MOVE_NAME } from './cube.mjs';
import { initSolver, solve } from './solver.mjs';

const inputDir = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

initSolver();
for (const id of readdirSync(inputDir).sort()) {
  const facelets = readFileSync(join(inputDir, id, 'cube.txt'), 'utf8').trim();
  const state = fromFacelets(facelets);
  if (state === null) throw new Error(`instance ${id}: cube.txt names no cube`);
  const solution = solve(state).map((m) => MOVE_NAME[m]).join(' ');
  mkdirSync(join(outputDir, id), { recursive: true });
  writeFileSync(join(outputDir, id, 'solution.txt'), solution + '\n');
}
