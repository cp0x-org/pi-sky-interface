import { type ReactNode } from "react";
export type NavLink = {
    label: string;
    href: string;
    active?: boolean;
    newTab?: boolean;
    /** Image URL shown before the label in a dropdown; the label's first letter stands in if it fails to load. */
    icon?: string;
    /** Second line under the label in a dropdown. */
    description?: string;
};
/** A header entry that opens a dropdown of links; it shows a down chevron next to its label. */
export type NavGroup = {
    label: string;
    items: NavLink[];
};
export type NavItem = NavLink | NavGroup;
/** Translated strings of the shell's own controls; the interface passes its own language. */
export interface ShellLabels {
    menu: string;
    closeMenu: string;
    nav: string;
    copied: string;
    copyFailed: string;
    copyAddress: (label: string) => string;
    /** Accessible name of a link that opens a new tab, e.g. "Referrals (opens in a new tab)". */
    newTab?: (label: string) => string;
}
export interface AppShellProps {
    product: string;
    homeHref?: string;
    /** The interface's own header entries. Not drawn when `menu` is set. */
    nav?: NavItem[];
    /**
     * A menu that draws itself, put in the header instead of `nav` and its phone menu button: the
     * `<cp0x-site-menu>` element of `@cp0x/site-menu`, the top menu of cp0x.com.
     */
    menu?: ReactNode;
    actions?: ReactNode;
    footerLinks?: {
        label: string;
        href: string;
        newTab?: boolean;
    }[];
    donate?: {
        label: string;
        address: string;
    }[];
    socials?: {
        label: string;
        href: string;
        icon: ReactNode;
    }[];
    labels?: ShellLabels;
    children: ReactNode;
}
export declare function AppShell({ product, homeHref, nav, menu, actions, footerLinks, donate, socials, labels, children }: AppShellProps): import("react").JSX.Element;
