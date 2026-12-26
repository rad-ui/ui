import React from 'react';
import { render, screen } from '@testing-library/react';
import Tooltip from '../Tooltip';

describe('Tooltip.Portal and Tooltip.Arrow', () => {
    test('Portal chooses where the content goes', () => {
        const host = document.createElement('section');
        document.body.appendChild(host);
        render(
            <Tooltip.Root defaultOpen>
                <Tooltip.Trigger>t</Tooltip.Trigger>
                <Tooltip.Portal container={host}><Tooltip.Content>tip</Tooltip.Content></Tooltip.Portal>
            </Tooltip.Root>
        );
        expect(host).toContainElement(screen.getByText('tip'));
        host.remove();
    });

    test('an Arrow part replaces the built-in arrow', () => {
        render(
            <Tooltip.Root defaultOpen>
                <Tooltip.Trigger>t</Tooltip.Trigger>
                <Tooltip.Content>tip<Tooltip.Arrow className="mine" /></Tooltip.Content>
            </Tooltip.Root>
        );
        const arrows = document.querySelectorAll('[data-slot="tooltip-arrow"]');
        expect(arrows).toHaveLength(1);
        expect(arrows[0]).toHaveClass('mine');
    });
});
