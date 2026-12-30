/**
 * Row positions for virtualization. Every row starts at the estimated height; measured rows
 * replace theirs. A Fenwick tree holds the differences from the estimate, so an offset, a lookup
 * by offset and an update each cost O(log n), whatever the number of rows.
 */
export class RowMetrics {
    private readonly measured = new Map<string, number>();
    private ids: readonly string[] = [];
    private indexById = new Map<string, number>();
    private tree: Float64Array = new Float64Array(1);

    // eslint-disable-next-line no-useless-constructor
    constructor(public readonly estimate: number) {}

    /** Heights are kept by row id, so sorting or paging doesn't lose them. */
    setRows(ids: readonly string[], indexById: Map<string, number>) {
        this.ids = ids;
        this.indexById = indexById;
        this.tree = new Float64Array(ids.length + 1);
        if (!this.measured.size) return;
        ids.forEach((id, index) => {
            const height = this.measured.get(id);
            if (height !== undefined) this.tree[index + 1] = height - this.estimate;
        });
        for (let node = 1; node <= ids.length; node += 1) {
            const parent = node + (node & -node);
            if (parent <= ids.length) this.tree[parent] += this.tree[node];
        }
    }

    get count() {
        return this.ids.length;
    }

    get total() {
        return this.offset(this.count);
    }

    height(index: number) {
        return this.measured.get(this.ids[index]) ?? this.estimate;
    }

    /** Distance from the top of the first row to the top of row `index`. */
    offset(index: number) {
        let sum = index * this.estimate;
        for (let node = index; node > 0; node -= node & -node) sum += this.tree[node];
        return sum;
    }

    /** The row at a distance from the top, clamped to the rows there are. */
    indexAt(offset: number) {
        let index = 0;
        let remaining = offset;
        let step = 1;
        while (step * 2 <= this.count) step *= 2;
        for (; step > 0; step = step >> 1) {
            const next = index + step;
            if (next > this.count) continue;
            const size = step * this.estimate + this.tree[next];
            if (size <= remaining) {
                index = next;
                remaining -= size;
            }
        }
        return Math.max(0, Math.min(this.count - 1, index));
    }

    /** Records a row's height. Returns how much it changed, 0 when it didn't noticeably. */
    measure(id: string, height: number) {
        const index = this.indexById.get(id);
        if (index === undefined) return 0;
        const change = height - (this.measured.get(id) ?? this.estimate);
        // Sub-pixel noise would re-render for nothing.
        if (Math.abs(change) < 0.05) return 0;
        this.measured.set(id, height);
        for (let node = index + 1; node <= this.count; node += node & -node) this.tree[node] += change;
        return change;
    }
}
