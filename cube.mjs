// Cubie model of the 3x3x3 cube, written for this entry.
//
// Pieces are numbered the usual Kociemba way:
//   corners  0 URF, 1 UFL, 2 ULB, 3 UBR, 4 DFR, 5 DLF, 6 DBL, 7 DRB
//   edges    0 UR, 1 UF, 2 UL, 3 UB, 4 DR, 5 DF, 6 DL, 7 DB,
//            8 FR, 9 FL, 10 BL, 11 BR
// A state is four plain arrays: cp/co hold the corner permutation and
// twist, ep/eo the edge permutation and flip. cp[i] is the corner cubie
// sitting at corner position i, and co[i] says how far it is twisted
// away from its home orientation (the U/D facelet of the cubie is the
// reference: co counts the clockwise twists that bring it back).
//
// A move is an integer 0..17: face = move / 3 in the order U R F D L B,
// power = move % 3 (0 clockwise quarter, 1 half, 2 counter-clockwise),
// each counting once in the half-turn metric.

export const FACES = 'URFDLB';
export const MOVE_NAME = [];
for (let m = 0; m < 18; m++) MOVE_NAME.push(FACES[(m / 3) | 0] + ['', '2', "'"][m % 3]);

// The six clockwise quarter turns. Each entry says, for every position,
// which cubie moves into it and how its orientation changes.
const QUARTER = [
  // U
  { cp: [3, 0, 1, 2, 4, 5, 6, 7], co: [0, 0, 0, 0, 0, 0, 0, 0],
    ep: [3, 0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  // R
  { cp: [4, 1, 2, 0, 7, 5, 6, 3], co: [2, 0, 0, 1, 1, 0, 0, 2],
    ep: [8, 1, 2, 3, 11, 5, 6, 7, 4, 9, 10, 0], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  // F
  { cp: [1, 5, 2, 3, 0, 4, 6, 7], co: [1, 2, 0, 0, 2, 1, 0, 0],
    ep: [0, 9, 2, 3, 4, 8, 6, 7, 1, 5, 10, 11], eo: [0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0] },
  // D
  { cp: [0, 1, 2, 3, 5, 6, 7, 4], co: [0, 0, 0, 0, 0, 0, 0, 0],
    ep: [0, 1, 2, 3, 5, 6, 7, 4, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  // L
  { cp: [0, 2, 6, 3, 4, 1, 5, 7], co: [0, 1, 2, 0, 0, 2, 1, 0],
    ep: [0, 1, 10, 3, 4, 5, 9, 7, 8, 2, 6, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0] },
  // B
  { cp: [0, 1, 3, 7, 4, 5, 2, 6], co: [0, 0, 1, 2, 0, 0, 2, 1],
    ep: [0, 1, 2, 11, 4, 5, 6, 10, 8, 9, 3, 7], eo: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1] },
];

export function identityState() {
  return {
    cp: [0, 1, 2, 3, 4, 5, 6, 7], co: [0, 0, 0, 0, 0, 0, 0, 0],
    ep: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  };
}

export function cloneState(s) {
  return { cp: s.cp.slice(), co: s.co.slice(), ep: s.ep.slice(), eo: s.eo.slice() };
}

// Returns state a followed by transform b (b in the same shape as a
// state): the cubie that lands at position i is the one b names there,
// read through a, with orientations added.
export function multiply(a, b) {
  const cp = new Array(8), co = new Array(8), ep = new Array(12), eo = new Array(12);
  for (let i = 0; i < 8; i++) {
    const from = b.cp[i];
    cp[i] = a.cp[from];
    co[i] = (a.co[from] + b.co[i]) % 3;
  }
  for (let i = 0; i < 12; i++) {
    const from = b.ep[i];
    ep[i] = a.ep[from];
    eo[i] = (a.eo[from] + b.eo[i]) % 2;
  }
  return { cp, co, ep, eo };
}

// The 18 move transforms, built by repeating the quarter turns.
export const MOVE_CUBE = [];
for (let face = 0; face < 6; face++) {
  let acc = identityState();
  for (let power = 0; power < 3; power++) {
    acc = multiply(acc, QUARTER[face]);
    MOVE_CUBE.push(acc);
  }
}

export function applyMove(state, move) {
  return multiply(state, MOVE_CUBE[move]);
}

export function applyMoves(state, moves) {
  let s = state;
  for (const m of moves) s = multiply(s, MOVE_CUBE[m]);
  return s;
}

export function isSolved(s) {
  for (let i = 0; i < 8; i++) if (s.cp[i] !== i || s.co[i] !== 0) return false;
  for (let i = 0; i < 12; i++) if (s.ep[i] !== i || s.eo[i] !== 0) return false;
  return true;
}

// ---- facelet strings -------------------------------------------------
// Face order U R F D L B, nine facelets each, row by row as the face is
// seen from outside (the layout the task's cube.txt uses). The tables
// below name, for each cubie position, the facelets it covers, starting
// with the U/D facelet for corners and the "primary" facelet for edges.
const CORNER_FACELET = [
  [8, 9, 20], [6, 18, 38], [0, 36, 47], [2, 45, 11],
  [29, 26, 15], [27, 44, 24], [33, 53, 42], [35, 17, 51],
];
const EDGE_FACELET = [
  [5, 10], [7, 19], [3, 37], [1, 46], [32, 16], [28, 25],
  [30, 43], [34, 52], [23, 12], [21, 41], [50, 39], [48, 14],
];
const CORNER_COLOR = ['URF', 'UFL', 'ULB', 'UBR', 'DFR', 'DLF', 'DBL', 'DRB'];
const EDGE_COLOR = ['UR', 'UF', 'UL', 'UB', 'DR', 'DF', 'DL', 'DB', 'FR', 'FL', 'BL', 'BR'];

export function toFacelets(s) {
  const out = new Array(54);
  for (let f = 0; f < 6; f++) out[9 * f + 4] = FACES[f];
  for (let i = 0; i < 8; i++) {
    const cols = CORNER_COLOR[s.cp[i]];
    for (let n = 0; n < 3; n++) out[CORNER_FACELET[i][(n + s.co[i]) % 3]] = cols[n];
  }
  for (let i = 0; i < 12; i++) {
    const cols = EDGE_COLOR[s.ep[i]];
    for (let n = 0; n < 2; n++) out[EDGE_FACELET[i][(n + s.eo[i]) % 2]] = cols[n];
  }
  return out.join('');
}

// Parses a 54-letter facelet string into a cubie state, or returns null
// when the string names no reachable cube.
export function fromFacelets(str) {
  if (typeof str !== 'string' || str.length !== 54) return null;
  const s = identityState();
  for (let i = 0; i < 8; i++) {
    let ori = 0;
    while (ori < 3 && str[CORNER_FACELET[i][ori]] !== 'U' && str[CORNER_FACELET[i][ori]] !== 'D') ori++;
    if (ori === 3) return null;
    const want = str[CORNER_FACELET[i][ori]]
      + str[CORNER_FACELET[i][(ori + 1) % 3]]
      + str[CORNER_FACELET[i][(ori + 2) % 3]];
    const j = CORNER_COLOR.indexOf(want);
    if (j < 0) return null;
    s.cp[i] = j;
    s.co[i] = ori;
  }
  for (let i = 0; i < 12; i++) {
    const a = str[EDGE_FACELET[i][0]], b = str[EDGE_FACELET[i][1]];
    let j = EDGE_COLOR.indexOf(a + b);
    if (j >= 0) { s.ep[i] = j; s.eo[i] = 0; continue; }
    j = EDGE_COLOR.indexOf(b + a);
    if (j < 0) return null;
    s.ep[i] = j;
    s.eo[i] = 1;
  }
  return s;
}

// ---- coordinates -----------------------------------------------------
// Small integer encodings of parts of the state; the solver searches
// over these. Each getter has a matching setter that rebuilds a state
// carrying that coordinate (other parts identity), which is how the
// move tables are generated.

export function getTwist(s) {
  let v = 0;
  for (let i = 0; i < 7; i++) v = 3 * v + s.co[i];
  return v;
}
export function setTwist(state, v) {
  let sum = 0;
  for (let i = 6; i >= 0; i--) { state.co[i] = v % 3; sum += state.co[i]; v = (v / 3) | 0; }
  state.co[7] = (3 - (sum % 3)) % 3;
}

export function getFlip(s) {
  let v = 0;
  for (let i = 0; i < 11; i++) v = 2 * v + s.eo[i];
  return v;
}
export function setFlip(state, v) {
  let sum = 0;
  for (let i = 10; i >= 0; i--) { state.eo[i] = v % 2; sum += state.eo[i]; v = (v / 2) | 0; }
  state.eo[11] = (2 - (sum % 2)) % 2;
}

// All 4-subsets of {0..11} in lexicographic order; a slice coordinate
// is the index of the set of positions the four slice edges occupy.
export const SLICE_COMBOS = [];
for (let a = 0; a < 9; a++) for (let b = a + 1; b < 10; b++)
  for (let c = b + 1; c < 11; c++) for (let d = c + 1; d < 12; d++)
    SLICE_COMBOS.push([a, b, c, d]);
const SLICE_INDEX = new Map();
SLICE_COMBOS.forEach((combo, i) => SLICE_INDEX.set(combo.join(','), i));
export const SLICE_SOLVED = SLICE_INDEX.get('8,9,10,11');

export function getSlice(s) {
  const pos = [];
  for (let i = 0; i < 12; i++) if (s.ep[i] >= 8) pos.push(i);
  return SLICE_INDEX.get(pos.join(','));
}
export function setSlice(state, coord) {
  const combo = SLICE_COMBOS[coord];
  const rest = [];
  for (let i = 0; i < 12; i++) if (!combo.includes(i)) rest.push(i);
  combo.forEach((position, k) => { state.ep[position] = 8 + k; });
  rest.forEach((position, k) => { state.ep[position] = k; });
}

const FACT = [1, 1, 2, 6, 24, 120, 720, 5040, 40320];
export function permRank(p) {
  const n = p.length;
  let rank = 0;
  for (let i = 0; i < n; i++) {
    let smaller = 0;
    for (let j = i + 1; j < n; j++) if (p[j] < p[i]) smaller++;
    rank += smaller * FACT[n - 1 - i];
  }
  return rank;
}
export function permUnrank(rank, n) {
  const p = new Array(n);
  const used = new Array(n).fill(false);
  for (let i = 0; i < n; i++) {
    let k = (rank / FACT[n - 1 - i]) | 0;
    rank -= k * FACT[n - 1 - i];
    for (let j = 0; j < n; j++) {
      if (used[j]) continue;
      if (k === 0) { p[i] = j; used[j] = true; break; }
      k--;
    }
  }
  return p;
}

export function getCornerPerm(s) { return permRank(s.cp); }
export function setCornerPerm(state, rank) { state.cp = permUnrank(rank, 8); }

// Permutation of the eight U/D edges; only meaningful in phase 2,
// where positions 0..7 hold exactly the edges 0..7.
export function getUDEdgePerm(s) { return permRank(s.ep.slice(0, 8)); }
export function setUDEdgePerm(state, rank) {
  const p = permUnrank(rank, 8);
  for (let i = 0; i < 8; i++) state.ep[i] = p[i];
  for (let i = 8; i < 12; i++) state.ep[i] = i;
}

// Permutation of the four slice edges inside the slice positions.
export function getSlicePerm(s) {
  return permRank([s.ep[8] - 8, s.ep[9] - 8, s.ep[10] - 8, s.ep[11] - 8]);
}
export function setSlicePerm(state, rank) {
  const p = permUnrank(rank, 4);
  for (let i = 0; i < 4; i++) state.ep[8 + i] = p[i] + 8;
}
