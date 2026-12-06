import { type RefObject } from "react";
import type { SheetProps } from "../contracts.js";
/** Sheet props plus layout escape hatches the token sheet and tests need. */
export interface SheetExtraProps extends SheetProps {
    /** No padding and no scroll on the body, and a definite height (dialog min(680px, 90dvh)): the child lays itself out (token sheet's rail + virtual list). */
    flush?: boolean;
    /** Focused when the dialog opens on ≥ 640 (the token search); phones never autofocus (no surprise keyboard). */
    initialFocus?: RefObject<HTMLElement | null>;
    /**
     * Runs once the sheet has finished closing (its exit animation over, its focus trap and scroll lock gone, focus
     * back on the opener). Whatever opens next waits for it: a sheet opened from this one then hands focus back to the
     * same opener, and the wallet menu opens TON Connect's own modal here, so the two never overlap.
     */
    onClosed?(): void;
    "data-testid"?: string;
}
export declare function Sheet(props: SheetExtraProps): import("react").JSX.Element;
