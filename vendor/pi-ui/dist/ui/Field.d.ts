/**
 * Inputs: the labelled field (also the bare text input — omit the label), the
 * address input frame with its validity border, and the big amount input /
 * display of the pay and receive cards. Values stay in the caller: these only
 * draw, label and describe them.
 */
import { type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import type { FieldProps } from "../contracts.js";
/** Field props plus a leading slot, a hint line and the address frame. */
export interface FieldExtraProps extends FieldProps {
    /** Drawn before the input (a search icon). */
    leading?: ReactNode;
    /** A line under the field when there is no error (meta, dim unless `hintColor`). */
    hint?: ReactNode;
    hintColor?: string;
    /** "address": the 52 px recipient/refund frame at 14 px. Default "field". */
    frame?: "field" | "address";
    /** The <input> (React 19 passes refs as props): focus the token search on open. */
    ref?: Ref<HTMLInputElement>;
}
export declare function Field({ label, error, trailing, leading, hint, hintColor, tone, frame, id, className, ...input }: FieldExtraProps): import("react").JSX.Element;
/** Props of the pay-side amount input; `invalid` paints it red (insufficient balance). */
export interface AmountInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "inputMode"> {
    invalid?: boolean;
    "aria-label": string;
    ref?: Ref<HTMLInputElement>;
}
/**
 * The big pay amount: decimal keypad on phones, no autocomplete/spellcheck; sanitizing is the caller's. It shrinks with
 * its length like the receive amount (web: a long MAX or a pasted amount was cut off at 25 px).
 */
export declare function AmountInput({ invalid, className, placeholder, style, ...rest }: AmountInputProps): import("react").JSX.Element;
/**
 * Font size and tracking of the pay and receive amounts by length: ≤ 10 chars 25 px,
 * ≤ 14 → 21 px, else 18 px; tracking −0.8 → −0.6 (ui-port.md §5.3).
 */
export declare function amountFontSize(text: string): {
    size: number;
    tracking: number;
};
/** Props of the read-only amount (receive card). */
export interface AmountTextProps {
    /** The formatted amount, or null → a faint "0". */
    value: string | null;
    className?: string;
    "data-testid"?: string;
}
/** The receive amount: one line, shrinking with its length instead of wrapping. */
export declare function AmountText({ value, className, ...rest }: AmountTextProps): import("react").JSX.Element;
