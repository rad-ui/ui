export type Edit = { start: number; end: number; text: string };

/**
 * Collects text edits against one file's original text, so everything that isn't edited keeps its
 * exact formatting. Edits inside a region that another edit replaces are dropped with it.
 */
export class Edits {
    private readonly list: Edit[] = [];

    replace(start: number, end: number, text: string) {
        if (this.list.some((edit) => edit.start === start && edit.end === end && edit.text === text)) return;
        this.list.push({ start, end, text });
    }

    insert(position: number, text: string) {
        this.list.push({ start: position, end: position, text });
    }

    get size() {
        return this.list.length;
    }

    apply(source: string): string {
        const replaced = this.list.filter((edit) => edit.end > edit.start);
        const isCovered = (edit: Edit) => replaced.some((other) => other !== edit
            && other.start <= edit.start && other.end >= edit.end
            && (other.end - other.start > edit.end - edit.start)
            // An insertion at the edge of a replaced region is next to it, not inside it.
            && !(edit.start === edit.end && (edit.start === other.start || edit.start === other.end)));
        const kept = this.list
            .map((edit, order) => ({ ...edit, order, original: edit }))
            .filter(({ original }) => !isCovered(original))
            // At one position, insertions go before a replacement that starts there.
            .sort((a, b) => a.start - b.start || a.end - b.end || a.order - b.order);
        let output = '';
        let position = 0;
        for (const edit of kept) {
            if (edit.start < position) throw new Error(`Overlapping edits at ${edit.start}`);
            output += source.slice(position, edit.start) + edit.text;
            position = edit.end;
        }
        return output + source.slice(position);
    }
}
