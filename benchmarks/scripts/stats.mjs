/** Small, seeded statistics, so a report can be regenerated from the raw samples. */
export const createRandom = (seed) => {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6D2B79F5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

export const shuffle = (items, random) => {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
};

export const quantile = (values, q) => {
    if (values.length === 0) return NaN;
    const sorted = [...values].sort((a, b) => a - b);
    const position = (sorted.length - 1) * q;
    const low = Math.floor(position);
    const high = Math.ceil(position);
    return sorted[low] + (sorted[high] - sorted[low]) * (position - low);
};

export const median = (values) => quantile(values, 0.5);

export const summarize = (blocks) => {
    const values = blocks.flat();
    return { n: values.length, median: median(values), p25: quantile(values, 0.25), p75: quantile(values, 0.75) };
};

/** Samples from one page load resemble each other, so whole blocks are resampled, then samples in them. */
const resample = (blocks, random) => {
    const values = [];
    for (let i = 0; i < blocks.length; i++) {
        const block = blocks[Math.floor(random() * blocks.length)];
        for (let j = 0; j < block.length; j++) values.push(block[Math.floor(random() * block.length)]);
    }
    return median(values);
};

/** 99% interval (many steps are compared, so 95% would call some by chance) for the ratio of two medians, `a` / `b`. */
export const ratioInterval = (a, b, { iterations = 2000, seed = 1 } = {}) => {
    const random = createRandom(seed);
    const ratios = [];
    for (let i = 0; i < iterations; i++) ratios.push(resample(a, random) / resample(b, random));
    return { ratio: median(a.flat()) / median(b.flat()), low: quantile(ratios, 0.005), high: quantile(ratios, 0.995) };
};

/**
 * 'slower' or 'faster' only when the interval excludes "no difference" and the gap is larger than
 * `threshold` (a fraction) and than 0.1 ms. Everything else is a tie.
 */
export const compare = (a, b, { threshold = 0.05, ...options } = {}) => {
    const interval = ratioInterval(a, b, options);
    const gap = Math.abs(median(a.flat()) - median(b.flat()));
    const clear = (interval.low > 1 || interval.high < 1) && Math.abs(interval.ratio - 1) > threshold && gap > 0.1;
    return { ...interval, verdict: clear ? (interval.ratio > 1 ? 'slower' : 'faster') : 'tie' };
};
