/**
 * Design tokens from the cp0x Wallet handoff (README "Design tokens").
 * Dark theme only. No borders: surfaces are separated by fill + shadow.
 *
 * Copied from apps/mobile/theme/tokens.ts (756b115) for code that needs a value
 * in JS (the gallery, tests); styles use the same values as CSS variables
 * (tokens.css), and tests/ui/tokens.test.ts keeps the two equal.
 */
/** The web sheet fill: the mobile Android value (iOS's `transparent` exists only for Liquid Glass). */
export declare const sheetBackground = "#16161f";
export declare const colors: {
    readonly bg: "#16161f";
    readonly bgOuter: "#0c0c11";
    readonly surface1: "#1c1c27";
    readonly surface2: "#1d1d28";
    readonly surface3: "#22222d";
    readonly surface3Alt: "#24242f";
    readonly menu: "#20202b";
    readonly menuHover: "#2a2a37";
    readonly divider: "#26262f";
    readonly ink: "#e8e8ef";
    readonly ink2: "#c9c9d6";
    readonly muted: "#8a8a9c";
    readonly dim: "#878797";
    readonly faint: "#4c4c5e";
    readonly accent: "#00d4ff";
    readonly accentPressed: "#4ce2ff";
    readonly accentBg: "#0d2a34";
    readonly accentBorder: "#124554";
    /** Text on an accent fill. */
    readonly onAccent: "#06131a";
    readonly glassTint: "#2dfffe";
    readonly green: "#3ddc97";
    readonly greenBg: "#182a22";
    readonly red: "#ff5c6f";
    readonly amber: "#e0a83c";
    readonly orange: "#f2865b";
    readonly backdrop: "rgba(0,0,0,.55)";
};
export declare const radius: {
    readonly tag: 6;
    readonly chip: 10;
    readonly control: 14;
    readonly card: 20;
    readonly sheet: 34;
    readonly pill: 999;
};
export declare const space: {
    readonly page: 20;
    readonly list: 12;
    readonly row: 8;
    /** Scroll padding under the floating tab bar. */
    readonly tabBarInset: 96;
};
/** "Levitation" shadows — RN 0.76+ boxShadow takes the CSS syntax incl. inset. */
export declare const shadow: {
    readonly card: "0 18px 36px -16px rgba(0,0,0,.75), 0 4px 10px -4px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.045)";
    readonly button: "0 10px 22px -10px rgba(0,0,0,.7), 0 2px 6px -2px rgba(0,0,0,.3), inset 0 1px 0 rgba(255,255,255,.05)";
    /** Same levitation for the accent fill: deeper drop, glassy top rim, a touch of weight at the bottom edge. */
    readonly buttonAccent: "0 14px 26px -12px rgba(0,0,0,.85), 0 3px 8px -3px rgba(0,0,0,.45), inset 0 1.5px 0 rgba(255,255,255,.55), inset 0 -2px 0 rgba(0,40,52,.18)";
    readonly sheet: "0 30px 60px -20px rgba(0,0,0,.85), 0 8px 20px -8px rgba(0,0,0,.5), inset 0 1px 0 rgba(255,255,255,.06)";
    readonly menu: "0 18px 40px rgba(0,0,0,.55)";
};
/** Mobile ships one family per weight; the web has one family "Cp0xGrotesk" with these four weights (fonts.css). */
export declare const fontWeights: readonly [400, 500, 600, 700];
export type FontWeight = (typeof fontWeights)[number];
/** Type scale (pt = CSS px) from the handoff. */
export declare const type: {
    readonly balance: {
        readonly size: 37;
        readonly weight: 600;
        readonly tracking: -1.4;
    };
    readonly balanceCents: {
        readonly size: 22;
        readonly weight: 500;
        readonly tracking: -0.6;
    };
    readonly hero: {
        readonly size: 40;
        readonly weight: 600;
        readonly tracking: -1.8;
        readonly lineHeight: 41;
    };
    readonly title: {
        readonly size: 20;
        readonly weight: 600;
        readonly tracking: -0.5;
    };
    readonly amount: {
        readonly size: 30;
        readonly weight: 600;
        readonly tracking: -1;
    };
    readonly listTitle: {
        readonly size: 14;
        readonly weight: 600;
        readonly tracking: 0;
    };
    readonly body: {
        readonly size: 14;
        readonly weight: 400;
        readonly tracking: 0;
    };
    readonly bodyStrong: {
        readonly size: 14;
        readonly weight: 500;
        readonly tracking: 0;
    };
    readonly nav: {
        readonly size: 15;
        readonly weight: 500;
        readonly tracking: 0;
    };
    readonly small: {
        readonly size: 13;
        readonly weight: 400;
        readonly tracking: 0;
    };
    readonly meta: {
        readonly size: 12;
        readonly weight: 400;
        readonly tracking: 0;
    };
    readonly caps: {
        readonly size: 11;
        readonly weight: 600;
        readonly tracking: 0.8;
        readonly upper: true;
    };
    readonly tag: {
        readonly size: 10;
        readonly weight: 600;
        readonly tracking: 0.4;
        readonly upper: true;
    };
};
export type TypeVariant = keyof typeof type;
