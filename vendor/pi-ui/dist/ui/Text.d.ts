/**
 * The only text primitive (apps/mobile/components/Text.tsx): the wallet's type
 * scale as classes, so a screen names a variant instead of sizes. Colour is a
 * token variable (default ink); `selectable` keeps addresses and review values
 * copyable while rows and buttons stay unselectable.
 */
import type { TextProps } from "../contracts.js";
/** Text in one of the twelve variants; `as` picks the element (span by default). */
export declare function Text({ variant, color, weight, tabular, lines, selectable, as: Tag, className, style, ...rest }: TextProps): import("react").JSX.Element;
