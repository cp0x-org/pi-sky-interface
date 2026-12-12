import { i as e, r as t, t as n } from "./tokens-s3T2YOgm.mjs";
import { a as r, i, n as a, o, r as s, t as c } from "./design-BnlYMiEM.mjs";
import { createTheme as l } from "@mui/material/styles";
// src/mui/overrides/buttons.ts
var u = {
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
}, d = {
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
		contained: u,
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
			...u,
			border: 0,
			"&.Mui-disabled": {
				...u["&.Mui-disabled"],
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
}, f = {
	color: n.accent,
	backgroundColor: n.accentBg
}, p = {
	color: n.green,
	backgroundColor: n.greenBg
}, m = {
	color: n.amber,
	backgroundColor: c
}, h = {
	color: n.red,
	backgroundColor: r
}, g = {
	color: n.muted,
	backgroundColor: n.surface3
}, _ = {
	MuiChip: { styleOverrides: {
		root: {
			...o("tag"),
			...g,
			height: "auto",
			border: 0,
			borderRadius: t.tag,
			"&.MuiChip-colorPrimary, &.MuiChip-colorInfo": f,
			"&.MuiChip-colorSuccess": p,
			"&.MuiChip-colorWarning": m,
			"&.MuiChip-colorError": h,
			"&.MuiChip-clickable:hover, &.MuiChip-deletable:hover": { backgroundColor: n.menuHover },
			"&.MuiChip-colorDefault.MuiChip-clickable:hover, &.MuiChip-colorDefault.MuiChip-deletable:hover": { color: n.ink2 },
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
			"&.MuiAlert-colorInfo": f,
			"&.MuiAlert-colorSuccess": p,
			"&.MuiAlert-colorWarning": m,
			"&.MuiAlert-colorError": h,
			"& .MuiAlert-icon": {
				color: "inherit",
				opacity: 1
			}
		},
		action: { "& .MuiIconButton-root": { color: "inherit" } }
	} },
	MuiSnackbarContent: { styleOverrides: { root: {
		...f,
		borderRadius: t.control,
		boxShadow: e.menu
	} } }
}, v = {
	backgroundColor: n.surface1,
	color: n.ink,
	border: 0,
	borderRadius: `${t.control}px`
}, y = {
	...v,
	"&.Mui-focused": {
		outline: a,
		outlineOffset: 1
	},
	"&.Mui-disabled": {
		opacity: .45,
		backgroundColor: n.surface1
	},
	"&:hover": { backgroundColor: n.surface1 }
}, b = {
	...y,
	"&.Mui-error": { boxShadow: `inset 0 0 0 1px ${n.red}` }
}, x = {
	select: { "&:focus, &:focus-visible": {
		backgroundColor: "transparent",
		outline: "none"
	} },
	icon: { color: n.muted }
}, S = {
	MuiOutlinedInput: { styleOverrides: {
		root: {
			...y,
			"& .MuiOutlinedInput-notchedOutline, &:hover .MuiOutlinedInput-notchedOutline, &.Mui-focused .MuiOutlinedInput-notchedOutline": { borderWidth: 0 },
			"&.Mui-error .MuiOutlinedInput-notchedOutline": { border: `1px solid ${n.red}` }
		},
		notchedOutline: { border: 0 }
	} },
	MuiInput: {
		defaultProps: { disableUnderline: !0 },
		styleOverrides: {
			root: b,
			input: { paddingInline: 14 }
		}
	},
	MuiFilledInput: {
		defaultProps: { disableUnderline: !0 },
		styleOverrides: { root: b }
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
	MuiSelect: { styleOverrides: x },
	MuiNativeSelect: { styleOverrides: x }
}, C = {
	color: n.accent,
	backgroundColor: n.accentBg,
	boxShadow: `inset 0 0 0 1px ${n.accentBorder}`
}, w = {
	color: n.muted,
	border: 0,
	borderRadius: t.control,
	"&:hover": {
		backgroundColor: n.menuHover,
		color: n.ink2
	},
	"&.Mui-selected, &.Mui-selected:hover": C,
	"&.Mui-disabled": {
		color: n.muted,
		border: 0
	}
}, T = {
	MuiTabs: { styleOverrides: {
		root: { border: 0 },
		indicator: { display: "none" },
		list: { gap: 4 }
	} },
	MuiTab: { styleOverrides: { root: {
		...w,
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
	MuiToggleButton: { styleOverrides: { root: w } },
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
}, E = {
	backgroundColor: n.menu,
	backgroundImage: "none",
	border: 0,
	borderRadius: t.control,
	boxShadow: e.menu
}, D = {
	MuiMenu: { styleOverrides: { paper: E } },
	MuiPopover: { styleOverrides: { paper: {
		...E,
		zoom: "calc(1 / var(--ui-zoom, 1))",
		"& > *": { zoom: "var(--ui-zoom, 1)" }
	} } },
	MuiMenuItem: { styleOverrides: { root: {
		"&:hover, &.Mui-focusVisible": { backgroundColor: n.menuHover },
		"&.Mui-selected, &.Mui-selected:hover, &.Mui-selected.Mui-focusVisible": C,
		"&:focus-visible, &.Mui-focusVisible": { outlineOffset: -2 }
	} } },
	MuiAutocomplete: {
		defaultProps: { slotProps: { popper: { placement: "bottom-start" } } },
		styleOverrides: {
			popper: {
				zoom: "calc(1 / var(--ui-zoom, 1))",
				"& > *": {
					zoom: "var(--ui-zoom, 1)",
					width: "calc(100% * var(--ui-zoom, 1))"
				}
			},
			paper: E,
			listbox: { "& .MuiAutocomplete-option": {
				"&:hover, &.Mui-focused, &.Mui-focusVisible": { backgroundColor: n.menuHover },
				"&[aria-selected=\"true\"], &[aria-selected=\"true\"].Mui-focused, &[aria-selected=\"true\"].Mui-focusVisible": C,
				"&.Mui-focusVisible": {
					outline: a,
					outlineOffset: -2
				}
			} }
		}
	},
	MuiTooltip: { styleOverrides: {
		popper: {
			zoom: "calc(1 / var(--ui-zoom, 1))",
			"& > *": { zoom: "var(--ui-zoom, 1)" }
		},
		tooltip: {
			backgroundColor: n.menu,
			color: n.ink,
			borderRadius: t.chip,
			boxShadow: e.menu
		},
		arrow: { color: n.menu }
	} }
}, O = {
	backgroundColor: n.surface1,
	backgroundImage: "none",
	border: 0,
	borderRadius: t.card,
	boxShadow: e.card
}, k = {
	MuiCssBaseline: { styleOverrides: { body: {
		backgroundColor: n.bg,
		fontFamily: s
	} } },
	MuiPaper: { styleOverrides: { root: O } },
	MuiCard: { styleOverrides: { root: O } },
	MuiDialog: { styleOverrides: { paper: {
		...O,
		backgroundColor: n.bg,
		boxShadow: e.sheet
	} } },
	MuiBackdrop: { styleOverrides: { root: { "&:not(.MuiBackdrop-invisible)": { backgroundColor: n.backdrop } } } },
	MuiTableCell: { styleOverrides: {
		root: { borderBottom: `1px solid ${n.divider}` },
		head: {
			...o("caps"),
			color: n.muted
		},
		stickyHeader: { backgroundColor: n.surface1 }
	} },
	MuiTableRow: { styleOverrides: { root: {
		"&:not(.MuiTableRow-head, .MuiTableRow-footer):hover": { backgroundColor: n.surface3Alt },
		"&.MuiTableRow-hover:hover": { backgroundColor: n.surface3Alt },
		"&.Mui-selected, &.Mui-selected:hover": { backgroundColor: n.accentBg },
		"&:last-child > .MuiTableCell-body, &:last-child > .MuiTableCell-footer": { borderBottomColor: "transparent" }
	} } }
};
// src/mui/index.ts
function A(a) {
	let u = {
		light: c,
		main: n.amber,
		dark: n.amber,
		contrastText: n.onAccent
	}, f = { borderRadius: `${t.chip}px` }, p = {
		...o("caps"),
		color: n.muted
	};
	return l({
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
			orange: {
				light: i,
				main: n.orange,
				dark: n.orange,
				contrastText: n.onAccent
			},
			warning: u,
			success: {
				light: n.greenBg,
				main: n.green,
				dark: n.green,
				contrastText: n.onAccent
			},
			error: {
				light: r,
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
			fontFamily: s,
			fontWeightLight: 400,
			fontWeightRegular: 400,
			fontWeightMedium: 500,
			fontWeightBold: 700,
			h1: o("hero"),
			h2: o("amount"),
			h3: o("title"),
			h4: o("title"),
			h5: o("title"),
			h6: o("title"),
			subtitle1: o("listTitle"),
			subtitle2: o("bodyStrong"),
			body1: o("body"),
			body2: o("small"),
			button: o("listTitle"),
			caption: o("meta"),
			overline: o("caps"),
			customInput: {
				...o("bodyStrong"),
				...v,
				padding: "13px 14px"
			},
			menuCaption: p,
			subMenuCaption: { ...p },
			commonAvatar: {
				...f,
				cursor: "pointer"
			},
			smallAvatar: {
				...f,
				width: "22px",
				height: "22px",
				fontSize: "1rem"
			},
			mediumAvatar: {
				...f,
				width: "34px",
				height: "34px",
				fontSize: "1.2rem"
			},
			largeAvatar: {
				...f,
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
			...d,
			..._,
			...S,
			...D,
			...T,
			...k
		}
	});
}
export { A as createPiTheme };
