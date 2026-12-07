import type { IconName, IconProps } from "../contracts.js";
/** Every icon name, for the gallery and tests. */
export declare const ICON_NAMES: IconName[];
/** One stroke icon; `color` defaults to the surrounding text colour. */
export declare function Icon({ name, size, color, className }: IconProps): import("react").JSX.Element;
