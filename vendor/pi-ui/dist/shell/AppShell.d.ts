import { type ReactNode } from "react";
type NavLink = {
    label: string;
    href: string;
    active?: boolean;
};
export interface AppShellProps {
    product: string;
    homeHref?: string;
    nav: NavLink[];
    actions?: ReactNode;
    footerLinks?: {
        label: string;
        href: string;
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
    children: ReactNode;
}
export declare function AppShell({ product, homeHref, nav, actions, footerLinks, donate, socials, children }: AppShellProps): import("react").JSX.Element;
export {};
