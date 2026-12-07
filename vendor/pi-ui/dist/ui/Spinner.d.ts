/**
 * The small activity ring. Decorative by default (the control or status line
 * next to it says what is happening); pass `label` when it stands alone.
 */
import type { SpinnerProps } from "../contracts.js";
/** Spinner props plus an optional accessible name for a standalone spinner. */
export interface SpinnerExtraProps extends SpinnerProps {
    label?: string;
}
export declare function Spinner({ size, color, label }: SpinnerExtraProps): import("react").JSX.Element;
