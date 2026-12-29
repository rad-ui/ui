import { notFound } from "next/navigation";

import { ChangelogView, changelogMetadata, changelogPageCount } from "../../ChangelogView";

export const dynamicParams = false;

export async function generateStaticParams() {
    const total = await changelogPageCount();
    return Array.from({ length: Math.max(0, total - 1) }, (_, i) => ({ n: String(i + 2) }));
}

function pageOf(n: string) {
    const page = Number(n);
    return Number.isInteger(page) && page >= 2 ? page : null;
}

export async function generateMetadata({ params }: { params: Promise<{ n: string }> }) {
    const page = pageOf((await params).n);
    return page ? changelogMetadata(page) : {};
}

export default async function ChangelogPageN({ params }: { params: Promise<{ n: string }> }) {
    const page = pageOf((await params).n);
    if (!page) notFound();
    return <ChangelogView pageNum={page} />;
}
