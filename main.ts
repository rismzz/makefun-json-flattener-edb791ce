import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

// Fastest nested JSON flattener to dotted CSV.
// JSON.parse + a trie of key paths: each distinct path is one node holding
// its full dotted column name, so flattening never hashes long dotted names
// per row. Children maps are null-prototype objects, so keys like
// "__proto__" and "constructor" are ordinary entries, and a dotted key
// ("a.b") is a different node from the nested path a -> b while both share
// the column name "a.b" (deduplicated after sorting).

const NEEDS_QUOTE = /[",\n\r]/;

function quoteField(s) {
  if (NEEDS_QUOTE.test(s)) {
    return s.indexOf('"') >= 0 ? '"' + s.replaceAll('"', '""') + '"' : '"' + s + '"';
  }
  return s;
}

function cell(v) {
  const t = typeof v;
  if (t === 'string') return quoteField(v);
  if (t === 'number') return '' + v; // String(n) is the JSON.stringify form
  if (t === 'boolean') return v ? 'true' : 'false';
  if (v === null) return ''; // empty cell, but the column still exists
  // Array: compact JSON text, never flattened. It can only need quoting
  // for a comma or a quote; raw LF/CR cannot appear in JSON.stringify text.
  const s = JSON.stringify(v);
  if (s.indexOf('"') >= 0) return '"' + s.replaceAll('"', '""') + '"';
  return s.indexOf(',') >= 0 ? '"' + s + '"' : s;
}

const id = readdirSync('/input')[0];
const rows = JSON.parse(readFileSync('/input/' + id, 'utf8'));

const cols = []; // leaf nodes, first-seen order
const rowPairs = []; // per row: flat [node, cellText, node, cellText, ...]
const root = { c: Object.create(null), n: '', i: -1 };
let cur = null;

function walk(obj, node) {
  const ch = node.c;
  for (const k in obj) {
    let child = ch[k];
    if (child === undefined) {
      child = { c: null, n: node.n ? node.n + '.' + k : k, i: -1 };
      ch[k] = child;
    }
    const v = obj[k];
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      if (child.c === null) child.c = Object.create(null);
      walk(v, child);
    } else {
      if (child.i === -1) {
        child.i = -2; // column discovered; real index assigned after sorting
        cols.push(child);
      }
      cur.push(child, cell(v));
    }
  }
}

for (let r = 0; r < rows.length; r++) {
  cur = [];
  rowPairs.push(cur);
  walk(rows[r], root);
}

// Default JS string order is UTF-16 code units; the < comparison on strings
// is the same order, so this matches names.sort() with no comparator.
cols.sort((a, b) => (a.n < b.n ? -1 : a.n > b.n ? 1 : 0));

let ncol = 0;
let prev = null;
const head = [];
for (const c of cols) {
  if (c.n !== prev) {
    prev = c.n;
    head.push(quoteField(c.n));
    ncol++;
  }
  c.i = ncol - 1; // dotted key and nested path with same name share an index
}

let out = head.join(',') + '\n';
for (const rp of rowPairs) {
  const arr = new Array(ncol); // holes join as empty cells
  for (let j = 0; j < rp.length; j += 2) arr[rp[j].i] = rp[j + 1];
  out += arr.join(',') + '\n';
}

writeFileSync('/output/' + id.slice(0, -3) + '.out', out);
