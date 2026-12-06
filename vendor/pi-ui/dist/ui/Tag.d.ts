/** Small uppercase labels that use the theme’s colour pairs. */
import type { ReactNode } from "react";
import type { TagProps } from "../contracts.js";
/** A coloured tag; `title` becomes a hover/focus tooltip. */
export declare function Tag({ children, tone, title }: TagProps): import("react").JSX.Element;
/** Named badges the screens use, so "Best"/"Fastest" look the same everywhere. */
export type BadgeKind = "best" | "fastest" | "contracts" | "node" | "api" | "warning";
/** Props of a named badge; `children` overrides the default label. */
export interface BadgeProps {
    kind: BadgeKind;
    children?: ReactNode;
    title?: string;
}
export declare function Badge({ kind, children, title }: BadgeProps): import("react").JSX.Element;
