// A namespace of re-exports rather than an object: bundlers can drop the parts a component
// doesn't use from a namespace, while an object keeps every one of them alive.
import * as Floater from './parts';

export { Floater as default };
