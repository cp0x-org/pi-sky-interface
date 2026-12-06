/**
 * The wallet's buttons (apps/mobile/components/Button.tsx). Loading keeps the
 * title (no jump, no empty button) and puts a spinner where the icon was; a
 * loading button is also disabled, so a double click cannot fire twice. A
 * LinkButton is a real link in a button's exact look (an explorer page).
 */
import type { AnchorHTMLAttributes } from "react";
import type { ButtonKind, ButtonProps, IconButtonProps, IconName } from "../contracts.js";
/** Button props plus the mobile `iconPosition` (default right, as on the phone). */
export interface ButtonExtraProps extends ButtonProps {
    iconPosition?: "left" | "right";
}
export declare function Button({ title, kind, height, icon, iconPosition, loading, block, disabled, className, type, ...rest }: ButtonExtraProps): import("react").JSX.Element;
/** A link with a Button's look; it always opens in a new tab, without the opener or a referrer. */
export interface LinkButtonProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children" | "target" | "rel"> {
    title: string;
    href: string;
    /** Default "secondary". */
    kind?: ButtonKind;
    /** Default 48. */
    height?: 54 | 48 | 40;
    /** After the title; default "external". */
    icon?: IconName;
    block?: boolean;
}
export declare function LinkButton({ title, kind, height, icon, block, className, ...rest }: LinkButtonProps): import("react").JSX.Element;
/** IconButton props plus the icon colour/size and the flat look of a sheet's close button. */
export interface IconButtonExtraProps extends IconButtonProps {
    iconColor?: string;
    /** Default 18. */
    iconSize?: number;
    /** "flat" = surface3, no shadow (SheetHeader close/back). Default "raised". */
    variant?: "raised" | "flat";
}
export declare function IconButton({ icon, size, iconSize, iconColor, variant, className, style, type, ...rest }: IconButtonExtraProps): import("react").JSX.Element;
