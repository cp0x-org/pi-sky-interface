import { type ReactNode } from "react";
type NavLink = {
    label: string;
    href: string;
    active?: boolean;
    newTab?: boolean;
};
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
    nav: NavLink[];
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
export declare function AppShell({ product, homeHref, nav, actions, footerLinks, donate, socials, labels, children }: AppShellProps): import("react").JSX.Element;
export {};
