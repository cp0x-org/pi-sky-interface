import { readFileSync as e } from "node:fs";
import { fileURLToPath as t } from "node:url";
// src/vite/index.ts
var n = [
	["LICENSE", "../LICENSE"],
	["NOTICE", "../NOTICE"],
	["OFL.txt", "./OFL.txt"]
];
function r(n) {
	return e(t(new URL(n, import.meta.url)));
}
function i() {
	return {
		name: "cp0x-pi-ui-licenses",
		apply: "build",
		generateBundle() {
			for (let [e, t] of n) this.emitFile({
				type: "asset",
				fileName: `licenses/pi-ui/${e}`,
				source: r(t)
			});
		}
	};
}
export { i as piUiLicenses };
