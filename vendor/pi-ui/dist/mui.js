import { i as e, r as t, t as n } from "./tokens-MPjTFPEE.mjs";
import { a as r, i, n as a, r as o, t as s } from "./design-D2byIv2X.mjs";
import { createTheme as c } from "@mui/material/styles";
// src/mui/overrides/buttons.ts
var l = {
	backgroundColor: n.surface2,
	color: n.ink,
	boxShadow: e.button,
	"&:hover, &:active": {
		backgroundColor: n.menuHover,
		boxShadow: e.button
	},
	"&.Mui-focusVisible": { boxShadow: e.button },
	"&.Mui-disabled": {
		backgroundColor: n.surface2,
		color: n.ink,
		boxShadow: e.button
	}
}, u = {
	MuiButtonBase: {
		defaultProps: { disableRipple: !0 },
		styleOverrides: { root: {
			"&:focus-visible, &.Mui-focusVisible": {
				outline: a,
				outlineOffset: 2
			},
			"&.Mui-disabled": { opacity: .45 }
		} }
	},
	MuiButton: { styleOverrides: {
		root: {
			borderRadius: t.control,
			minHeight: 48,
			paddingInline: 18,
			"&.MuiButton-loadingPositionCenter.Mui-disabled": { color: "transparent" }
		},
		sizeSmall: { minHeight: 40 },
		sizeLarge: { minHeight: 54 },
		contained: l,
		containedPrimary: {
			backgroundColor: n.accent,
			color: n.onAccent,
			boxShadow: e.buttonAccent,
			"&:hover, &:active": {
				backgroundColor: n.accentPressed,
				boxShadow: e.buttonAccent
			},
			"&.Mui-focusVisible": { boxShadow: e.buttonAccent }
		},
		outlined: {
			...l,
			border: 0,
			"&.Mui-disabled": {
				...l["&.Mui-disabled"],
				border: 0
			}
		},
		text: {
			backgroundColor: "transparent",
			color: n.ink2,
			"&:hover, &:active": { backgroundColor: n.menuHover },
			"&.Mui-disabled": { color: n.ink2 }
		},
		disableElevation: {
			boxShadow: "none",
			"&:hover, &:active, &.Mui-focusVisible, &.Mui-disabled": { boxShadow: "none" }
		}
	} },
	MuiIconButton: { styleOverrides: { root: {
		color: n.ink2,
		"&:hover": { backgroundColor: n.menuHover },
		"&.Mui-disabled": { color: n.ink2 }
	} } },
	MuiLink: {
		defaultProps: { underline: "hover" },
		styleOverrides: { root: {
			color: n.accent,
			"&:focus-visible": {
				outline: a,
				outlineOffset: 2
			}
		} }
	}
}, d = {
	color: n.accent,
	backgroundColor: n.accentBg
}, f = {
	color: n.green,
	backgroundColor: n.greenBg
}, p = {
	color: n.amber,
	backgroundColor: s
}, m = {
	color: n.red,
	backgroundColor: i
}, h = {
	color: n.muted,
	backgroundColor: n.surface3
}, g = {
	MuiChip: { styleOverrides: {
		root: {
			...r("tag"),
			...h,
			height: "auto",
			border: 0,
			borderRadius: t.tag,
			"&.MuiChip-colorPrimary, &.MuiChip-colorInfo": d,
			"&.MuiChip-colorSuccess": f,
			"&.MuiChip-colorWarning": p,
			"&.MuiChip-colorError": m,
			"&.MuiChip-clickable:hover, &.MuiChip-deletable:hover": { backgroundColor: n.menuHover },
			"&.Mui-focusVisible, &:active": { boxShadow: "none" },
			"& .MuiChip-icon, & .MuiChip-deleteIcon": { color: "inherit" },
			"&.Mui-disabled": { opacity: .45 }
		},
		label: { padding: "2px 6px" }
	} },
	MuiAlert: { styleOverrides: {
		root: {
			border: 0,
			borderRadius: t.control,
			boxShadow: "none",
			"&.MuiAlert-colorInfo": d,
			"&.MuiAlert-colorSuccess": f,
			"&.MuiAlert-colorWarning": p,
			"&.MuiAlert-colorError": m,
			"& .MuiAlert-icon": {
				color: "inherit",
				opacity: 1
			}
		},
		action: { "& .MuiIconButton-root": { color: "inherit" } }
	} },
	MuiSnackbarContent: { styleOverrides: { root: {
		...d,
		borderRadius: t.control,
		boxShadow: e.menu
	} } }
}, _ = {
	backgroundColor: n.surface1,
	color: n.ink,
	border: 0,
	borderRadius: `${t.control}px`
}, v = {
	..._,
	"&.Mui-focused": {
		outline: a,
		outlineOffset: 1
	},
	"&.Mui-disabled": {
		opacity: .45,
		backgroundColor: n.surface1
	},
	"&:hover": { backgroundColor: n.surface1 }
}, y = {
	...v,
	"&.Mui-error": { boxShadow: `inset 0 0 0 1px ${n.red}` }
}, b = {
	select: { "&:focus, &:focus-visible": {
		backgroundColor: "transparent",
		outline: "none"
	} },
	icon: { color: n.muted }
}, x = {
	MuiOutlinedInput: { styleOverrides: {
		root: {
			...v,
			"& .MuiOutlinedInput-notchedOutline, &:hover .MuiOutlinedInput-notchedOutline, &.Mui-focused .MuiOutlinedInput-notchedOutline": { borderWidth: 0 },
			"&.Mui-error .MuiOutlinedInput-notchedOutline": { border: `1px solid ${n.red}` }
		},
		notchedOutline: { border: 0 }
	} },
	MuiInput: {
		defaultProps: { disableUnderline: !0 },
		styleOverrides: {
			root: y,
			input: { paddingInline: 14 }
		}
	},
	MuiFilledInput: {
		defaultProps: { disableUnderline: !0 },
		styleOverrides: { root: y }
	},
	MuiInputBase: { styleOverrides: { input: {
		caretColor: n.accent,
		"&::placeholder": {
			color: n.faint,
			opacity: 1
		},
		"&.Mui-disabled": { WebkitTextFillColor: n.ink },
		"&:focus-visible": { outline: "none" }
	} } },
	MuiInputLabel: { styleOverrides: {
		root: {
			"&.Mui-focused": { color: n.muted },
			"&.Mui-error": { color: n.red }
		},
		outlined: { "&.MuiInputLabel-shrink.Mui-focused": {
			backgroundColor: n.surface1,
			marginInlineStart: -3,
			paddingInline: 4
		} }
	} },
	MuiSelect: { styleOverrides: b },
	MuiNativeSelect: { styleOverrides: b }
}, S = {
	color: n.accent,
	backgroundColor: n.accentBg,
	boxShadow: `inset 0 0 0 1px ${n.accentBorder}`
}, C = {
	color: n.muted,
	border: 0,
	borderRadius: t.control,
	"&:hover": { backgroundColor: n.menuHover },
	"&.Mui-selected, &.Mui-selected:hover": S,
	"&.Mui-disabled": {
		color: n.muted,
		border: 0
	}
}, w = {
	MuiTabs: { styleOverrides: {
		root: { border: 0 },
		indicator: { display: "none" },
		list: { gap: 4 }
	} },
	MuiTab: { styleOverrides: { root: {
		...C,
		"&:focus-visible, &.Mui-focusVisible": { outlineOffset: -2 }
	} } },
	MuiToggleButtonGroup: { styleOverrides: {
		root: {
			border: 0,
			gap: 4
		},
		grouped: {
			border: 0,
			borderRadius: t.control,
			margin: 0
		},
		firstButton: { borderRadius: t.control },
		middleButton: { "&, &.Mui-disabled": {
			border: 0,
			borderRadius: t.control,
			margin: 0
		} },
		lastButton: { "&, &.Mui-disabled": {
			border: 0,
			borderRadius: t.control,
			margin: 0
		} }
	} },
	MuiToggleButton: { styleOverrides: { root: C } },
	MuiSwitch: { styleOverrides: { root: {
		width: 44,
		height: 44,
		padding: "9px 0",
		overflow: "visible",
		"& .MuiSwitch-switchBase": {
			inset: 0,
			padding: 2,
			justifyContent: "flex-start",
			borderRadius: t.pill,
			"&.Mui-checked": { transform: "none" },
			"&:hover, &.Mui-checked:hover": { backgroundColor: "transparent" },
			"&:focus-visible, &.Mui-focusVisible": { outline: 0 },
			"&:focus-visible + .MuiSwitch-track, &.Mui-focusVisible + .MuiSwitch-track": {
				outline: a,
				outlineOffset: 2
			},
			"& .MuiSwitch-input": {
				inset: 0,
				width: "100%"
			},
			"&.Mui-checked .MuiSwitch-thumb": { marginInlineStart: 18 },
			"&.Mui-checked + .MuiSwitch-track": {
				backgroundColor: n.accent,
				opacity: 1
			},
			"&:hover:not(.Mui-checked, .Mui-disabled) + .MuiSwitch-track": { backgroundColor: n.menuHover },
			"&.Mui-disabled + .MuiSwitch-track": { opacity: 1 }
		},
		"& .MuiSwitch-thumb": {
			width: 22,
			height: 22,
			backgroundColor: n.ink,
			boxShadow: "var(--sh-knob, 0 2px 4px rgba(0, 0, 0, 0.35))",
			transition: "margin-inline-start 0.18s ease"
		},
		"& .MuiSwitch-track": {
			backgroundColor: n.surface3,
			borderRadius: t.pill,
			opacity: 1,
			transition: "background-color 0.18s ease"
		},
		variants: [{
			props: { disabled: !0 },
			style: {
				opacity: .45,
				"& .MuiSwitch-switchBase.Mui-disabled": { opacity: 1 }
			}
		}]
	} } }
}, T = {
	backgroundColor: n.menu,
	backgroundImage: "none",
	border: 0,
	borderRadius: t.control,
	boxShadow: e.menu
}, E = {
	MuiMenu: { styleOverrides: { paper: T } },
	MuiPopover: { styleOverrides: { paper: T } },
	MuiMenuItem: { styleOverrides: { root: {
		"&:hover, &.Mui-focusVisible": { backgroundColor: n.menuHover },
		"&.Mui-selected, &.Mui-selected:hover, &.Mui-selected.Mui-focusVisible": S,
		"&:focus-visible, &.Mui-focusVisible": { outlineOffset: -2 }
	} } },
	MuiAutocomplete: { styleOverrides: {
		paper: T,
		listbox: { "& .MuiAutocomplete-option": {
			"&:hover, &.Mui-focused, &.Mui-focusVisible": { backgroundColor: n.menuHover },
			"&[aria-selected=\"true\"], &[aria-selected=\"true\"].Mui-focused, &[aria-selected=\"true\"].Mui-focusVisible": S,
			"&.Mui-focusVisible": {
				outline: a,
				outlineOffset: -2
			}
		} }
	} },
	MuiTooltip: { styleOverrides: {
		tooltip: {
			backgroundColor: n.menu,
			color: n.ink,
			borderRadius: t.chip,
			boxShadow: e.menu
		},
		arrow: { color: n.menu }
	} }
}, D = {
	backgroundColor: n.surface1,
	backgroundImage: "none",
	border: 0,
	borderRadius: t.card,
	boxShadow: e.card
}, O = {
	MuiCssBaseline: { styleOverrides: { body: {
		backgroundColor: n.bg,
		fontFamily: o
	} } },
	MuiPaper: { styleOverrides: { root: D } },
	MuiCard: { styleOverrides: { root: D } },
	MuiDialog: { styleOverrides: { paper: {
		...D,
		backgroundColor: n.bg,
		boxShadow: e.sheet
	} } },
	MuiBackdrop: { styleOverrides: { root: { "&:not(.MuiBackdrop-invisible)": { backgroundColor: n.backdrop } } } },
	MuiTableCell: { styleOverrides: {
		root: { borderBottom: `1px solid ${n.divider}` },
		head: {
			...r("caps"),
			color: n.muted
		},
		stickyHeader: { backgroundColor: n.surface1 }
	} },
	MuiTableRow: { styleOverrides: { root: {
		"&:not(.MuiTableRow-head, .MuiTableRow-footer):hover": { backgroundColor: n.menuHover },
		"&.Mui-selected, &.Mui-selected:hover": { backgroundColor: n.accentBg },
		"&:last-child > .MuiTableCell-body, &:last-child > .MuiTableCell-footer": { borderBottom: 0 }
	} } }
};
// src/mui/index.ts
function k(a) {
	let l = {
		light: s,
		main: n.amber,
		dark: n.amber,
		contrastText: n.onAccent
	}, d = { borderRadius: `${t.chip}px` }, f = {
		...r("caps"),
		color: n.muted
	};
	return c({
		direction: a?.direction ?? "ltr",
		palette: {
			mode: "dark",
			primary: {
				light: n.accentBg,
				main: n.accent,
				dark: n.accentPressed,
				contrastText: n.onAccent,
				100: n.accentBg,
				200: n.accentBorder,
				400: n.accent,
				800: n.accentPressed
			},
			secondary: {
				light: n.surface3,
				main: n.ink2,
				dark: n.muted,
				contrastText: n.bg
			},
			orange: { ...l },
			warning: l,
			success: {
				light: n.greenBg,
				main: n.green,
				dark: n.green,
				contrastText: n.onAccent
			},
			error: {
				light: i,
				main: n.red,
				dark: n.red,
				contrastText: n.onAccent
			},
			info: {
				light: n.accentBg,
				main: n.accent,
				dark: n.accentPressed,
				contrastText: n.onAccent
			},
			dark: {
				light: n.surface3,
				main: n.surface1,
				dark: n.bgOuter,
				800: n.bg,
				900: n.bgOuter
			},
			grey: {
				50: n.ink,
				100: n.ink2,
				200: n.muted,
				300: n.dim,
				400: n.faint,
				500: n.faint,
				600: n.menuHover,
				700: n.surface3,
				800: n.surface1,
				900: n.bg
			},
			common: { black: n.bgOuter },
			background: {
				default: n.bg,
				paper: n.surface1
			},
			text: {
				primary: n.ink,
				secondary: n.muted,
				disabled: n.dim,
				dark: n.ink,
				hint: n.dim,
				heading: n.ink
			},
			divider: n.divider,
			action: {
				active: n.ink2,
				hover: n.menuHover,
				selected: n.accentBg,
				disabled: n.dim,
				disabledBackground: n.surface3,
				disabledOpacity: .45,
				focus: n.accentBg
			}
		},
		typography: {
			fontFamily: o,
			fontWeightLight: 400,
			fontWeightRegular: 400,
			fontWeightMedium: 500,
			fontWeightBold: 700,
			h1: r("hero"),
			h2: r("amount"),
			h3: r("title"),
			h4: r("title"),
			h5: r("title"),
			h6: r("title"),
			subtitle1: r("listTitle"),
			subtitle2: r("bodyStrong"),
			body1: r("body"),
			body2: r("small"),
			button: r("listTitle"),
			caption: r("meta"),
			overline: r("caps"),
			customInput: {
				...r("bodyStrong"),
				..._,
				padding: "13px 14px"
			},
			menuCaption: f,
			subMenuCaption: { ...f },
			commonAvatar: {
				...d,
				cursor: "pointer"
			},
			smallAvatar: {
				...d,
				width: "22px",
				height: "22px",
				fontSize: "1rem"
			},
			mediumAvatar: {
				...d,
				width: "34px",
				height: "34px",
				fontSize: "1.2rem"
			},
			largeAvatar: {
				...d,
				width: "44px",
				height: "44px",
				fontSize: "1.5rem"
			}
		},
		shape: { borderRadius: t.control },
		customShadows: {
			z1: e.card,
			z8: e.menu,
			z12: e.menu,
			z16: e.sheet,
			z20: e.sheet,
			z24: e.sheet,
			primary: e.card,
			secondary: e.card,
			orange: e.card,
			success: e.card,
			warning: e.card,
			error: e.card
		},
		components: {
			...u,
			...g,
			...x,
			...E,
			...w,
			...O
		}
	});
}
export { k as createPiTheme };
