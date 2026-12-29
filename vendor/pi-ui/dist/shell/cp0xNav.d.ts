import type { NavGroup } from "./AppShell.js";
/**
 * The header menus every cp0x interface shares. They mirror the "More" menu of cp0x.com
 * (cp0x-org/cp0x-com, vue/src/pages/front/components/exploreMenu.js): its sections become the
 * dropdowns Permissionless, Tools and Dashboards, and its Resources column becomes "Explore cp0x",
 * led by a link to cp0x.com itself. Titles, descriptions and icons are that menu's own; the icons are
 * loaded from cp0x.com, where the site keeps them. Update this file when that menu changes.
 */
export type Cp0xNavLanguage = "en" | "ru" | "zh";
/**
 * The shared dropdowns for `AppShell`'s `nav`, in the given language. Every link opens in a new tab,
 * so a visitor does not lose the state of the interface they are in.
 */
export declare function cp0xNav(locale?: string): NavGroup[];
