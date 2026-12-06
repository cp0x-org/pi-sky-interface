/**
 * A tooltip: shows on hover (pointer devices, after 0.2 s) and while focus is
 * inside what it wraps, and is wired as the description of what it wraps, so a
 * screen reader hears it without hovering. The visible tip is drawn on <body>
 * at a fixed place read from the trigger, so no clipping container (the route
 * panel, a scrolling list, the phone route sheet) cuts it and it sits above
 * every sheet: centred on the trigger, on `side` unless only the other side has
 * room, kept 8 px inside the viewport (placeTooltip). A scroll or resize drops
 * a hover tip (the pointer is elsewhere now) and moves a focus one with its
 * trigger. The description is a hidden copy in place, there while no tip
 * shows; the drawn tip is aria-hidden. Touch has no hover: put what matters in
 * the row too.
 */
import { type ReactNode } from "react";
/** Props of the tooltip wrapper. */
export interface TooltipProps {
    content: ReactNode;
    children: ReactNode;
    /** Where the tip goes when it has room there (else the other side). Default "top". */
    side?: "top" | "bottom";
    className?: string;
}
/** A box in viewport px (a DOMRect is one). */
export interface TipAnchor {
    left: number;
    top: number;
    right: number;
    bottom: number;
}
/** The tip's top-left corner in viewport px, and the side of the trigger it ended up on. */
export interface TipPlacement {
    left: number;
    top: number;
    side: "top" | "bottom";
}
/**
 * Where a `tip`-sized tooltip goes for a trigger at `anchor` in a `viewport` (all px): centred on the trigger, slid
 * back inside the viewport's margin (to the left margin when it is wider than the room); on `side` when it fits there,
 * else on the other side when that fits, else on the roomier one. Pure, so the tests need no layout.
 */
export declare function placeTooltip(anchor: TipAnchor, tip: {
    width: number;
    height: number;
}, viewport: {
    width: number;
    height: number;
}, side?: "top" | "bottom"): TipPlacement;
export declare function Tooltip({ content, children, side, className }: TooltipProps): import("react").JSX.Element;
