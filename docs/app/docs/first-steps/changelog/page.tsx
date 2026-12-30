import { ChangelogView, changelogMetadata } from "./ChangelogView";

// Static: it used to read ?page= and so rebuilt the whole CHANGELOG (with code highlighting) on every visit.
export const metadata = changelogMetadata(1);

export default function ChangelogPage() {
    return <ChangelogView pageNum={1} />;
}
