import { open } from './_scratch.mjs';
for (const q of ['count=20&virtualized=0&list=select','count=1000&virtualized=1&list=select','count=1000&virtualized=1&list=autocomplete']) {
 const {browser,page}=await open('scripts/fixtures/long-lists.tsx', q);
 await page.getByTestId('open').click(); await page.waitForTimeout(500);
 console.log(q, await page.getByRole('listbox',{includeHidden:true}).evaluate(e=>[e.getAttribute('style'),e.outerHTML.slice(0,300)]));
 await browser.close();
}
