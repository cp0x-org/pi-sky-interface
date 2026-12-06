/**
 * Surfaces: the card panel, the glass capsule and the 1 px divider. The
 * design has no borders — surfaces separate by fill and shadow, and a divider
 * is the only line, inside a surface.
 */
import type { CSSProperties } from "react";
import type { CardProps, GlassProps } from "../contracts.js";
/** surface1 panel with the card "levitation" shadow; padding defaults to 14. */
export declare function Card({ padding, className, style, ...rest }: CardProps): import("react").JSX.Element;
/** Blurred, cyan-tinted capsule (TxDock, the activity button); `dark` stays dark over any backdrop. */
export declare function Glass({ dark, className, ...rest }: GlassProps): import("react").JSX.Element;
/** Props of the divider line. */
export interface DividerProps {
    vertical?: boolean;
    /** Horizontal inset in px on both ends (a list row's padding). */
    inset?: number;
    className?: string;
    style?: CSSProperties;
}
/** The divider colour as a 1 px rule; decorative (no separator role). */
export declare function Divider({ vertical, inset, className, style }: DividerProps): import("react").JSX.Element;
