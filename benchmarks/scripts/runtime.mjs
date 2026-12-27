// Time for each step of each scenario, in Chromium.
//
// A block is one page load of one library: warm-up cycles that are thrown away, then measured
// ones. Every round runs one block of every library and scenario in a new random order, so a slow
// spell of the machine hits all libraries instead of the one that happens to be running.
// The `idle` step changes nothing: it shows what the measuring itself costs.
import { beforeStep, runStep, SCENARIOS } from './scenarios.mjs';
import { buildHarness, launch, openPage } from './browser.mjs';
import { environment, MEASURED, readResult, requireLocal, versionOf, writeResult } from './lib.mjs';
import { createRandom, shuffle } from './stats.mjs';

requireLocal();

const ROUNDS = Number(process.env.ROUNDS ?? 20);
const SEED = Number(process.env.SEED ?? 1);
/** Cycles per block. The 1,000-option select takes much longer per cycle. */
const cyclesFor = (name) => (name === 'select-1000' ? { warmup: 2, measured: 3 } : { warmup: 5, measured: 5 });

const settings = { seed: SEED, cycles: cyclesFor('dialog'), cyclesSelect1000: cyclesFor('select-1000') };
const now = environment();

// The file is written after every round. RESUME=1 goes on where it stopped, if everything is still the same.
const previous = process.env.RESUME ? readResult('runtime') : null;
if (previous) {
    const same = (key) => previous.environment[key] === now[key];
    if (!['build', 'cpu', 'node', 'machine'].every(same) || previous.settings.seed !== SEED) {
        throw new Error('results/runtime.json is from another build, machine or seed. Run without RESUME to start over.');
    }
}
const browser = await launch();
const chromium = browser.version();
const samples = previous?.samples ?? {};
const elements = previous?.elements ?? {};
const done = previous?.settings.rounds ?? 0;

const runBlock = async(library, name, definition, script) => {
    const { page, errors, close } = await openPage(browser, script);
    const client = await page.context().newCDPSession(page);
    await client.send('Performance.enable');
    /** Seconds the main thread has worked so far: script, style, layout and paint, but no waiting. */
    const busy = async() => {
        const { metrics } = await client.send('Performance.getMetrics');
        return metrics.find(({ name }) => name === 'TaskDuration').value;
    };
    const { warmup, measured } = cyclesFor(name);
    const block = {};
    const counts = {};
    for (let cycle = 0; cycle < warmup + measured; cycle++) {
        await page.evaluate(() => window.gc());
        for (const step of ['idle', ...definition.steps]) {
            if (step === 'arrow') continue; // Counted in commits.mjs; its time is mostly key events.
            await beforeStep(page, name, step);
            await page.evaluate(() => window.bench.settle());
            const before = await busy();
            const ready = await runStep(page, name, step);
            const work = (await busy() - before) * 1000;
            counts[step] = await page.evaluate(() => document.body.querySelectorAll('*').length);
            if (cycle < warmup) continue;
            block[step] ??= { ready: [], work: [] };
            // `ready` moves in frames of 16.7 ms when a library finishes in a later frame, `work` doesn't.
            block[step].ready.push(Number(ready.toFixed(3)));
            block[step].work.push(Number(work.toFixed(3)));
        }
    }
    if (errors.length) throw new Error(`${library.id} ${name}: ${errors.join('; ')}`);
    await close();
    (elements[name] ??= {})[library.id] = counts;
    return block;
};

const save = (rounds) => writeResult('runtime', {
    environment: { ...now, chromium },
    settings: { rounds, ...settings },
    versions: Object.fromEntries(MEASURED.map((library) => [library.id, versionOf(library)])),
    elements,
    samples
});

try {
    const jobs = [];
    for (const [name, definition] of Object.entries(SCENARIOS)) {
        for (const library of MEASURED) jobs.push({ library, name, definition, script: await buildHarness(library, definition) });
    }
    for (let round = done + 1; round <= ROUNDS; round++) {
        const started = Date.now();
        // Kept apart until the round is complete, so every library always has the same number of blocks.
        const blocks = [];
        for (const { library, name, definition, script } of shuffle(jobs, createRandom(SEED * 1000 + round))) {
            blocks.push([name, library.id, await runBlock(library, name, definition, script)]);
        }
        for (const [name, id, block] of blocks) ((samples[name] ??= {})[id] ??= []).push(block);
        save(round);
        console.log(`Round ${round}/${ROUNDS}, ${Math.round((Date.now() - started) / 1000)} s`);
    }
} finally {
    await browser.close();
}
