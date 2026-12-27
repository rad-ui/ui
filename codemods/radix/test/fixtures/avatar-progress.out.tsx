import * as Avatar from '@radui/ui/Avatar';
import * as Progress from '@radui/ui/Progress';

export const Upload = ({ value }: { value: number }) => (
    <>
        <Avatar.Root>
            <Avatar.Image src="/me.png" alt="" onLoadingStatusChange={(status) => console.log(status)} />
            <Avatar.Fallback delayMs={300}>PR</Avatar.Fallback>
        </Avatar.Root>
        <Progress.Root value={value} maxValue={200} /* TODO(rad-ui): Rad UI calls it with `(value, minValue, maxValue)`. Was: getValueLabel={(current, max) => `${current} of ${max}`} */>
            <Progress.Indicator style={{ width: `${value / 2}%` }} />
        </Progress.Root>
        <Progress.Root value={null}><Progress.Indicator /></Progress.Root>
    </>
);
