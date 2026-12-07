import { s as e, t } from "./tokens-MPjTFPEE.mjs";
// src/mui/design.ts
var n = "\"Cp0xGrotesk\", \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", \"Noto Sans CJK SC\", system-ui, -apple-system, \"Segoe UI\", Roboto, sans-serif", r = "rgba(224, 168, 60, 0.1)", i = "rgba(255, 92, 111, 0.12)", a = `2px solid ${t.accent}`;
function o(t) {
	let r = e[t];
	return {
		fontFamily: n,
		fontSize: `${r.size}px`,
		fontWeight: r.weight,
		letterSpacing: `${r.tracking}px`,
		lineHeight: "lineHeight" in r ? `${r.lineHeight}px` : 1.28,
		textTransform: "upper" in r ? "uppercase" : "none"
	};
}
export { o as a, i, a as n, n as r, r as t };
