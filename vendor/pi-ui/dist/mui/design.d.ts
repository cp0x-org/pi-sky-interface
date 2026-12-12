import type { TypeVariant } from "../theme/tokens.js";
export declare const fontFamily = "\"Cp0xGrotesk\", \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", \"Noto Sans CJK SC\", system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif";
export declare const amberBg = "rgba(224, 168, 60, 0.1)";
export declare const orangeBg = "rgba(242, 134, 91, 0.12)";
export declare const redBg = "rgba(255, 92, 111, 0.12)";
export declare const focusRing: string;
export declare function textStyle(variant: TypeVariant): {
    fontFamily: string;
    fontSize: string;
    fontWeight: 400 | 500 | 600;
    letterSpacing: string;
    lineHeight: string | number;
    textTransform: "none" | "uppercase";
};
