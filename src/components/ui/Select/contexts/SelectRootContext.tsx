import React from 'react';

interface SelectRootContextType {
   rootClass: string;
   /** Id of the trigger, so `Select.Label` can point at it. */
   triggerId?: string;
   /** Id of `Select.Label`, when one is rendered. */
   labelId?: string;
   setHasLabel?: (hasLabel: boolean) => void;
   hasLabel?: boolean;
   /** Inside Field.Root: report trigger focus and blur to the field. */
   onFieldFocus?: () => void;
   onFieldBlur?: () => void;
   /** Inside Field.Root: the field's data-* state, for the trigger. */
   fieldStateAttributes?: Record<string, string> | null;
   /** The selected label can't be read from the element tree: `Select.Portal` renders a probe to find it. */
   needsLabelProbe?: boolean;
   /** An item reports its label from inside the probe. */
   reportItemLabel?: (value: string, label: string) => void;
}

/** True inside the probe: Content renders only its children, and items report their label instead of rendering. */
export const SelectLabelProbeContext = React.createContext(false);

export const SelectRootContext = React.createContext<SelectRootContextType>({
    rootClass: ''
});
