import assert from 'node:assert/strict';
import test from 'node:test';
import { compare, createRandom, median, quantile, shuffle, summarize } from './stats.mjs';

const blocks = (center, seed, count = 8, size = 10) => {
    const random = createRandom(seed);
    return Array.from({ length: count }, () => {
        const offset = (random() - 0.5) * 0.1 * center;
        return Array.from({ length: size }, () => center + offset + (random() - 0.5) * 0.2 * center);
    });
};

test('quantiles interpolate and ignore order', () => {
    assert.equal(median([3, 1, 2]), 2);
    assert.equal(median([4, 1, 3, 2]), 2.5);
    assert.equal(quantile([0, 10], 0.25), 2.5);
});

test('summarize pools the blocks', () => {
    assert.deepEqual(summarize([[1, 2], [3]]), { n: 3, median: 2, p25: 1.5, p75: 2.5 });
});

test('shuffle keeps every item and repeats with the same seed', () => {
    const items = [1, 2, 3, 4, 5, 6];
    const first = shuffle(items, createRandom(7));
    assert.deepEqual([...first].sort(), items);
    assert.deepEqual(first, shuffle(items, createRandom(7)));
});

test('the same distribution is a tie, a large gap is not', () => {
    assert.equal(compare(blocks(10, 1), blocks(10, 2)).verdict, 'tie');
    assert.equal(compare(blocks(15, 1), blocks(10, 2)).verdict, 'slower');
    assert.equal(compare(blocks(10, 1), blocks(15, 2)).verdict, 'faster');
});

test('a consistent but tiny gap is a tie', () => {
    assert.equal(compare(blocks(0.15, 1), blocks(0.1, 2)).verdict, 'tie');
    assert.equal(compare([[1.02, 1.02]], [[1, 1]]).verdict, 'tie');
});
