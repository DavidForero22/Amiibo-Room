import { useSingleKeys } from "./useSingleKeys";

/** The letter that does the same as a button, unless they are turned off in the options. */
const LetterKey: React.FC<{ children: string | number }> = ({ children }) => useSingleKeys() && <kbd aria-hidden="true">{children}</kbd>;

export default LetterKey;
