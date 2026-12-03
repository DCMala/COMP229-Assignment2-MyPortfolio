import { readFile, writeFile, mkdir } from 'node:fs/promises';
const r=JSON.parse(await readFile('evidence/unit-results.json','utf8'));
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
await mkdir('client/dist/evidence',{recursive:true});
await writeFile('client/dist/evidence/unit.html',`<!doctype html><html lang="en"><meta charset="utf-8"><title>MyPortfolio unit test results</title><style>body{font:18px system-ui;background:#101724;color:#e7edf6;padding:30px;line-height:1.5}h1{font-size:28px}li{margin:8px}strong{color:#a0e9b3}</style><h1>MyPortfolio unit test results</h1><p>Vitest and React Testing Library · actual execution report</p><p><strong>${r.numPassedTests} passed</strong> / ${r.numTotalTests} tests · ${r.numFailedTests} failed</p><ul>${r.testResults.flatMap(f=>f.assertionResults.map(t=>`<li>${escape(t.title)} — <strong>${escape(t.status)}</strong></li>`)).join('')}</ul></html>`);
