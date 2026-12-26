import Tooltip from '@radui/ui/Tooltip';
import type { PopupFixtureProps } from '../shared';

export default function TooltipFixture({ open, onOpenChange, rev = 0 }: PopupFixtureProps) {
    return (
        <Tooltip.Provider openDelay={0}>
            <Tooltip.Root open={open} onOpenChange={onOpenChange}>
                <Tooltip.Trigger>Save</Tooltip.Trigger>
                <Tooltip.Content side="top" sideOffset={5} showArrow={false}>Saves the file, revision {rev}</Tooltip.Content>
            </Tooltip.Root>
        </Tooltip.Provider>
    );
}
