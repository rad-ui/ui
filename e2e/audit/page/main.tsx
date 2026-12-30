import React from 'react';
import { createRoot } from 'react-dom/client';
import Dialog from '~/components/ui/Dialog/Dialog';
import DirectionProvider from '~/components/ui/DirectionProvider/DirectionProvider';
import { fixtures } from './fixtures';
import { scenes } from './scenes';
import { log, ModeContext } from './harness';

// ?c=Dialog&props={"modal":false}&dir=rtl&within=dialog&handlers=1&asChild=1
const query = new URLSearchParams(window.location.search);
const name = query.get('c') ?? '';
const rootProps = JSON.parse(query.get('props') ?? '{}');
const dir = query.get('dir') === 'rtl' ? 'rtl' : 'ltr';
const within = query.get('within');
const mode = { handlers: query.get('handlers') === '1', asChild: query.get('asChild') === '1' };

// A map, because the name comes from the URL: `?c=constructor` must not find an inherited function.
const pages = new Map([...Object.entries(scenes), ...Object.entries(fixtures)]);
if (!pages.has(name)) throw new Error(`No fixture called ${name}`);
const renderPage = () => {
    const make = pages.get(name);
    return typeof make === 'function' ? make(rootProps) : null;
};

const App = () => {
    const component = <div data-testid="fixture">{renderPage()}</div>;
    const page = (
        <>
            <button data-testid="before">Before</button>
            {component}
            <button data-testid="after">After</button>
        </>
    );
    if (within === 'dialog') {
        return (
            <Dialog.Root defaultOpen onOpenChange={(open) => log(`host:${open}`)}>
                <Dialog.Trigger data-testid="host-trigger">Host</Dialog.Trigger>
                <Dialog.Portal>
                    <Dialog.Overlay className="overlay" data-testid="host-overlay" />
                    <Dialog.Content className="modal" data-testid="host"><Dialog.Title>Host</Dialog.Title><Dialog.Description>Holds the component</Dialog.Description>{page}</Dialog.Content>
                </Dialog.Portal>
            </Dialog.Root>
        );
    }
    if (within === 'form' || within === 'fieldset') {
        return (
            <form
                data-testid="form"
                onSubmit={(event) => {
                    event.preventDefault();
                    log(`submit:${JSON.stringify(Array.from(new FormData(event.currentTarget).entries()))}`);
                }}
            >
                {within === 'fieldset' ? <fieldset disabled>{page}</fieldset> : page}
                <button data-testid="submit">Submit</button>
                <button data-testid="form-reset" type="reset">Reset</button>
            </form>
        );
    }
    return page;
};

document.documentElement.dir = dir;
createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
        <DirectionProvider dir={dir}>
            <ModeContext.Provider value={mode}>
                <main><App /></main>
            </ModeContext.Provider>
        </DirectionProvider>
    </React.StrictMode>
);
// Lets a test check that every component in src/components/ui has a fixture.
(window as any).auditFixtures = Object.keys(fixtures);
