import { Tooltip } from '@base-ui/react/tooltip';
import type { PopupFixtureProps } from '../shared';

export default function TooltipFixture({ open, onOpenChange, rev = 0 }: PopupFixtureProps) {
    return (
        <Tooltip.Provider delay={0}>
            <Tooltip.Root open={open} onOpenChange={onOpenChange}>
                <Tooltip.Trigger>Save</Tooltip.Trigger>
                <Tooltip.Portal>
                    <Tooltip.Positioner side="top" sideOffset={5}>
                        <Tooltip.Popup>Saves the file, revision {rev}</Tooltip.Popup>
                    </Tooltip.Positioner>
                </Tooltip.Portal>
            </Tooltip.Root>
        </Tooltip.Provider>
    );
}
