/** Props of the copy control; with `label` it is a Paste-style chip, else a round icon button. */
export interface CopyButtonProps {
    value: string;
    /** Accessible name of the icon button, e.g. "Copy address". Default "Copy". */
    "aria-label"?: string;
    /** Visible text: renders the chip look ("Copy"). */
    label?: string;
    /** Icon button size, default 32. */
    size?: number;
    "data-testid"?: string;
}
export declare function CopyButton({ value, label, size, ...rest }: CopyButtonProps): import("react").JSX.Element;
