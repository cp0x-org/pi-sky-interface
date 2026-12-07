/** Colour of the toast's dot. */
export type ToastTone = "accent" | "green" | "amber" | "red";
/** One queued toast. */
export interface ToastItem {
    id: number;
    text: string;
    tone: ToastTone;
}
/** Show `text` for `ms` (default 2.4 s); at most three at once, the oldest goes first. */
export declare function showToast(text: string, opts?: {
    tone?: ToastTone;
    ms?: number;
}): number;
/** Remove one toast early. */
export declare function dismissToast(id: number): void;
/** The toasts on screen; mount once near the root (the integrator does, next to the sheets). */
export declare function Toaster(): import("react").JSX.Element;
