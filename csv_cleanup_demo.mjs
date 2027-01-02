// Demo: clean and validate a messy CSV list of orders (Node.js, no dependencies).
// Run: node csv_cleanup_demo.mjs
// Reads orders.csv -> writes orders_clean.csv and prints a summary.

import { readFileSync, writeFileSync } from 'node:fs';

const input = readFileSync(new URL('./orders.csv', import.meta.url), 'utf8').trim().split(/\r?\n/);
const header = input.shift().split(',');

const rows = input.map((line) => line.split(',').map((v) => v.trim()));
const seen = new Set();
const clean = [];
let duplicates = 0, badPhone = 0, emptyName = 0;

for (const [name, phone, amount] of rows) {
  const cleanName = (name || '').replace(/\s+/g, ' ').trim();
  const digits = (phone || '').replace(/\D/g, '');
  const phoneOk = digits.length >= 9;
  const key = `${cleanName.toLowerCase()}|${digits}`;

  if (!cleanName) emptyName++;
  if (!phoneOk) badPhone++;
  if (seen.has(key)) { duplicates++; continue; }
  seen.add(key);

  clean.push([
    cleanName || '(без имени)',
    phoneOk ? '+' + digits : '(нет телефона)',
    (Number(amount) || 0).toFixed(2),
  ].join(','));
}

const out = [header.join(','), ...clean].join('\n');
writeFileSync(new URL('./orders_clean.csv', import.meta.url), out + '\n', 'utf8');

console.log(`Rows in: ${rows.length}`);
console.log(`Rows out: ${clean.length}`);
console.log(`Duplicates removed: ${duplicates}`);
console.log(`Empty names: ${emptyName}`);
console.log(`Bad phones: ${badPhone}`);
console.log(`Total amount: ${clean.reduce((s, r) => s + Number(r.split(',')[2]), 0).toFixed(2)}`);
