// React commits per step. Counted, not timed, so it is the same on every machine.
// Runs apart from the timings because the counter hooks into React.
import { ARROW_PRESSES, beforeStep, runStep, SCENARIOS } from './scenarios.mjs';
import { buildHarness, launch, openPage } from './browser.mjs';
import { environment, LIBRARIES, requireLocal, versionOf, writeResult } from './lib.mjs';

requireLocal();

// React calls this hook on every commit, also in production builds.
const countCommits = () => {
    window.commits = 0;
    window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {
        supportsFiber: true,
        renderers: new Map(),
        inject: () => 1,
        onCommitFiberRoot: () => { window.commits += 1; },
        onCommitFiberUnmount: () => {},
        onPostCommitFiberRoot: () => {}
    };
};

const RUNS = 3;
const browser = await launch();
const results = {};
try {
    for (const [name, definition] of Object.entries(SCENARIOS)) {
        results[name] = {};
        for (const library of LIBRARIES) {
            const script = await buildHarness(library, definition);
            const runs = [];
            for (let run = 0; run < RUNS; run++) {
                const { page, errors, close } = await openPage(browser, script, { init: countCommits });
                const counts = {};
                for (const step of definition.steps) {
                    await beforeStep(page, name, step);
                    await page.evaluate(() => window.bench.settle());
                    const before = await page.evaluate(() => window.commits);
                    await runStep(page, name, step);
                    const commits = await page.evaluate(() => window.commits) - before;
                    counts[step] = step === 'arrow' ? commits / ARROW_PRESSES : commits;
                }
                if (errors.length) throw new Error(`${library.id} ${name}: ${errors.join('; ')}`);
                runs.push(counts);
                await close();
            }
            // Every run is kept: a count that changes between runs depends on timing.
            results[name][library.id] = runs;
            console.log(`${name.padEnd(12)} ${library.id.padEnd(11)} ${JSON.stringify(runs[0])}${runs.some((run) => JSON.stringify(run) !== JSON.stringify(runs[0])) ? ' (varies)' : ''}`);
        }
    }
} finally {
    await browser.close();
}
writeResult('commits', {
    environment: environment(),
    arrowPresses: ARROW_PRESSES,
    versions: Object.fromEntries(LIBRARIES.map((library) => [library.id, versionOf(library)])),
    results
});
