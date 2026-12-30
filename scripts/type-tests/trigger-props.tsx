import Dialog from '@radui/ui/Dialog';
import AlertDialog from '@radui/ui/AlertDialog';
import Select from '@radui/ui/Select';

// Triggers take what a button takes, with typed events.
<Dialog.Trigger id="open" aria-label="Open" onClick={(event) => event.currentTarget.disabled} />;
<AlertDialog.Trigger onClick={(event) => event.stopPropagation()} />;

// `ComponentProps` spread without children.
const selectProps: React.ComponentProps<typeof Select.Root> = { defaultValue: 'a' };
<Select.Root {...selectProps} />;
