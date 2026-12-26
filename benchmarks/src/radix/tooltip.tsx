import { Tooltip } from 'radix-ui';
import type { PopupFixtureProps } from '../shared';

export default function TooltipFixture({ open, onOpenChange, rev = 0 }: PopupFixtureProps) {
    return (
        <Tooltip.Provider delayDuration={0}>
            <Tooltip.Root open={open} onOpenChange={onOpenChange}>
                <Tooltip.Trigger>Save</Tooltip.Trigger>
                <Tooltip.Portal>
                    <Tooltip.Content side="top" sideOffset={5}>Saves the file, revision {rev}</Tooltip.Content>
                </Tooltip.Portal>
            </Tooltip.Root>
        </Tooltip.Provider>
    );
}
