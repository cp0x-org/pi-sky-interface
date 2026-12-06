import { i as e, r as t } from "./design-D2byIv2X.mjs";
import { i as n, r, t as i } from "./tokens-MPjTFPEE.mjs";
// src/rainbowkit/index.ts
var a = {
	colors: {
		accentColor: i.accent,
		accentColorForeground: i.onAccent,
		actionButtonBorder: "transparent",
		actionButtonBorderMobile: "transparent",
		actionButtonSecondaryBackground: i.surface2,
		closeButton: i.ink2,
		closeButtonBackground: i.surface3,
		connectButtonBackground: i.surface2,
		connectButtonBackgroundError: e,
		connectButtonInnerBackground: i.surface3,
		connectButtonText: i.ink,
		connectButtonTextError: i.red,
		connectionIndicator: i.green,
		downloadBottomCardBackground: i.surface1,
		downloadTopCardBackground: i.surface3,
		error: i.red,
		generalBorder: i.divider,
		generalBorderDim: "transparent",
		menuItemBackground: i.menuHover,
		modalBackdrop: i.backdrop,
		modalBackground: i.bg,
		modalBorder: "transparent",
		modalText: i.ink,
		modalTextDim: i.dim,
		modalTextSecondary: i.muted,
		profileAction: i.surface2,
		profileActionHover: i.menuHover,
		profileForeground: i.surface1,
		selectedOptionBorder: i.accentBorder,
		standby: i.amber
	},
	fonts: { body: t },
	radii: {
		actionButton: `${r.control}px`,
		connectButton: `${r.pill}px`,
		menuButton: `${r.control}px`,
		modal: `${r.card}px`,
		modalMobile: `${r.sheet}px`
	},
	shadows: {
		connectButton: n.button,
		dialog: n.sheet,
		profileDetailsAction: n.button,
		selectedOption: n.button,
		selectedWallet: n.menu,
		walletLogo: n.card
	},
	blurs: { modalOverlay: "none" }
};
export { a as piRainbowTheme };
