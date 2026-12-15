import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const IN = '/input';
const OUT = '/output';

const NEEDS_QUOTE = /[",\n\r]/;
function quote(s) {
  if (!NEEDS_QUOTE.test(s)) return s;
  return '"' + s.replaceAll('"', '""') + '"';
}

const names = [];
const colOf = new Map();
const root = { kids: new Map(), name: '', col: -1 };
const rows = [];

function walk(obj, node, pairs) {
  for (const k in obj) {
    let child = node.kids.get(k);
    if (child === undefined) {
      child = {
        kids: new Map(),
        name: node === root ? k : node.name + '.' + k,
        col: -1,
      };
      node.kids.set(k, child);
    }
    const v = obj[k];
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      walk(v, child, pairs);
    } else {
      if (child.col < 0) {
        let c = colOf.get(child.name);
        if (c === undefined) {
          c = names.length;
          colOf.set(child.name, c);
          names.push(child.name);
        }
        child.col = c;
      }
      let cell;
      if (v === null) cell = '';
      else if (typeof v === 'string') cell = quote(v);
      else if (typeof v === 'object') cell = quote(JSON.stringify(v));
      else cell = String(v);
      pairs.push(child.col, cell);
    }
  }
}

const file = readdirSync(IN)[0];
const data = JSON.parse(readFileSync(IN + '/' + file, 'utf8'));
for (let i = 0; i < data.length; i++) {
  const pairs = [];
  walk(data[i], root, pairs);
  rows.push(pairs);
}

const sorted = names.slice().sort();
const rank = new Int32Array(names.length);
for (let i = 0; i < sorted.length; i++) rank[colOf.get(sorted[i])] = i;
const cols = sorted.length;
const lines = new Array(rows.length + 1);
lines[0] = sorted.map(quote).join(',');

if (cols <= 1024) {
  for (let r = 0; r < rows.length; r++) {
    const pairs = rows[r];
    const cells = new Array(cols).fill('');
    for (let i = 0; i < pairs.length; i += 2) cells[rank[pairs[i]]] = pairs[i + 1];
    lines[r + 1] = cells.join(',');
  }
} else {
  const order = [];
  for (let r = 0; r < rows.length; r++) {
    const pairs = rows[r];
    order.length = 0;
    for (let i = 0; i < pairs.length; i += 2) order.push(i);
    order.sort((a, b) => rank[pairs[a]] - rank[pairs[b]]);
    let line = '';
    let pos = 0;
    for (let j = 0; j < order.length; j++) {
      const i = order[j];
      const at = rank[pairs[i]];
      line += ','.repeat(at - pos + (j > 0 ? 1 : 0)) + pairs[i + 1];
      pos = at + 1;
    }
    lines[r + 1] = line + ','.repeat(order.length ? cols - pos : cols - 1);
  }
}

writeFileSync(OUT + '/' + file.slice(0, -3) + '.out', lines.join('\n') + '\n');
