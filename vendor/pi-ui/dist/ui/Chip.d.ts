/** Small accent buttons with 8 px of hit slop. */
import type { ButtonHTMLAttributes } from "react";
/** Props of an accent chip; "sm" = the MAX look, "md" = the 36 px Paste look. */
export interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
    label: string;
    size?: "sm" | "md";
}
export declare function Chip({ label, size, className, type, ...rest }: ChipProps): import("react").JSX.Element;
