import { build } from 'esbuild';
import { chromium } from '@playwright/test';
const [entry, q] = process.argv.slice(2);
export async function open(entry, query, dev=true){
const { outputFiles } = await build({ entryPoints:[entry], bundle:true, write:false, logLevel:'error', format:'iife', jsx:'automatic', tsconfig:'tsconfig.json', define:{'process.env.NODE_ENV': dev?'"development"':'"production"'} });
const browser = await chromium.launch({ executablePath:'/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const page = await browser.newPage({viewport:{width:800,height:700}});
page.on('console', m=>{ if(['error','warning'].includes(m.type())) console.log('CONSOLE', m.text().slice(0,300)); }); page.on('pageerror', e=>console.log('PAGEERR', e.message));
await page.route('http://lists.test/**', r=> r.request().url().endsWith('/page.js')? r.fulfill({contentType:'text/javascript',body:outputFiles[0].text}) : r.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="utf-8"><div id="root"></div><script src="/page.js"></script>'}));
await page.goto('http://lists.test/?'+query);
return {browser,page};
}
