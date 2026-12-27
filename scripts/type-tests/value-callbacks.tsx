import Accordion from '@radui/ui/Accordion';
import Checkbox from '@radui/ui/Checkbox';
import DropdownMenu from '@radui/ui/DropdownMenu';
import RadioGroup from '@radui/ui/RadioGroup';
import Tabs from '@radui/ui/Tabs';

type View = 'list' | 'grid';

const setView = (view: View) => view;
const setChecked = (checked: boolean) => checked;

<Checkbox.Root onCheckedChange={setChecked} />;
<RadioGroup.Root onValueChange={setView}>x</RadioGroup.Root>;
<Tabs.Root onValueChange={setView}>x</Tabs.Root>;
<DropdownMenu.RadioGroup onValueChange={setView}>x</DropdownMenu.RadioGroup>;
<Accordion.Root type="single" onValueChange={setView}>x</Accordion.Root>;

// @ts-expect-error Tab values are strings, not numbers.
<Tabs.Root onValueChange={(value: number) => value}>x</Tabs.Root>;
<Checkbox.Root onCheckedChange={(value) => {
    // @ts-expect-error The value can be `'indeterminate'` or null.
    const checked: boolean = value;
    return checked;
}} />;
