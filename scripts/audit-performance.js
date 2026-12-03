import express from 'express';
import compression from 'compression';
import lighthouse from 'lighthouse';
import { launch } from 'chrome-launcher';
import { writeFile, mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
await mkdir('evidence', {recursive:true});
const summary = {};
for (const [label, folder, port] of [['before','baseline-dist',3011],['after','client/dist',3012]]) {
  const app = express(); app.use(compression()); app.use(express.static(resolve(folder)));
  app.get(/.*/, (_req,res) => res.sendFile(resolve(folder,'index.html')));
  const server = app.listen(port,'127.0.0.1');
  const chrome = await launch({chromeFlags:['--headless','--no-sandbox','--disable-dev-shm-usage']});
  try {
    const result = await lighthouse(`http://127.0.0.1:${port}/about`, {port:chrome.port,output:['html','json'],logLevel:'error',formFactor:'desktop',screenEmulation:{mobile:false,width:1350,height:940,deviceScaleFactor:1,disabled:false},throttling:{rttMs:40,throughputKbps:10240,cpuSlowdownMultiplier:1,requestLatencyMs:0,downloadThroughputKbps:0,uploadThroughputKbps:0},onlyCategories:['performance','accessibility','best-practices','seo']});
    for (const [i,ext] of ['html','json'].entries()) await writeFile(`evidence/lighthouse-${label}.${ext}`,result.report[i]);
    summary[label] = {scores:Object.fromEntries(Object.entries(result.lhr.categories).map(([key,value])=>[key,value.score])),metrics:Object.fromEntries(['first-contentful-paint','largest-contentful-paint','total-blocking-time','cumulative-layout-shift','total-byte-weight'].map(key=>[key,{value:result.lhr.audits[key].numericValue,display:result.lhr.audits[key].displayValue}]))};
  } finally { await chrome.kill(); await new Promise(done=>server.close(done)); }
}
await writeFile('evidence/performance-summary.json',JSON.stringify(summary,null,2));
console.log(JSON.stringify(summary,null,2));
