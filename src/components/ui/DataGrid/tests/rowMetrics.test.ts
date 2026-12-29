import { RowMetrics } from '../utils/rowMetrics';

const setUp = (count: number) => {
    const ids = Array.from({ length: count }, (_, index) => `r${index}`);
    const metrics = new RowMetrics(40);
    const setRows = (next: string[]) => metrics.setRows(next, new Map(next.map((id, index) => [id, index])));
    setRows(ids);
    return { ids, metrics, setRows };
};

test('offsets and lookups agree with adding the heights up', () => {
    const { ids, metrics } = setUp(137);
    const heights = ids.map((_, index) => (index % 3 ? 40 : 17 + ((index * 31) % 90)));
    ids.forEach((id, index) => metrics.measure(id, heights[index]));
    let top = 0;
    heights.forEach((height, index) => {
        expect(metrics.offset(index)).toBeCloseTo(top);
        expect(metrics.indexAt(top)).toBe(index);
        expect(metrics.indexAt(top + height - 0.5)).toBe(index);
        top += height;
    });
    expect(metrics.total).toBeCloseTo(top);
    expect(metrics.indexAt(-50)).toBe(0);
    expect(metrics.indexAt(top + 1000)).toBe(136);
});

test('a measured height goes with its row when the order changes', () => {
    const { ids, metrics, setRows } = setUp(5);
    expect(metrics.measure('r4', 100)).toBe(60);
    expect(metrics.measure('r4', 100.01)).toBe(0);
    expect(metrics.offset(1)).toBe(40);
    setRows([...ids].reverse());
    expect(metrics.offset(1)).toBe(100);
    expect(metrics.total).toBe(260);
});
